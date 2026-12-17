import { getInstallationPath, readOAuthCredentials } from "./config.ts";
import type { ConfiguredProvider, EnvConfigurator, ProviderTemplate } from "./schema.ts";
import { DEFAULT_INSTALLATION_ID } from "./schema.ts";
import type { ApiModelMeta } from "./services/api-models.ts";
import { defaultModelsUrl } from "./utils/validate-url.ts";

export const FLATT_SPONSOR_URL =
	"https://flatt.com.br/?utm_source=mclaude&utm_medium=cli&utm_campaign=multi-claude";

// MiniMax's docs list a 1M window for every current text model; max output is not published.
const MINIMAX_MODEL_SPECS: NonNullable<ProviderTemplate["modelSpecs"]> = {
	"minimax-m4": { context: 1_000_000 },
	"minimax-m3.1-flash": { context: 1_000_000 },
	"minimax-m3": { context: 1_000_000 },
};

export const PROVIDER_TEMPLATES: ProviderTemplate[] = [
	{
		// https://flatt.com.br
		id: "flatt",
		description: "Flatt",
		sponsor: { url: FLATT_SPONSOR_URL },
		baseUrl: "https://infer.flatt.com.br",
		// Model list, context window and output cap come from /v1/models.
		defaultModels: [],
		env: {
			API_TIMEOUT_MS: "600000",
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		id: "anthropic",
		description: "Anthropic (OAuth)",
		baseUrl: "",
		defaultModels: [],
		env: {},
		configureEnv() {
			// no-op: OAuth accounts use CLAUDE_CONFIG_DIR, not env-based auth
		},
	},
	{
		// https://code.claude.com/docs/en/authentication (claude setup-token)
		id: "anthropic-token",
		description: "Anthropic (setup-token)",
		baseUrl: "",
		defaultModels: [],
		env: {},
		nativeModels: true,
		apiKeyPrefix: "sk-ant-oat",
	},
	{
		// https://www.alibabacloud.com/help/en/model-studio/coding-plan
		id: "alibaba-coding",
		description: "Alibaba Cloud (Coding Plan)",
		baseUrl: "https://coding-intl.dashscope.aliyuncs.com/apps/anthropic",
		defaultModels: [
			"qwen3-coder-next",
			"qwen3-coder-plus",
			"qwen3.5-plus",
			"qwen3-max-2026-01-23",
			"glm-5",
			"glm-4.7",
			"kimi-k2.5",
			"MiniMax-M2.5",
		],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://api-docs.deepseek.com/guides/anthropic_api
		id: "deepseek",
		description: "DeepSeek",
		baseUrl: "https://api.deepseek.com/anthropic",
		defaultModels: ["deepseek-chat", "deepseek-reasoner"],
		env: {
			API_TIMEOUT_MS: "600000",
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://www.kimi.com/code/docs/en/more/third-party-agents.html
		id: "kimi-code",
		description: "Kimi Code",
		baseUrl: "https://api.kimi.com/coding/",
		defaultModels: ["kimi-for-coding"],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
			ENABLE_TOOL_SEARCH: "false",
		},
	},
	{
		// https://platform.minimax.io/docs/m-plan/claude-code
		// Same endpoint as the pay-as-you-go API, but the M Plan key (console/plan) is a
		// different credential: the two keys are not interchangeable. The id stays
		// "minimax" so existing configs keep pointing at the plan.
		id: "minimax",
		description: "MiniMax M Plan",
		baseUrl: "https://api.minimax.io/anthropic",
		// The plan covers M4 and M3.1 Flash only (docs/m-plan/intro).
		defaultModels: ["MiniMax-M4", "MiniMax-M3.1-Flash"],
		modelSpecs: MINIMAX_MODEL_SPECS,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
			// No CLAUDE_CODE_EFFORT_LEVEL, although the M Plan guide sets it to max: the env
			// var locks the session and makes Claude Code refuse /effort.
		},
	},
	{
		// https://platform.minimax.io/docs/api-reference/text-anthropic-api
		// Pay-as-you-go key from the Open Platform account, billed against the balance.
		id: "minimax-api",
		description: "MiniMax (API)",
		baseUrl: "https://api.minimax.io/anthropic",
		defaultModels: ["MiniMax-M4", "MiniMax-M3.1-Flash", "MiniMax-M3"],
		modelSpecs: MINIMAX_MODEL_SPECS,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://platform.moonshot.ai/docs/guide/agent-support#configure-environment-variables-1
		id: "moonshot",
		description: "Moonshot AI",
		baseUrl: "https://api.moonshot.ai/anthropic",
		defaultModels: [
			"kimi-k2.5",
			"kimi-k2-0905-preview",
			"kimi-k2-0711-preview",
			"kimi-k2-turbo-preview",
			"kimi-k2-thinking",
			"kimi-k2-thinking-turbo",
		],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://docs.nano-gpt.com/integrations/claude-code
		id: "nanogpt",
		description: "NanoGPT",
		baseUrl: "https://nano-gpt.com/api/v1",
		defaultModels: [],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://novita.ai/docs/guides/claude-code
		// https://novita.ai/docs/guides/llm-anthropic-compatibility#supported-models
		id: "novita",
		description: "Novita AI",
		baseUrl: "https://api.novita.ai/anthropic",
		defaultModels: [
			"deepseek/deepseek-v3.2",
			"deepseek/deepseek-v3.2-exp",
			"deepseek/deepseek-v3.1-terminus",
			"deepseek/deepseek-v3.1",
			"deepseek/deepseek-v3-0324",
			"minimax/minimax-m2.5",
			"minimax/minimax-m2.1",
			"minimax/minimax-m2",
			"moonshotai/kimi-k2.5",
			"moonshotai/kimi-k2-thinking",
			"moonshotai/kimi-k2-0905",
			"moonshotai/kimi-k2-instruct",
			"qwen/qwen3-coder-next",
			"qwen/qwen3-coder-480b-a35b-instruct",
			"qwen/qwen3-next-80b-a3b-instruct",
			"qwen/qwen3-next-80b-a3b-thinking",
			"qwen/qwen3-235b-a22b-thinking-2507",
			"zai-org/glm-5",
			"zai-org/glm-4.7",
			"zai-org/glm-4.6v",
			"zai-org/glm-4.6",
			"xiaomimimo/mimo-v2-flash",
		],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://opencode.ai/docs/zen/
		// Pay-as-you-go gateway. Claude Code appends /v1/messages to the base URL; the key
		// (opencode.ai console) is accepted both as Bearer and as x-api-key. The model list
		// comes from /inference/v1/models, filtered to the models served on the Messages API.
		id: "opencode",
		description: "OpenCode Zen",
		baseUrl: "https://opencode.ai/inference/anthropic",
		defaultModels: ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"],
		modelSpecs: {
			"claude-opus-5-5": { context: 1_000_000, maxOutput: 128_000 },
			"claude-sonnet-5-5": { context: 1_000_000, maxOutput: 128_000 },
			"claude-haiku-5-5": { context: 1_000_000, maxOutput: 128_000 },
		},
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://opencode.ai/docs/go/
		// Subscription plan with its own endpoint and catalog. Go rejects requests without a
		// session header; it accepts the X-Claude-Code-Session-Id that Claude Code sends.
		id: "opencode-go",
		description: "OpenCode Go",
		baseUrl: "https://opencode.ai/inference/go/anthropic",
		defaultModels: ["minimax-m4", "qwen4-max", "claude-haiku-5-5"],
		modelSpecs: {
			"minimax-m4": { context: 1_000_000 },
			"qwen4-max": { context: 1_000_000 },
			"claude-haiku-5-5": { context: 1_000_000, maxOutput: 128_000 },
		},
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://openrouter.ai/docs/guides/guides/claude-code-integration
		id: "openrouter",
		description: "OpenRouter",
		baseUrl: "https://openrouter.ai/api",
		defaultModels: [],
		env: {},
		configureEnv(env, apiKey, _model) {
			env["OPENROUTER_API_KEY"] = apiKey;
			env["ANTHROPIC_BASE_URL"] = this.baseUrl;
			env["ANTHROPIC_AUTH_TOKEN"] = apiKey;
			delete env["ANTHROPIC_API_KEY"];
		},
	},
	{
		// https://creator.poe.com/docs/external-applications/anthropic-compatible-api
		id: "poe",
		description: "Poe",
		baseUrl: "https://api.poe.com",
		defaultModels: [
			"claude-sonnet-4.5",
			"claude-opus-4.5",
			"claude-haiku-4.5",
			"claude-opus-4.1",
			"claude-sonnet-4",
			"claude-opus-4",
			"claude-sonnet-3.7",
			"claude-haiku-3.5",
			"claude-haiku-3",
		],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://docs.requesty.ai/integrations/claude-code
		id: "requesty",
		description: "Requesty",
		baseUrl: "https://router.requesty.ai",
		defaultModels: [],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://docs.z.ai/devpack/tool/claude#manual-configuration
		id: "zai",
		description: "Z.AI Coding Plan",
		// Coding Plan endpoint, distinct from the pay-as-you-go API (api.z.ai/api/paas/v4)
		baseUrl: "https://api.z.ai/api/anthropic",
		defaultModels: ["GLM-5.3", "GLM-5-Turbo", "GLM-4.7"],
		// Z.AI's /v1/models does not report context length. Sourced from the OpenRouter
		// model API (z-ai/*) and cross-checked against Z.AI's docs: GLM-5.3 and
		// GLM-5.3-Flash are documented at 1M context / 128K output, GLM-5 at 200K.
		modelSpecs: {
			"glm-5.3": { context: 1_048_576, maxOutput: 131_072 },
			"glm-5.3-flash": { context: 1_048_576, maxOutput: 131_072 },
			"glm-5.2": { context: 1_048_576, maxOutput: 131_072 },
			"glm-5.1": { context: 204_800, maxOutput: 131_072 },
			"glm-5": { context: 204_800, maxOutput: 128_000 },
			"glm-5-turbo": { context: 202_752, maxOutput: 131_072 },
			"glm-4.7": { context: 204_800, maxOutput: 131_072 },
			"glm-4.6": { context: 204_800, maxOutput: 16_384 },
			"glm-4.5": { context: 131_072, maxOutput: 98_304 },
			"glm-4.5-air": { context: 131_072, maxOutput: 98_304 },
		},
		env: {
			API_TIMEOUT_MS: "3000000",
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://docs.byteplus.com/en/docs/ModelArk/1928262
		id: "byteplus",
		description: "BytePlus ModelArk",
		baseUrl: "https://ark.ap-southeast.bytepluses.com/api/coding",
		defaultModels: [
			"ark-code-latest",
			"bytedance-seed-code",
			"glm-4.7",
			"kimi-k2-thinking",
			"kimi-k2.5",
			"gpt-oss-120b",
		],
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://docs.litellm.ai/docs/
		id: "litellm",
		description: "LiteLLM Proxy",
		baseUrl: "http://localhost:4000",
		defaultModels: [],
		defaultApiKey: "litellm",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://github.com/ggml-org/llama.cpp
		id: "llamacpp",
		description: "llama.cpp",
		baseUrl: "http://127.0.0.1:8080",
		defaultModels: [],
		defaultApiKey: "llamacpp",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
			API_TIMEOUT_MS: "600000",
		},
	},
	{
		// https://lmstudio.ai/docs/integrations/claude-code
		id: "lmstudio",
		description: "LM Studio",
		baseUrl: "http://localhost:1234",
		defaultModels: [],
		defaultApiKey: "lmstudio",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
			API_TIMEOUT_MS: "600000",
		},
	},
	{
		// https://ollama.com/blog/claude
		id: "ollama",
		description: "Ollama",
		baseUrl: "http://localhost:11434",
		defaultModels: [],
		defaultApiKey: "ollama",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
			API_TIMEOUT_MS: "600000",
		},
	},
	{
		// https://github.com/diegosouzapw/OmniRoute
		id: "omniroute",
		description: "OmniRoute",
		baseUrl: "http://localhost:20128/v1",
		defaultModels: [],
		defaultApiKey: "omniroute",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		// https://github.com/decolua/9router
		id: "9router",
		description: "9Router",
		baseUrl: "http://localhost:20128/v1",
		defaultModels: [],
		defaultApiKey: "9router",
		promptBaseUrl: true,
		env: {
			CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
		},
	},
	{
		id: "custom",
		description: "Custom Provider",
		nameKey: "templates.custom",
		baseUrl: "",
		defaultModels: [],
		defaultApiKey: "custom",
		promptBaseUrl: true,
		promptAuthVar: true,
		promptModel: true,
		promptModelsUrl: true,
		env: {},
	},
];

