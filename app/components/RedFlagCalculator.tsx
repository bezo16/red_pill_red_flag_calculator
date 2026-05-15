"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface RedFlag {
  id: string;
  label: string;
  description: string;
  weight: number;
}

interface Category {
  id: string;
  title: string;
  level: number;
  pointsPerFlag: number;
  color: string;
  bgColor: string;
  borderColor: string;
  flags: RedFlag[];
}

interface AgePhase {
  label: string;
  range: string;
  color: string;
  bgColor: string;
  borderColor: string;
  note: string;
  riskNote: string;
}

interface SavedProfile {
  id: string;
  name: string;
  age: number;
  checked: Record<string, boolean>;
  score: number;
  verdictLabel: string;
  verdictEmoji: string;
  savedAt: number;
}

function getAgePhase(age: number): AgePhase {
  if (age <= 25)
    return {
      label: "Exploračná fáza",
      range: "18–25 rokov",
      color: "text-emerald-400",
      bgColor: "bg-emerald-950/40",
      borderColor: "border-emerald-700",
      note: "Vrchol SMV. Prioritizuje genetickú zdatnosť (Alpha markers).",
      riskNote:
        "Varovné signály v tejto fáze môžu byť dočasné – sleduj vzorec správania v čase.",
    };
  if (age <= 30)
    return {
      label: "Tranzitná fáza",
      range: "26–30 rokov",
      color: "text-yellow-400",
      bgColor: "bg-yellow-950/40",
      borderColor: "border-yellow-700",
      note: "SMV začína klesať. Posun k hľadaniu stability a zdrojov.",
      riskNote:
        "Riziko 'usadenia sa' s beta poskytovateľom po vyčerpaní peak SMV. Varovné signály sú závažnejšie.",
    };
  return {
    label: "Post-Wall fáza",
    range: "31+ rokov",
    color: "text-red-400",
    bgColor: "bg-red-950/40",
    borderColor: "border-red-700",
    note: "Drastický pokles SMV. Zameranie na dlhodobú bezpečnosť.",
    riskNote:
      "Varovné signály sú v tejto fáze permanentné charakterové vzorce – nie mladícka nerozvážnosť.",
  };
}

