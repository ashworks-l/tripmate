import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const createActivitySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Please provide a valid activity title.")
    .max(120, "Activity title is too long."),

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
});

export async function POST(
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

    const validation = createActivitySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.issues[0].message },
        { status: 400 }
      );
    }

    const { id } = await params;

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

    const activity = await prisma.activity.create({
      data: {
        title: data.title,
        description: data.description || null,
        location: data.location || null,
        scheduledAt: data.scheduledAt
          ? new Date(data.scheduledAt)
          : null,
        tripId: trip.id,
      },
    });

    return NextResponse.json(
      {
        message: "Activity created successfully.",
        activity,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create activity error:", error);

    return NextResponse.json(
      { error: "Could not create the activity." },
      { status: 500 }
    );
  }
}
