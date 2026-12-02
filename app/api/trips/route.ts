
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const name = body.name?.trim();
    const destination = body.destination?.trim();
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);

    if (!name || !destination || !body.startDate || !body.endDate) {
      return NextResponse.json(
        { error: "Please complete all fields." },
        { status: 400 }
      );
    }

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return NextResponse.json(
        { error: "Please enter valid dates." },
        { status: 400 }
      );
    }

    if (endDate < startDate) {
      return NextResponse.json(
        { error: "The end date must be after the start date." },
        { status: 400 }
      );
    }

    const trip = await prisma.trip.create({
      data: {
        name,
        destination,
        startDate,
        endDate,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { message: "Trip created successfully.", trip },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while creating your trip." },
      { status: 500 }
    );
  }
}