const CATEGORIES: Category[] = [
  {
    id: "fatal",
    title: "Úroveň 5 – Fatálne varovné signály",
    level: 5,
    pointsPerFlag: 15,
    color: "text-red-400",
    bgColor: "bg-red-950/40",
    borderColor: "border-red-700",
    flags: [
      {
        id: "single_mom",
        label: "Slobodná matka",
        description: "Má dieťa/deti z predchádzajúceho vzťahu bez otca v domácnosti.",
        weight: 15,
      },
      {
        id: "high_count",
        label: "Vysoký počet sexuálnych partnerov (10+)",
        description: "Má za sebou značnú promisknú minulosť – znížená schopnosť pair-bondingu.",
        weight: 15,
      },
      {
        id: "feminist",
        label: "Radikálna feministická ideológia",
        description: "Silne sa identifikuje s feminizmom, neprijíma tradičné rodové roly.",
        weight: 15,
      },
      {
        id: "false_accusations",
        label: "História falošných obvinení alebo právnej agresivity",
        description: "V minulosti zneužívala obvinenia alebo právny systém voči partnerom.",
        weight: 15,
      },
    ],
  },
  {
    id: "critical",
    title: "Úroveň 4 – Kritické psychologické signály",
    level: 4,
    pointsPerFlag: 8,
    color: "text-orange-400",
    bgColor: "bg-orange-950/40",
    borderColor: "border-orange-700",
    flags: [
      {
        id: "daddy_issues",
        label: "Nestabilné otcovské vzory (Daddy Issues)",
        description: "Absentujúci alebo toxický otec v detstve; neustála potreba mužskej validácie.",
        weight: 8,
      },
      {
        id: "pathological_lying",
        label: "Patologické klamstvo a manipulácia",
        description: "Chronicky klame o dôležitých aspektoch života – financiách, minulosti, vzťahoch.",
        weight: 8,
      },
      {
        id: "bpd_narcissism",
        label: "Znaky BPD / narcizmu (love-bombing, gaslighting)",
        description: "Extrémna intenzita na začiatku, spochybňovanie reality partnera, hra obete.",
        weight: 8,
      },
      {
        id: "orbiters",
        label: "Udržiava ex-partnerov a mužských orbitérov",
        description: "Odmieta vymazať čísla bývalých, aktívne si udržiava záložné plány.",
        weight: 8,
      },
    ],
  },
  {
    id: "lifestyle",
    title: "Úroveň 3 – Životný štýl a sociálna dynamika",
    level: 3,
    pointsPerFlag: 5,
    color: "text-yellow-400",
    bgColor: "bg-yellow-950/40",
    borderColor: "border-yellow-700",
    flags: [
      {
        id: "party_lifestyle",
        label: "Párty životný štýl po 25. roku / drogy a alkohol",
        description: "Pravidelné párty, nadmerný alkohol alebo drogy – nízka sebaregulácia.",
        weight: 5,
      },
      {
        id: "social_media",
        label: "Závislosť na validácii zo sociálnych sietí",
        description: "Pravidelne zverejňuje vyzývavé fotky, hľadá pozornosť od cudzích mužov online.",
        weight: 5,
      },
      {
        id: "drama_queen",
        label: "Časté emocionálne výbuchy / Drama Queen",
        description: "Premieňa drobnosti na krízy; nezvláda emócie bez scén a hádok.",
        weight: 5,
      },
      {
        id: "sex_work",
        label: "História v sexbiznise alebo ako Sugar Baby",
        description: "OnlyFans, striptíz, eskort – komodifikácia sexuality v minulosti.",
        weight: 5,
      },
    ],
  },
  {
    id: "secondary",
    title: "Úroveň 2 – Sekundárne varovné signály",
    level: 2,
    pointsPerFlag: 3,
    color: "text-blue-400",
    bgColor: "bg-blue-950/40",
    borderColor: "border-blue-700",
    flags: [
      {
        id: "tattoos",
        label: "Nadmerné tetovania a piercingy na viditeľných miestach",
        description: "Signalizácia impulzivity, traumy alebo príslušnosti k nepriateľským subkultúram.",
        weight: 3,
      },
      {
        id: "debt",
        label: "Finančná nezodpovednosť a veľké dlhy",
        description: "Neschopnosť hospodáriť s peniazmi – nízka časová preferencia, riziko parazitizmu.",
        weight: 3,
      },
      {
        id: "competition",
        label: "Neustála súťaživosť s partnerom",
        description: "Snaží sa dokazovať, že zarába viac / vie viac / má viac pravdy.",
        weight: 3,
      },
      {
        id: "baby_rabies",
        label: "Baby Rabies – obsesia deťmi a svadbou",
        description: "Zúfalá snaha o záväzok bez ohľadu na kvalitu vzťahu; muž = nositeľ zdrojov.",
        weight: 3,
      },
    ],
  },
];

const MAX_SCORE = CATEGORIES.reduce(
  (sum, cat) => sum + cat.flags.reduce((s, f) => s + f.weight, 0),
  0
);

function getVerdict(score: number): {
  label: string;
  sublabel: string;
  color: string;
  barColor: string;
  emoji: string;
} {
  const pct = (score / MAX_SCORE) * 100;
  if (pct === 0)
    return {
      label: "Žiadne red flags",
      sublabel: "Nulové riziko – ideálna kandidátka.",
      color: "text-emerald-400",
      barColor: "bg-emerald-500",
      emoji: "✅",
    };
  if (pct <= 5)
    return {
      label: "Nízke riziko",
      sublabel: "Zanedbateľné varovné signály – pokračuj v preverovaní.",
      color: "text-green-400",
      barColor: "bg-green-500",
      emoji: "🟢",
    };
  if (pct <= 15)
    return {
      label: "Stredné riziko",
      sublabel: "Znateľné varovné signály – postupuj opatrne a dôkladne previeraj.",
      color: "text-yellow-400",
      barColor: "bg-yellow-500",
      emoji: "🟡",
    };
  if (pct <= 31)
    return {
      label: "Vysoké riziko",
      sublabel: "Vážne varovné signály – zvažuj pokračovanie vzťahu.",
      color: "text-orange-400",
      barColor: "bg-orange-500",
      emoji: "🟠",
    };
  return {
    label: "Maximálne riziko",
    sublabel: "Kritické varovné signály – odporúčaný okamžitý odchod.",
    color: "text-red-400",
    barColor: "bg-red-600",
    emoji: "🔴",
  };
}

