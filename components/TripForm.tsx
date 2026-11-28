"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type TripFormProps = {
  initialTrip?: {
    id: string;
    name: string;
    destination: string;
    startDate: string;
    endDate: string;
  };
};

export default function TripForm({ initialTrip }: TripFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialTrip);

  const [name, setName] = useState(initialTrip?.name ?? "");
  const [destination, setDestination] = useState(initialTrip?.destination ?? "");
  const [startDate, setStartDate] = useState(
    initialTrip?.startDate.slice(0, 10) ?? ""
  );
  const [endDate, setEndDate] = useState(
    initialTrip?.endDate.slice(0, 10) ?? ""
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        isEditing ? `/api/trips/${initialTrip!.id}` : "/api/trips",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, destination, startDate, endDate }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not save your trip.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-semibold">
          Trip name
        </label>
        <input
          id="name"
          type="text"
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Summer vacation"
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      <div>
        <label htmlFor="destination" className="mb-2 block text-sm font-semibold">
          Destination
        </label>
        <input
          id="destination"
          type="text"
          required
          maxLength={150}
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          placeholder="Kyoto, Japan"
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="startDate" className="mb-2 block text-sm font-semibold">
            Start date
          </label>
          <input
            id="startDate"
            type="date"
            required
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
          />
        </div>

        <div>
          <label htmlFor="endDate" className="mb-2 block text-sm font-semibold">
            End date
          </label>
          <input
            id="endDate"
            type="date"
            required
            min={startDate || undefined}
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#526e57] px-7 py-3 font-semibold text-white transition hover:bg-[#3f5944] disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Trip"}
        </button>

        <Link
          href="/dashboard"
          className="rounded-full border border-[#dce2d9] px-7 py-3 font-semibold text-[#526e57] hover:bg-[#f0f3ed]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
