import { Gift, Heart, Sparkles, Sun, Tag } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import React, { useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BRAND_INFO, OCCASION_THEMES, OccasionTheme } from '../data/seedData';
import { StudioImage } from './StudioImage';

const MOMENT_ICONS: Record<string, typeof Sparkles> = {
  everything: Sparkles,
  birthday: Gift,
  valentines: Heart,
  sorry: Tag,
  'just-because': Sun,
};

function FloatingPetal({
  color,
  lightColor,
  className,
  delay = 0,
  pointerX,
  pointerY,
  depth = 18,
}: {
  color: string;
  lightColor: string;
  className: string;
  delay?: number;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  depth?: number;
}) {
  const x = useTransform(pointerX, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform(pointerY, [-0.5, 0.5], [-depth * 0.8, depth * 0.8]);
  const rotate = useTransform(pointerX, [-0.5, 0.5], [-depth * 0.5, depth * 0.5]);

  return (
    <motion.div
      style={{ x, y, rotate }}
      className={`pointer-events-none select-none ${className}`}
    >
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 60 72"
        className="w-full h-full drop-shadow-sm"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 0.92, scale: 1, y: [0, -10, 0] }}
        transition={{
          opacity: { duration: 0.35 },
          scale: { duration: 0.35 },
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay },
        }}
      >
        <defs>
          <radialGradient
            id={`petal-${color.replace('#', '')}-${depth}`}
            cx="35%"
            cy="30%"
            r="75%"
          >
            <stop offset="0%" stopColor={lightColor} />
            <stop offset="100%" stopColor={color} />
          </radialGradient>
        </defs>
        <path
          d="M30 4 C48 12, 56 34, 46 54 C38 68, 18 68, 10 52 C2 34, 14 14, 30 4 Z"
          fill={`url(#petal-${color.replace('#', '')}-${depth})`}
        />
      </motion.svg>
    </motion.div>
  );
}

interface OccasionHeroProps {
  onStartBuilder: () => void;
  onBrowseCatalog: () => void;
}

