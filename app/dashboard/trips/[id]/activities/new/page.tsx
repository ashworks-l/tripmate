
import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import ActivityForm from "@/components/ActivityForm";

type NewActivityPageProps = {
  params: Promise<{ id: string }>;
};

export default function NewActivityPage({
  params,
}: NewActivityPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-sm text-[#737b70]">
              Loading activity form...
            </p>
          </div>
        </main>
      }
    >
      <NewActivityContent params={params} />
    </Suspense>
  );
}

async function NewActivityContent({
  params,
}: NewActivityPageProps) {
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
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/dashboard/trips/${trip.id}`}
          className="mb-8 inline-block text-sm font-medium text-[#526e57] hover:underline"
        >
          Back to trip
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#526e57]">
            TripMate
          </p>

          <h1 className="text-3xl font-bold text-[#263b2b]">
            Add an activity
          </h1>

          <p className="mt-2 text-[#737b70]">
            Add a new experience to your travel itinerary.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5e7df] bg-white p-6 shadow-sm sm:p-8">
          <ActivityForm tripId={trip.id} />
        </div>
      </div>
    </main>
  );
}

