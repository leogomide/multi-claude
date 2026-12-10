import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	getInstalledStatusLineState,
	installStatusLine,
	uninstallStatusLine,
} from "./statusline.ts";

const tmpDirs: string[] = [];
function tmp(): string {
	const d = mkdtempSync(join(tmpdir(), "mclaude-sl-"));
	tmpDirs.push(d);
	return d;
}
afterEach(() => {
	for (const d of tmpDirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const SCRIPT = join(homedir(), ".multi-claude", "statusline.mjs");
const read = (p: string) => JSON.parse(readFileSync(p, "utf-8")) as Record<string, any>;

describe("status line installed in a Claude Code settings.json", () => {
	it("creates settings.json (and its directory) when missing", async () => {
		const file = join(tmp(), "nested", "settings.json");
		expect(await getInstalledStatusLineState(file)).toBe("none");
		await installStatusLine(file, SCRIPT);
		const sl = read(file).statusLine;
		expect(sl.type).toBe("command");
		expect(sl.command).toContain("/.multi-claude/statusline.mjs");
		expect(await getInstalledStatusLineState(file)).toBe("mclaude");
	});

	it("keeps the other keys on install and on removal", async () => {
		const file = join(tmp(), "settings.json");
		writeFileSync(file, JSON.stringify({ model: "opus", permissions: { allow: ["Bash(ls)"] } }));
		await installStatusLine(file, SCRIPT);
		expect(read(file).model).toBe("opus");
		expect(await uninstallStatusLine(file)).toBe(true);
		expect(read(file)).toEqual({ model: "opus", permissions: { allow: ["Bash(ls)"] } });
	});

	it("reports a foreign status line and never removes it", async () => {
		const file = join(tmp(), "settings.json");
		const foreign = { statusLine: { type: "command", command: "~/.claude/my-statusline.sh" } };
		writeFileSync(file, JSON.stringify(foreign));
		expect(await getInstalledStatusLineState(file)).toBe("other");
		expect(await uninstallStatusLine(file)).toBe(false);
		expect(read(file)).toEqual(foreign);
	});

	it("refuses to touch an invalid settings.json", async () => {
		const file = join(tmp(), "settings.json");
		writeFileSync(file, "{ not json");
		await expect(installStatusLine(file, SCRIPT)).rejects.toThrow();
		expect(readFileSync(file, "utf-8")).toBe("{ not json");
	});
});

describe("status line script without the MCLAUDE_* env vars", () => {
	function run(dir: string, config?: object): string {
		copyFileSync(join(__dirname, "statusline-script.mjs"), join(dir, "statusline.mjs"));
		if (config) writeFileSync(join(dir, "config.json"), JSON.stringify(config));
		const env: NodeJS.ProcessEnv = { ...process.env };
		for (const k of Object.keys(env)) if (k.startsWith("MCLAUDE_")) delete env[k];
		const input = JSON.stringify({
			model: { display_name: "TestModel" },
			workspace: { current_dir: dir },
			cost: { total_cost_usd: 0.5, total_duration_ms: 60000 },
		});
		return execFileSync(process.execPath, [join(dir, "statusline.mjs")], {
			input,
			env,
			encoding: "utf-8",
		});
	}

	it("renders with defaults when there is no config.json", () => {
		expect(run(tmp())).toContain("TestModel");
	});

	it("takes the template from the config.json next to it", () => {
		const mini = run(tmp(), { statusLine: { template: "mini" } });
		const full = run(tmp(), { statusLine: { template: "default" } });
		expect(mini).toContain("TestModel");
		expect(mini).not.toBe(full);
	});
});
