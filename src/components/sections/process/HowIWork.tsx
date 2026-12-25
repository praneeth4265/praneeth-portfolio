import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { CanvasBackdrop } from "../CanvasBackdrop";

/**
 * How I work, after the "How I work" pills in the reference reels: the steps sit on one wavy
 * line, and the line runs sideways as you scroll down. The indigo dot, the site's travelling
 * motif, rides the wave at the centre of the screen and lights each step as it arrives. Every
 * step plays a small working artifact instead of a paragraph: the persona, the rewritten
 * headline, the page assembling, the ads, the events firing, and the loop back to the start.
 */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/** Each step's light, from the two-light grade in tokens.css. */
const stepColor = (i: number) => `var(--color-step-${Math.max(0, i) + 1})`;
/** The section plays on the hero's paper canvas, where the stage lights would read as a stain: only a trace of each stays */
const ON_PAPER = 0.3;
/** How strongly the key and the practical fall on the stage at each step. */
const LIGHTS: [key: number, practical: number][] = [
  [0.12, 0],
  [0.2, 0],
  [0.22, 0.03],
  [0.07, 0.24],
  [0.05, 0.17],
  [0.18, 0.06],
];
/** A scene re-points the accent at its step's light, so its artifact, pill and label follow. */
const stepAccent = (i: number) =>
  ({ "--color-accent-on-stage": stepColor(i) }) as React.CSSProperties;

interface Step {
  name: string;
  /** The mental model the step runs on. */
  model: string;
  head: string;
  line: string;
  Artifact: React.FC<{ on: boolean }>;
}

/* ---------- the artifacts ---------- */

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => (
  <div
    className={`w-[min(100%,23rem)] rounded-[14px] bg-stage-2 p-4 shadow-[0_30px_60px_-30px_var(--color-ink)] ring-1 ring-stage-rule sm:p-5 ${className}`}
  >
    {children}
  </div>
);

const Persona: React.FC<{ on: boolean }> = ({ on }) => {
  const rows = [
    ["wants", "booked calls, not likes"],
    ["fears", "another vendor who goes quiet"],
    ["scrolls", "LinkedIn at 7am, Instagram at 11pm"],
  ];
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent-on-stage text-[15px] font-black text-stage">
          AO
        </span>
        <div>
          <p className="text-[15px] font-bold leading-tight">
            The agency owner
          </p>
          <p className="font-mono text-[11px] text-on-stage-muted">
            example persona, B2B
          </p>
        </div>
      </div>
      <dl className="mt-4 space-y-2.5">
        {rows.map(([k, v], i) => (
          <motion.div
            key={k}
            className="flex items-baseline gap-3 border-t border-stage-rule pt-2.5"
            initial={false}
            animate={on ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
            transition={{
              duration: 0.4,
              ease: EASE_OUT,
              delay: 0.2 + i * 0.15,
            }}
          >
            <dt className="w-14 shrink-0 font-mono text-[11px] text-on-stage-muted">
              {k}
            </dt>
            <dd className="relative text-[14px] font-semibold leading-snug">
              {i === 0 && (
                <motion.span
                  className="absolute -inset-x-1 inset-y-0 origin-left rounded-[3px] bg-accent-on-stage/30"
                  initial={false}
                  animate={{ scaleX: on ? 1 : 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.9 }}
                />
              )}
              <span className="relative">{v}</span>
            </dd>
          </motion.div>
        ))}
      </dl>
    </Card>
  );
};

const useTyped = (text: string, on: boolean, delay = 0) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(
        () =>
          setN((c) =>
            c >= text.length ? (window.clearInterval(id), c) : c + 1,
          ),
        38,
      );
    }, delay);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [on, text, delay]);
  return text.slice(0, n);
};

