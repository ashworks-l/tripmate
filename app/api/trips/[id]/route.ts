import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    const existingTrip = await prisma.trip.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existingTrip) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    if (
      (data.name !== undefined && typeof data.name !== "string") ||
      (data.destination !== undefined &&
        typeof data.destination !== "string") ||
      (data.startDate !== undefined &&
        typeof data.startDate !== "string") ||
      (data.endDate !== undefined && typeof data.endDate !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid trip data." },
        { status: 400 }
      );
    }

    const name =
      data.name === undefined ? existingTrip.name : data.name.trim();

    const destination =
      data.destination === undefined
        ? existingTrip.destination
        : data.destination.trim();

    const startDate =
      data.startDate === undefined
        ? existingTrip.startDate
        : new Date(data.startDate);

    const endDate =
      data.endDate === undefined
        ? existingTrip.endDate
        : new Date(data.endDate);

    if (!name || !destination || name.length > 100 || destination.length > 150) {
      return NextResponse.json(
        { error: "Please provide a valid trip name and destination." },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate < startDate
    ) {
      return NextResponse.json(
        { error: "Please provide valid trip dates." },
        { status: 400 }
      );
    }

    // Update only if the trip belongs to the authenticated user.
    const result = await prisma.trip.updateMany({
      where: {
        id,
        userId: session.user.id,
      },
      data: {
        name,
        destination,
        startDate,
        endDate,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    const trip = await prisma.trip.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Trip updated successfully.",
      trip,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not update the trip." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;

    const result = await prisma.trip.deleteMany({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Trip deleted successfully.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not delete the trip." },
      { status: 500 }
    );
  }
}
