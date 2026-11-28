import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{
    id: string;
    activityId: string;
  }>;
};

const updateActivitySchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Please provide a valid activity title.")
      .max(120, "Activity title is too long.")
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000, "Description is too long.")
      .nullable()
      .optional(),

    location: z
      .string()
      .trim()
      .max(150, "Location is too long.")
      .nullable()
      .optional(),

    scheduledAt: z
      .string()
      .datetime({ offset: true })
      .nullable()
      .optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Please provide at least one field to update."
  );

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request." },
        { status: 400 }
      );
    }

    const validation = updateActivitySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { id, activityId } = await params;

    const trip = await prisma.trip.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    const data = validation.data;

    const updateData = {
      ...(data.title !== undefined && {
        title: data.title,
      }),

      ...(data.description !== undefined && {
        description: data.description || null,
      }),

      ...(data.location !== undefined && {
        location: data.location || null,
      }),

      ...(data.scheduledAt !== undefined && {
        scheduledAt: data.scheduledAt
          ? new Date(data.scheduledAt)
          : null,
      }),
    };

    const result = await prisma.activity.updateMany({
      where: {
        id: activityId,
        tripId: trip.id,
      },
      data: updateData,
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Activity not found." },
        { status: 404 }
      );
    }

    const activity = await prisma.activity.findFirst({
      where: {
        id: activityId,
        tripId: trip.id,
      },
    });

    if (!activity) {
      return NextResponse.json(
        { error: "Activity not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Activity updated successfully.",
      activity,
    });
  } catch (error) {
    console.error("Update activity error:", error);

    return NextResponse.json(
      { error: "Could not update the activity." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, activityId } = await params;

    const trip = await prisma.trip.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found." },
        { status: 404 }
      );
    }

    const result = await prisma.activity.deleteMany({
      where: {
        id: activityId,
        tripId: trip.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "Activity not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    console.error("Delete activity error:", error);

    return NextResponse.json(
      { error: "Could not delete the activity." },
      { status: 500 }
    );
  }
}
