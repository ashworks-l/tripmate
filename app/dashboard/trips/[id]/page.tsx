import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import DeleteActivityButton from "@/components/DeleteActivityButton";

type TripDetailPageProps = {
  params: Promise<{ id: string }>;
};

function TripDetailLoading() {
  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 h-5 w-40 animate-pulse rounded bg-[#e5e7df]" />
        <div className="mb-10 h-64 animate-pulse rounded-3xl bg-[#e5e7df]" />
        <div className="h-40 animate-pulse rounded-2xl bg-[#e5e7df]" />
      </div>
    </main>
  );
}

export default function TripDetailPage({
  params,
}: TripDetailPageProps) {
  return (
    <Suspense fallback={<TripDetailLoading />}>
      <TripDetailContent params={params} />
    </Suspense>
  );
}

async function TripDetailContent({
  params,
}: TripDetailPageProps) {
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
    include: {
      activities: {
        orderBy: {
          scheduledAt: "asc",
        },
      },
    },
  });

  if (!trip) {
    notFound();
  }

  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-block text-sm font-medium text-[#526e57] hover:underline"
        >
          Back to dashboard
        </Link>

        <section className="mb-10 rounded-3xl bg-[#526e57] p-8 text-white sm:p-10">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/75">
            Your adventure
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            {trip.name}
          </h1>

          <p className="mt-3 text-lg text-white/85">
            {trip.destination}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/85">
            <p>
              <span className="font-semibold">From:</span>{" "}
              {dateFormatter.format(trip.startDate)}
            </p>

            <p>
              <span className="font-semibold">To:</span>{" "}
              {dateFormatter.format(trip.endDate)}
            </p>
          </div>

          <Link
            href={`/dashboard/trips/${trip.id}/edit`}
            className="mt-8 inline-block rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#526e57] transition hover:bg-[#f0f3ed]"
          >
            Edit trip
          </Link>
        </section>

        <section>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-[#526e57]">
                Your itinerary
              </p>

              <h2 className="mt-1 text-2xl font-bold text-[#263b2b]">
                Activities ({trip.activities.length})
              </h2>
            </div>

            <Link
              href={`/dashboard/trips/${trip.id}/activities/new`}
              className="rounded-full bg-[#526e57] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3f5944]"
            >
              + Add activity
            </Link>
          </div>

          {trip.activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cbd5c8] bg-white px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-[#263b2b]">
                No activities yet
              </h3>

              <p className="mt-2 text-sm text-[#737b70]">
                Start planning your itinerary by adding your first activity.
              </p>

              <Link
                href={`/dashboard/trips/${trip.id}/activities/new`}
                className="mt-6 inline-block rounded-full bg-[#526e57] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3f5944]"
              >
                Add your first activity
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {trip.activities.map((activity) => (
                <article
                  key={activity.id}
                  className="rounded-2xl border border-[#e5e7df] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-5 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-bold text-[#263b2b]">
                        {activity.title}
                      </h3>

                      {activity.scheduledAt && (
                        <p className="mt-2 text-sm font-medium text-[#526e57]">
                          {dateTimeFormatter.format(activity.scheduledAt)}
                        </p>
                      )}

                      {activity.location && (
                        <p className="mt-2 text-sm text-[#737b70]">
                          Location: {activity.location}
                        </p>
                      )}

                      {activity.description && (
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#737b70]">
                          {activity.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-5">
                      <Link
                        href={`/dashboard/trips/${trip.id}/activities/${activity.id}/edit`}
                        className="text-sm font-semibold text-[#526e57] hover:underline"
                      >
                        Edit
                      </Link>

                      <DeleteActivityButton
                        tripId={trip.id}
                        activityId={activity.id}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
