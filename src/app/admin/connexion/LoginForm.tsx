"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/admin";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-8 grid gap-4">
      <label className="field">
        E-mail
        <input className="input" type="email" name="email" autoComplete="username" required />
      </label>
      <label className="field">
        Mot de passe
        <input className="input" type="password" name="password" autoComplete="current-password" required />
      </label>
      <button className="btn btn-roi mt-2" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
      {state && !state.ok && (
        <p className="font-medium text-fuchsia" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
