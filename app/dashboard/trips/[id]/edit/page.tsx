import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import TripForm from "@/components/TripForm";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditTripPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf9f6] px-6 py-12 text-[#24352e]">
          <div className="mx-auto max-w-2xl">
            <p className="text-[#748078]">Loading trip...</p>
          </div>
        </main>
      }
    >
      <EditTripContent params={params} />
    </Suspense>
  );
}

async function EditTripContent({ params }: PageProps) {
  await connection();

  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const trip = await prisma.trip.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (!trip) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12 text-[#24352e]">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-[#526e57] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-8 rounded-3xl border border-[#e9e8e2] bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#405b45]">
            Your adventure
          </p>

          <h1 className="mt-3 text-3xl font-bold">Edit Trip</h1>

          <p className="mb-8 mt-3 text-[#748078]">
            Update your destination and travel dates.
          </p>

          <TripForm
            initialTrip={{
              id: trip.id,
              name: trip.name,
              destination: trip.destination,
              startDate: trip.startDate.toISOString(),
              endDate: trip.endDate.toISOString(),
            }}
          />
        </div>
      </div>
    </main>
  );
}
