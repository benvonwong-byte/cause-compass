"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { use } from "react";

const CAUSE_COLORS: Record<string, string> = {
  Environment: "#4ade80", Education: "#60a5fa", Health: "#f472b6",
  Housing: "#fb923c", Hunger: "#facc15", "Animal Welfare": "#a78bfa",
  "Arts & Culture": "#f87171", "Crisis Support": "#94a3b8", Justice: "#e879f9",
  "Tech Access": "#38bdf8", "Elder Care": "#fbbf24", Youth: "#34d399",
};

const ARCHETYPE_ICONS: Record<string, string> = {
  anchor: "⚓", spark: "✦", navigator: "◈", bridge: "⟡",
  builder: "⬡", witness: "◉", chronicler: "◎", cultivator: "✿",
};

type Match = {
  id: string;
  name: string;
  archetype: string;
  archetypeTagline: string;
  cardTemplate: string;
  neighborhood: string | null;
  city: string | null;
  causeAreas: string[];
  storySnippet: string | null;
  commitmentType: string | null;
  scores: { composite: number; cause: number; worldview: number };
  sharedCauses: string[];
};

type Me = {
  id: string;
  name: string;
  archetype: string;
  archetypeTagline: string;
  cardTemplate: string;
  causeAreas: string[];
  city: string | null;
};

function MatchCard({ match, rank, delay }: { match: Match; rank: number; delay: number }) {
  const icon = ARCHETYPE_ICONS[match.cardTemplate] ?? "◆";
  const primaryCause = match.causeAreas[0];
  const causeColor = CAUSE_COLORS[primaryCause ?? ""] ?? "#c8a96e";
  const pct = Math.round(match.scores.composite * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl overflow-hidden"
      style={{ background: "#14141e", border: "1px solid #2a2a3e" }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      {/* Match rank glow for top matches */}
      {rank <= 2 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(ellipse at top, ${causeColor}10 0%, transparent 60%)` }}
        />
      )}

      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
              style={{ background: `${causeColor}22`, color: causeColor }}
            >
              {icon}
            </div>
            <div>
              <div className="text-sm font-sans font-medium" style={{ color: "#f0ede8" }}>{match.name}</div>
              <div className="text-xs" style={{ color: causeColor }}>{match.archetype}</div>
            </div>
          </div>
          {/* Match percentage */}
          <div
            className="text-right"
            style={{ minWidth: 48 }}
          >
            <div className="text-lg font-sans font-semibold" style={{ color: causeColor }}>{pct}%</div>
            <div className="text-[10px] font-sans" style={{ color: "#4a4a6a" }}>match</div>
          </div>
        </div>

        {/* Shared causes */}
        {match.sharedCauses.length > 0 && (
          <div className="flex gap-1.5 flex-wrap mb-3">
            {match.sharedCauses.map((c) => (
              <span
                key={c}
                className="text-[10px] font-sans px-2 py-0.5 rounded-full"
                style={{
                  background: `${CAUSE_COLORS[c] ?? "#c8a96e"}18`,
                  color: CAUSE_COLORS[c] ?? "#c8a96e",
                  border: `1px solid ${CAUSE_COLORS[c] ?? "#c8a96e"}40`,
                }}
              >
                ✓ {c}
              </span>
            ))}
          </div>
        )}

        {match.storySnippet && (
          <p className="text-[12px] leading-relaxed mb-4" style={{ color: "#9a9ab0" }}>
            &ldquo;{match.storySnippet}&rdquo;
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-sans" style={{ color: "#4a4a6a" }}>
            {match.neighborhood && `${match.neighborhood}, `}{match.city}
          </span>
        </div>

        {/* Match breakdown bars */}
        <div className="space-y-1.5">
          {[
            { label: "Cause alignment", value: match.scores.cause },
            { label: "Worldview", value: match.scores.worldview },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-[10px] font-sans w-28" style={{ color: "#4a4a6a" }}>{label}</span>
              <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "#2a2a3e" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: causeColor }}
                  initial={{ width: 0 }}
                  animate={{ width: `${value * 100}%` }}
                  transition={{ delay: delay + 0.3, duration: 0.6 }}
                />
              </div>
              <span className="text-[10px] font-sans w-8 text-right" style={{ color: "#4a4a6a" }}>
                {Math.round(value * 100)}%
              </span>
            </div>
          ))}
        </div>

        <button
          className="w-full mt-4 rounded-xl py-2.5 font-sans text-sm font-medium transition-all"
          style={{ background: "rgba(200,169,110,0.08)", color: "#c8a96e", border: "1px solid rgba(200,169,110,0.2)" }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(200,169,110,0.15)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(200,169,110,0.08)"; }}
        >
          Say hello →
        </button>
      </div>
    </motion.div>
  );
}

function ArchetypeCard({ me }: { me: Me }) {
  const icon = ARCHETYPE_ICONS[me.cardTemplate] ?? "◆";
  const primaryCause = me.causeAreas[0];
  const color = CAUSE_COLORS[primaryCause ?? ""] ?? "#c8a96e";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl p-8 text-center mx-auto max-w-sm mb-12"
      style={{
        background: `linear-gradient(135deg, #14141e 0%, #1e1820 100%)`,
        border: `1px solid ${color}40`,
        boxShadow: `0 0 40px ${color}18`,
      }}
    >
      <div className="text-5xl mb-4" style={{ color }}>{icon}</div>
      <div className="text-2xl mb-1" style={{ color: "#f0ede8" }}>{me.archetype}</div>
      <div className="text-sm font-sans mb-4" style={{ color }}>
        {me.archetypeTagline}
      </div>
      <div className="flex gap-2 flex-wrap justify-center">
        {me.causeAreas.slice(0, 3).map((c) => (
          <span
            key={c}
            className="text-[11px] font-sans px-3 py-1 rounded-full"
            style={{ background: `${CAUSE_COLORS[c]}18`, color: CAUSE_COLORS[c] ?? "#c8a96e", border: `1px solid ${CAUSE_COLORS[c]}30` }}
          >
            {c}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export default function MatchesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [me, setMe] = useState<Me | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/matches/${id}`)
      .then((r) => r.json())
      .then((data: { me: Me; matches: Match[] }) => {
        setMe(data.me);
        setMatches(data.matches);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0a0f" }}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="text-3xl mb-4 animate-pulse" style={{ color: "#c8a96e" }}>✦</div>
          <p className="font-sans text-sm" style={{ color: "#6b6b8a" }}>Finding your people…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "#0a0a0f" }}>
      <div className="max-w-5xl mx-auto">
        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans text-sm mb-10"
          style={{ color: "#4a4a6a" }}
        >
          ← Home
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <p className="font-sans text-sm mb-2" style={{ color: "#6b6b8a" }}>
            Welcome, {me?.name}. Here&apos;s who we found for you.
          </p>
          <h1 className="text-4xl mb-2" style={{ color: "#f0ede8" }}>Your Matches</h1>
        </motion.div>

        {/* My archetype card */}
        {me && <ArchetypeCard me={me} />}

        {/* Matches */}
        {matches.length === 0 ? (
          <p className="text-center font-sans text-sm" style={{ color: "#6b6b8a" }}>
            No matches found yet. Check back as more people join.
          </p>
        ) : (
          <>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="font-sans text-sm mb-6" style={{ color: "#6b6b8a" }}
            >
              {matches.length} people with strong overlap in cause, values, and how they show up.
            </motion.p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((m, i) => (
                <MatchCard key={m.id} match={m} rank={i} delay={0.1 + i * 0.06} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
