export function StatusSteps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]" aria-label="Avancement">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3 sm:flex-col sm:items-start" aria-current={i === current ? "step" : undefined}>
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-encre font-bold ${
              i < current ? "bg-feuille text-white" : i === current ? "bg-soleil" : "bg-white text-gris"
            }`}
          >
            {i < current ? "✓" : i + 1}
          </span>
          <span className={`font-medium ${i > current ? "text-gris" : ""}`}>{s}</span>
        </li>
      ))}
    </ol>
  );
}
