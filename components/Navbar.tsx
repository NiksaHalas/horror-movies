import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="relative z-20 border-b border-border bg-black/40 backdrop-blur">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="font-creep text-3xl tracking-wide text-blood-bright flicker"
        >
          THE CRYPT
        </Link>

        <div className="flex items-center gap-5 text-sm">
          <Link href="/" className="hover:text-blood-bright transition-colors">
            Browse
          </Link>
          {user && (
            <Link
              href="/watchlist"
              className="hover:text-blood-bright transition-colors"
            >
              My Crypt
            </Link>
          )}

          {user ? (
            <form action={signOut}>
              <span className="hidden sm:inline text-muted mr-3">
                {user.email}
              </span>
              <button
                type="submit"
                className="px-3 py-1.5 rounded border border-border hover:border-blood-bright hover:text-blood-bright transition-colors"
              >
                Leave
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="hover:text-blood-bright transition-colors">
                Enter
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded bg-blood text-bone hover:bg-blood-bright transition-colors"
              >
                Join
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
