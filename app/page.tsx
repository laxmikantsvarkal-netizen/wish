"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { Heart, ArrowRight, ArrowLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";

// Import components
import HeartRain from "./components/HeartRain";
import MelodySynth from "./components/MelodySynth";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function capitalise(raw: string): string {
  return raw
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/** Replace __name__ and __sender__ tokens in a template string. */
function fill(template: string, name: string, sender: string): string {
  return template
    .replace(/__name__/g, name || "my love")
    .replace(/__sender__/g, sender || "someone who cares");
}

// ─── Slide Templates ──────────────────────────────────────────────────────────
const SLIDE_TEMPLATES = [
  {
    id: 1,
    emoji: "💍",
    title: "Beautiful Together",
    message:
      "wishing you both endless love, laughter, and beautiful moments together.",
  },
  {
    id: 2,
    emoji: "🌹",
    title: "Made for Each Other",
    message:
      "may your bond always stay strong, joyful, and full of warmth.",
  },
  {
    id: 3,
    emoji: "✨",
    title: "Precious Moments",
    message:
      "every moment together makes your story even more special.",
  },
  {
    id: 4,
    emoji: "🌙",
    title: "Forever Love",
    message:
      "__name__! , wishing you a lifetime of happiness, love, and togetherness.",
  },
  {
    id: 5,
    emoji: "🎉",
    title: "Happy anniversary to __name__",
    message:
      "celebrating a beautiful bond filled with love, smiles, and memories. Best wishes from __sender__.",
  },
];

function buildSlides(name: string, sender: string) {
  return SLIDE_TEMPLATES.map((s) => ({
    ...s,
    message: fill(s.message, name, sender),
    title: fill(s.title, name, sender)
  }));
}

// ─── Loading shimmer shown while Suspense resolves ────────────────────────────
function LoadingShimmer() {
  return (
    <div className="relative h-dvh w-full flex flex-col items-center justify-center gap-6 p-8">
      <div
        className="text-6xl"
        style={{ animation: "pulse 1.5s ease-in-out infinite", opacity: 0.4 }}
      >
        💍
      </div>
      <div
        style={{
          width: "220px",
          height: "28px",
          borderRadius: "8px",
          background: "rgba(244,63,94,0.12)",
          animation: "pulse 1.5s ease-in-out infinite",
        }}
      />
      <div
        style={{
          width: "340px",
          height: "16px",
          borderRadius: "8px",
          background: "rgba(244,63,94,0.08)",
          animation: "pulse 1.5s ease-in-out infinite 0.2s",
        }}
      />
    </div>
  );
}

function AnniversaryContent() {
  const searchParams = useSearchParams();

  // Read both params and capitalise
  const name = capitalise(searchParams.get("name") ?? "");
  const sender = capitalise(searchParams.get("sender") ?? "");

  const slides = buildSlides(name, sender);
  const totalSlides = slides.length;

  const [step, setStep] = useState<number>(0);
  const [animating, setAnimating] = useState<boolean>(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [visible, setVisible] = useState<boolean>(true);

  const current = slides[step];

  // Fire confetti on the last slide
  useEffect(() => {
    if (step === totalSlides - 1) {
      const end = Date.now() + 2000;
      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ["#f43f5e", "#fb7185", "#fda4af"],
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ["#f43f5e", "#fb7185", "#fda4af"],
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    }
  }, [step, totalSlides]);

  const transition = useCallback(
    (newStep: number, dir: "next" | "prev") => {
      if (animating) return;
      setAnimating(true);
      setDirection(dir);
      setVisible(false);
      setTimeout(() => {
        setStep(newStep);
        setVisible(true);
        setAnimating(false);
      }, 350);
    },
    [animating]
  );

  const nextStep = () => {
    if (step < totalSlides - 1) transition(step + 1, "next");
  };

  const prevStep = () => {
    if (step > 0) transition(step - 1, "prev");
  };

  const isFirst = step === 0;
  const isLast = step === totalSlides - 1;

  return (
    <div className="relative h-dvh w-full flex flex-col justify-between p-4 md:p-8 select-none overflow-hidden z-10">
      {/* Floating Background Hearts */}
      <HeartRain />

      {/* Header */}
      <header className="flex justify-between items-center w-full z-30 shrink-0">
        <span className="text-[10px] font-bold tracking-widest text-rose-500 uppercase">
          Love Story
        </span>
        <MelodySynth />
      </header>

      {/* Main Content */}
      <section className="flex-1 flex flex-col items-center justify-center w-full z-20 px-2">
        {/* Slide Card */}
        <div
          key={step}
          style={{
            opacity: visible ? 1 : 0,
            transform: visible
              ? "translateY(0px) scale(1)"
              : direction === "next"
                ? "translateY(24px) scale(0.97)"
                : "translateY(-24px) scale(0.97)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
          }}
          className="max-w-lg w-full flex flex-col items-center text-center gap-6"
        >
          {/* Emoji */}
          <span
            className="text-6xl md:text-7xl leading-none"
            aria-hidden="true"
            style={{ filter: "drop-shadow(0 4px 12px rgba(244,63,94,0.25))" }}
          >
            {current.emoji}
          </span>

          {/* Title */}
          <h1 className="text-3xl md:text-5xl font-bold text-rose-600 leading-tight tracking-wide">
            {current.title}
          </h1>

          {/* Divider */}
          <div className="flex items-center gap-3 w-full max-w-xs">
            <div className="flex-1 h-px bg-rose-300/60" />
            <Heart size={14} className="text-rose-400 fill-rose-400" />
            <div className="flex-1 h-px bg-rose-300/60" />
          </div>

          {/* Message */}
          <p className="text-[#2d201e] text-lg md:text-xl leading-relaxed max-w-md opacity-85">
            {current.message}
          </p>
        </div>

        {/* Navigation */}
        <div className="mt-10 flex items-center gap-6 z-30">
          {/* Prev Button */}
          <button
            onClick={prevStep}
            disabled={isFirst || animating}
            aria-label="Previous slide"
            className="flex items-center justify-center w-12 h-12 rounded-full border-2 border-rose-300 text-rose-400 transition-all duration-200 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-rose-50 hover:border-rose-500 hover:text-rose-600 active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>

          {/* Step Dots */}
          <div className="flex items-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => transition(i, i > step ? "next" : "prev")}
                aria-label={`Go to slide ${i + 1}`}
                className="transition-all duration-300"
                style={{
                  width: i === step ? "24px" : "8px",
                  height: "8px",
                  borderRadius: "9999px",
                  backgroundColor:
                    i === step
                      ? "rgb(244 63 94)"
                      : "rgb(253 164 175 / 0.5)",
                }}
              />
            ))}
          </div>

          {/* Next Button */}
          <button
            onClick={nextStep}
            disabled={isLast || animating}
            aria-label="Next slide"
            className="flex items-center justify-center w-12 h-12 rounded-full border-2 border-rose-300 text-rose-400 transition-all duration-200 disabled:opacity-25 disabled:cursor-not-allowed hover:bg-rose-50 hover:border-rose-500 hover:text-rose-600 active:scale-95"
          >
            <ArrowRight size={20} />
          </button>
        </div>

        {/* Slide Counter */}
        <p className="mt-4 text-[10px] font-bold tracking-widest uppercase text-rose-400/60">
          {step + 1} / {totalSlides}
        </p>
      </section>

      {/* Footer */}
      <footer className="py-2 text-center text-[9px] font-bold tracking-widest uppercase text-stone-400/60 z-20 shrink-0">
        Made with 💖 &bull; {new Date().getFullYear()}
      </footer>
    </div>
  );
}

// ─── Page Export (wraps content in Suspense as required by Next.js) ───────────
export default function AnniversaryApp() {
  return (
    <Suspense fallback={<LoadingShimmer />}>
      <AnniversaryContent />
    </Suspense>
  );
}
