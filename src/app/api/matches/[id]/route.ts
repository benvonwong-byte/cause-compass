import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { cosineSimilarity, commitmentScore, geoScore, compositeScore } from "@/lib/matching/score";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const me = await prisma.volunteer.findUnique({
    where: { id },
    include: { profile: true, archetype: true },
  });

  if (!me?.profile) {
    return NextResponse.json({ error: "Volunteer not found" }, { status: 404 });
  }

  const myProfile = me.profile;
  const myCauses = JSON.parse(myProfile.causeVector) as number[];
  const myWorld = JSON.parse(myProfile.worldviewVec) as number[];

  const others = await prisma.volunteer.findMany({
    where: { id: { not: id } },
    include: { profile: true, archetype: true },
  });

  const scored = others
    .filter((v) => v.profile)
    .map((v) => {
      const p = v.profile!;
      const theirCauses = JSON.parse(p.causeVector) as number[];
      const theirWorld = JSON.parse(p.worldviewVec) as number[];

      const cause = cosineSimilarity(myCauses, theirCauses);
      const worldview = cosineSimilarity(myWorld, theirWorld);
      const commitment = commitmentScore(myProfile.commitmentType, p.commitmentType);
      const geo = geoScore(myProfile.lat, myProfile.lng, p.lat, p.lng, myProfile.radiusKm);
      const composite = compositeScore({ cause, worldview, commitment, geo });

      // Why you match — top shared causes
      const myCauseAreas = JSON.parse(myProfile.causeAreas) as string[];
      const theirCauseAreas = JSON.parse(p.causeAreas) as string[];
      const shared = myCauseAreas.filter((c) => theirCauseAreas.includes(c));

      return {
        id: v.id,
        name: v.name,
        archetype: v.archetype?.name ?? "The Adventurer",
        archetypeTagline: v.archetype?.tagline ?? "",
        cardTemplate: v.archetype?.cardTemplate ?? "anchor",
        neighborhood: p.neighborhood,
        city: p.city,
        causeAreas: theirCauseAreas,
        impactStyle: p.impactStyle,
        storySnippet: p.storyText ? p.storyText.slice(0, 120) + "…" : null,
        commitmentType: p.commitmentType,
        scores: { composite, cause, worldview, commitment, geo },
        sharedCauses: shared,
      };
    })
    .sort((a, b) => b.scores.composite - a.scores.composite)
    .slice(0, 8);

  return NextResponse.json({
    me: {
      id: me.id,
      name: me.name,
      archetype: me.archetype?.name ?? "The Adventurer",
      archetypeTagline: me.archetype?.tagline ?? "",
      cardTemplate: me.archetype?.cardTemplate ?? "anchor",
      causeAreas: JSON.parse(myProfile.causeAreas) as string[],
      city: myProfile.city,
    },
    matches: scored,
  });
}