const OneLiner: React.FC<{ on: boolean }> = ({ on }) => {
  const better = "More booked calls. Fewer dead leads.";
  const typed = useTyped(better, on, 900);
  const done = typed.length === better.length;
  return (
    <Card>
      <p className="font-mono text-[11px] text-on-stage-muted">
        headline, draft 1
      </p>
      <p className="relative mt-1 inline-block text-[15px] text-on-stage-muted">
        We offer end-to-end digital solutions.
        <motion.span
          className="absolute inset-x-0 top-1/2 h-[2px] origin-left bg-accent-on-stage"
          initial={false}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.35 }}
        />
      </p>
      <p className="mt-4 font-mono text-[11px] text-on-stage-muted">draft 9</p>
      <p className="mt-1 min-h-[2.6em] text-[clamp(1.2rem,2.2vw,1.55rem)] font-black leading-tight tracking-[-0.02em]">
        {typed}
        <span
          className={`ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-accent-on-stage ${done ? "opacity-0" : "opacity-100"}`}
        />
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {["value prop", "clarity", "urgency"].map((c, i) => (
          <motion.li
            key={c}
            className="flex items-center gap-1 rounded-full bg-stage px-2.5 py-1 text-[12px] font-semibold ring-1 ring-stage-rule"
            initial={false}
            animate={
              done ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }
            }
            transition={{
              type: "spring",
              duration: 0.4,
              bounce: 0.3,
              delay: i * 0.1,
            }}
          >
            <Check />
            {c}
          </motion.li>
        ))}
      </ul>
    </Card>
  );
};

const Check: React.FC = () => (
  <svg
    viewBox="0 0 16 16"
    width="13"
    height="13"
    className="shrink-0 stroke-accent-on-stage"
    fill="none"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 8.5 6.5 12 13 4.5" />
  </svg>
);

const PageBuild: React.FC<{ on: boolean }> = ({ on }) => {
  const block = (i: number) => ({
    initial: false as const,
    animate: on ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    transition: { duration: 0.45, ease: EASE_OUT, delay: 0.15 + i * 0.18 },
  });
  return (
    <div className="w-[min(100%,23rem)]">
      <Card className="relative w-full space-y-3 overflow-hidden">
        <motion.div {...block(0)} className="flex items-center justify-between">
          <span className="h-2.5 w-14 rounded-full bg-on-stage/70" />
          <span className="flex gap-1.5">
            <span className="h-2 w-8 rounded-full bg-on-stage/25" />
            <span className="h-2 w-8 rounded-full bg-on-stage/25" />
          </span>
        </motion.div>
        <motion.div
          {...block(1)}
          className="space-y-2 rounded-[8px] bg-stage p-3"
        >
          <span className="block h-3.5 w-11/12 rounded-full bg-on-stage" />
          <span className="block h-3.5 w-2/3 rounded-full bg-on-stage" />
          <span className="block h-2 w-3/4 rounded-full bg-on-stage/30" />
          <motion.span
            className="mt-1 inline-block rounded-full bg-accent-on-stage px-3 py-1 text-[11px] font-bold text-stage"
            initial={false}
            animate={on ? { scale: [1, 1, 0.9, 1.06, 1] } : { scale: 1 }}
            transition={{
              duration: 0.6,
              delay: 1.6,
              times: [0, 0.4, 0.55, 0.8, 1],
            }}
          >
            Book a call
          </motion.span>
        </motion.div>
        <motion.div {...block(2)} className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((k) => (
            <span key={k} className="space-y-1.5 rounded-[6px] bg-stage p-2">
              <span className="block h-1.5 w-full rounded-full bg-on-stage/30" />
              <span className="block h-1.5 w-2/3 rounded-full bg-on-stage/30" />
            </span>
          ))}
        </motion.div>
        <motion.div {...block(3)} className="flex gap-2">
          <span className="h-7 flex-1 rounded-[6px] bg-stage ring-1 ring-stage-rule" />
          <span className="h-7 w-16 rounded-[6px] bg-on-stage" />
        </motion.div>
        {/* The visitor's cursor, heading for the button */}
        <motion.svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          className="absolute left-[34%] top-[44%] fill-on-stage"
          initial={false}
          animate={
            on
              ? { x: [150, 0], y: [130, 0], opacity: [0, 1] }
              : { x: 150, y: 130, opacity: 0 }
          }
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 0.9 }}
          aria-hidden="true"
        >
          <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" />
        </motion.svg>
      </Card>
      <p className="mt-3 flex flex-wrap gap-1.5">
        {["WordPress", "Shopify", "React"].map((t) => (
          <span
            key={t}
            className="rounded-full px-2.5 py-1 text-[12px] font-semibold text-on-stage-muted ring-1 ring-stage-rule"
          >
            {t}
          </span>
        ))}
      </p>
    </div>
  );
};