export function getTemplate(id: string): ProviderTemplate | undefined {
	return PROVIDER_TEMPLATES.find((t) => t.id === id);
}

export function getProviderBaseUrl(provider: ConfiguredProvider): string | undefined {
	return provider.baseUrl || getTemplate(provider.templateId)?.baseUrl;
}

/** Effective model list URL: the user override, or one derived from the base URL. */
export function getProviderModelsUrl(provider: ConfiguredProvider): string | undefined {
	if (provider.modelsUrl) return provider.modelsUrl;
	const base = getProviderBaseUrl(provider);
	return base ? defaultModelsUrl(base) : undefined;
}

export function getTemplateLabel(tmpl: ProviderTemplate, t: (key: string) => string): string {
	return tmpl.nameKey ? t(tmpl.nameKey) : tmpl.description;
}

function defaultEnvConfigurator(
	this: ProviderTemplate,
	env: Record<string, string>,
	apiKey: string,
	_model: string,
): void {
	env["ANTHROPIC_BASE_URL"] = this.baseUrl;
	env["ANTHROPIC_AUTH_TOKEN"] = apiKey;
	delete env["ANTHROPIC_API_KEY"];
}

/** Essential CLAUDE_CODE vars that must survive env cleanup (platform/shell requirements). */
const PRESERVED_CLAUDE_CODE_VARS = new Set([
	"CLAUDE_CODE_GIT_BASH_PATH", // Bash path on Windows
	"CLAUDE_CODE_SHELL", // Shell override
	"CLAUDE_CODE_TMPDIR", // Temp directory override
	"CLAUDE_CODE_MAX_CONTEXT_TOKENS", // Context window hint for third-party models
	"CLAUDE_CODE_AUTO_COMPACT_WINDOW", // Compaction budget, derived from the window below
]);

