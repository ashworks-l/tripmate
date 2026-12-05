
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import LogoutButton from "@/components/LogoutButton";
import TripActions from "@/components/TripActions";

export const instant = false;

export default async function DashboardPage() {
  const session = await auth();

  // Protect the dashboard.
  if (!session?.user?.id) {
    redirect("/login");
  }

  // Retrieve only the trips belonging to the logged-in user.
  const trips = await prisma.trip.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      activities: true,
    },
    orderBy: {
      startDate: "asc",
    },
  });

  // Use one consistent date snapshot.
  const now = new Date();

  const upcomingTrips = trips.filter(
    (trip) => new Date(trip.endDate).getTime() >= now.getTime()
  );

  const completedTrips = trips.filter(
    (trip) => new Date(trip.endDate).getTime() < now.getTime()
  );

  const firstName = session.user.name?.split(" ")[0] || "Traveler";

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#24352e]">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#e9e8e2] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#24352e]"
          >
            trip<span className="text-[#7b9b78]">mate.</span>
          </Link>

          <nav className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link
              href="/"
              className="text-sm font-medium text-[#748078] transition hover:text-[#526e57]"
            >
              Home
            </Link>

            <Link
              href="/dashboard"
              className="text-sm font-semibold text-[#526e57]"
            >
              Dashboard
            </Link>

            <Link
              href="/dashboard#my-trips"
              className="text-sm font-medium text-[#748078] transition hover:text-[#526e57]"
            >
              My Trips
            </Link>

            <Link
              href="/dashboard/trips/new"
              className="rounded-full bg-[#526e57] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3f5944]"
            >
              + Create Trip
            </Link>

            <span className="hidden text-sm text-[#748078] lg:block">
              {session.user.email}
            </span>

            <LogoutButton />
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        {/* Welcome section */}
        <section className="mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#e9eee5] px-4 py-2 text-sm font-medium text-[#526e57]">
            Your personal travel space
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-5xl">
            Welcome back, {firstName}!
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-[#748078]">
            Your next adventure starts here. Keep your trips organized and
            make every moment count.
          </p>

          <div className="mt-7">
            <Link
              href="/dashboard/trips/new"
              className="inline-flex items-center rounded-full bg-[#526e57] px-6 py-3 font-semibold text-white transition hover:bg-[#3f5944]"
            >
              Plan a new trip
              <span className="ml-2" aria-hidden="true">
                ✈
              </span>
            </Link>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-12 grid gap-5 sm:grid-cols-3">
          <article className="rounded-3xl border border-[#e9e8e2] bg-white p-6">
            <p className="text-sm font-medium text-[#89938b]">
              Total trips
            </p>
            <p className="mt-3 text-4xl font-bold">{trips.length}</p>
          </article>

          <article className="rounded-3xl border border-[#e9e8e2] bg-white p-6">
            <p className="text-sm font-medium text-[#89938b]">
              Upcoming trips
            </p>
            <p className="mt-3 text-4xl font-bold text-[#526e57]">
              {upcomingTrips.length}
            </p>
          </article>

          <article className="rounded-3xl border border-[#e9e8e2] bg-white p-6">
            <p className="text-sm font-medium text-[#89938b]">
              Completed trips
            </p>
            <p className="mt-3 text-4xl font-bold">
              {completedTrips.length}
            </p>
          </article>
        </section>

        {/* My Trips */}
        <section id="my-trips" className="scroll-mt-24">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold tracking-widest text-[#7b9b78] uppercase">
                YOUR ADVENTURES
              </p>

              <h2 className="mt-2 text-3xl font-bold">My Trips</h2>
            </div>

            <div className="flex items-center gap-4">
              <span className="rounded-full bg-[#e9eee5] px-4 py-2 text-sm font-semibold text-[#526e57]">
                {trips.length} {trips.length === 1 ? "trip" : "trips"}
              </span>

              <Link
                href="/dashboard/trips/new"
                className="text-sm font-semibold text-[#526e57] transition hover:underline"
              >
                + Add trip
              </Link>
            </div>
          </div>

          {trips.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#cbd5c8] bg-white px-6 py-16 text-center">
              <span className="text-6xl" aria-hidden="true">
                🌍
              </span>

              <h3 className="mt-6 text-2xl font-bold">
                Your adventures start here!
              </h3>

              <p className="mx-auto mt-3 max-w-md leading-7 text-[#89938b]">
                You haven&apos;t created any trips yet. Your personal travel
                collection will appear here once you start planning.
              </p>

              <Link
                href="/dashboard/trips/new"
                className="mt-7 inline-flex rounded-full bg-[#526e57] px-6 py-3 font-semibold text-white transition hover:bg-[#3f5944]"
              >
                Create your first trip
              </Link>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <article
                  key={trip.id}
                  className="overflow-hidden rounded-3xl border border-[#e9e8e2] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Trip destination image area */}
                  <Link
                    href={`/dashboard/trips/${trip.id}`}
                    aria-label={`View trip: ${trip.name}`}
                    className="flex h-36 items-center justify-center bg-gradient-to-br from-[#dce9df] via-[#e9e5d6] to-[#d4e4e6] transition hover:brightness-95"
                  >
                    <span className="text-6xl" aria-hidden="true">
                      ✈️
                    </span>
                  </Link>

                  <div className="p-6">
                    <span className="text-xs font-semibold tracking-wider text-[#7b9b78] uppercase">
                      {new Date(trip.endDate).getTime() < now.getTime()
                        ? "Completed"
                        : "Your adventure"}
                    </span>

                    {/* Click the trip name to open its details */}
                    <h3 className="mt-2 text-xl font-bold">
                      <Link
                        href={`/dashboard/trips/${trip.id}`}
                        className="transition hover:text-[#526e57]"
                      >
                        {trip.name}
                      </Link>
                    </h3>

                    {/* Click the destination to open its details */}
                    <Link
                      href={`/dashboard/trips/${trip.id}`}
                      className="mt-2 block text-sm text-[#748078] transition hover:text-[#526e57]"
                    >
                      📍 {trip.destination}
                    </Link>

                    <div className="mt-5 border-t border-[#eeeee8] pt-4">
                      <p className="text-sm text-[#89938b]">
                        {new Date(trip.startDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                        {" – "}
                        {new Date(trip.endDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }
                        )}
                      </p>

                      <Link
                        href={`/dashboard/trips/${trip.id}`}
                        className="mt-3 inline-block text-sm font-medium text-[#526e57] hover:underline"
                      >
                        {trip.activities.length}{" "}
                        {trip.activities.length === 1
                          ? "activity"
                          : "activities"}
                        {" · View itinerary →"}
                      </Link>

                      <TripActions tripId={trip.id} />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-[#e9e8e2] pt-6 text-center text-sm text-[#89938b]">
          Your journeys, your memories. Made with ✨ by TripMate.
        </footer>
      </div>
    </main>
  );
}

