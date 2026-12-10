import { randomBytes } from "node:crypto";
import { chmod, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONFIG_DIR, getInstallationPath } from "./config.ts";
import type { ConfiguredProvider } from "./schema.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));

const SESSION_DIR = join(CONFIG_DIR, "sessions");
const SESSION_FILE_RE = /^settings-(\d+)-[0-9a-f]{8}\.json$/;

/**
 * Writes the --settings payload to a per-session file; returns its path.
 * A path carries no quotes or shell metacharacters, unlike the inline JSON.
 */
export async function writeSessionSettings(json: string, dir = SESSION_DIR): Promise<string> {
	await mkdir(dir, { recursive: true });
	const file = join(dir, `settings-${process.pid}-${randomBytes(4).toString("hex")}.json`);
	await writeFile(file, json, "utf-8");
	return file;
}

function isProcessAlive(pid: number): boolean {
	try {
		process.kill(pid, 0);
		return true;
	} catch (err) {
		// EPERM: the process exists but belongs to someone else.
		return (err as NodeJS.ErrnoException).code === "EPERM";
	}
}

/** Deletes session files whose owning mclaude process is gone (crash leftovers). */
export async function cleanStaleSessionSettings(dir = SESSION_DIR): Promise<void> {
	let names: string[];
	try {
		names = await readdir(dir);
	} catch {
		return;
	}
	await Promise.all(
		names.map(async (name) => {
			const match = SESSION_FILE_RE.exec(name);
			if (!match) return;
			const pid = Number(match[1]);
			if (pid === process.pid || isProcessAlive(pid)) return;
			await rm(join(dir, name), { force: true }).catch(() => {});
		}),
	);
}

export const STATUSLINE_TEMPLATE_IDS = [
	"none",
	"default",
	"full",
	"slim",
	"mini",
	"cost",
	"perf",
	"context",
] as const;
export type StatusLineTemplateId = (typeof STATUSLINE_TEMPLATE_IDS)[number];

export interface StatusLineTemplate {
	id: StatusLineTemplateId;
	nameKey: string;
	descKey: string;
}

export const STATUSLINE_TEMPLATES: StatusLineTemplate[] = [
	{ id: "none", nameKey: "statusLine.none", descKey: "statusLine.noneDesc" },
	{ id: "default", nameKey: "statusLine.default", descKey: "statusLine.defaultDesc" },
	{ id: "full", nameKey: "statusLine.full", descKey: "statusLine.fullDesc" },
	{ id: "slim", nameKey: "statusLine.slim", descKey: "statusLine.slimDesc" },
	{ id: "mini", nameKey: "statusLine.mini", descKey: "statusLine.miniDesc" },
	{ id: "cost", nameKey: "statusLine.cost", descKey: "statusLine.costDesc" },
	{ id: "perf", nameKey: "statusLine.perf", descKey: "statusLine.perfDesc" },
	{ id: "context", nameKey: "statusLine.context", descKey: "statusLine.contextDesc" },
];

export async function ensureStatusLineScript(): Promise<string> {
	const scriptPath = join(CONFIG_DIR, "statusline.mjs");
	const sourcePath = join(__dirname, "statusline-script.mjs");

	const content = await readFile(sourcePath, "utf-8");
	await writeFile(scriptPath, content, "utf-8");

	if (process.platform !== "win32") {
		await chmod(scriptPath, 0o755);
	}

	return scriptPath;
}

// The status line runs on whatever runtime launched mclaude. An absolute path is
// only used when it has no whitespace: Claude Code may hand the command to
// `cmd /c`, which strips the outer quotes of a command that starts with one.
function statusLineRuntime(): string {
	const exec = process.execPath.replace(/\\/g, "/");
	if (!/\s/.test(exec)) return `"${exec}"`;
	return process.versions.bun ? "bun" : "node";
}

function buildStatusLineSetting(scriptPath: string): Record<string, unknown> {
	const normalizedPath = scriptPath.replace(/\\/g, "/");
	return {
		type: "command",
		command: `${statusLineRuntime()} "${normalizedPath}"`,
		padding: 0,
	};
}

export type InstalledStatusLineState = "none" | "mclaude" | "other";

/** settings.json of a Claude Code installation; no dirName means the default ~/.claude. */
export function getClaudeSettingsPath(installationDirName?: string): string {
	const dir = installationDirName
		? getInstallationPath(installationDirName)
		: join(homedir(), ".claude");
	return join(dir, "settings.json");
}

/** Missing or empty file reads as {}; invalid JSON throws so it is never overwritten. */
async function readClaudeSettings(settingsPath: string): Promise<Record<string, unknown>> {
	let raw: string;
	try {
		raw = await readFile(settingsPath, "utf-8");
	} catch (err) {
		if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
		throw err;
	}
	raw = raw.replace(/^﻿/, "");
	if (!raw.trim()) return {};
	const parsed: unknown = JSON.parse(raw);
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
		throw new Error("settings.json is not a JSON object");
	}
	return parsed as Record<string, unknown>;
}

async function writeClaudeSettings(
	settingsPath: string,
	settings: Record<string, unknown>,
): Promise<void> {
	await mkdir(dirname(settingsPath), { recursive: true });
	await writeFile(settingsPath, JSON.stringify(settings, null, 2) + "\n", "utf-8");
}

function isMclaudeStatusLine(value: unknown): boolean {
	const command = (value as { command?: unknown } | null)?.command;
	return typeof command === "string" && /[\\/]\.multi-claude[\\/]statusline\.mjs/.test(command);
}

export async function getInstalledStatusLineState(
	settingsPath: string,
): Promise<InstalledStatusLineState> {
	const settings = await readClaudeSettings(settingsPath);
	if (settings["statusLine"] == null) return "none";
	return isMclaudeStatusLine(settings["statusLine"]) ? "mclaude" : "other";
}

/** Writes mclaude's status line into settings.json, keeping every other key. */
export async function installStatusLine(settingsPath: string, scriptPath: string): Promise<void> {
	const settings = await readClaudeSettings(settingsPath);
	settings["statusLine"] = buildStatusLineSetting(scriptPath);
	await writeClaudeSettings(settingsPath, settings);
}

/** Removes the status line only when it is mclaude's; returns whether it changed the file. */
export async function uninstallStatusLine(settingsPath: string): Promise<boolean> {
	const settings = await readClaudeSettings(settingsPath);
	if (!isMclaudeStatusLine(settings["statusLine"])) return false;
	delete settings["statusLine"];
	await writeClaudeSettings(settingsPath, settings);
	return true;
}

export function buildStatusLineSettingsJson(
	scriptPath: string,
	envVars?: Record<string, string>,
): string {
	const settings: Record<string, unknown> = {
		statusLine: buildStatusLineSetting(scriptPath),
	};
	if (envVars && Object.keys(envVars).length > 0) {
		settings.env = envVars;
	}
	return JSON.stringify(settings);
}

export function getStatusLineEnvVars(
	provider: ConfiguredProvider,
	model: string,
	template: string,
	language: string,
): Record<string, string> {
	return {
		MCLAUDE_PROVIDER_NAME: provider.name,
		MCLAUDE_MODEL: model,
		MCLAUDE_STATUSLINE_TEMPLATE: template,
		MCLAUDE_LANG: language,
	};
}
