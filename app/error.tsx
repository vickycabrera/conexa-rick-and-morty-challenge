"use client";

import { useEffect } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Algo salió mal</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Ocurrió un error inesperado. Los errores de carga de personajes o episodios puntuales ya se
        manejan dentro de cada sección — esta pantalla es para lo verdaderamente inesperado.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
      >
        Reintentar
      </button>
    </div>
  );
}
