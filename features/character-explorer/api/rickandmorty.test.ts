import {
  ApiError,
  extractIdFromUrl,
  getCharacterById,
  getCharacters,
  getEpisodesByIds,
} from "./rickandmorty";

function fakeResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe("extractIdFromUrl", () => {
  it("extracts the numeric id from a resource URL", () => {
    expect(extractIdFromUrl("https://rickandmortyapi.com/api/character/1")).toBe(1);
    expect(extractIdFromUrl("https://rickandmortyapi.com/api/episode/51")).toBe(51);
  });

  it("handles a trailing slash", () => {
    expect(extractIdFromUrl("https://rickandmortyapi.com/api/character/23/")).toBe(23);
  });

  it("returns NaN when there's no numeric id in the URL", () => {
    expect(extractIdFromUrl("https://rickandmortyapi.com/api/character")).toBeNaN();
  });
});

describe("getCharacters", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it("requests the given page without a name filter by default", async () => {
    const payload = { info: { count: 1, pages: 1, next: null, prev: null }, results: [] };
    (global.fetch as jest.Mock).mockResolvedValueOnce(fakeResponse(200, payload));

    await getCharacters(3);

    expect(global.fetch).toHaveBeenCalledWith("https://rickandmortyapi.com/api/character?page=3", { signal: undefined });
  });

  it("includes the name filter when provided", async () => {
    const payload = { info: { count: 1, pages: 1, next: null, prev: null }, results: [] };
    (global.fetch as jest.Mock).mockResolvedValueOnce(fakeResponse(200, payload));

    await getCharacters(1, "rick");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://rickandmortyapi.com/api/character?page=1&name=rick",
      { signal: undefined },
    );
  });

  it("returns an empty result set, not an error, when a search matches nothing (API 404s)", async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce(
      fakeResponse(404, { error: "There is nothing here" }),
    );

    const result = await getCharacters(1, "zzznonexistent");

    expect(result).toEqual({ info: { count: 0, pages: 0, next: null, prev: null }, results: [] });
  });

  it("propagates non-404 errors", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(fakeResponse(500, {}));

    await expect(getCharacters(1)).rejects.toThrow(ApiError);
  });
});

describe("fetchJson retry behavior on 429 (exercised via getCharacterById)", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("retries after a 429 and resolves once a later attempt succeeds", async () => {
    const character = { id: 1, name: "Rick Sanchez" };
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce(fakeResponse(429, {}))
      .mockResolvedValueOnce(fakeResponse(200, character));

    const promise = getCharacterById(1);
    await jest.advanceTimersByTimeAsync(1000);

    await expect(promise).resolves.toEqual(character);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("gives up after exhausting retries and throws an ApiError", async () => {
    (global.fetch as jest.Mock).mockResolvedValue(fakeResponse(429, {}));

    const promise = getCharacterById(1);
    promise.catch(() => {});
    await jest.advanceTimersByTimeAsync(5000);

    await expect(promise).rejects.toThrow(ApiError);
    // initial attempt + 2 retries = 3 calls
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });
});

describe("getEpisodesByIds", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it("returns an empty array without fetching when given no ids", async () => {
    const result = await getEpisodesByIds([]);

    expect(result).toEqual([]);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("wraps a single-episode response (the API returns an object, not an array) into an array", async () => {
    const episode = { id: 1, name: "Pilot" };
    (global.fetch as jest.Mock).mockResolvedValueOnce(fakeResponse(200, episode));

    const result = await getEpisodesByIds([1]);

    expect(result).toEqual([episode]);
  });

  it("dedupes ids and returns a multi-episode response as-is", async () => {
    const episodes = [{ id: 1 }, { id: 2 }];
    (global.fetch as jest.Mock).mockResolvedValueOnce(fakeResponse(200, episodes));

    const result = await getEpisodesByIds([1, 2, 1]);

    expect(result).toEqual(episodes);
    expect(global.fetch).toHaveBeenCalledWith("https://rickandmortyapi.com/api/episode/1,2", { signal: undefined });
  });
});
