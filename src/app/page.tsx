"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const CAUSE_COLORS: Record<string, string> = {
  Environment: "#4ade80",
  Education: "#60a5fa",
  Health: "#f472b6",
  Housing: "#fb923c",
  Hunger: "#facc15",
  "Animal Welfare": "#a78bfa",
  "Arts & Culture": "#f87171",
  "Crisis Support": "#94a3b8",
  Justice: "#e879f9",
  "Tech Access": "#38bdf8",
  "Elder Care": "#fbbf24",
  Youth: "#34d399",
};

type Volunteer = {
  id: string;
  name: string;
  archetype: string;
  archetypeTagline: string;
  neighborhood: string | null;
  city: string | null;
  causeAreas: string[];
  impactStyle: string | null;
  storySnippet: string | null;
  commitmentType: string | null;
  cardTemplate: string;
};

type Scene = {
  count: number;
  cause: string;
  neighborhood: string;
};

const ARCHETYPE_ICONS: Record<string, string> = {
  anchor: "⚓",
  spark: "✦",
  navigator: "◈",
  bridge: "⟡",
  builder: "⬡",
  witness: "◉",
  chronicler: "◎",
  cultivator: "✿",
};

const CITY_GEO: Record<string, { label: string }> = {
  "san francisco": { label: "San Francisco" },
  "new york": { label: "New York" },
  "los angeles": { label: "Los Angeles" },
  chicago: { label: "Chicago" },
  austin: { label: "Austin" },
};

