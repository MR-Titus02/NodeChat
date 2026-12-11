import { useEffect } from "react";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { useAuthStore } from "../store/useAuthStore";

const EFFECT_STYLES = {
  love: {
    emojis: ["❤️", "💖", "💕", "🌹", "✨"],
    glow: "from-rose-500/35 via-pink-500/25 to-fuchsia-600/30",
    ring: "border-rose-400/50 shadow-rose-500/40",
    icon: "❤️",
  },
  miss: {
    emojis: ["🫂", "💗", "✨", "🌸", "💫"],
    glow: "from-pink-500/30 via-rose-400/25 to-purple-600/30",
    ring: "border-pink-400/50 shadow-pink-500/40",
    icon: "💗",
  },
  mind: {
    emojis: ["✨", "💫", "💖", "🌷", "🌟"],
    glow: "from-fuchsia-500/30 via-pink-500/25 to-rose-500/30",
    ring: "border-fuchsia-400/50 shadow-fuchsia-500/40",
    icon: "✨",
  },
  night: {
    emojis: ["🌙", "✨", "⭐", "💫", "💜"],
    glow: "from-indigo-500/35 via-purple-500/25 to-rose-500/25",
    ring: "border-purple-400/50 shadow-purple-500/40",
    icon: "🌙",
  },
};

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 5.3) % 90)}%`,
  delay: (i % 6) * 0.22,
  duration: 2.8 + (i % 4) * 0.5,
  size: 20 + (i % 4) * 8,
  drift: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 14),
}));

function LoveEffectOverlay() {
  const { activeLoveEffect, clearLoveEffect } = useAuthStore();

  useEffect(() => {
    if (!activeLoveEffect) return undefined;
    const timer = setTimeout(() => {
      clearLoveEffect();
    }, 4500);
    return () => clearTimeout(timer);
  }, [activeLoveEffect, clearLoveEffect]);

  const style =
    EFFECT_STYLES[activeLoveEffect?.effectId] || EFFECT_STYLES.love;

  return (
    <AnimatePresence>
      {activeLoveEffect && (
        <Motion.div
          key={activeLoveEffect.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          onClick={clearLoveEffect}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden cursor-pointer select-none"
        >
          {/* Full-screen ambient romantic wash */}
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.65, 0.9, 0.75] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className={`absolute inset-0 bg-gradient-to-br ${style.glow} backdrop-blur-sm`}
          />

          {/* Floating particles across the entire screen */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {PARTICLES.map((p, idx) => (
              <Motion.span
                key={p.id}
                initial={{ y: "105vh", x: 0, opacity: 0, scale: 0.6 }}
                animate={{
                  y: "-15vh",
                  x: p.drift,
                  opacity: [0, 1, 1, 0],
                  scale: [0.7, 1.15, 1],
                  rotate: [0, p.drift, -p.drift / 2],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  ease: "easeOut",
                }}
                style={{ left: p.left, fontSize: `${p.size}px` }}
                className="absolute bottom-0 drop-shadow-lg"
              >
                {style.emojis[idx % style.emojis.length]}
              </Motion.span>
            ))}
          </div>

          {/* Center romantic message card */}
          <Motion.div
            initial={{ scale: 0.75, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className={`relative z-10 mx-6 max-w-md w-full rounded-3xl bg-[#160d22]/90 border ${style.ring} px-8 py-9 text-center shadow-2xl backdrop-blur-xl`}
          >
            <Motion.div
              animate={{ scale: [1, 1.18, 1] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              className="text-5xl mb-4"
            >
              {style.icon}
            </Motion.div>
            <h2 className="text-2xl sm:text-3xl font-bold text-rose-50 tracking-tight leading-snug">
              {activeLoveEffect.message}
            </h2>
            {activeLoveEffect.fromName && (
              <p className="mt-3 text-sm font-medium text-rose-300/80">
                — {activeLoveEffect.fromName}
              </p>
            )}
            <p className="mt-5 text-[11px] text-rose-200/40">
              Tap anywhere to close
            </p>
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>
  );
}

export default LoveEffectOverlay;
