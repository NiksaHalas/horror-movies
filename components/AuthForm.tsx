"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, signUp, type AuthState } from "@/app/actions/auth";

const initial: AuthState = { error: null, message: null };

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const action = mode === "login" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initial);

  const isLogin = mode === "login";

  return (
    <div className="max-w-sm mx-auto mt-12 rounded-xl border border-border bg-card/70 p-7 backdrop-blur">
      <h1 className="font-creep text-4xl text-blood-bright text-center mb-1">
        {isLogin ? "Enter the Crypt" : "Sign in Blood"}
      </h1>
      <p className="text-center text-muted text-sm mb-6">
        {isLogin
          ? "Your taste in terror is waiting."
          : "Create an account to save your nightmares."}
      </p>

      <form action={formAction} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1">
            Email
          </label>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded border border-border bg-black/50 px-3 py-2 outline-none focus:border-blood-bright"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-muted mb-1">
            Password
          </label>
          <input
            name="password"
            type="password"
            required
            autoComplete={isLogin ? "current-password" : "new-password"}
            className="w-full rounded border border-border bg-black/50 px-3 py-2 outline-none focus:border-blood-bright"
          />
        </div>

        {state.error && (
          <p className="text-sm text-blood-bright">{state.error}</p>
        )}
        {state.message && (
          <p className="text-sm text-green-400">{state.message}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded bg-blood py-2.5 font-semibold text-bone hover:bg-blood-bright transition-colors disabled:opacity-50"
        >
          {pending ? "..." : isLogin ? "Enter" : "Join the cult"}
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-5">
        {isLogin ? "No soul here yet? " : "Already cursed? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="text-blood-bright hover:underline"
        >
          {isLogin ? "Join" : "Enter"}
        </Link>
      </p>
    </div>
  );
}
