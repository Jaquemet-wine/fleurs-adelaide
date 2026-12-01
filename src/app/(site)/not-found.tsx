import Link from "next/link";
import { Bloom } from "@/components/Deco";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <Bloom className="mx-auto h-28 w-28 rotate-12" color="#1F3BB3" center="#FFC21A" />
      <h1 className="mt-6 text-5xl font-black">Oups, page fanée</h1>
      <p className="mt-4 text-lg text-gris">Cette page n&apos;existe pas (ou plus). Les fleurs, elles, sont toujours là.</p>
      <Link href="/" className="btn btn-roi mt-8">Retour à l&apos;accueil</Link>
    </div>
  );
}