const Ads: React.FC<{ on: boolean }> = ({ on }) => (
  <div className="relative h-[min(19rem,40svh)] w-[min(100%,25rem)]">
    <motion.div
      className="absolute left-0 top-0 w-[64%]"
      initial={false}
      animate={
        on ? { opacity: 1, x: 0, rotate: -5 } : { opacity: 0, x: 60, rotate: 4 }
      }
      transition={{ type: "spring", duration: 0.7, bounce: 0.25, delay: 0.15 }}
    >
      <p className="mb-1.5 font-mono text-[11px] text-on-stage-muted">
        Meta Ads, the feed
      </p>
      <div className="rounded-[12px] bg-on-stage p-2.5 text-stage shadow-[0_30px_50px_-25px_var(--color-ink)]">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-full bg-accent" />
          <span className="leading-tight">
            <span className="block text-[12px] font-bold">Your brand</span>
            <span className="block text-[10px] opacity-60">Sponsored</span>
          </span>
        </div>
        <div className="mt-2 flex aspect-[16/10] w-full flex-col justify-end rounded-[6px] bg-accent p-2.5 text-accent-ink">
          <span className="text-[clamp(0.95rem,1.6vw,1.2rem)] font-black leading-[0.95] tracking-[-0.03em]">
            Fewer dead leads.
          </span>
        </div>
        <p className="mt-2 text-[12px] font-bold leading-snug">
          More booked calls, starting this week.
        </p>
        <span className="mt-2 block rounded-[6px] bg-stage py-1 text-center text-[11px] font-bold text-on-stage">
          Book a call
        </span>
      </div>
    </motion.div>
    <motion.div
      className="absolute bottom-0 right-0 w-[60%]"
      initial={false}
      animate={
        on ? { opacity: 1, x: 0, rotate: 4 } : { opacity: 0, x: 80, rotate: 10 }
      }
      transition={{ type: "spring", duration: 0.7, bounce: 0.25, delay: 0.45 }}
    >
      <p className="mb-1.5 text-right font-mono text-[11px] text-on-stage-muted">
        ChatGPT Ads, the question
      </p>
      <div className="space-y-2 rounded-[12px] bg-stage-2 p-3 shadow-[0_30px_50px_-25px_var(--color-ink)] ring-1 ring-stage-rule">
        <p className="ml-auto w-fit max-w-[90%] rounded-[10px] bg-stage px-2.5 py-1.5 text-[11px] leading-snug">
          How do I get more B2B leads?
        </p>
        <span className="block h-1.5 w-full rounded-full bg-on-stage/25" />
        <span className="block h-1.5 w-4/5 rounded-full bg-on-stage/25" />
        <div className="rounded-[8px] p-2 ring-1 ring-accent-on-stage/60">
          <p className="text-[10px] text-accent-on-stage">Sponsored</p>
          <p className="text-[11px] font-bold leading-snug">
            Your brand: more booked calls
          </p>
        </div>
      </div>
    </motion.div>
  </div>
);

