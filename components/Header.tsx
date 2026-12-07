
import Link from "next/link";
import { auth } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Header() {
  const session = await auth();
  const isLoggedIn = Boolean(session?.user?.id);

  return (
    <header className="sticky top-0 z-50 border-b border-[#e9e8e2] bg-[#faf9f6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link
          href={isLoggedIn ? "/dashboard" : "/"}
          className="text-2xl font-bold tracking-tight text-[#24352e]"
        >
          trip<span className="text-[#405b45]">mate.</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-[#65746a] md:flex">
          <Link href="/#features" className="transition hover:text-[#405b45]">
            Features
          </Link>

          <Link
            href="/#destinations"
            className="transition hover:text-[#405b45]"
          >
            Destinations
          </Link>

          <Link href="/#about" className="transition hover:text-[#405b45]">
            About
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full bg-[#526e57] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5944]"
              >
                Dashboard
              </Link>

              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-4 py-2 text-sm font-semibold transition hover:bg-[#eeeee7] sm:block"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#526e57] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5944]"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