export function OccasionHero({ onStartBuilder, onBrowseCatalog }: OccasionHeroProps) {
  const { catalogItems, loadComboIntoBuilder } = useStore();
  const [activeThemeId, setActiveThemeId] = useState<string>('everything');
  const [hoveredThemeId, setHoveredThemeId] = useState<string | null>(null);
  const [cursorSpot, setCursorSpot] = useState({ x: 50, y: 50, active: false });

  const heroRef = useRef<HTMLElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const pointerX = useSpring(rawX, { stiffness: 140, damping: 20 });
  const pointerY = useSpring(rawY, { stiffness: 140, damping: 20 });

  const cardRotateX = useTransform(pointerY, [-0.5, 0.5], [7, -7]);
  const cardRotateY = useTransform(pointerX, [-0.5, 0.5], [-8, 8]);
  const headlineX = useTransform(pointerX, [-0.5, 0.5], [-10, 10]);

  const activeTheme: OccasionTheme =
    OCCASION_THEMES.find((t) => t.id === activeThemeId) ?? OCCASION_THEMES[0];

  const ambientTheme: OccasionTheme =
    OCCASION_THEMES.find((t) => t.id === hoveredThemeId) ?? activeTheme;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    setCursorSpot({
      x: (nx + 0.5) * 100,
      y: (ny + 0.5) * 100,
      active: true,
    });
  };

  const handleStageMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setCursorSpot((prev) => ({ ...prev, active: false }));
  };

  const handleOccasionPrimaryClick = () => {
    const matchedCombo = catalogItems.find(
      (item) => item.id === activeTheme.presetComboId
    );
    if (matchedCombo && activeTheme.id !== 'everything') {
      loadComboIntoBuilder(matchedCombo);
    }
    onStartBuilder();
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleStageMouseMove}
      onMouseLeave={handleStageMouseLeave}
      className="relative overflow-hidden pt-8 pb-12 md:pt-12 md:pb-16 bg-[#FFFDF9]"
    >
      {/* Dynamic Ambient Tone Aura following occasion & cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500"
        style={{
          background: `radial-gradient(640px circle at ${cursorSpot.x}% ${cursorSpot.y}%, ${ambientTheme.petalLightHex}90, transparent 68%)`,
          opacity: cursorSpot.active ? 0.95 : 0.65,
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top micro-caption row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#3D2322]/65 mb-8 md:mb-10">
          <span className="tracking-wider uppercase font-medium">
            Hand-arranged · {BRAND_INFO.location}
          </span>
          <span>
            {BRAND_INFO.subtitle} ({BRAND_INFO.founders}) · {BRAND_INFO.customersStat}
          </span>
        </div>

        {/* Center Editorial Occasion Stage */}
        <div className="relative py-4 md:py-8 flex flex-col items-center text-center">
          {/* Cursor-Reactive Floating Petals */}
          <FloatingPetal
            color={activeTheme.petalHex}
            lightColor={activeTheme.petalLightHex}
            className="hidden sm:block absolute left-4 md:left-14 top-6 w-12 h-14 -rotate-12"
            delay={0}
            pointerX={pointerX}
            pointerY={pointerY}
            depth={24}
          />
          <FloatingPetal
            color={activeTheme.petalHex}
            lightColor={activeTheme.petalLightHex}
            className="hidden sm:block absolute right-6 md:right-16 top-10 w-10 h-12 rotate-45"
            delay={1.2}
            pointerX={pointerX}
            pointerY={pointerY}
            depth={-20}
          />
          <FloatingPetal
            color={activeTheme.petalHex}
            lightColor={activeTheme.petalLightHex}
            className="hidden md:block absolute left-20 bottom-12 w-9 h-11 rotate-24"
            delay={2.1}
            pointerX={pointerX}
            pointerY={pointerY}
            depth={30}
          />
          <FloatingPetal
            color={activeTheme.petalHex}
            lightColor={activeTheme.petalLightHex}
            className="hidden md:block absolute right-24 bottom-16 w-11 h-14 -rotate-30"
            delay={0.7}
            pointerX={pointerX}
            pointerY={pointerY}
            depth={-26}
          />

          {/* Giant Editorial Headline + Interactive 3D Bouquet Frame */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTheme.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full flex flex-col items-center"
            >
              <motion.h1
                style={{ x: headlineX }}
                className="font-editorial text-5xl sm:text-7xl lg:text-[5.5rem] font-semibold tracking-tight text-[#3D2322] leading-[0.95] select-none"
              >
                {activeTheme.headline}
              </motion.h1>

              {/* Interactive 3D Tilting Bouquet Portrait */}
              <motion.div
                style={{
                  rotateX: cardRotateX,
                  rotateY: cardRotateY,
                  transformPerspective: 950,
                }}
                whileHover={{ scale: 1.03 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                onClick={handleOccasionPrimaryClick}
                className="group relative -mt-3 sm:-mt-6 z-10 w-64 sm:w-80 md:w-[370px] aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-[#F7ECE6] cursor-pointer"
              >
                <StudioImage
                  src={activeTheme.image}
                  alt={`${activeTheme.headline} bouquet by Rossie Wraps`}
                  className="w-full h-full object-cover group-hover:scale-105 studio-transition"
                />
                {/* Gloss sheen on cursor touch */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    opacity: cursorSpot.active ? 0.5 : 0,
                    background: `radial-gradient(240px circle at ${cursorSpot.x}% ${cursorSpot.y}%, rgba(255,255,255,0.45), transparent 70%)`,
                  }}
                />
              </motion.div>

              <p className="text-sm sm:text-base text-[#3D2322]/75 max-w-md mt-5 leading-relaxed">
                {activeTheme.notePrompt}
              </p>

              {/* Magnetic Interactive Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleOccasionPrimaryClick}
                  style={{ backgroundColor: activeTheme.accentHex }}
                  className="px-6 py-3 rounded-full text-white text-sm font-semibold shadow-sm hover:shadow-md studio-transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {activeTheme.ctaLabel}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onBrowseCatalog}
                  className="px-5 py-3 rounded-full border border-[#3D2322]/15 bg-white hover:border-[#3D2322]/40 text-[#3D2322] text-sm font-medium studio-transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Ready Combos
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Moment Selector Bar ("What's the moment?") */}
        <div className="mt-8 pt-6 border-t border-[#3D2322]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <span className="text-sm font-semibold text-[#3D2322] mr-2 whitespace-nowrap">
              What&apos;s the moment?
            </span>

            {OCCASION_THEMES.map((theme) => {
              const Icon = MOMENT_ICONS[theme.id] ?? Sparkles;
              const isSelected = theme.id === activeTheme.id;
              return (
                <motion.button
                  key={theme.id}
                  type="button"
                  whileHover={{ y: -2, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onMouseEnter={() => setHoveredThemeId(theme.id)}
                  onMouseLeave={() => setHoveredThemeId(null)}
                  onClick={() => setActiveThemeId(theme.id)}
                  style={
                    isSelected
                      ? { backgroundColor: theme.accentHex, borderColor: theme.accentHex }
                      : undefined
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border studio-transition whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'text-white shadow-sm'
                      : 'bg-white text-[#3D2322]/80 border-[#3D2322]/14 hover:border-[#3D2322]/40 hover:bg-[#FFFDF9]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {theme.label}
                </motion.button>
              );
            })}
          </div>

          <p className="text-xs text-[#3D2322]/60 whitespace-nowrap">
            Move cursor across studio · Pick a moment
          </p>
        </div>
      </div>
    </section>
  );
}
