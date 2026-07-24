import { cn } from "@/shared/lib/utils";
import type { CharacterStatus } from "@/features/character-explorer/types";

const STATUS_COLOR: Record<CharacterStatus, string> = {
  Alive: "bg-emerald-500",
  Dead: "bg-red-500",
  unknown: "bg-zinc-400",
};

interface StatusDotProps {
  status: CharacterStatus;
}

export function StatusDot({ status }: StatusDotProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", STATUS_COLOR[status])}
    />
  );
}
