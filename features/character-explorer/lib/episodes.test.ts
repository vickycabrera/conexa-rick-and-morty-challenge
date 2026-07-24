import { computeEpisodeGroups } from "./episodes";
import type { Episode } from "@/features/character-explorer/types";

function makeEpisode(id: number, code: string): Episode {
  return {
    id,
    name: `Episode ${id}`,
    air_date: "January 1, 2020",
    episode: code,
    characters: [],
  };
}

describe("computeEpisodeGroups", () => {
  const ep1 = makeEpisode(1, "S01E01");
  const ep2 = makeEpisode(2, "S01E02");
  const ep3 = makeEpisode(3, "S01E03");

  it("splits episodes with no overlap into only1/only2, with an empty shared group", () => {
    const result = computeEpisodeGroups([1], [2], [ep1, ep2]);

    expect(result.only1).toEqual([ep1]);
    expect(result.only2).toEqual([ep2]);
    expect(result.shared).toEqual([]);
  });

  it("puts every episode into shared when both characters appear in all of them", () => {
    const result = computeEpisodeGroups([1, 2], [1, 2], [ep1, ep2]);

    expect(result.shared).toEqual([ep1, ep2]);
    expect(result.only1).toEqual([]);
    expect(result.only2).toEqual([]);
  });

  it("handles a partial overlap across all three groups", () => {
    const result = computeEpisodeGroups([1, 2], [2, 3], [ep1, ep2, ep3]);

    expect(result.only1).toEqual([ep1]);
    expect(result.shared).toEqual([ep2]);
    expect(result.only2).toEqual([ep3]);
  });

  it("returns empty groups when there are no episode ids or episodes at all", () => {
    const result = computeEpisodeGroups([], [], []);

    expect(result).toEqual({ only1: [], shared: [], only2: [] });
  });

  it("sorts each group by episode code", () => {
    const s2e1 = makeEpisode(12, "S02E01");
    const s1e2 = makeEpisode(2, "S01E02");

    const result = computeEpisodeGroups([12, 2], [12, 2], [s2e1, s1e2]);

    expect(result.shared.map((e) => e.episode)).toEqual(["S01E02", "S02E01"]);
  });
});
