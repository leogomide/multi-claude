import { afterEach, describe, expect, test } from "vitest";
import { getTemplate } from "../providers.ts";
import type { ConfiguredProvider } from "../schema.ts";
import { fetchApiModels, hasApiKeyValidation, hasApiModelFetching } from "./api-models.ts";
import { fetchMiniMaxModels } from "./minimax.ts";

const BASE_URL = "https://api.minimax.io/anthropic";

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

// Shape documented for GET /anthropic/v1/models: no context window in the payload.
const listBody = {
	data: [
		{
			id: "MiniMax-M4",
			display_name: "MiniMax-M4",
			type: "model",
			created_at: "2026-11-28T06:48:50Z",
		},
		{
			id: "MiniMax-M3.1-Flash",
			display_name: "MiniMax-M3.1-Flash",
			type: "model",
			created_at: "2026-09-16T10:55:18Z",
		},
	],
	first_id: "MiniMax-M4",
	last_id: "MiniMax-M3.1-Flash",
	has_more: false,
};

// Body the live endpoint returns for a missing or wrong key (HTTP 401).
const authErrorBody = {
	type: "error",
	error: {
		type: "authentication_error",
		message:
			"login fail: Please carry the API secret key in the 'X-Api-Key' field of the request header",
	},
};

describe("minimax templates", () => {
	test("both share the endpoint; only the API one validates the key", () => {
		expect(getTemplate("minimax")?.baseUrl).toBe(BASE_URL);
		expect(getTemplate("minimax-api")?.baseUrl).toBe(BASE_URL);
		expect(hasApiModelFetching("minimax")).toBe(true);
		expect(hasApiModelFetching("minimax-api")).toBe(true);
		expect(hasApiKeyValidation("minimax")).toBe(false);
		expect(hasApiKeyValidation("minimax-api")).toBe(true);
	});
});

describe("fetchMiniMaxModels", () => {
	test("calls /v1/models with the X-Api-Key header", async () => {
		const calls = stubFetch(() => jsonResponse(listBody));
		const result = await fetchMiniMaxModels(`${BASE_URL}/`, "key-123");
		expect(calls[0]?.url).toBe(`${BASE_URL}/v1/models`);
		expect(calls[0]?.headers["X-Api-Key"]).toBe("key-123");
		expect(result).toEqual({
			ok: true,
			models: [
				{ id: "MiniMax-M3.1-Flash", name: "MiniMax-M3.1-Flash" },
				{ id: "MiniMax-M4", name: "MiniMax-M4" },
			],
		});
	});

	test("maps the 401 authentication_error to auth", async () => {
		stubFetch(() => jsonResponse(authErrorBody, 401));
		expect(await fetchMiniMaxModels(BASE_URL, "bad")).toEqual({ ok: false, error: "auth" });
	});

	test("reports network failures", async () => {
		globalThis.fetch = (async () => {
			throw new TypeError("fetch failed");
		}) as typeof fetch;
		expect(await fetchMiniMaxModels(BASE_URL, "k")).toEqual({ ok: false, error: "network" });
	});
});

describe("fetchApiModels for minimax", () => {
	test("fills the context window from the template table", async () => {
		stubFetch(() => jsonResponse(listBody));
		const provider: ConfiguredProvider = {
			id: "p-mm",
			name: "MiniMax",
			templateId: "minimax",
			type: "api",
			apiKey: "k",
			apiKeyValid: true,
			models: [],
		};
		const result = await fetchApiModels(provider);
		if (!result.ok) throw new Error("expected ok");
		expect(result.models.map((m) => m.context_length)).toEqual([1_000_000, 1_000_000]);
	});
});
