import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import TripForm from "@/components/TripForm";

export const instant = false;

export default async function NewTripPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24352e]">
      <header className="border-b border-[#e9e8e2] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold">
            trip<span className="text-[#405b45]">mate.</span>
          </Link>

          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[#526e57] hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-12 md:py-16">
        <p className="text-sm font-semibold uppercase tracking-widest text-[#405b45]">
          Start your next adventure
        </p>

        <h1 className="mt-3 text-4xl font-bold">
          Create a new trip
        </h1>

        <p className="mt-4 leading-7 text-[#748078]">
          Add your destination and travel dates to start organizing your trip.
        </p>

        <section className="mt-9 rounded-3xl border border-[#e9e8e2] bg-white p-6 shadow-sm md:p-8">
          <TripForm />
        </section>
      </div>
    </main>
  );
}
