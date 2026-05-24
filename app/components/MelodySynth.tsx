"use client";

import { useEffect, useRef, useState } from "react";
import { Music, Volume2, VolumeX } from "lucide-react";

// Soft, romantic arpeggio notes in A Minor / C Major (frequencies in Hz)
const MELODY = [
  // Phrase 1 (C Major 7)
  261.63, 329.63, 392.00, 493.88, // C4, E4, G4, B4
  329.63, 392.00, 493.88, 523.25, // E4, G4, B4, C5
  // Phrase 2 (F Major 7)
  349.23, 440.00, 523.25, 659.25, // F4, A4, C5, E5
  440.00, 523.25, 659.25, 698.46, // A4, C5, E5, F5
  // Phrase 3 (A Minor 7)
  220.00, 329.63, 392.00, 440.00, // A3, E4, G4, A4
  329.63, 392.00, 440.00, 523.25, // E4, G4, A4, C5
  // Phrase 4 (G Major 7)
  293.66, 392.00, 493.88, 587.33, // D4, G4, B4, D5
  392.00, 493.88, 587.33, 698.46, // G4, B4, D5, F5
];

export default function MelodySynth() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.2); // 0 to 1
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const schedulerTimerRef = useRef<NodeJS.Timeout | null>(null);
  const noteIndexRef = useRef(0);

  // Initialize Web Audio Context
  const initAudio = () => {
    if (audioCtxRef.current) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const gainNode = ctx.createGain();

    // Low pass filter for a warm, soft, non-piercing analog sound
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    // Dynamic compression to smooth out levels
    const compressor = ctx.createDynamicsCompressor();

    // Connections: Osc -> Filter -> Gain -> Compressor -> Destination
    gainNode.connect(filter);
    filter.connect(compressor);
    compressor.connect(ctx.destination);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);

    audioCtxRef.current = ctx;
    gainNodeRef.current = gainNode;
  };

  // Play a soft pluck sound at a specific frequency
  const playPluck = (freq: number, time: number) => {
    const ctx = audioCtxRef.current;
    const gainNode = gainNodeRef.current;
    if (!ctx || !gainNode) return;

    // Create oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    // Use triangle wave for a sweet, flute-like tone
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    // Setup envelope (attack-decay-sustain-release)
    // Pluck profile: instant attack, gradual decay
    const attack = 0.05;
    const decay = 1.2;

    oscGain.gain.setValueAtTime(0, time);
    oscGain.gain.linearRampToValueAtTime(0.5, time + attack);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + attack + decay);

    // Simple Delay/Echo Effect
    const delay = ctx.createDelay();
    delay.delayTime.setValueAtTime(0.35, time); // Echo after 350ms
    const delayGain = ctx.createGain();
    delayGain.gain.setValueAtTime(0.25, time); // Echo volume is 25%

    // Feed delay back into itself for repeating echoes
    const feedback = ctx.createGain();
    feedback.gain.setValueAtTime(0.3, time);

    oscGain.connect(gainNode); // Dry path

    // Wet path (delay)
    oscGain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(gainNode);
    delayGain.connect(feedback);
    feedback.connect(delay); // Delay feedback loop

    osc.connect(oscGain);
    osc.start(time);

    // Stop and clean up nodes after they are finished playing
    osc.stop(time + attack + decay + 1.5);
  };

  const startPlaying = async () => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    setIsPlaying(true);

    const tempo = 120; // Beats per minute
    const beatDuration = 60 / tempo; // 0.5s per note

    // Schedule loop
    noteIndexRef.current = 0;
    const scheduleNextNotes = () => {
      // Schedule ahead by 150ms to prevent glitches
      const lookAhead = 0.15;
      const startTime = ctx.currentTime + lookAhead;

      // Play the note
      const freq = MELODY[noteIndexRef.current % MELODY.length];
      playPluck(freq, startTime);

      noteIndexRef.current += 1;
    };

    // Run first note immediately
    scheduleNextNotes();

    // Schedule remaining notes periodically
    schedulerTimerRef.current = setInterval(scheduleNextNotes, beatDuration * 1000);
  };

  const stopPlaying = () => {
    setIsPlaying(false);
    if (schedulerTimerRef.current) {
      clearInterval(schedulerTimerRef.current);
      schedulerTimerRef.current = null;
    }
  };

  // Sync volume changes
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (schedulerTimerRef.current) {
        clearInterval(schedulerTimerRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const handleToggle = () => {
    if (isPlaying) {
      stopPlaying();
    } else {
      startPlaying();
    }
  };

  return (
    <div className="flex items-center gap-3 p-1 bg-white/40 dark:bg-black/40 backdrop-blur-xl border border-rose-200/50 dark:border-rose-950/30 rounded-2xl shadow-xl transition-all duration-300 hover:scale-105">
      <button
        onClick={handleToggle}
        className={`relative flex items-center justify-center w-11 h-11 rounded-xl text-white transition-all duration-500 hover:shadow-lg focus:outline-none ${isPlaying
          ? "bg-linear-to-tr from-rose-500 to-pink-500 animate-pulse scale-105"
          : "bg-zinc-400 dark:bg-zinc-800 hover:bg-zinc-500 dark:hover:bg-zinc-700"
          }`}
        aria-label={isPlaying ? "Mute Background Music" : "Play Background Music"}
      >
        {isPlaying ? (
          <Volume2 className="w-5 h-5 animate-bounce" />
        ) : (
          <VolumeX className="w-5 h-5 text-zinc-100" />
        )}

        {/* Pulsing indicator ring */}
        {isPlaying && (
          <span className="absolute -inset-1 rounded-xl bg-pink-400/30 dark:bg-pink-500/30 animate-ping -z-10" />
        )}
      </button>

      <div className="flex flex-col gap-1 pr-2">
        <div className="flex items-center gap-1.5">
          <Music className={`w-3.5 h-3.5 ${isPlaying ? "text-pink-500 animate-spin" : "text-zinc-400 dark:text-zinc-500"}`} />
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Ambient Love Synth
          </span>
        </div>

        {/* Volume Slider */}
        <input
          type="range"
          min="0"
          max="0.4"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          disabled={!isPlaying}
          className="w-24 h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-rose-500 focus:outline-none disabled:opacity-40"
          aria-label="Volume Slider"
        />
      </div>
    </div>
  );
}
