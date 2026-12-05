"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type TripActionsProps = {
  tripId: string;
};

export default function TripActions({ tripId }: TripActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trip? Its activities will also be deleted."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/trips/${tripId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not delete trip.");
        return;
      }

      router.refresh();
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 border-t border-[#eeeee8] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/dashboard/trips/${tripId}/edit`}
          className="rounded-full border border-[#526e57] px-4 py-2 text-sm font-semibold text-[#526e57] hover:bg-[#e9eee5]"
        >
          Edit trip
        </Link>

        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          {loading ? "Deleting..." : "Delete trip"}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
