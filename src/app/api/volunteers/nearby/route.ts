import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const lat = parseFloat(searchParams.get("lat") ?? "0");
  const lng = parseFloat(searchParams.get("lng") ?? "0");
  const city = searchParams.get("city") ?? "";

  // Find volunteers in the same city or within ~100km (rough bounding box)
  const latRange = 0.9;
  const lngRange = 1.1;

  const profiles = await prisma.volunteerProfile.findMany({
    where: city
      ? { city: { contains: city } }
      : {
          lat: { gte: lat - latRange, lte: lat + latRange },
          lng: { gte: lng - lngRange, lte: lng + lngRange },
        },
    include: {
      volunteer: {
        include: { archetype: true },
      },
    },
    take: 20,
  });

  const volunteers = profiles.map((p) => ({
    id: p.volunteer.id,
    name: p.volunteer.name,
    archetype: p.volunteer.archetype?.name ?? "The Adventurer",
    archetypeTagline: p.volunteer.archetype?.tagline ?? "Finding their way.",
    neighborhood: p.neighborhood,
    city: p.city,
    causeAreas: JSON.parse(p.causeAreas),
    impactStyle: p.impactStyle,
    storySnippet: p.storyText ? p.storyText.slice(0, 120) + "…" : null,
    commitmentType: p.commitmentType,
    cardTemplate: p.volunteer.archetype?.cardTemplate ?? "anchor",
  }));

  return NextResponse.json({ volunteers });
}
