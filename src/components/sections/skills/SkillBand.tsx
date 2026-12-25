import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { CanvasBackdrop } from "../CanvasBackdrop";
import { skillsData, type SkillItem } from "@/data/skills";

/**
 * Skills, after the reference reels: a full-bleed violet band (Yasir) carrying one sentence
 * whose blank keeps changing (Aditya's "I design ___"). Scrolling turns the word through all
 * seventeen skills, and beside each one a case file: a comic panel of the noir me solving it.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const AREA: Record<SkillItem["category"], string> = {
  "Marketing Strategy": "strategy",
  "Creative & UX": "persuasion",
  "Analytics & Data": "measurement",
  "Technical & CS": "code",
};

const artUrl = (s: SkillItem) => `/images/skills/${s.art}.webp`;

const ORDER = (
  [
    "Marketing Strategy",
    "Creative & UX",
    "Analytics & Data",
    "Technical & CS",
  ] as const
).flatMap((c) => skillsData.filter((s) => s.category === c));

const pad = (n: number) => String(n).padStart(2, "0");

export const SkillBand: React.FC = () => {
  const reduce = useReducedMotion();
  return reduce ? <BandList /> : <BandRun />;
};

const BandRun: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setI(
      Math.min(
        ORDER.length - 1,
        Math.max(0, Math.floor(v * ORDER.length * 1.02)),
      ),
    ),
  );
  const skill = ORDER[i];
  // Fetch the next two panels ahead, so a fast scroll never shows an empty frame
  useEffect(() => {
    for (const k of [i + 1, i + 2]) {
      if (ORDER[k]?.art) new Image().src = artUrl(ORDER[k]);
    }
  }, [i]);

  return (
    <section
      id="skills"
      ref={ref}
      aria-labelledby="skills-title"
      className="relative bg-paper text-ink"
      style={{ height: `${ORDER.length * 22}svh` }}
    >
      <div className="sticky top-0 isolate flex h-[100svh] flex-col overflow-hidden">
        <CanvasBackdrop />
        {/* Corner HUD */}
        <div className="mx-auto flex w-full max-w-[var(--container)] items-start justify-between px-[var(--gutter)] pt-[clamp(5rem,12svh,7rem)] font-mono text-[13px] text-muted">
          <h2 id="skills-title">seventeen skills, one sentence</h2>
          <span aria-hidden="true">
            {pad(i + 1)} / {ORDER.length}
          </span>
        </div>

        <div className="mx-auto grid w-full max-w-[var(--container)] flex-1 grid-cols-1 content-center items-center gap-6 px-[var(--gutter)] md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:gap-10">
          {/* The sentence, under a label that names the skill it is about */}
          <div className="min-w-0">
            <div className="relative h-11">
              <AnimatePresence initial={false}>
                <motion.p
                  key={skill.name}
                  className="absolute left-0 top-0 inline-flex max-w-full items-center gap-2 rounded-full bg-accent py-1.5 pl-1.5 pr-4 text-[15px] font-bold text-accent-ink md:text-[18px]"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <span className="rounded-full bg-paper px-2.5 py-1 font-mono text-[12px] font-normal text-accent">
                    {AREA[skill.category]}
                  </span>
                  <span className="truncate">{skill.name}</span>
                </motion.p>
              </AnimatePresence>
            </div>
            <p
              className="mt-4 min-w-0 text-[clamp(2.5rem,7.4vw,7.5rem)] font-black leading-[0.92] tracking-[-0.055em] [overflow-wrap:break-word]"
              aria-live="polite"
            >
              <span className="block">I</span>
              <span className="relative block min-h-[2.9em] overflow-hidden pb-[0.08em]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={skill.verb}
                    className="block"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{
                      y: "-40%",
                      opacity: 0,
                      transition: { duration: 0.16 },
                    }}
                    transition={{ duration: 0.42, ease: EASE_OUT }}
                  >
                    {skill.verb}
                    <span className="text-accent">.</span>
                  </motion.span>
                </AnimatePresence>
              </span>
            </p>
          </div>

          {/* The case file: one comic panel per skill */}
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[min(13rem,34svh)] md:max-w-[19rem]">
            <AnimatePresence initial={false}>
              <motion.figure
                key={skill.name}
                className="absolute inset-0 flex flex-col rounded-[4px] bg-paper-3 p-3 pb-4 text-ink shadow-[0_40px_80px_-30px_var(--color-ink)] ring-1 ring-hairline"
                initial={{ opacity: 0, y: 50, rotate: i % 2 ? 9 : -9 }}
                animate={{ opacity: 1, y: 0, rotate: i % 2 ? 3 : -3 }}
                exit={{
                  opacity: 0,
                  y: -30,
                  rotate: i % 2 ? -6 : 6,
                  transition: { duration: 0.25 },
                }}
                transition={{ type: "spring", duration: 0.6, bounce: 0.25 }}
              >
                <span className="relative block min-h-0 flex-1 overflow-hidden ring-2 ring-ink">
                  {skill.art ? (
                    <img
                      src={artUrl(skill)}
                      alt=""
                      width={800}
                      height={800}
                      decoding="async"
                      className="h-full w-full bg-paper-2 object-cover"
                    />
                  ) : (
                    // No panel yet: the case is titled, on a halftone, like the cover of a file
                    <span className="case-halftone flex h-full w-full items-end bg-paper-2 p-4">
                      <span className="min-w-0 text-[clamp(1.5rem,2.6vw,2.25rem)] font-black leading-[0.95] tracking-[-0.045em] [overflow-wrap:break-word]">
                        {skill.short}
                        <span className="text-accent">.</span>
                      </span>
                    </span>
                  )}
                  <span className="absolute left-0 top-0 bg-paper px-2 py-0.5 font-mono text-[11px] ring-2 ring-ink">
                    case {pad(i + 1)}
                  </span>
                </span>
                <figcaption className="mt-3">
                  <span className="block font-mono text-[11px] text-muted">
                    proven in
                  </span>
                  <span className="block text-[15px] font-bold leading-snug">
                    {skill.proof.join(", ")}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>

        {/* Progress: seventeen ticks in four groups */}
        <div
          className="mx-auto w-full max-w-[var(--container)] px-[var(--gutter)] pb-[clamp(1.5rem,5svh,3rem)]"
          aria-hidden="true"
        >
          <div className="flex gap-2 md:gap-3">
            {(Object.keys(AREA) as SkillItem["category"][]).map((cat) => {
              const items = ORDER.map((s, k) => ({ s, k })).filter(
                (x) => x.s.category === cat,
              );
              const on = skill.category === cat;
              return (
                <div
                  key={cat}
                  className="min-w-0"
                  style={{ flex: items.length }}
                >
                  <div className="flex gap-1">
                    {items.map(({ k }) => (
                      <span
                        key={k}
                        className={`h-1.5 flex-1 rounded-full transition-[background-color] duration-200 ${k <= i ? "bg-accent" : "bg-guide"}`}
                      />
                    ))}
                  </div>
                  <p
                    className={`mt-2 truncate font-mono text-[11px] transition-colors duration-200 md:text-[12px] ${on ? "text-ink" : "text-muted"}`}
                  >
                    {AREA[cat]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

/** With reduced motion: the whole sentence, every ending at once. */
const BandList: React.FC = () => (
  <section
    id="skills"
    aria-labelledby="skills-title"
    className="relative isolate bg-paper py-20 text-ink"
  >
    <CanvasBackdrop />
    <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
      <h2 id="skills-title" className="font-mono text-[13px] text-muted">
        seventeen skills, one sentence
      </h2>
      <p className="mt-3 text-[clamp(3rem,14vw,5rem)] font-black leading-none tracking-[-0.05em]">
        I&hellip;
      </p>
      <ul className="mt-6 space-y-5">
        {ORDER.map((s) => (
          <motion.li
            key={s.name}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <span className="block text-[clamp(1.5rem,7vw,2.2rem)] font-black leading-[1.05] tracking-[-0.03em]">
              {s.verb}
              <span className="text-accent">.</span>
            </span>
            <span className="mt-1 block font-mono text-[12px] text-muted">
              proven in {s.proof.join(", ")}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  </section>
);