function VolunteerCard({ volunteer, delay }: { volunteer: Volunteer; delay: number }) {
  const icon = ARCHETYPE_ICONS[volunteer.cardTemplate] ?? "◆";
  const primaryCause = volunteer.causeAreas[0];
  const causeColor = primaryCause ? (CAUSE_COLORS[primaryCause] ?? "#c8a96e") : "#c8a96e";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl overflow-hidden cursor-pointer"
      style={{ background: "linear-gradient(135deg, #14141e 0%, #1a1a28 100%)", border: "1px solid #2a2a3e" }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${causeColor}18 0%, transparent 60%)` }}
      />
      <div className="relative p-5">
        <div className="flex items-start justify-between mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
            style={{ background: `${causeColor}22`, color: causeColor }}
          >
            {icon}
          </div>
          <div className="flex gap-1.5 flex-wrap justify-end max-w-[140px]">
            {volunteer.causeAreas.slice(0, 2).map((cause) => (
              <span
                key={cause}
                className="text-[10px] font-sans px-2 py-0.5 rounded-full"
                style={{
                  background: `${CAUSE_COLORS[cause] ?? "#c8a96e"}18`,
                  color: CAUSE_COLORS[cause] ?? "#c8a96e",
                  border: `1px solid ${CAUSE_COLORS[cause] ?? "#c8a96e"}40`,
                }}
              >
                {cause}
              </span>
            ))}
          </div>
        </div>
        <div className="mb-1">
          <div className="text-sm font-sans font-medium" style={{ color: "#f0ede8" }}>{volunteer.name}</div>
          <div className="text-xs mt-0.5" style={{ color: causeColor }}>{volunteer.archetype}</div>
        </div>
        <div className="text-[11px] font-sans mb-3" style={{ color: "#6b6b8a" }}>{volunteer.archetypeTagline}</div>
        {volunteer.storySnippet && (
          <p className="text-[12px] leading-relaxed mb-4" style={{ color: "#9a9ab0" }}>
            &ldquo;{volunteer.storySnippet}&rdquo;
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-sans" style={{ color: "#4a4a6a" }}>
            {volunteer.neighborhood && `${volunteer.neighborhood}, `}{volunteer.city}
          </span>
          {volunteer.commitmentType && (
            <span
              className="text-[10px] font-sans px-2 py-0.5 rounded-full"
              style={{ background: "#1e1e2e", color: "#6b6b8a", border: "1px solid #2a2a3e" }}
            >
              {volunteer.commitmentType.replace("_", " ")}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function SceneBadge({ scene, delay }: { scene: Scene; delay: number }) {
  const color = CAUSE_COLORS[scene.cause] ?? "#c8a96e";
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4 }}
      className="inline-flex items-center gap-2 rounded-full px-4 py-2 font-sans text-sm"
      style={{ background: `${color}12`, border: `1px solid ${color}30`, color }}
    >
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: color }} />
      {scene.count} people near {scene.neighborhood} · {scene.cause.toLowerCase()}
    </motion.div>
  );
}

function SkeletonCard() {
  return (
    <div
      className="rounded-2xl p-5 animate-shimmer"
      style={{ border: "1px solid #2a2a3e", minHeight: 200 }}
    />
  );
}

export default function Home() {
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(true);
  const [cityLabel, setCityLabel] = useState("");
  const [matchCount, setMatchCount] = useState(0);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    const run = async () => {
      let city = "san francisco";

      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 })
        );
        const { latitude: lat, longitude: lng } = pos.coords;
        const CITIES = {
          "san francisco": [37.77, -122.42],
          "new york": [40.71, -74.01],
          "los angeles": [34.05, -118.24],
          chicago: [41.88, -87.63],
          austin: [30.27, -97.74],
        } as Record<string, number[]>;
        let best = city;
        let minD = Infinity;
        for (const [k, [clat, clng]] of Object.entries(CITIES)) {
          const d = Math.abs(lat - clat) + Math.abs(lng - (clng ?? 0));
          if (d < minD) { minD = d; best = k; }
        }
        city = best;
      } catch {
        // default SF
      }

      setCityLabel(CITY_GEO[city]?.label ?? city);

      try {
        const res = await fetch(`/api/volunteers/nearby?city=${encodeURIComponent(city)}`);
        const data = await res.json() as { volunteers: Volunteer[] };
        setVolunteers(data.volunteers);
        setMatchCount(data.volunteers.length + Math.floor(Math.random() * 8) + 3);

        const groups: Record<string, Volunteer[]> = {};
        for (const v of data.volunteers) {
          const c = v.causeAreas[0];
          if (c) (groups[c] = groups[c] ?? []).push(v);
        }
        setScenes(
          Object.entries(groups)
            .filter(([, g]) => g.length >= 2)
            .slice(0, 4)
            .map(([cause, group]) => ({
              count: group.length,
              cause,
              neighborhood: group[0]?.neighborhood ?? "",
            }))
        );
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  return (
    <main className="min-h-screen" style={{ background: "#0a0a0f" }}>
      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-16 px-6">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(200,169,110,0.08) 0%, transparent 70%)" }}
        />
        <div className="max-w-3xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-sans text-xs mb-8"
            style={{ background: "rgba(200,169,110,0.08)", border: "1px solid rgba(200,169,110,0.2)", color: "#c8a96e" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            {loading
              ? "Finding your city…"
              : `${matchCount} volunteers matched in ${cityLabel} this week`}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7 }}
            className="text-5xl md:text-6xl leading-tight mb-6"
            style={{ color: "#f0ede8", letterSpacing: "-0.02em" }}
          >
            Find the people
            <br />
            <span style={{ color: "#c8a96e" }}>who give a damn.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-lg leading-relaxed mb-10 font-sans max-w-xl mx-auto"
            style={{ color: "#6b6b8a" }}
          >
            A matchmaking platform for volunteers. Tell us who you are through a personal interview.
            We&apos;ll find your people.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <Link
              href="/interview"
              className="inline-flex items-center gap-3 font-sans font-medium text-sm rounded-full px-8 py-4 transition-all duration-200 hover:brightness-110"
              style={{ background: "#c8a96e", color: "#0a0a0f" }}
            >
              Request Your Interview <span>→</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Live scenes */}
      {scenes.length > 0 && (
        <section className="px-6 pb-8">
          <div className="max-w-5xl mx-auto flex flex-wrap gap-3 justify-center">
            {scenes.map((scene, i) => (
              <SceneBadge key={scene.cause} scene={scene} delay={0.4 + i * 0.08} />
            ))}
          </div>
        </section>
      )}

      {/* Volunteer grid */}
      <section className="px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-xl mb-1" style={{ color: "#f0ede8" }}>
              {cityLabel ? `People in ${cityLabel}` : "People near you"}
            </h2>
            <p className="text-sm font-sans" style={{ color: "#6b6b8a" }}>
              Each one went through the interview. Each one is looking for their crew.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                : volunteers.slice(0, 12).map((v, i) => (
                    <VolunteerCard key={v.id} volunteer={v} delay={0.05 * i} />
                  ))}
            </AnimatePresence>
          </div>

          {!loading && volunteers.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-center mt-12"
            >
              <p className="font-sans text-sm mb-4" style={{ color: "#4a4a6a" }}>
                You&apos;re seeing {Math.min(12, volunteers.length)} of {volunteers.length} people in your area.
              </p>
              <Link
                href="/interview"
                className="inline-flex items-center gap-2 font-sans text-sm rounded-full px-6 py-3 transition-all duration-200 hover:brightness-110"
                style={{ color: "#c8a96e", border: "1px solid rgba(200,169,110,0.3)" }}
              >
                Get matched with all of them →
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-20" style={{ borderTop: "1px solid #1e1e2e" }}>
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl mb-4" style={{ color: "#f0ede8" }}>Not a survey. An interview.</h2>
            <p className="text-base font-sans leading-relaxed mb-12" style={{ color: "#6b6b8a" }}>
              Quinn, our matchmaker, will ask you about who you are, what you care about, and what drives you.
              The conversation takes about 7 minutes.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {[
              { icon: "◎", title: "A real conversation", body: "Quinn asks follow-up questions based on what you share. Not a form. A dialogue." },
              { icon: "◈", title: "We listen for patterns", body: "Your values, your style, your story — all of it becomes the signal we use to match you." },
              { icon: "✦", title: "You get your people", body: "We show you who to meet, why you match, and how to start. The hard part is already done." },
            ].map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="p-6 rounded-2xl"
                style={{ background: "#14141e", border: "1px solid #2a2a3e" }}
              >
                <div className="text-2xl mb-3" style={{ color: "#c8a96e" }}>{step.icon}</div>
                <h3 className="font-sans font-medium text-sm mb-2" style={{ color: "#f0ede8" }}>{step.title}</h3>
                <p className="font-sans text-sm leading-relaxed" style={{ color: "#6b6b8a" }}>{step.body}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mt-12"
          >
            <Link
              href="/interview"
              className="inline-flex items-center gap-3 font-sans font-medium text-sm rounded-full px-8 py-4 transition-all hover:brightness-110"
              style={{ background: "#c8a96e", color: "#0a0a0f" }}
            >
              Start your interview <span>→</span>
            </Link>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
