"use client";

import { useState, useMemo } from "react";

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
  color: string;
  bgColor: string;
  borderColor: string;
  flags: RedFlag[];
}

const CATEGORIES: Category[] = [
  {
    id: "fatal",
    title: "Úroveň 5 – Fatálne varovné signály",
    level: 5,
    color: "text-red-400",
    bgColor: "bg-red-950/40",
    borderColor: "border-red-700",
    flags: [
      {
        id: "single_mom",
        label: "Slobodná matka",
        description: "Má dieťa/deti z predchádzajúceho vzťahu bez otca v domácnosti.",
        weight: 5,
      },
      {
        id: "high_count",
        label: "Vysoký počet sexuálnych partnerov (10+)",
        description: "Má za sebou značnú promisknú minulosť – znížená schopnosť pair-bondingu.",
        weight: 5,
      },
      {
        id: "feminist",
        label: "Radikálna feministická ideológia",
        description: "Silne sa identifikuje s feminizmom, neprijíma tradičné rodové roly.",
        weight: 5,
      },
      {
        id: "false_accusations",
        label: "História falošných obvinení alebo právnej agresivity",
        description: "V minulosti zneužívala obvinenia alebo právny systém voči partnerom.",
        weight: 5,
      },
    ],
  },
  {
    id: "critical",
    title: "Úroveň 4 – Kritické psychologické signály",
    level: 4,
    color: "text-orange-400",
    bgColor: "bg-orange-950/40",
    borderColor: "border-orange-700",
    flags: [
      {
        id: "daddy_issues",
        label: "Nestabilné otcovské vzory (Daddy Issues)",
        description: "Absentujúci alebo toxický otec v detstve; neustála potreba mužskej validácie.",
        weight: 4,
      },
      {
        id: "pathological_lying",
        label: "Patologické klamstvo a manipulácia",
        description: "Chronicky klame o dôležitých aspektoch života – financiách, minulosti, vzťahoch.",
        weight: 4,
      },
      {
        id: "bpd_narcissism",
        label: "Znaky BPD / narcizmu (love-bombing, gaslighting)",
        description: "Extrémna intenzita na začiatku, spochybňovanie reality partnera, hra obete.",
        weight: 4,
      },
      {
        id: "orbiters",
        label: "Udržiava ex-partnerov a mužských orbitérov",
        description: "Odmieta vymazať čísla bývalých, aktívne si udržiava záložné plány.",
        weight: 4,
      },
    ],
  },
  {
    id: "lifestyle",
    title: "Úroveň 3 – Životný štýl a sociálna dynamika",
    level: 3,
    color: "text-yellow-400",
    bgColor: "bg-yellow-950/40",
    borderColor: "border-yellow-700",
    flags: [
      {
        id: "party_lifestyle",
        label: "Párty životný štýl po 25. roku / drogy a alkohol",
        description: "Pravidelné párty, nadmerný alkohol alebo drogy – nízka sebaregulácia.",
        weight: 3,
      },
      {
        id: "social_media",
        label: "Závislosť na validácii zo sociálnych sietí",
        description: "Pravidelne zverejňuje vyzývavé fotky, hľadá pozornosť od cudzích mužov online.",
        weight: 3,
      },
      {
        id: "drama_queen",
        label: "Časté emocionálne výbuchy / Drama Queen",
        description: "Premieňa drobnosti na krízy; nezvláda emócie bez scén a hádok.",
        weight: 3,
      },
      {
        id: "sex_work",
        label: "História v sexbiznise alebo ako Sugar Baby",
        description: "OnlyFans, striptíz, eskort – komodifikácia sexuality v minulosti.",
        weight: 3,
      },
    ],
  },
  {
    id: "secondary",
    title: "Úroveň 2 – Sekundárne varovné signály",
    level: 2,
    color: "text-blue-400",
    bgColor: "bg-blue-950/40",
    borderColor: "border-blue-700",
    flags: [
      {
        id: "tattoos",
        label: "Nadmerné tetovania a piercingy na viditeľných miestach",
        description: "Signalizácia impulzivity, traumy alebo príslušnosti k nepriateľským subkultúram.",
        weight: 2,
      },
      {
        id: "debt",
        label: "Finančná nezodpovednosť a veľké dlhy",
        description: "Neschopnosť hospodáriť s peniazmi – nízka časová preferencia, riziko parazitizmu.",
        weight: 2,
      },
      {
        id: "competition",
        label: "Neustála súťaživosť s partnerom",
        description: "Snaží sa dokazovať, že zarába viac / vie viac / má viac pravdy.",
        weight: 2,
      },
      {
        id: "baby_rabies",
        label: "Baby Rabies – obsesia deťmi a svadbou",
        description: "Zúfalá snaha o záväzok bez ohľadu na kvalitu vzťahu; muž = nositeľ zdrojov.",
        weight: 2,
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
  if (pct <= 15)
    return {
      label: "Nízke riziko",
      sublabel: "Zanedbateľné varovné signály – pokračuj v preverovaní.",
      color: "text-green-400",
      barColor: "bg-green-500",
      emoji: "🟢",
    };
  if (pct <= 35)
    return {
      label: "Stredné riziko",
      sublabel: "Znateľné varovné signály – postupuj opatrne a dôkladne previeraj.",
      color: "text-yellow-400",
      barColor: "bg-yellow-500",
      emoji: "🟡",
    };
  if (pct <= 60)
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

export default function RedFlagCalculator() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const score = useMemo(
    () =>
      CATEGORIES.flatMap((c) => c.flags).reduce(
        (sum, flag) => sum + (checked[flag.id] ? flag.weight : 0),
        0
      ),
    [checked]
  );

  const flagCount = Object.values(checked).filter(Boolean).length;
  const verdict = getVerdict(score);
  const barWidth = Math.round((score / MAX_SCORE) * 100);

  const toggle = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const reset = () => setChecked({});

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

        {/* Live score bar */}
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-zinc-400 text-sm font-medium">
              Celkové skóre
            </span>
            <span className={`text-2xl font-bold ${verdict.color}`}>
              {score} / {MAX_SCORE}
            </span>
          </div>
          <div className="w-full bg-zinc-800 rounded-full h-3 overflow-hidden">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${verdict.barColor}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">{verdict.emoji}</span>
            <div>
              <span className={`font-semibold text-sm ${verdict.color}`}>
                {verdict.label}
              </span>
              <p className="text-zinc-500 text-xs">{verdict.sublabel}</p>
            </div>
            <span className="ml-auto text-zinc-600 text-xs">
              {flagCount} {flagCount === 1 ? "signál" : flagCount >= 2 && flagCount <= 4 ? "signály" : "signálov"}
            </span>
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
                    Váha: {category.level} bod{category.level > 1 ? "y" : ""} za signál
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
        <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-6 space-y-4">
          <h2 className="text-zinc-400 text-sm font-medium uppercase tracking-wider">
            Záverečné hodnotenie
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-5xl">{verdict.emoji}</span>
            <div>
              <p className={`text-2xl font-bold ${verdict.color}`}>
                {verdict.label}
              </p>
              <p className="text-zinc-400 text-sm mt-1">{verdict.sublabel}</p>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="grid grid-cols-2 gap-3 pt-2">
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

          <button
            onClick={reset}
            className="w-full mt-2 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Resetovať kalkulačku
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
