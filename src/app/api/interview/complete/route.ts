import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { EXTRACTION_PROMPT } from "@/lib/interview/quinn-prompt";
import { prisma } from "@/lib/db/client";

const client = new Anthropic();

const CAUSE_AREAS = ["Environment", "Education", "Health", "Housing", "Hunger", "Animal Welfare", "Arts & Culture", "Crisis Support", "Justice", "Tech Access", "Elder Care", "Youth"];

function causeVector(causes: string[]): number[] {
  const weights = [1.0, 0.7, 0.4];
  return CAUSE_AREAS.map((c) => {
    const idx = causes.indexOf(c);
    return idx >= 0 ? (weights[idx] ?? 0) : 0;
  });
}

type ExtractedProfile = {
  city?: string | null;
  neighborhood?: string | null;
  transportModes?: string[] | null;
  radiusKm?: number | null;
  commitmentType?: string | null;
  freqHrsMonth?: number | null;
  effortLevel?: number | null;
  accountabilityType?: string | null;
  socialScore?: number | null;
  causeAreas?: string[] | null;
  impactStyle?: string | null;
  worldviewSummary?: string | null;
  skills?: string[] | null;
  enjoymentType?: string | null;
  storyText?: string | null;
  archetypeName?: string | null;
  archetypeTagline?: string | null;
};

export async function POST(req: NextRequest) {
  const { messages, name, email } = await req.json() as {
    messages: Array<{ role: string; content: string }>;
    name?: string;
    email?: string;
  };

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Person" : "Quinn"}: ${m.content}`)
    .join("\n\n");

  const extractionPrompt = EXTRACTION_PROMPT.replace("{TRANSCRIPT}", transcript);

  const extractionRes = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1000,
    messages: [{ role: "user", content: extractionPrompt }],
  });

  let profile: ExtractedProfile = {};
  try {
    const text = extractionRes.content[0]?.type === "text" ? extractionRes.content[0].text : "{}";
    profile = JSON.parse(text) as ExtractedProfile;
  } catch {
    profile = {};
  }

  // Find or create archetype
  const archetypeName = profile.archetypeName ?? "The Adventurer";
  let archetype = await prisma.archetype.findFirst({ where: { name: archetypeName } });
  if (!archetype) {
    archetype = await prisma.archetype.findFirst();
  }

  // Create volunteer + profile
  const volunteer = await prisma.volunteer.create({
    data: {
      name: name ?? "Anonymous",
      email: email ?? null,
      archetypeId: archetype?.id ?? null,
    },
  });

  const causes = profile.causeAreas ?? [];
  await prisma.volunteerProfile.create({
    data: {
      volunteerId: volunteer.id,
      city: profile.city ?? null,
      neighborhood: profile.neighborhood ?? null,
      transportModes: JSON.stringify(profile.transportModes ?? []),
      radiusKm: profile.radiusKm ?? null,
      commitmentType: profile.commitmentType ?? null,
      freqHrsMonth: profile.freqHrsMonth ?? null,
      effortLevel: profile.effortLevel ?? null,
      accountabilityType: profile.accountabilityType ?? null,
      socialScore: profile.socialScore ?? null,
      availDays: JSON.stringify([]),
      availTimes: JSON.stringify([]),
      causeAreas: JSON.stringify(causes),
      causeVector: JSON.stringify(causeVector(causes)),
      impactStyle: profile.impactStyle ?? null,
      worldviewSummary: profile.worldviewSummary ?? null,
      worldviewVec: JSON.stringify([0.5, 0.5, 0.5, 0.5, 0.5]),
      skills: JSON.stringify(profile.skills ?? []),
      enjoymentType: profile.enjoymentType ?? null,
      storyText: profile.storyText ?? null,
      interviewTranscript: JSON.stringify(messages),
    },
  });

  return NextResponse.json({
    volunteerId: volunteer.id,
    archetype: {
      name: archetype?.name ?? archetypeName,
      tagline: profile.archetypeTagline ?? archetype?.tagline ?? "",
      description: archetype?.description ?? "",
      cardTemplate: archetype?.cardTemplate ?? "anchor",
    },
    profile: {
      causeAreas: causes,
      city: profile.city,
      impactStyle: profile.impactStyle,
    },
  });
}
