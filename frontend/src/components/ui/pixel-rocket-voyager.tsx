"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import { motion, useAnimation } from 'framer-motion';
import { Heart } from 'lucide-react';
import { pixelFont } from '@/lib/fonts';

// --- Main Hero Component ---
export const PixelRocketHero = () => {
  const textControls = useAnimation();
  const buttonControls = useAnimation();

  useEffect(() => {
    textControls.start(i => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.05 + 1.5,
        duration: 1.2,
        ease: [0.2, 0.65, 0.3, 0.9]
      }
    }));
    buttonControls.start({
        opacity: 1,
        transition: { delay: 2.5, duration: 1 }
    });
  }, [textControls, buttonControls]);

  const headline = "Dukung Kreator!";

  return (
    <div className={`relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-black ${pixelFont.className}`}>
      <Starfield />
      <HeroNav />
      <div className="relative z-10 text-center px-4">
        <h1 className="text-5xl font-bold tracking-tighter text-slate-900 md:text-7xl" style={{ textShadow: '3px 3px 0px #ff00ff' }}>
            {headline.split("").map((char, i) => (
                <motion.span key={i} custom={i} initial={{ opacity: 0, y: 50 }} animate={textControls} style={{ display: 'inline-block' }}>
                    {char}
                </motion.span>
            ))}
        </h1>
        <motion.p
          custom={headline.length}
          initial={{ opacity: 0, y: 30 }}
          animate={textControls}
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-300"
        >
          Kirim dukungan langsung ke streamer, musisi, dan kreator favoritmu — cepat, mudah, dan notifikasinya real-time.
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={buttonControls} className="mt-10">
          <Link
            href="/login"
            className="inline-block rounded-none border-2 border-white bg-black px-8 py-4 font-semibold text-white transition-all hover:bg-white hover:text-black"
          >
            Mulai Sekarang
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

// --- Navigation Component ---
const HeroNav = () => {
    return (
        <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 1, duration: 1 } }}
            className="absolute top-0 left-0 right-0 z-20 p-6"
        >
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Heart className="h-6 w-6 text-cyan-300" />
                    <span className="text-xl font-bold text-white">tip.ly</span>
                </div>
                <Link
                  href="/login"
                  className="text-sm font-semibold text-white hover:text-cyan-300"
                >
                  Masuk
                </Link>
            </div>
        </motion.nav>
    );
};

// --- Starfield: scattered (non-repeating), varied size/color, twinkling ---
// Seeded PRNG so the "random" layout is identical on server and client
// (avoids hydration mismatches) instead of a visibly-tiled grid pattern.
function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

const STAR_COLORS = ['#ffffff', '#ffffff', '#ffffff', '#a5f3fc', '#ff8bf0'];

const STARS = (() => {
  const random = seededRandom(1337);
  return Array.from({ length: 160 }, () => {
    const size = 1 + random() * 2.6;
    return {
      left: random() * 100,
      top: random() * 100,
      size,
      color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)],
      baseOpacity: 0.35 + random() * 0.65,
      duration: 2 + random() * 3.5,
      delay: random() * 5,
      glow: size > 2.6,
    };
  });
})();

const Starfield = () => (
  <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
    {STARS.map((star, i) => (
      <motion.span
        key={i}
        className="absolute rounded-full"
        style={{
          left: `${star.left}%`,
          top: `${star.top}%`,
          width: star.size,
          height: star.size,
          backgroundColor: star.color,
          boxShadow: star.glow ? `0 0 6px ${star.color}` : undefined,
        }}
        initial={{ opacity: star.baseOpacity }}
        animate={{ opacity: [star.baseOpacity * 0.25, star.baseOpacity, star.baseOpacity * 0.25] }}
        transition={{ duration: star.duration, delay: star.delay, repeat: Infinity, ease: 'easeInOut' }}
      />
    ))}
  </div>
);
