import type {
  Character,
  CharacterListResponse,
  Episode,
} from "@/features/character-explorer/types";

const BASE_URL = "https://rickandmortyapi.com/api";

// The public Rick and Morty API rate-limits aggressively (429) under bursts of
// traffic. Retrying a couple of times with backoff smooths over those
// transient spikes instead of surfacing an error on every 429. This runs in
// the browser now (CSR), so React Query's own cache is what protects against
// repeat fetches within a session - there's no shared server-side cache
// across users anymore, that trade-off is documented in the README.
const MAX_RATE_LIMIT_RETRIES = 2;
const RATE_LIMIT_RETRY_DELAY_MS = 500;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson<T>(url: string): Promise<T> {
  for (let attempt = 0; attempt <= MAX_RATE_LIMIT_RETRIES; attempt++) {
    const response = await fetch(url);

    if (response.ok) {
      return response.json() as Promise<T>;
    }

    const isRateLimited = response.status === 429;
    const hasRetriesLeft = attempt < MAX_RATE_LIMIT_RETRIES;

    if (isRateLimited && hasRetriesLeft) {
      await sleep(RATE_LIMIT_RETRY_DELAY_MS * (attempt + 1));
      continue;
    }

    throw new ApiError(
      response.status,
      `Rick and Morty API request failed (${response.status}): ${url}`,
    );
  }

  throw new ApiError(0, `Rick and Morty API request failed: ${url}`);
}

export function extractIdFromUrl(url: string): number {
  const match = url.match(/\/(\d+)\/?$/);
  return match ? Number(match[1]) : NaN;
}

const EMPTY_CHARACTER_LIST: CharacterListResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

export async function getCharacters(page: number, name?: string): Promise<CharacterListResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (name) params.set("name", name);

  try {
    return await fetchJson<CharacterListResponse>(`${BASE_URL}/character?${params.toString()}`);
  } catch (error) {
    // The API responds 404 (not an empty 200) when a name filter matches
    // nothing - that's a valid "no results" state, not a real error.
    if (error instanceof ApiError && error.status === 404) {
      return EMPTY_CHARACTER_LIST;
    }
    throw error;
  }
}

export async function getCharacterById(id: number): Promise<Character> {
  return fetchJson<Character>(`${BASE_URL}/character/${id}`);
}

export async function getEpisodesByIds(ids: number[]): Promise<Episode[]> {
  if (ids.length === 0) return [];

  const uniqueIds = Array.from(new Set(ids));
  const result = await fetchJson<Episode | Episode[]>(`${BASE_URL}/episode/${uniqueIds.join(",")}`);

  return Array.isArray(result) ? result : [result];
}
