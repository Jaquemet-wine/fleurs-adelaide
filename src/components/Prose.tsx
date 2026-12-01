export function Prose({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-black sm:text-5xl">{title}</h1>
      <p className="mt-4 rounded-2xl border-2 border-dashed border-orange bg-orange-light p-4 text-sm">
        Modèle à compléter et à faire relire : les éléments entre crochets sont à remplacer par les informations réelles de l&apos;entreprise.
      </p>
      <div className="mt-8 grid gap-4 text-lg leading-relaxed [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:ml-6 [&_li]:list-disc">{children}</div>
    </div>
  );
}
