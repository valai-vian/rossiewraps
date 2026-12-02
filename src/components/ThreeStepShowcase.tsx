import { InteractiveTiltCard } from './InteractiveTiltCard';

const STUDIO_STEPS = [
  {
    num: '01',
    title: 'PICK A BOUQUET & WRAP',
    description:
      'Choose Mini, Classic, or Grand sizing wrapped in Korean matte blush, midnight gold, or pastel lavender.',
    bgClass: 'bg-[#E7DDF8]',
    glowColor: 'rgba(142, 108, 184, 0.22)',
    baseRotate: -2,
  },
  {
    num: '02',
    title: 'STUFF GOODIES, NOTE & DATE',
    description:
      'Add Ferrero Rocher, oxidized jhumkas, plush toys, fairy lights, a photo wish, and your delivery date.',
    bgClass: 'bg-[#F8DCE4]',
    glowColor: 'rgba(255, 92, 138, 0.22)',
    baseRotate: 1.5,
  },
  {
    num: '03',
    title: 'WE HAND-ARRANGE & DELIVER',
    description:
      'Crafted fresh by Bhavana & Charu in Madurai with local doorstep delivery or cushioned Pan-India shipping.',
    bgClass: 'bg-[#F8E8B8]',
    glowColor: 'rgba(212, 154, 42, 0.22)',
    baseRotate: -1.5,
  },
];

export function ThreeStepShowcase() {
  return (
    <section
      id="how-it-works"
      className="py-16 md:py-20 bg-[#FFFDF9] border-t border-[#3D2322]/10 overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs font-medium tracking-wider uppercase text-[#3D2322]/55 mb-2">
            How Ordering Works
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#3D2322] tracking-tight">
            Three steps. No account required to start.
          </h2>
        </div>

        {/* Three Pastel Tilted Tactile Cards with Cursor 3D Tilt & Glow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-4xl mx-auto pb-8">
          {STUDIO_STEPS.map((step) => (
            <InteractiveTiltCard
              key={step.num}
              baseRotateDeg={step.baseRotate}
              maxTilt={8}
              glowColor={step.glowColor}
              className={`${step.bgClass} rounded-2xl p-6 sm:p-7 min-h-[215px] flex flex-col justify-between shadow-sm hover:shadow-xl border border-[#3D2322]/10 cursor-default group`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#3D2322]/70 tabular-nums px-2 py-0.5 rounded bg-white/50 group-hover:bg-white transition-colors">
                  {step.num}
                </span>
                <span className="w-2 h-2 rounded-full bg-[#3D2322]/20 group-hover:bg-[#FF5C8A] group-hover:scale-125 transition-all" />
              </div>

              <div className="mt-8">
                <h3 className="text-base font-bold tracking-tight text-[#3D2322] uppercase">
                  {step.title}
                </h3>
                <p className="text-sm text-[#3D2322]/75 mt-2 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </InteractiveTiltCard>
          ))}
        </div>
      </div>

      {/* Tilted Studio Ribbon Banner (pauses gently on hover for reading) */}
      <div className="mt-4 -mx-6 rotate-[-1.2deg] bg-[#ECC45C] hover:bg-[#F2CE6D] transition-colors border-y border-[#3D2322]/15 py-2.5 overflow-hidden select-none group">
        <div className="animate-marquee group-hover:[animation-play-state:paused] text-xs font-semibold tracking-wider uppercase text-[#3D2322] whitespace-nowrap">
          {[0, 1, 2, 3].map((idx) => (
            <span key={idx} className="mx-6">
              HAND-WRAPPED WITH LOVE FROM MADURAI · 1K+ HAPPY CUSTOMERS · WRAPS BY CHARVANA · PREPAID ORDERS ONLY ·
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
