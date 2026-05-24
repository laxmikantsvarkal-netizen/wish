"use client";

import React, { useEffect, useState } from "react";

interface Heart {
  id: number;
  left: number; // percentage (0-100)
  size: number; // pixels (10-30)
  delay: number; // seconds
  duration: number; // seconds
  opacity: number; // 0.3-0.8
  color: string; // Tailwind color class or hex
}

const COLORS = [
  "text-rose-300 dark:text-rose-900/40",
  "text-pink-300 dark:text-pink-900/40",
  "text-red-300 dark:text-red-900/40",
  "text-amber-200 dark:text-amber-900/30",
  "text-rose-400 dark:text-rose-800/40",
  "text-pink-400 dark:text-pink-800/40",
];

export default function HeartRain() {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    // Generate static list of hearts to avoid server-side mismatch and infinite loops
    const initialHearts = Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 20 + 10, // 10px to 30px
      delay: Math.random() * 8, // up to 8s delay
      duration: Math.random() * 10 + 12, // 12s to 22s drift time
      opacity: Math.random() * 0.4 + 0.3, // 0.3 to 0.7 opacity
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    setHearts(initialHearts);

    // Periodically replace hearts to keep it infinite
    const interval = setInterval(() => {
      setHearts((prevHearts) =>
        prevHearts.map((heart) => {
          // If a heart should reset (roughly after its cycle)
          if (Math.random() > 0.7) {
            return {
              ...heart,
              left: Math.random() * 100,
              size: Math.random() * 20 + 10,
              delay: 0, // start immediately
              duration: Math.random() * 10 + 12,
              opacity: Math.random() * 0.4 + 0.3,
              color: COLORS[Math.floor(Math.random() * COLORS.length)],
            };
          }
          return heart;
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
      {hearts.map((heart) => (
        <svg
          key={heart.id}
          className={`absolute bottom-[-50px] animate-float-heart fill-current ${heart.color}`}
          style={{
            left: `${heart.left}%`,
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            opacity: heart.opacity,
            animationDelay: `${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
            animationIterationCount: "infinite",
            animationTimingFunction: "linear",
          }}
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}
    </div>
  );
}
