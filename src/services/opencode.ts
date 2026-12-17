import type { ApiFetchResult, ApiKeyValidation, ApiModelMeta } from "./api-models.ts";

// https://opencode.ai/docs/zen/ and https://opencode.ai/docs/go/
// One catalog per product: Zen at /inference/v1/models, Go at /inference/go/v1/models.
// Each entry says which wire formats serve it (`api`); Claude Code only speaks the
// Anthropic Messages format, so only entries with `api.messages` are usable.
interface OpenCodeModelRaw {
	id: string;
	name?: string;
	type?: string;
	modalities?: { input?: string[] };
	limit?: { context?: number; output?: number };
	cost?: { text?: { input?: { price?: number }; output?: { price?: number } } };
	api?: Record<string, unknown>;
}

interface OpenCodeModelsResponse {
	data?: OpenCodeModelRaw[];
}

/**
 * Catalog URL for an Anthropic base URL: ".../inference/anthropic" -> ".../inference/v1/models".
 * The /anthropic/v1/models variant exists too, but it lists every model (OpenAI-only ones
 * included) without context window or pricing.
 */
export function openCodeModelsUrl(baseUrl: string): string {
	const root = baseUrl.replace(/\/+$/, "").replace(/\/anthropic(\/v1)?$/, "");
	return `${root}/v1/models`;
}

/** "image/png", "image/webp" -> "image"; "application/pdf" -> "pdf". */
function mapModalities(input: string[] | undefined): string[] | undefined {
	if (!input?.length) return undefined;
	const mapped = input.map((m) => {
		if (m.startsWith("image/")) return "image";
		if (m === "application/pdf") return "pdf";
		return m;
	});
	return [...new Set(mapped)];
}

/** The catalog prices in USD per 1M tokens; ApiModelMeta stores USD per token. */
function perToken(pricePerMillion: number | undefined): string | undefined {
	return typeof pricePerMillion === "number" ? String(pricePerMillion / 1_000_000) : undefined;
}

function mapOpenCodeModel(m: OpenCodeModelRaw): ApiModelMeta {
	const prompt = perToken(m.cost?.text?.input?.price);
	const completion = perToken(m.cost?.text?.output?.price);
	return {
		id: m.id,
		name: m.name ?? m.id,
		context_length: m.limit?.context || undefined,
		max_output_tokens: m.limit?.output || undefined,
		pricing: prompt && completion ? { prompt, completion } : undefined,
		input_modalities: mapModalities(m.modalities?.input),
	};
}

export async function fetchOpenCodeModels(
	baseUrl: string,
	apiKey: string,
): Promise<ApiFetchResult> {
	try {
		// The catalog is public, but a key that is sent gets checked (401 when wrong),
		// which is what makes this call double as key validation.
		const response = await fetch(openCodeModelsUrl(baseUrl), {
			headers: { Authorization: `Bearer ${apiKey}` },
		});

		if (response.status === 401 || response.status === 403) {
			return { ok: false, error: "auth" };
		}

		const json = (await response.json().catch(() => null)) as OpenCodeModelsResponse | null;
		if (!response.ok || !json || !Array.isArray(json.data)) {
			return { ok: false, error: "unknown" };
		}

		const models = json.data
			.filter((m) => m.api?.messages !== undefined && (m.type ?? "chat") === "chat")
			.map(mapOpenCodeModel);
		models.sort((a, b) => a.id.localeCompare(b.id));
		return { ok: true, models };
	} catch {
		return { ok: false, error: "network" };
	}
}

export async function validateOpenCodeApiKey(
	baseUrl: string,
	apiKey: string,
): Promise<ApiKeyValidation> {
	const result = await fetchOpenCodeModels(baseUrl, apiKey);
	return result.ok ? { valid: true } : { valid: false, error: result.error };
}
