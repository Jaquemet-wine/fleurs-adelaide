"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="text-4xl font-black">Un pétale s&apos;est coincé</h1>
      <p className="mt-4 text-lg text-gris">Une erreur est survenue. Réessayez dans un instant.</p>
      <button type="button" className="btn btn-roi mt-8" onClick={reset}>Réessayer</button>
    </div>
  );
}
