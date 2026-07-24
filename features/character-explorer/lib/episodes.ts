import type { Episode } from "@/features/character-explorer/types";

export interface EpisodeGroups {
  only1: Episode[];
  shared: Episode[];
  only2: Episode[];
}

function byEpisodeCode(a: Episode, b: Episode): number {
  return a.episode.localeCompare(b.episode);
}

/**
 * Splits episodes into three groups relative to two characters' episode-id sets:
 * exclusive to character 1, shared by both, and exclusive to character 2.
 */
export function computeEpisodeGroups(
  characterOneEpisodeIds: number[],
  characterTwoEpisodeIds: number[],
  episodes: Episode[],
): EpisodeGroups {
  const idsOne = new Set(characterOneEpisodeIds);
  const idsTwo = new Set(characterTwoEpisodeIds);

  const only1: Episode[] = [];
  const shared: Episode[] = [];
  const only2: Episode[] = [];

  for (const episode of episodes) {
    const inOne = idsOne.has(episode.id);
    const inTwo = idsTwo.has(episode.id);

    if (inOne && inTwo) shared.push(episode);
    else if (inOne) only1.push(episode);
    else if (inTwo) only2.push(episode);
  }

  return {
    only1: only1.sort(byEpisodeCode),
    shared: shared.sort(byEpisodeCode),
    only2: only2.sort(byEpisodeCode),
  };
}
