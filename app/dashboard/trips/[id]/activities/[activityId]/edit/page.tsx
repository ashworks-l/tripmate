import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import ActivityForm from "@/components/ActivityForm";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

type EditActivityPageProps = {
  params: Promise<{
    id: string;
    activityId: string;
  }>;
};

export default function EditActivityPage({
  params,
}: EditActivityPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
          <div className="mx-auto max-w-2xl">
            <p className="text-sm text-[#737b70]">
              Loading activity...
            </p>
          </div>
        </main>
      }
    >
      <EditActivityContent params={params} />
    </Suspense>
  );
}

async function EditActivityContent({
  params,
}: EditActivityPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id, activityId } = await params;

  // Verify that the trip belongs to the logged-in user.
  const trip = await prisma.trip.findFirst({
    where: {
      id,
      userId: session.user.id,
    },
  });

  if (!trip) {
    notFound();
  }

  // Verify that the activity belongs to this trip.
  const activity = await prisma.activity.findFirst({
    where: {
      id: activityId,
      tripId: trip.id,
    },
  });

  if (!activity) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/dashboard/trips/${id}`}
          className="mb-8 inline-block text-sm font-medium text-[#526e57] hover:underline"
        >
          Back to trip
        </Link>

        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#526e57]">
            TripMate
          </p>

          <h1 className="text-3xl font-bold text-[#263b2b]">
            Edit activity
          </h1>

          <p className="mt-2 text-[#737b70]">
            Update the details of your travel activity.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5e7df] bg-white p-6 shadow-sm sm:p-8">
          <ActivityForm
            tripId={trip.id}
            initialActivity={{
              id: activity.id,
              title: activity.title,
              description: activity.description,
              location: activity.location,
              scheduledAt: activity.scheduledAt
                ? activity.scheduledAt.toISOString().slice(0, 16)
                : "",
            }}
          />
        </div>
      </div>
    </main>
  );
}