function parseUrlState() {
  if (typeof window === "undefined") return null;
  try {
    const s = new URLSearchParams(window.location.search).get("s");
    if (!s) return null;
    return JSON.parse(decodeURIComponent(escape(atob(s))));
  } catch {
    return null;
  }
}

export default function RedFlagCalculator() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    const u = parseUrlState();
    if (u && Array.isArray(u.c)) {
      const init: Record<string, boolean> = {};
      (u.c as string[]).forEach((id) => { init[id] = true; });
      return init;
    }
    return {};
  });
  const [name, setName] = useState<string>(() => {
    const u = parseUrlState();
    return typeof u?.n === "string" ? u.n : "";
  });
  const [age, setAge] = useState<number>(() => {
    const u = parseUrlState();
    return typeof u?.a === "number" ? u.a : 24;
  });
  const [smv, setSmv] = useState<number>(() => {
    const u = parseUrlState();
    return typeof u?.smv === "number" ? u.smv : 5;
  });
  const [profiles, setProfiles] = useState<SavedProfile[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("rfk_profiles");
      return raw ? (JSON.parse(raw) as SavedProfile[]) : [];
    } catch {
      return [];
    }
  });
  const [savedFlash, setSavedFlash] = useState<"" | "saved" | "duplicate">("");
  const [copyFlash, setCopyFlash] = useState(false);
  const [shareFlash, setShareFlash] = useState(false);
  const isFirstRender = useRef(true);

  // Sync state to URL
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const activeIds = Object.entries(checked).filter(([, v]) => v).map(([k]) => k);
    const payload = { n: name, a: age, smv, c: activeIds };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const url = new URL(window.location.href);
    url.searchParams.set("s", encoded);
    history.replaceState(null, "", url.toString());
  }, [name, age, smv, checked]);
  const persistProfiles = useCallback((updated: SavedProfile[]) => {
    setProfiles(updated);
    localStorage.setItem("rfk_profiles", JSON.stringify(updated));
  }, []);

  const saveProfile = useCallback(() => {
    const resolvedName = name.trim() || "Partnerka";
    const checkedKeys = JSON.stringify(
      Object.fromEntries(
        Object.entries(checked)
          .filter(([, v]) => v)
          .sort(([a], [b]) => a.localeCompare(b))
      )
    );

    const isDuplicate = profiles.some((p) => {
      const pKeys = JSON.stringify(
        Object.fromEntries(
          Object.entries(p.checked)
            .filter(([, v]) => v)
            .sort(([a], [b]) => a.localeCompare(b))
        )
      );
      return p.name === resolvedName && p.age === age && pKeys === checkedKeys;
    });

    if (isDuplicate) {
      setSavedFlash("duplicate");
      setTimeout(() => setSavedFlash(""), 2000);
      return;
    }

    const now = new Date().getTime();
    const currentScore = CATEGORIES.flatMap((c) => c.flags).reduce(
      (sum, flag) => sum + (checked[flag.id] ? flag.weight : 0),
      0
    );
    const v = getVerdict(currentScore);
    const newProfile: SavedProfile = {
      id: String(now),
      name: resolvedName,
      age,
      checked,
      score: currentScore,
      verdictLabel: v.label,
      verdictEmoji: v.emoji,
      savedAt: now,
    };
    persistProfiles([newProfile, ...profiles]);
    setSavedFlash("saved");
    setTimeout(() => setSavedFlash(""), 2000);
  }, [checked, name, age, profiles, persistProfiles]);

  const loadProfile = useCallback((p: SavedProfile) => {
    setName(p.name);
    setAge(p.age);
    setChecked(p.checked);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const deleteProfile = useCallback((id: string) => {
    persistProfiles(profiles.filter((p) => p.id !== id));
  }, [profiles, persistProfiles]);

  const copyToClipboard = useCallback(() => {
    const resolvedName = name.trim() || "Partnerka";
    const currentScore = CATEGORIES.flatMap((c) => c.flags).reduce(
      (sum, flag) => sum + (checked[flag.id] ? flag.weight : 0),
      0
    );
    const v = getVerdict(currentScore);
    const ph = getAgePhase(age);
    const activeFlags = CATEGORIES.flatMap((c) =>
      c.flags
        .filter((f) => checked[f.id])
        .map((f) => `  [+${f.weight}] ${f.label}`)
    );
    const lines = [
      `■ RED FLAG HODNOTENIE`,
      `Meno: ${resolvedName}`,
      `Vek: ${age} r. (${ph.label})`,
      `Skóre: ${currentScore} / ${MAX_SCORE} (${Math.round((currentScore / MAX_SCORE) * 100)}%)`,
      `SMV (atraktivita): ${smv}/10`,
      `Verdikt: ${v.emoji} ${v.label}`,
      "",
      activeFlags.length > 0 ? `Varovné signály (${activeFlags.length}):` : "Varovné signály: Žiadne",
      ...activeFlags,
    ];
    navigator.clipboard.writeText(lines.join("\n")).then(() => {
      setCopyFlash(true);
      setTimeout(() => setCopyFlash(false), 2000);
    });
  }, [checked, name, age, smv]);

  const copyShareLink = useCallback(() => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareFlash(true);
      setTimeout(() => setShareFlash(false), 2000);
    });
  }, []);

  const score = CATEGORIES.flatMap((c) => c.flags).reduce(
    (sum, flag) => sum + (checked[flag.id] ? flag.weight : 0),
    0
  );

  const verdict = getVerdict(score);
  const phase = getAgePhase(age);

  const topFlags = CATEGORIES.flatMap((c) =>
    c.flags
      .filter((f) => checked[f.id])
      .map((f) => ({ ...f, categoryColor: c.color, categoryLevel: c.level }))
  ).sort((a, b) => b.weight - a.weight);

  const displayName = name.trim() || "Partnerka";

  const toggle = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const reset = () => {
    setChecked({});
    setName("");
    setAge(24);
    setSmv(5);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Red Flag Kalkulačka
          </h1>
          <p className="text-zinc-400 text-sm">
            Zaškrtni všetky varovné signály, ktoré sa týkajú danej osoby. Skóre
            sa aktualizuje v reálnom čase.
          </p>
        </div>

        {/* Saved profiles panel */}
        {profiles.length > 0 && (
          <div className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
            <div className="px-5 py-3 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-zinc-300 text-sm font-semibold">Uložené profily</span>
              <span className="text-xs text-zinc-600 bg-zinc-800 px-2 py-0.5 rounded-full font-medium">
                {profiles.length}
              </span>
            </div>
            <div className="divide-y divide-zinc-800/50">
              {profiles.map((p) => {
                const pct = Math.round((p.score / MAX_SCORE) * 100);
                return (
                  <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="text-xl shrink-0">{p.verdictEmoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{p.name}</p>
                      <p className="text-zinc-500 text-xs">
                        {p.age} r. · {p.score}/{MAX_SCORE} ({pct}%) · {p.verdictLabel}
                      </p>
                    </div>
                    <button
                      onClick={() => loadProfile(p)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-200 transition-colors cursor-pointer shrink-0"
                    >
                      Načítať
                    </button>
                    <button
                      onClick={() => deleteProfile(p.id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-red-900/60 text-zinc-500 hover:text-red-400 transition-colors cursor-pointer shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Name + Age inputs */}
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
              Meno / prezývka
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="napr. Katka"
              maxLength={40}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-white placeholder-zinc-600 text-sm focus:outline-none focus:border-zinc-500 transition-colors"
            />
          </div>

          {/* Age slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
                Vek
              </label>
              <span className="text-white font-bold text-sm">{age} rokov</span>
            </div>
            <input
              type="range"
              min={18}
              max={50}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-zinc-600 text-xs">
              <span>18</span>
              <span>25</span>
              <span>30</span>
              <span>40</span>
              <span>50</span>
            </div>

            {/* Phase badge */}
            <div
              className={`rounded-xl border ${phase.borderColor} ${phase.bgColor} px-4 py-3 space-y-1`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-sm font-semibold ${phase.color}`}>
                  {phase.label}
                </span>
                <span className="text-zinc-500 text-xs">{phase.range}</span>
              </div>
              <p className="text-zinc-400 text-xs">{phase.note}</p>
              <p className={`text-xs font-medium ${phase.color}`}>
                ⚠ {phase.riskNote}
              </p>
            </div>
          </div>

          {/* SMV slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-zinc-400 text-xs font-medium uppercase tracking-wider">
                SMV – Fyzická atraktivita
              </label>
              <span className={`text-sm font-bold ${
                smv >= 8 ? "text-emerald-400" :
                smv >= 6 ? "text-yellow-400" :
                smv >= 4 ? "text-orange-400" : "text-red-400"
              }`}>{smv} / 10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={smv}
              onChange={(e) => setSmv(Number(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
            <div className="flex justify-between text-zinc-600 text-xs">
              <span>1 – Žiadna</span>
              <span>5 – Priemerná</span>
              <span>10 – Top</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        {CATEGORIES.map((category) => {
          const catScore = category.flags.reduce(
            (sum, f) => sum + (checked[f.id] ? f.weight : 0),
            0
          );
          const catMax = category.flags.reduce((s, f) => s + f.weight, 0);
          const catChecked = category.flags.filter((f) => checked[f.id]).length;

          return (
            <div
              key={category.id}
              className={`rounded-2xl border ${category.borderColor} ${category.bgColor} overflow-hidden`}
            >
              {/* Category header */}
              <div className="px-5 py-4 border-b border-zinc-800/60 flex items-center justify-between">
                <div>
                  <h2 className={`font-semibold text-sm ${category.color}`}>
                    {category.title}
                  </h2>
                  <p className="text-zinc-500 text-xs mt-0.5">
                    Váha: {category.pointsPerFlag} bod{category.pointsPerFlag === 1 ? "" : category.pointsPerFlag < 5 ? "y" : "ov"} za signál
                  </p>
                </div>
                <span
                  className={`text-sm font-bold ${catChecked > 0 ? category.color : "text-zinc-600"}`}
                >
                  {catScore}/{catMax}
                </span>
              </div>

              {/* Flags */}
              <div className="divide-y divide-zinc-800/40">
                {category.flags.map((flag) => (
                  <label
                    key={flag.id}
                    htmlFor={flag.id}
                    className={`flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors ${
                      checked[flag.id]
                        ? "bg-zinc-800/50"
                        : "hover:bg-zinc-800/20"
                    }`}
                  >
                    <input
                      id={flag.id}
                      type="checkbox"
                      checked={!!checked[flag.id]}
                      onChange={() => toggle(flag.id)}
                      className="mt-1 h-4 w-4 shrink-0 accent-red-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium ${
                            checked[flag.id]
                              ? "text-white"
                              : "text-zinc-300"
                          }`}
                        >
                          {flag.label}
                        </span>
                        <span
                          className={`shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${
                            checked[flag.id]
                              ? `${category.color} bg-zinc-800`
                              : "text-zinc-600 bg-zinc-800"
                          }`}
                        >
                          +{flag.weight}
                        </span>
                      </div>
                      <p className="text-zinc-500 text-xs mt-1 leading-relaxed">
                        {flag.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          );
        })}

        {/* Final verdict card */}
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 space-y-5">
          <h2 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">
            Záverečné hodnotenie
          </h2>

          {/* Personalized title */}
          <div className="flex items-center gap-4">
            <span className="text-5xl">{verdict.emoji}</span>
            <div>
              <p className={`text-2xl font-bold ${verdict.color}`}>
                {displayName}: {verdict.label}
              </p>
              <p className="text-zinc-400 text-sm mt-1">{verdict.sublabel}</p>
              <p className={`text-xs mt-1 font-medium ${phase.color}`}>
                Fáza: {phase.label} ({age} r.) – {phase.riskNote}
              </p>
              <p className={`text-xs mt-0.5 font-medium ${
                smv >= 8 ? "text-emerald-400" :
                smv >= 6 ? "text-yellow-400" :
                smv >= 4 ? "text-orange-400" : "text-red-400"
              }`}>
                SMV: {smv}/10 – {smv >= 8 ? "Vysoká atraktivita" : smv >= 6 ? "Nadpriemerná" : smv >= 4 ? "Priemerná" : "Podpriemerná"}
              </p>
            </div>
          </div>

          {/* Top contributing flags */}
          {topFlags.length > 0 && (
            <div className="space-y-2">
              <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">
                Hlavné príčiny skóre
              </p>
              <div className="space-y-2">
                {topFlags.map((flag, i) => (
                  <div
                    key={flag.id}
                    className="flex items-center gap-3 bg-zinc-800/60 rounded-xl px-4 py-2.5"
                  >
                    <span className="text-zinc-600 text-xs font-bold w-4 shrink-0">
                      {i + 1}.
                    </span>
                    <span className="text-zinc-200 text-sm flex-1">
                      {flag.label}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-700 ${flag.categoryColor}`}
                    >
                      Úr. {flag.categoryLevel} · +{flag.weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {topFlags.length === 0 && (
            <p className="text-zinc-600 text-sm text-center py-2">
              Žiadne varovné signály zaškrtnuté.
            </p>
          )}

          {/* Score breakdown per category */}
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat) => {
              const cs = cat.flags.reduce(
                (s, f) => s + (checked[f.id] ? f.weight : 0),
                0
              );
              const cm = cat.flags.reduce((s, f) => s + f.weight, 0);
              return (
                <div
                  key={cat.id}
                  className="bg-zinc-800/60 rounded-xl p-3 space-y-1"
                >
                  <p className={`text-xs font-medium ${cat.color}`}>
                    Úroveň {cat.level}
                  </p>
                  <p className="text-white text-lg font-bold">
                    {cs}
                    <span className="text-zinc-600 text-sm font-normal">
                      /{cm}
                    </span>
                  </p>
                  <div className="w-full bg-zinc-700 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${cat.borderColor.replace("border-", "bg-")}`}
                      style={{ width: cm > 0 ? `${(cs / cm) * 100}%` : "0%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={saveProfile}
              className={`py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                savedFlash === "saved"
                  ? "bg-emerald-700 text-white"
                  : savedFlash === "duplicate"
                  ? "bg-zinc-600 text-zinc-300 cursor-not-allowed"
                  : "bg-red-700 hover:bg-red-600 text-white"
              }`}
            >
              {savedFlash === "saved"
                ? "✓ Uložený"
                : savedFlash === "duplicate"
                ? "⚠ Už existuje"
                : "Uložiť profil"}
            </button>
            <button
              onClick={reset}
              className="py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-sm font-medium transition-colors cursor-pointer"
            >
              Resetovať
            </button>
          </div>
          <button
            onClick={copyToClipboard}
            className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              copyFlash
                ? "bg-zinc-600 text-emerald-400"
                : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
            }`}
          >
            {copyFlash ? "✓ Skopírované do schránky" : "📋 Exportovať do schránky"}
          </button>
          <button
            onClick={copyShareLink}
            className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
              shareFlash
                ? "bg-zinc-600 text-emerald-400"
                : "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white"
            }`}
          >
            {shareFlash ? "✓ Link skopírovaný" : "🔗 Zdieľať link"}
          </button>
        </div>

        <p className="text-center text-zinc-700 text-xs pb-4">
          Toto je satirická / edukačná aplikácia. Žiadna osoba by nemala byť
          hodnotená výlučne na základe zoznamov z internetu.
        </p>
      </div>
    </div>
  );
}
