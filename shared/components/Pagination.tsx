interface PaginationProps {
  page: number;
  totalPages: number;
  isPending: boolean;
  isInitialLoad: boolean;
  onPrev: () => void;
  onNext: () => void;
  label: string;
}

export function Pagination({
  page,
  totalPages,
  isPending,
  isInitialLoad,
  onPrev,
  onNext,
  label,
}: PaginationProps) {
  const buttonClass =
    "rounded-md border border-zinc-300 px-3 py-1.5 font-medium hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:border-zinc-700 dark:hover:bg-zinc-800 dark:disabled:hover:bg-transparent";

  return (
    <nav
      aria-label={label}
      className="flex shrink-0 items-center justify-between text-sm text-zinc-600 dark:text-zinc-400"
    >
      {page > 1 ? (
        <button
          type="button"
          onClick={onPrev}
          disabled={isPending}
          title={isPending ? "Esperando la página anterior…" : undefined}
          className={buttonClass}
        >
          ← Anterior
        </button>
      ) : (
        <span />
      )}
      <span className="flex items-center gap-1.5">
        Página {page} de {totalPages || 1}
        {isPending && !isInitialLoad && (
          <span
            aria-hidden="true"
            className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
      </span>
      {page < totalPages ? (
        <button
          type="button"
          onClick={onNext}
          disabled={isPending}
          title={isPending ? "Esperando la página siguiente…" : undefined}
          className={buttonClass}
        >
          Siguiente →
        </button>
      ) : (
        <span />
      )}
    </nav>
  );
}