/** Remove all CLAUDECODE/CLAUDE_CODE env vars except essential ones. */
function cleanupClaudeCodeVars(env: Record<string, string>): void {
	for (const key of Object.keys(env)) {
		if (PRESERVED_CLAUDE_CODE_VARS.has(key)) continue;
		if (key.startsWith("CLAUDECODE") || key.startsWith("CLAUDE_CODE")) {
			delete env[key];
		}
	}
}

function cleanupAndApplyTemplateEnv(env: Record<string, string>, template: ProviderTemplate): void {
	// Apply template extra env vars
	for (const [key, value] of Object.entries(template.env)) {
		env[key] = value;
	}

	cleanupClaudeCodeVars(env);

	// Re-apply template env vars that start with CLAUDE_CODE (they take priority)
	for (const [key, value] of Object.entries(template.env)) {
		env[key] = value;
	}
}

/**
 * Strip every inherited var that would outrank or override subscription auth
 * (ANTHROPIC_AUTH_TOKEN/API_KEY win over CLAUDE_CODE_OAUTH_TOKEN) or pin a model.
 */
function clearProviderAuthAndModelVars(env: Record<string, string>): void {
	delete env["ANTHROPIC_API_KEY"];
	delete env["ANTHROPIC_AUTH_TOKEN"];
	delete env["ANTHROPIC_BASE_URL"];
	delete env["OPENROUTER_API_KEY"];
	delete env["CLAUDE_CONFIG_DIR"];
	delete env["ANTHROPIC_MODEL"];
	delete env["ANTHROPIC_SMALL_FAST_MODEL"];
	delete env["ANTHROPIC_DEFAULT_SONNET_MODEL"];
	delete env["ANTHROPIC_DEFAULT_OPUS_MODEL"];
	delete env["ANTHROPIC_DEFAULT_HAIKU_MODEL"];
	delete env["API_TIMEOUT_MS"];
	cleanupClaudeCodeVars(env);
}

