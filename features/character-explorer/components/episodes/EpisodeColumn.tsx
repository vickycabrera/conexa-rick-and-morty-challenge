import type { Episode } from "@/features/character-explorer/types";

interface EpisodeColumnProps {
  title: string;
  episodes: Episode[];
  accentClassName: string;
}

export function EpisodeColumn({ title, episodes, accentClassName }: EpisodeColumnProps) {
  return (
    <div className="flex max-h-80 flex-col overflow-hidden rounded-xl border border-zinc-200 lg:h-full lg:max-h-none dark:border-zinc-700">
      <h3 className={`shrink-0 border-b px-4 py-2 text-sm font-bold text-white ${accentClassName}`}>
        {title}
        <span className="ml-2 font-normal opacity-80">({episodes.length})</span>
      </h3>
      <ul className="flex min-h-0 flex-1 flex-col divide-y divide-zinc-100 overflow-y-auto text-sm dark:divide-zinc-800">
        {episodes.length === 0 && (
          <li className="p-4 text-center text-zinc-400 dark:text-zinc-500">Sin episodios</li>
        )}
        {episodes.map((episode) => (
          <li
            key={episode.id}
            className="flex flex-col gap-0.5 p-3 text-zinc-700 dark:text-zinc-300"
          >
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {episode.episode} - {episode.name}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{episode.air_date}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
