import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { Bloom } from "@/components/Deco";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-roi p-4">
      <div className="card-pop relative w-full max-w-md rounded-[40px] bg-creme p-8 sm:p-10">
        <Bloom className="absolute -top-10 -right-10 h-24 w-24" color="#FFC21A" center="#E0218A" />
        <h1 className="text-3xl font-black">Espace Elisabeth</h1>
        <p className="mt-2 text-gris">Commandes, demandes et catalogue.</p>
        <LoginForm />
      </div>
    </main>
  );
}