/** True when Claude Code picks the model itself (no model selection, env vars or --model). */
export function usesNativeModels(provider: ConfiguredProvider): boolean {
	return provider.type === "oauth" || getTemplate(provider.templateId)?.nativeModels === true;
}

function setModelEnvVars(env: Record<string, string>, model: string): void {
	env["ANTHROPIC_MODEL"] = model;
	env["CLAUDE_CODE_SUBAGENT_MODEL"] = model;
	env["ANTHROPIC_DEFAULT_SONNET_MODEL"] = model;
	env["ANTHROPIC_DEFAULT_OPUS_MODEL"] = model;
	env["ANTHROPIC_DEFAULT_HAIKU_MODEL"] = model;
}

// Claude Code compacts at min(window, budget) minus its own ~33k headroom (reply
// reserve + buffer), so the budget is the full window — a fraction on top of that
// compacts far too early. Pinning it also keeps Claude Code's automatic sources
// from picking another value. It only accepts 100k..1M; outside that it is ignored.
const AUTO_COMPACT_MIN = 100_000;
const AUTO_COMPACT_MAX = 1_000_000;

export function buildClaudeEnv(
	provider: ConfiguredProvider,
	model: string,
	installationId?: string,
	contextWindowTokens?: number,
): Record<string, string> | null {
	const template = getTemplate(provider.templateId);
	if (!template) return null;

	const env: Record<string, string> = {};

	// Copy process.env (skip undefined values)
	for (const [key, value] of Object.entries(process.env)) {
		if (value !== undefined) {
			env[key] = value;
		}
	}

	if (provider.type === "oauth" || template.nativeModels) {
		// Subscription auth via CLAUDE_CODE_OAUTH_TOKEN: the OAuth login token (credentials live in
		// accounts/<id>) or a pasted `claude setup-token` token. Settings and history come from the
		// chosen installation dir.
		clearProviderAuthAndModelVars(env);

		// Set the token AFTER cleanup (cleanup removes CLAUDE_CODE_* vars)
		const token =
			provider.type === "oauth"
				? readOAuthCredentials(provider.id)?.accessToken
				: provider.apiKey.trim();
		if (token) {
			env["CLAUDE_CODE_OAUTH_TOKEN"] = token;
		}

		// OAuth accounts always pick a custom installation; setup-token may use Default (~/.claude/),
		// since CLAUDE_CODE_OAUTH_TOKEN outranks the /login credentials stored there.
		if (installationId && installationId !== DEFAULT_INSTALLATION_ID) {
			env["CLAUDE_CONFIG_DIR"] = getInstallationPath(installationId);
		}

		// Do NOT set model env vars — let Claude Code manage natively
		return env;
	}

	// Apply provider-specific or default env configuration
	const effectiveBaseUrl = provider.baseUrl || template.baseUrl;
	const templateWithUrl = { ...template, baseUrl: effectiveBaseUrl };
	const configurator: EnvConfigurator = template.configureEnv ?? defaultEnvConfigurator;
	configurator.call(templateWithUrl, env, provider.apiKey, model);

	if (provider.authVar === "ANTHROPIC_API_KEY") {
		env["ANTHROPIC_API_KEY"] = provider.apiKey;
		delete env["ANTHROPIC_AUTH_TOKEN"];
	}

	// Common: cleanup CLAUDE_CODE vars and re-apply template env
	cleanupAndApplyTemplateEnv(env, template);

	// Common: set model env vars (must come AFTER cleanup + re-apply)
	setModelEnvVars(env, model);

	// Claude Code defaults unknown models to a 200k context window; pass the real one when known.
	if (contextWindowTokens && contextWindowTokens > 0 && !env["CLAUDE_CODE_MAX_CONTEXT_TOKENS"]) {
		env["CLAUDE_CODE_MAX_CONTEXT_TOKENS"] = String(contextWindowTokens);
	}

	// Derive the compaction budget from the window instead of hardcoding it per template.
	if (contextWindowTokens && contextWindowTokens > 0 && !env["CLAUDE_CODE_AUTO_COMPACT_WINDOW"]) {
		const clamped = Math.min(AUTO_COMPACT_MAX, Math.max(AUTO_COMPACT_MIN, contextWindowTokens));
		env["CLAUDE_CODE_AUTO_COMPACT_WINDOW"] = String(clamped);
	}

	// Set installation dir for custom installations
	if (installationId && installationId !== DEFAULT_INSTALLATION_ID) {
		env["CLAUDE_CONFIG_DIR"] = getInstallationPath(installationId);
	} else {
		delete env["CLAUDE_CONFIG_DIR"];
	}

	return env;
}