const Events: React.FC<{ on: boolean }> = ({ on }) => {
  const rows = [
    ["page_view", "GA4"],
    ["scroll_75", "GTM"],
    ["cta_click", "GTM"],
    ["generate_lead", "Pixel"],
    ["lead to Zoho CRM", "Zapier"],
  ];
  return (
    <Card>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[11px] text-on-stage-muted">live events</p>
        <motion.span
          className="h-2 w-2 rounded-full bg-accent-on-stage"
          animate={on ? { opacity: [1, 0.25, 1] } : { opacity: 0.25 }}
          transition={
            on ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }
          }
        />
      </div>
      <svg
        viewBox="0 0 200 44"
        className="mt-2 h-11 w-full overflow-visible"
        aria-hidden="true"
      >
        <motion.path
          d="M2 40 C 30 38, 40 30, 62 31 S 96 20, 118 22 S 160 8, 198 4"
          className="fill-none stroke-accent-on-stage"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: on ? 1 : 0 }}
          transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.3 }}
        />
      </svg>
      <ul className="mt-2 space-y-1.5 font-mono text-[12px]">
        {rows.map(([e, tag], i) => (
          <motion.li
            key={e}
            className="flex items-center gap-2 rounded-[6px] bg-stage px-2 py-1.5"
            initial={false}
            animate={on ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
            transition={{
              duration: 0.3,
              ease: EASE_OUT,
              delay: 0.3 + i * 0.28,
            }}
          >
            <Check />
            <span className="min-w-0 flex-1 truncate">{e}</span>
            <span className="rounded-full px-1.5 text-[10px] text-on-stage-muted ring-1 ring-stage-rule">
              {tag}
            </span>
          </motion.li>
        ))}
      </ul>
    </Card>
  );
};

const LOOP_S = 7.5;

