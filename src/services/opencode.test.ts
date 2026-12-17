import { afterEach, describe, expect, test } from "vitest";
import { buildClaudeEnv, getTemplate } from "../providers.ts";
import type { ConfiguredProvider } from "../schema.ts";
import { fetchApiModels, hasApiKeyValidation, hasApiModelFetching } from "./api-models.ts";
import { fetchOpenCodeModels, openCodeModelsUrl } from "./opencode.ts";

const ZEN_BASE = "https://opencode.ai/inference/anthropic";
const GO_BASE = "https://opencode.ai/inference/go/anthropic";

const realFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = realFetch;
});

const stubFetch = (handler: (url: string) => Response) => {
	const calls: Array<{ url: string; headers: Record<string, string> }> = [];
	globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
		const url = String(input);
		calls.push({ url, headers: (init?.headers ?? {}) as Record<string, string> });
		return handler(url);
	}) as typeof fetch;
	return calls;
};

const jsonResponse = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

// Trimmed entries from the live GET /inference/v1/models.
const listBody = {
	object: "list",
	data: [
		{
			id: "claude-sonnet-5-5",
			name: "Claude Sonnet 5.5",
			type: "chat",
			modalities: { input: ["text", "image/jpeg", "image/png", "application/pdf"] },
			limit: { context: 1_000_000, output: 128_000 },
			cost: { text: { input: { price: 2 }, output: { price: 10 } } },
			api: { messages: { base_url: "https://opencode.ai/inference/anthropic/v1" } },
		},
		{
			// OpenAI Responses only: Claude Code cannot talk to it.
			id: "gpt-5.5",
			name: "GPT-5.5",
			type: "chat",
			limit: { context: 1_050_000, output: 128_000 },
			api: { responses: { base_url: "https://opencode.ai/inference/openai/v1" } },
		},
		{
			// Free models are chat-completions only.
			id: "big-pickle",
			name: "Big Pickle",
			type: "chat",
			api: { "chat-completions": { base_url: "https://opencode.ai/inference/openai/v1" } },
		},
		{
			id: "qwen3.8-flash",
			name: "Qwen3.8 Flash",
			type: "chat",
			modalities: { input: ["text"] },
			limit: { context: 1_000_000 },
			cost: { text: { input: { price: 0.15 }, output: { price: 0.47 } } },
			api: { messages: { base_url: "https://opencode.ai/inference/anthropic/v1" } },
		},
	],
};

describe("opencode templates", () => {
	test("Zen and Go have their own endpoints, both fetch models and validate the key", () => {
		expect(getTemplate("opencode")?.baseUrl).toBe(ZEN_BASE);
		expect(getTemplate("opencode-go")?.baseUrl).toBe(GO_BASE);
		for (const id of ["opencode", "opencode-go"]) {
			expect(hasApiModelFetching(id)).toBe(true);
			expect(hasApiKeyValidation(id)).toBe(true);
		}
	});

	test("Claude Code gets the base URL and the key as ANTHROPIC_AUTH_TOKEN", () => {
		const provider: ConfiguredProvider = {
			id: "p1",
			name: "OpenCode",
			templateId: "opencode",
			type: "api",
			apiKey: "oc-key",
			apiKeyValid: true,
			models: [],
		};
		const env = buildClaudeEnv(provider, "claude-sonnet-5-5");
		expect(env?.["ANTHROPIC_BASE_URL"]).toBe(ZEN_BASE);
		expect(env?.["ANTHROPIC_AUTH_TOKEN"]).toBe("oc-key");
		expect(env?.["ANTHROPIC_API_KEY"]).toBeUndefined();
		expect(env?.["ANTHROPIC_MODEL"]).toBe("claude-sonnet-5-5");
	});
});

describe("openCodeModelsUrl", () => {
	test("maps the Anthropic base URL to the product catalog", () => {
		expect(openCodeModelsUrl(ZEN_BASE)).toBe("https://opencode.ai/inference/v1/models");
		expect(openCodeModelsUrl(`${GO_BASE}/`)).toBe("https://opencode.ai/inference/go/v1/models");
		expect(openCodeModelsUrl(`${ZEN_BASE}/v1`)).toBe("https://opencode.ai/inference/v1/models");
	});
});

describe("fetchOpenCodeModels", () => {
	test("keeps only Messages API models and maps context, pricing and modalities", async () => {
		const calls = stubFetch(() => jsonResponse(listBody));
		const result = await fetchOpenCodeModels(ZEN_BASE, "oc-key");
		expect(calls[0]?.url).toBe("https://opencode.ai/inference/v1/models");
		expect(calls[0]?.headers["Authorization"]).toBe("Bearer oc-key");
		expect(result).toEqual({
			ok: true,
			models: [
				{
					id: "claude-sonnet-5-5",
					name: "Claude Sonnet 5.5",
					context_length: 1_000_000,
					max_output_tokens: 128_000,
					pricing: { prompt: String(2 / 1_000_000), completion: String(10 / 1_000_000) },
					input_modalities: ["text", "image", "pdf"],
				},
				{
					id: "qwen3.8-flash",
					name: "Qwen3.8 Flash",
					context_length: 1_000_000,
					max_output_tokens: undefined,
					pricing: { prompt: String(0.15 / 1_000_000), completion: String(0.47 / 1_000_000) },
					input_modalities: ["text"],
				},
			],
		});
	});

	test("a wrong key is an auth error", async () => {
		stubFetch(() =>
			jsonResponse(
				{ type: "error", error: { type: "authentication_error", message: "Invalid credential" } },
				401,
			),
		);
		expect(await fetchOpenCodeModels(ZEN_BASE, "bad")).toEqual({ ok: false, error: "auth" });
	});

	test("a network failure is reported as such", async () => {
		globalThis.fetch = (async () => {
			throw new TypeError("fetch failed");
		}) as typeof fetch;
		expect(await fetchOpenCodeModels(GO_BASE, "k")).toEqual({ ok: false, error: "network" });
	});

	test("fetchApiModels routes the Go provider to the Go catalog", async () => {
		const calls = stubFetch(() => jsonResponse(listBody));
		const provider: ConfiguredProvider = {
			id: "p2",
			name: "Go",
			templateId: "opencode-go",
			type: "api",
			apiKey: "k",
			apiKeyValid: true,
			models: [],
		};
		const result = await fetchApiModels(provider);
		expect(calls[0]?.url).toBe("https://opencode.ai/inference/go/v1/models");
		expect(result.ok).toBe(true);
	});
});
