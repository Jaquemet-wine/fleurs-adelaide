import Link from "next/link";

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-black sm:text-4xl">{children}</h1>
      {action}
    </div>
  );
}

const TONES: Record<string, string> = {
  envoyee: "bg-fuchsia text-white",
  en_etude: "bg-orange text-encre",
  prix_confirme: "bg-soleil text-encre",
  en_attente_paiement: "bg-soleil text-encre",
  a_payer_sur_place: "bg-roi-light text-encre",
  payee: "bg-feuille text-white",
  prete: "bg-violet text-white",
  retiree: "bg-gray-200 text-encre",
  annulee: "bg-gray-300 text-encre line-through",
  nouveau: "bg-fuchsia text-white",
  en_cours: "bg-soleil text-encre",
  traite: "bg-feuille text-white",
  archive: "bg-gray-200 text-encre",
};

export function Badge({ status, label }: { status: string; label: string }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${TONES[status] ?? "bg-gray-200"}`}>{label}</span>;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-[24px] border-2 border-encre bg-white p-5 ${className}`}>{children}</div>;
}

export function Filters({ base, current, options }: { base: string; current?: string; options: { value: string; label: string }[] }) {
  return (
    <nav aria-label="Filtres" className="mb-6 flex flex-wrap gap-2">
      <Link href={base} className="chip" aria-current={!current ? "page" : undefined} style={!current ? { background: "#1B1A3A", color: "#fff" } : undefined}>
        Tout
      </Link>
      {options.map((o) => (
        <Link
          key={o.value}
          href={`${base}?statut=${o.value}`}
          className="chip"
          aria-current={current === o.value ? "page" : undefined}
          style={current === o.value ? { background: "#1B1A3A", color: "#fff" } : undefined}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  );
}
