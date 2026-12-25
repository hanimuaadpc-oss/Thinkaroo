"use client";

import { useCallback, useEffect, useState } from "react";

const SPLASH_KEY = "thinkaroo_intro_seen_v1";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  const dismiss = useCallback(() => {
    setFading(true);
    try {
      sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // ignore storage errors
    }
    window.setTimeout(() => setVisible(false), 600);
  }, []);

  useEffect(() => {
    // Respect reduced motion & show once per browser session
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let seen = false;
    try {
      seen = sessionStorage.getItem(SPLASH_KEY) === "1";
    } catch {
      seen = false;
    }

    if (prefersReduced || seen) {
      setVisible(false);
      return;
    }

    // Safety auto-dismiss so visitors are never stuck waiting
    const timer = window.setTimeout(dismiss, 4800);
    return () => window.clearTimeout(timer);
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Welcome to Thinkaroo"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white px-6 transition-opacity duration-600 ease-out ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center text-center">
        {!useFallback ? (
          <video
            src="/videos/thinkaroo-intro.mp4"
            autoPlay
            muted
            playsInline
            onEnded={dismiss}
            onError={() => setUseFallback(true)}
            className="w-[260px] max-w-[78vw] h-auto object-contain sm:w-[340px]"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/images/thinkaroo-logo.png"
            alt="Thinkaroo"
            className="animate-fade-up w-[240px] max-w-[72vw] h-auto object-contain sm:w-[300px]"
          />
        )}

        <p className="animate-fade-up delay-200 mt-4 font-serif text-2xl font-light italic tracking-wide text-ink sm:text-3xl">
          Building Creative Minds
        </p>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 text-[11px] font-medium uppercase tracking-[0.22em] text-ink/45 transition-colors hover:text-ink"
      >
        Skip
      </button>
    </div>
  );
}
