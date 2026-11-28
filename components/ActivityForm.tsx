"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type ActivityFormProps = {
  tripId: string;
  initialActivity?: {
    id: string;
    title: string;
    description: string | null;
    location: string | null;
    scheduledAt: string | null;
  };
};

type ApiResponse = {
  error?: string;
};

function formatDateForLocalInput(value: string | null): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60_000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function ActivityForm({
  tripId,
  initialActivity,
}: ActivityFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialActivity);

  const [title, setTitle] = useState(initialActivity?.title ?? "");
  const [description, setDescription] = useState(
    initialActivity?.description ?? ""
  );
  const [location, setLocation] = useState(
    initialActivity?.location ?? ""
  );
  const [scheduledAt, setScheduledAt] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setScheduledAt(
      formatDateForLocalInput(initialActivity?.scheduledAt ?? null)
    );
  }, [initialActivity?.scheduledAt]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");

    const normalizedTitle = title.trim();

    if (!normalizedTitle || normalizedTitle.length > 120) {
      setError("Please provide a valid activity title.");
      return;
    }

    let scheduledAtISO: string | null = null;

    if (scheduledAt) {
      const date = new Date(scheduledAt);

      if (Number.isNaN(date.getTime())) {
        setError("Please provide a valid date and time.");
        return;
      }

      scheduledAtISO = date.toISOString();
    }

    setLoading(true);

    try {
      const url = isEditing
        ? `/api/trips/${tripId}/activities/${initialActivity!.id}`
        : `/api/trips/${tripId}/activities`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: normalizedTitle,
          description: description.trim(),
          location: location.trim(),
          scheduledAt: scheduledAtISO,
        }),
      });

      let data: ApiResponse;

      try {
        data = (await response.json()) as ApiResponse;
      } catch {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        setError(data.error || "Could not save the activity.");
        return;
      }

      router.push(`/dashboard/trips/${tripId}`);
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to connect. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="activity-title"
          className="mb-2 block text-sm font-semibold"
        >
          Activity title
        </label>

        <input
          id="activity-title"
          type="text"
          required
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Visit the Acropolis"
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      <div>
        <label
          htmlFor="activity-description"
          className="mb-2 block text-sm font-semibold"
        >
          Description
        </label>

        <textarea
          id="activity-description"
          rows={4}
          maxLength={1000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add details about this activity..."
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      <div>
        <label
          htmlFor="activity-location"
          className="mb-2 block text-sm font-semibold"
        >
          Location
        </label>

        <input
          id="activity-location"
          type="text"
          maxLength={150}
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="Athens, Greece"
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      <div>
        <label
          htmlFor="activity-date"
          className="mb-2 block text-sm font-semibold"
        >
          Date and time
        </label>

        <input
          id="activity-date"
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => setScheduledAt(event.target.value)}
          className="w-full rounded-xl border border-[#dce2d9] bg-white px-4 py-3 outline-none focus:border-[#526e57]"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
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
              : "Add Activity"}
        </button>

        <Link
          href={`/dashboard/trips/${tripId}`}
          className="rounded-full border border-[#dce2d9] px-7 py-3 font-semibold text-[#526e57] hover:bg-[#f0f3ed]"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
