import type {
	ApiFetchResult,
	ApiKeyValidation,
	ApiModelError,
	ApiModelMeta,
} from "./api-models.ts";

// https://platform.minimax.io/docs/api-reference/models/anthropic/list-models
// The list has no context window or output cap: those come from the template's modelSpecs.
interface MiniMaxModelRaw {
	id: string;
	display_name?: string;
}

interface MiniMaxModelsResponse {
	data?: MiniMaxModelRaw[];
	error?: { type?: string; message?: string };
}

function minimaxHeaders(apiKey: string): Record<string, string> {
	return {
		// The Anthropic-compat endpoint rejects requests without X-Api-Key.
		"X-Api-Key": apiKey,
		Authorization: `Bearer ${apiKey}`,
		"anthropic-version": "2023-06-01",
	};
}

function classifyError(status: number, type: string | undefined): ApiModelError {
	if (status === 401 || status === 403 || type === "authentication_error") return "auth";
	return "unknown";
}

export async function fetchMiniMaxModels(baseUrl: string, apiKey: string): Promise<ApiFetchResult> {
	try {
		const url = `${baseUrl.replace(/\/+$/, "")}/v1/models`;
		const response = await fetch(url, { headers: minimaxHeaders(apiKey) });
		const json = (await response.json().catch(() => null)) as MiniMaxModelsResponse | null;

		if (!response.ok || !json || !Array.isArray(json.data)) {
			return { ok: false, error: classifyError(response.status, json?.error?.type) };
		}

		const models = json.data.map((m): ApiModelMeta => ({ id: m.id, name: m.display_name ?? m.id }));
		models.sort((a, b) => a.id.localeCompare(b.id));
		return { ok: true, models };
	} catch {
		return { ok: false, error: "network" };
	}
}

export async function validateMiniMaxApiKey(
	baseUrl: string,
	apiKey: string,
): Promise<ApiKeyValidation> {
	const result = await fetchMiniMaxModels(baseUrl, apiKey);
	return result.ok ? { valid: true } : { valid: false, error: result.error };
}