const Loop: React.FC<{ on: boolean }> = ({ on }) => {
  const names = ["research", "position", "build", "launch", "measure"];
  const reduce = useReducedMotion();
  const run = on && !reduce;
  // One tick per step; every five ticks is another round
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!run) return;
    setTick(0);
    const id = window.setInterval(
      () => setTick((n) => n + 1),
      (LOOP_S * 1000) / names.length,
    );
    return () => window.clearInterval(id);
  }, [run, names.length]);
  const lit = tick % names.length;
  const round = Math.floor(tick / names.length) + 1;
  return (
    <div className="relative aspect-square w-[min(100%,17rem)]">
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="120"
          r="92"
          className="fill-none stroke-stage-rule"
          strokeWidth="2"
          strokeDasharray="2 8"
          strokeLinecap="round"
        />
      </svg>
      {/* The dot, the site's motif, going round */}
      <motion.div
        className="absolute inset-0"
        animate={run ? { rotate: 360 } : { rotate: 0 }}
        transition={
          run
            ? { duration: LOOP_S, ease: "linear", repeat: Infinity }
            : { duration: 0 }
        }
        aria-hidden="true"
      >
        <span
          className="absolute left-1/2 top-[11.7%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-on-stage shadow-[0_0_0_8px_color-mix(in_oklch,var(--color-accent-on-stage)_22%,transparent)] transition-[background-color,box-shadow] duration-300"
          style={stepAccent(run ? lit : 0)}
        />
      </motion.div>
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {names.map((n, i) => {
          const a = (i / names.length) * Math.PI * 2 - Math.PI / 2;
          const hot = run ? i === lit : i === 0;
          return (
            <g
              key={n}
              transform={`translate(${120 + 92 * Math.cos(a)} ${120 + 92 * Math.sin(a)})`}
            >
              <rect
                x="-35"
                y="-12"
                width="70"
                height="24"
                rx="12"
                className={`transition-[fill] duration-300 ${hot ? "" : "fill-stage stroke-stage-rule"}`}
                style={hot ? { fill: stepColor(i) } : undefined}
              />
              <text
                y="4"
                textAnchor="middle"
                className={`font-mono text-[11px] transition-[fill] duration-300 ${hot ? "fill-stage" : "fill-on-stage"}`}
              >
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-[12px] text-on-stage-muted">round</span>
        <span className="text-[clamp(2.2rem,4vw,3.2rem)] font-black leading-none tracking-[-0.05em]">
          {round}
        </span>
      </p>
    </div>
  );
};

const STEPS: Step[] = [
  {
    name: "Research",
    model: "first principles",
    head: "Start with the buyer, not the budget.",
    line: "What they want, what they fear, where they scroll. Ads come after the homework.",
    Artifact: Persona,
  },
  {
    name: "Position",
    model: "Occam’s razor",
    head: "One offer. One line. No fog.",
    line: "If it takes a paragraph to explain, it isn’t ready. I cut until it lands in one breath.",
    Artifact: OneLiner,
  },
  {
    name: "Build",
    model: "the Fogg model",
    head: "Make yes the easy button.",
    line: "A clear reason, less friction, one obvious next step. Built in WordPress, Shopify or React.",
    Artifact: PageBuild,
  },
  {
    name: "Launch",
    model: "attention is rented",
    head: "Be there when they’re looking.",
    line: "Meta Ads catch the scroll. ChatGPT Ads catch the question. Same message, two doors.",
    Artifact: Ads,
  },
  {
    name: "Measure",
    model: "trust, but verify",
    head: "Count everything. Trust only the count.",
    line: "GA4, GTM and the Pixel log every step; Zapier hands each lead to the CRM before it cools.",
    Artifact: Events,
  },
  {
    name: "Repeat",
    model: "compounding",
    head: "Then do it again, smarter.",
    line: "Each round’s data feeds the next round’s research. That’s compounding, and it’s the whole trick.",
    Artifact: Loop,
  },
];

/* ---------- the section ---------- */

export const HowIWork: React.FC = () => {
  const reduce = useReducedMotion();
  return reduce ? <Stacked /> : <Sideways />;
};

const Heading: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={className}>
    <p className="font-mono text-[13px] text-accent-on-stage">how I work</p>
    <h2
      id="process-title"
      className="mt-1 min-w-0 max-w-[11ch] text-[clamp(2.6rem,6vw,6rem)] font-black leading-[0.92] tracking-[-0.055em] [overflow-wrap:break-word]"
    >
      Measure twice, launch once<span className="text-accent-on-stage">.</span>
    </h2>
    <p className="mt-4 max-w-[28ch] text-[clamp(1rem,1.4vw,1.15rem)] leading-snug text-on-stage-muted">
      Most marketing is guessing with a budget. This is the loop I run instead:
      six steps, six mental models.
    </p>
    <p className="mt-6 font-mono text-[12px] text-on-stage-muted">
      keep scrolling, it moves sideways
    </p>
  </div>
);

const StepsText: React.FC = () => (
  <ol className="sr-only">
    {STEPS.map((s) => (
      <li key={s.name}>
        {s.name}, on {s.model}: {s.head} {s.line}
      </li>
    ))}
  </ol>
);

const useViewport = () => {
  const [v, setV] = useState({ w: 1440, h: 900 });
  useEffect(() => {
    const on = () => setV({ w: window.innerWidth, h: window.innerHeight });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return v;
};

const Sideways: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { w: vw, h } = useViewport();
  const phone = vw < 768;

  const sceneW = phone ? vw * 0.88 : Math.min(vw * 0.6, 920);
  const introW = phone ? vw : Math.min(vw * 0.5, 760);
  const trackW = introW + STEPS.length * sceneW + vw * 0.5;
  const travel = trackW - vw;
  const mid = h * (phone ? 0.66 : 0.66);
  const amp = phone ? 18 : 30;
  const c0 = introW + sceneW / 2;

  const waveY = (x: number) =>
    mid +
    amp *
      Math.min(1, Math.max(0, x / c0)) *
      Math.cos(((x - c0) / sceneW) * Math.PI);
  const d = useMemo(() => {
    let s = `M 0 ${mid}`;
    for (let x = 12; x <= trackW; x += 12)
      s += ` L ${x.toFixed(1)} ${waveY(x).toFixed(1)}`;
    return s;
    // waveY depends only on the values below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackW, mid, amp, c0, sceneW]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  // The opening holds still for a beat before the road starts moving
  const HOLD = 0.07;
  const x = useTransform(
    scrollYProgress,
    (v) => -Math.max(0, (v - HOLD) / (1 - HOLD)) * travel,
  );
  const dotX = useTransform(x, (v) => -v + vw / 2);
  // The opening bows out by the time the first step lights up, so one idea holds the screen
  const introFade = useTransform(x, [0, -(sceneW * 0.15)], [1, 0]);
  const dotY = useTransform(dotX, (v) => waveY(v));

  const [active, setActive] = useState(-1);
  const [reached, setReached] = useState(-1);
  useMotionValueEvent(dotX, "change", (v) => {
    const i =
      v < introW + sceneW * 0.15
        ? -1
        : Math.min(STEPS.length - 1, Math.round((v - c0) / sceneW));
    setActive(i);
    setReached((r) => Math.max(r, i));
  });

  const textTop = mid + amp + 40;

  return (
    <section
      id="process"
      ref={ref}
      aria-labelledby="process-title"
      className="canvas-act relative bg-paper text-on-stage"
      style={{ height: h + travel * 1.08 }}
    >
      <StepsText />
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <CanvasBackdrop />
        {/* Two lights on the stage: the indigo key from the upper left, the sodium practical from
            the lower right. Each step sets how much of each falls, so the grade turns warm only
            when the work goes out the door. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[22%] top-[18%] h-[78vmin] w-[78vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-light-key)] blur-[120px] transition-opacity duration-700"
          style={{ opacity: active < 0 ? 0 : LIGHTS[active][0] * ON_PAPER }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[80%] top-[78%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-light-practical)] blur-[120px] transition-opacity duration-700"
          style={{ opacity: active < 0 ? 0 : LIGHTS[active][1] * ON_PAPER }}
        />
        <motion.div
          className="absolute left-0 top-0 h-full"
          style={{ width: trackW, x }}
        >
          {/* The wave: a dashed road ahead, a solid line behind the dot */}
          <svg
            width={trackW}
            height={h}
            className="absolute inset-0 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              {/* The line behind the dot takes each step's light, blending at the hand-offs */}
              <linearGradient id="process-road" gradientUnits="userSpaceOnUse" x1={0} x2={trackW} y1={0} y2={0}>
                {STEPS.flatMap((_, i) => {
                  const a = introW + i * sceneW;
                  return [
                    <stop key={`${i}a`} offset={Math.max(0, (a + (i ? sceneW * 0.12 : -introW)) / trackW)} style={{ stopColor: stepColor(i) }} />,
                    <stop key={`${i}b`} offset={Math.min(1, (a + sceneW * 0.88) / trackW)} style={{ stopColor: stepColor(i) }} />,
                  ];
                })}
              </linearGradient>
              <clipPath id="process-flown">
                <motion.rect x={0} y={0} height={h} width={dotX} />
              </clipPath>
            </defs>
            <path
              d={d}
              className="fill-none stroke-stage-rule"
              strokeWidth={2}
              strokeDasharray="3 9"
              strokeLinecap="round"
            />
            <path
              d={d}
              className="fill-none"
              stroke="url(#process-road)"
              strokeWidth={3}
              strokeLinecap="round"
              clipPath="url(#process-flown)"
            />
            {/* The dot takes the light of the step it is on; the circles inherit the fill */}
            <g className="transition-[fill] duration-500" style={{ fill: stepColor(active) }}>
              <motion.circle cx={dotX} cy={dotY} r={22} fillOpacity={0.18} />
              <motion.circle cx={dotX} cy={dotY} r={8} />
            </g>
          </svg>

          {/* The opening */}
          <motion.div
            className="absolute inset-y-0 left-0 flex items-start px-[var(--gutter)]"
            style={{ width: introW, paddingTop: phone ? "18svh" : "22svh", opacity: introFade }}
          >
            <Heading />
          </motion.div>

          {/* The steps */}
          {STEPS.map((s, i) => {
            const cx = introW + i * sceneW + sceneW / 2;
            const on = i <= reached;
            const now = i === active;
            return (
              <div
                key={s.name}
                className="absolute top-0 h-full"
                style={{ left: cx - sceneW / 2, width: sceneW, ...stepAccent(i) }}
                aria-hidden="true"
              >
                {/* The step number, huge and faint, behind the scene */}
                <span
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 select-none font-black leading-none tracking-[-0.08em]"
                  style={{
                    color: `color-mix(in oklab, ${stepColor(i)} ${now ? 14 : 6}%, var(--color-stage))`,
                    transition: "color 700ms var(--ease-out)",
                    top: phone ? "16svh" : "8svh",
                    fontSize: phone ? "48vw" : "min(30vw, 26rem)",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div
                  className="absolute inset-x-0 flex items-end justify-center px-4"
                  style={{
                    top: phone ? "12svh" : "13svh",
                    height: mid - (phone ? 0.12 : 0.13) * h - 68,
                  }}
                >
                  <motion.div
                    className="flex w-full origin-bottom justify-center lg:scale-[1.28]"
                    initial={false}
                    animate={{
                      opacity: on ? (now ? 1 : 0.18) : 0.12,
                      scale: now ? 1 : 0.94,
                    }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                  >
                    <s.Artifact on={on} />
                  </motion.div>
                </div>

                {/* The pill, on the wave */}
                <span
                  className={`absolute left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-bold transition-[background-color,color,box-shadow] duration-300 ${
                    now
                      ? "bg-accent-on-stage text-stage shadow-[0_0_0_8px_color-mix(in_oklch,var(--color-accent-on-stage)_22%,transparent)]"
                      : on
                        ? "bg-on-stage text-stage"
                        : "bg-stage text-on-stage-muted ring-1 ring-stage-rule"
                  }`}
                  style={{ top: waveY(cx) }}
                >
                  <span className="font-mono text-[11px] font-normal opacity-70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.name}
                </span>

                <motion.div
                  className="absolute inset-x-0 mx-auto max-w-[38ch] px-4 text-center"
                  style={{ top: textTop }}
                  initial={false}
                  animate={{ opacity: now ? 1 : 0, y: now ? 0 : 8 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                >
                  <p className="font-mono text-[12px] text-accent-on-stage">
                    mental model: {s.model}
                  </p>
                  <p className="mt-1 text-balance text-[clamp(1.3rem,2.4vw,2rem)] font-black leading-tight tracking-[-0.03em]">
                    {s.head}
                  </p>
                  <p className="mt-2 text-[15px] leading-snug text-on-stage-muted">
                    {s.line}
                  </p>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

/** With reduced motion: the same steps, stacked, every artifact already played. */
const Stacked: React.FC = () => (
  <section
    id="process"
    aria-labelledby="process-title"
    className="canvas-act relative bg-paper py-24 text-on-stage"
  >
    <CanvasBackdrop />
    <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
      <Heading />
      <ol className="mt-14 grid grid-cols-1 gap-14 md:grid-cols-2">
        {STEPS.map((s, i) => (
          <li key={s.name} className="flex flex-col gap-5" style={stepAccent(i)}>
            <span className="flex w-fit items-center gap-2 rounded-full bg-accent-on-stage px-4 py-2 text-[15px] font-bold text-stage">
              <span className="font-mono text-[11px] font-normal opacity-70">
                {String(i + 1).padStart(2, "0")}
              </span>
              {s.name}
            </span>
            <div aria-hidden="true">
              <s.Artifact on />
            </div>
            <div>
              <p className="font-mono text-[12px] text-accent-on-stage">
                mental model: {s.model}
              </p>
              <p className="mt-1 text-balance text-[clamp(1.3rem,2.4vw,2rem)] font-black leading-tight tracking-[-0.03em]">
                {s.head}
              </p>
              <p className="mt-2 max-w-[38ch] text-[15px] leading-snug text-on-stage-muted">
                {s.line}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
