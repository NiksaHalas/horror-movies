"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Movie } from "@/lib/types";

type Phase = "idle" | "grabbing" | "shaking" | "throwing" | "reveal";

export default function RandomMovie() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [movie, setMovie] = useState<Movie | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const audioCtx = useRef<AudioContext | null>(null);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const playTerrifyingSound = useCallback(() => {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return;

    audioCtx.current ??= new AudioContextCtor();
    const ctx = audioCtx.current;
    if (ctx.state === "suspended") void ctx.resume();

    const now = ctx.currentTime;
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "square";
    subOsc.frequency.setValueAtTime(60, now);
    subOsc.frequency.exponentialRampToValueAtTime(10, now + 0.8);
    subGain.gain.setValueAtTime(0, now);
    subGain.gain.linearRampToValueAtTime(1.2, now + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 1.2);

    const bufferSize = ctx.sampleRate * 1.5;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) output[i] = Math.random() * 2 - 1;

    const noiseSrc = ctx.createBufferSource();
    const noiseFilter = ctx.createBiquadFilter();
    const noiseGain = ctx.createGain();
    noiseSrc.buffer = noiseBuffer;
    noiseFilter.type = "bandpass";
    noiseFilter.frequency.setValueAtTime(2000, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(300, now + 0.8);
    noiseFilter.Q.value = 5;
    noiseGain.gain.setValueAtTime(0, now);
    noiseGain.gain.linearRampToValueAtTime(1.4, now + 0.1);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 1);
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noiseSrc.start(now);
    noiseSrc.stop(now + 1.5);
  }, []);

  const flashTerror = useCallback(() => {
    document.body.classList.add("anim-flash-terror");
    timers.current.push(
      setTimeout(() => document.body.classList.remove("anim-flash-terror"), 1200)
    );
  }, []);

  const summon = useCallback(async () => {
    if (phase !== "idle" && phase !== "reveal") return;
    clearTimers();
    setMovie(null);
    setPhase("grabbing");
    playTerrifyingSound();
    flashTerror();

    // Start fetching while the hand reaches for the box.
    const supabase = createClient();
    const fetchPromise = supabase.rpc("random_movie");

    timers.current.push(setTimeout(() => setPhase("shaking"), 700));
    timers.current.push(setTimeout(() => setPhase("throwing"), 2000));
    timers.current.push(
      setTimeout(async () => {
        const { data } = await fetchPromise;
        const picked = Array.isArray(data) ? (data[0] as Movie) : null;
        setMovie(picked);
        setPhase("reveal");
      }, 2700)
    );
  }, [flashTerror, phase, playTerrifyingSound]);

  const active = phase !== "idle";

  return (
    <div className="texture-scratched-metal creepy-vignette rounded-[8px] p-6 backdrop-blur flex flex-col items-center text-center">
      <h2 className="font-creep text-3xl text-blood-bright mb-1">
        Let the box decide
      </h2>
      <p className="text-sm text-muted mb-5 max-w-md">
        Too afraid to choose? Rattle the sealed thing and let something crawl out.
      </p>

      <div
        className={`relative w-full max-w-md flex items-end justify-center ${
          phase === "reveal" ? "h-[31rem]" : "h-72"
        }`}
      >
        {phase !== "reveal" && (
          <div className="relative flex flex-col items-center">
            <div
              role="button"
              tabIndex={0}
              onClick={summon}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") summon();
              }}
              className={`containment-box ${
                phase === "shaking" || phase === "throwing" ? "anim-thrash" : ""
              }`}
            >
              <div className="the-void">
                <div className="demon-eyes">
                  <div className="eye" />
                  <div className="eye" />
                </div>
              </div>
              <div className="iron-plank plank-1">
                <div className="rivet" />
                <div className="rivet" />
              </div>
              <div className="iron-plank plank-2">
                <div className="rivet" />
                <div className="rivet" />
              </div>
              <div className="iron-plank plank-3">
                <div className="rivet" />
                <div className="rivet" />
              </div>
              <div className="warning-text">
                DO NOT
                <br />
                OPEN
              </div>
            </div>

            {phase === "throwing" && (
              <svg
                width="46"
                height="46"
                viewBox="0 0 46 46"
                className="throw-reel absolute -top-2 left-1/2"
                style={{ "--tx": "150px", "--ty": "-110px" } as React.CSSProperties}
                aria-hidden
              >
                <circle cx="23" cy="23" r="20" fill="#0e0809" stroke="#e10600" strokeWidth="2" />
                <circle cx="23" cy="23" r="5" fill="#e10600" />
                {[0, 60, 120, 180, 240, 300].map((a) => {
                  const r = (a * Math.PI) / 180;
                  return (
                    <circle
                      key={a}
                      cx={23 + Math.cos(r) * 12}
                      cy={23 + Math.sin(r) * 12}
                      r="3"
                      fill="#2a1b1e"
                    />
                  );
                })}
              </svg>
            )}
          </div>
        )}

        {phase === "reveal" && movie && (
          <div className="rise-in absolute inset-0 flex flex-col items-center justify-center">
            <div className="reveal-face-wrapper" aria-hidden>
              <div className="reveal-face-glitch">
                <svg
                  className="reveal-skull-svg"
                  viewBox="0 0 200 200"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <radialGradient id="decaySkin" cx="50%" cy="40%" r="50%" fx="30%" fy="30%">
                      <stop offset="0%" stopColor="#b5ad96" />
                      <stop offset="60%" stopColor="#69614d" />
                      <stop offset="100%" stopColor="#302c21" />
                    </radialGradient>
                    <radialGradient id="abyss" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#000000" />
                      <stop offset="75%" stopColor="#080808" />
                      <stop offset="100%" stopColor="#1c1c1c" />
                    </radialGradient>
                  </defs>

                  <path
                    d="M 40,80 C 35,20 165,20 160,80 C 158,115 140,125 130,135 C 125,145 125,165 118,170 C 110,175 90,175 82,170 C 75,165 75,145 70,135 C 60,125 42,115 40,80 Z"
                    fill="url(#decaySkin)"
                    stroke="#1c1812"
                    strokeWidth="3"
                  />
                  <path d="M 100,35 Q 98,48 104,55 T 100,68" fill="none" stroke="#232018" strokeWidth="2.5" opacity="0.8" />
                  <path d="M 104,55 Q 112,58 116,52" fill="none" stroke="#232018" strokeWidth="1.5" opacity="0.7" />
                  <path d="M 48,95 Q 58,105 52,118" fill="none" stroke="#232018" strokeWidth="2" opacity="0.6" />
                  <path d="M 152,95 Q 142,105 148,118" fill="none" stroke="#232018" strokeWidth="2" opacity="0.6" />

                  <path d="M 52,82 C 50,65 82,60 80,78 C 78,92 54,95 52,82 Z" fill="url(#abyss)" stroke="#111" strokeWidth="2" />
                  <path d="M 115,75 C 115,60 148,65 142,80 C 138,92 120,95 115,75 Z" fill="url(#abyss)" stroke="#111" strokeWidth="2" />
                  <path d="M 130,82 Q 133,105 131,118 T 128,135" fill="none" stroke="#6e0000" strokeWidth="7" strokeLinecap="round" opacity="0.85" filter="blur(1px)" />
                  <path d="M 130,82 Q 133,105 131,118 T 128,135" fill="none" stroke="#990000" strokeWidth="3" strokeLinecap="round" opacity="0.9" />

                  <circle className="reveal-scary-pupil" cx="66" cy="78" r="4.5" fill="#ff0000" filter="drop-shadow(0 0 5px #ff0000)" />
                  <circle className="reveal-scary-pupil" cx="65.5" cy="77.5" r="1.5" fill="#fff" />
                  <circle className="reveal-scary-pupil" cx="126" cy="76" r="3.5" fill="#ff0000" filter="drop-shadow(0 0 5px #ff0000)" />
                  <circle className="reveal-scary-pupil" cx="125.5" cy="75.5" r="1" fill="#fff" />

                  <path d="M 94,105 L 106,105 L 100,94 Z" fill="#050505" stroke="#1c1812" />
                  <path d="M 96,108 Q 100,103 104,108" fill="#000" />
                  <path d="M 74,138 C 76,130 124,130 126,138 C 124,152 76,152 74,138 Z" fill="#050505" stroke="#1a1812" strokeWidth="1.5" />
                  <path d="M 82,134 L 84,141 L 87,134" fill="#cfc8b0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 89,133 L 91,142 L 94,133" fill="#dfd8c0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 97,133 L 98,140 L 100,133" fill="#a89f84" stroke="#111" strokeWidth="0.5" />
                  <path d="M 103,133 L 105,142 L 108,133" fill="#dfd8c0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 111,134 L 112,140 L 115,134" fill="#cfc8b0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 84,144 L 86,138 L 89,144" fill="#cfc8b0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 92,145 L 94,137 L 97,145" fill="#dfd8c0" stroke="#111" strokeWidth="0.5" />
                  <path d="M 101,145 L 102,139 L 104,145" fill="#6e6141" stroke="#111" strokeWidth="0.5" />
                  <path d="M 107,144 L 110,138 L 112,144" fill="#cfc8b0" stroke="#111" strokeWidth="0.5" />
                </svg>
              </div>
            </div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted mt-3">
              It chose
            </p>
            <h3 className="font-creep text-4xl text-blood-bright flicker mt-1">
              {movie.title}
            </h3>
            <p className="text-sm text-muted mt-1">
              {movie.release_year} {"//"} {"\u2620".repeat(movie.scare_level ?? 0)}
            </p>
            <div className="flex gap-3 mt-4">
              <Link
                href={`/movies/${movie.id}`}
                className="rounded bg-blood px-4 py-2 text-sm font-semibold text-bone hover:bg-blood-bright transition-colors"
              >
                Open its grave
              </Link>
              <button
                onClick={summon}
                className="rounded border border-border px-4 py-2 text-sm hover:border-blood-bright hover:text-blood-bright transition-colors"
              >
                Shake again
              </button>
            </div>
          </div>
        )}
      </div>

      {!active && (
        <button
          onClick={summon}
          className="btn-horror mt-2 text-2xl tracking-wide"
        >
          DARE TO SHAKE
        </button>
      )}
      {active && phase !== "reveal" && (
        <p className="mt-2 text-sm text-muted animate-pulse">
          {phase === "grabbing" && "Something reaches in..."}
          {phase === "shaking" && "The box rattles..."}
          {phase === "throwing" && "It hurls one out..."}
        </p>
      )}
    </div>
  );
}
