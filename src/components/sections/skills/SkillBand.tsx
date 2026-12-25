import React, { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { skillsData, type SkillItem } from "@/data/skills";

/**
 * Skills, after the reference reels: a full-bleed violet band (Yasir) carrying one sentence
 * whose blank keeps changing (Aditya's "I design ___"). Scrolling turns the word through all
 * seventeen skills, and beside each one a polaroid shows the project that proves it.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const AREA: Record<SkillItem["category"], string> = {
  "Marketing Strategy": "strategy",
  "Creative & UX": "persuasion",
  "Analytics & Data": "measurement",
  "Technical & CS": "code",
};

const COVER: Record<string, string> = {
  "Drott Media": "drott-media",
  "Issac Luxe": "issac-luxe",
  CareYogis: "careyogis",
  Credora: "credora",
  "Kifa Homes": "kifa-homes",
  GrowthLab: "growthlab",
};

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
  const cover = skill.proof.map((p) => COVER[p]).find(Boolean);

  return (
    <section
      id="skills"
      ref={ref}
      aria-labelledby="skills-title"
      className="relative bg-accent text-accent-ink"
      style={{ height: `${ORDER.length * 22}svh` }}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        {/* Corner HUD */}
        <div className="mx-auto flex w-full max-w-[var(--container)] items-start justify-between px-[var(--gutter)] pt-[clamp(5rem,12svh,7rem)] font-mono text-[13px] text-accent-ink/75">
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
                  className="absolute left-0 top-0 inline-flex max-w-full items-center gap-2 rounded-full bg-paper py-1.5 pl-1.5 pr-4 text-[15px] font-bold text-accent md:text-[18px]"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.14 } }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                >
                  <span className="rounded-full bg-accent px-2.5 py-1 font-mono text-[12px] font-normal text-paper">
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
                    <span className="text-ink">.</span>
                  </motion.span>
                </AnimatePresence>
              </span>
            </p>
          </div>

          {/* The receipt */}
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[min(13rem,34svh)] md:max-w-[19rem]">
            <AnimatePresence initial={false}>
              <motion.figure
                key={skill.name}
                className="absolute inset-0 flex flex-col rounded-[4px] bg-paper p-3 pb-4 text-ink shadow-[0_40px_80px_-30px_var(--color-ink)]"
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
                {cover ? (
                  <img
                    src={`/images/work/${cover}.webp`}
                    alt=""
                    className="min-h-0 w-full flex-1 bg-paper-2 object-cover"
                  />
                ) : (
                  <span className="flex min-h-0 flex-1 items-center justify-center bg-paper-2 px-5 text-center text-[clamp(1.2rem,1.8vw,1.6rem)] font-black leading-tight tracking-[-0.02em]">
                    {skill.proof[0]}
                  </span>
                )}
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
                        className={`h-1.5 flex-1 rounded-full transition-[background-color] duration-200 ${k <= i ? "bg-paper" : "bg-paper/25"}`}
                      />
                    ))}
                  </div>
                  <p
                    className={`mt-2 truncate font-mono text-[11px] transition-colors duration-200 md:text-[12px] ${on ? "text-paper" : "text-paper/55"}`}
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
    className="relative bg-accent py-20 text-paper"
  >
    <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
      <h2 id="skills-title" className="font-mono text-[13px] text-accent-ink/75">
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
              <span className="text-ink">.</span>
            </span>
            <span className="mt-1 block font-mono text-[12px] text-accent-ink/75">
              proven in {s.proof.join(", ")}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  </section>
);