export interface ModelWithSource {
	name: string;
	source: "default" | "user" | "api";
	meta?: ApiModelMeta;
}

export function getEffectiveModels(provider: ConfiguredProvider): string[] {
	if (usesNativeModels(provider)) return [];
	const template = getTemplate(provider.templateId);
	if (!template) return provider.models;
	const seen = new Set(provider.models);
	const extra = template.defaultModels.filter((m) => !seen.has(m));
	return [...provider.models, ...extra];
}

export function getModelSpec(
	templateId: string,
	model: string,
): { context: number; maxOutput?: number } | undefined {
	const specs = getTemplate(templateId)?.modelSpecs;
	if (!specs) return undefined;
	// Default lists use "GLM-5.3" while the API returns "glm-5.3".
	return specs[model.toLowerCase()];
}

/**
 * Single resolution point for a model context window.
 * The user override wins over the provider API and over the template table:
 * typing a number is a deliberate act, so nothing may overwrite it.
 */
export function resolveModelSpec(
	provider: ConfiguredProvider,
	model: string,
): { context: number; maxOutput?: number } | undefined {
	return provider.modelSpecs?.[model.toLowerCase()] ?? getModelSpec(provider.templateId, model);
}

export function getEffectiveModelsWithSource(provider: ConfiguredProvider): ModelWithSource[] {
	if (usesNativeModels(provider)) return [];
	const template = getTemplate(provider.templateId);
	const defaultSet = new Set(template?.defaultModels ?? []);
	const userSet = new Set(provider.models);

	const withSpec = (name: string, source: ModelWithSource["source"]): ModelWithSource => {
		const spec = resolveModelSpec(provider, name);
		if (!spec) return { name, source };
		return {
			name,
			source,
			meta: { id: name, context_length: spec.context, max_output_tokens: spec.maxOutput },
		};
	};

	const result: ModelWithSource[] = [];
	for (const m of provider.models) {
		result.push(withSpec(m, defaultSet.has(m) ? "default" : "user"));
	}
	if (template) {
		for (const m of template.defaultModels) {
			if (!userSet.has(m)) {
				result.push(withSpec(m, "default"));
			}
		}
	}
	return result;
}
