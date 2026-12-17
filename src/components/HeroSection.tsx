import { useState } from 'react';
import { ArrowDown, Coffee, Gift } from 'lucide-react';
import { HERO_ATELIER_IMAGE, QUICK_PERSONAS, type QuickPersona } from '../constants/vibes';

interface HeroSectionProps {
  onSelectPersona: (persona: QuickPersona) => void;
}

export function HeroSection({ onSelectPersona }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="top" className="border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left editorial column */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wide text-[#B91C1C]">
                Holiday Gift Atelier · Powered by Gemini Flash · Priced in Euros (€)
              </p>

              <h1
                className="font-display font-semibold text-[#0F172A] tracking-tight leading-[1.12]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)', textWrap: 'balance' }}
              >
                Secret Santa gifts matched to the last euro.
              </h1>

              <p className="text-base leading-relaxed text-slate-600 max-w-xl">
                Meet Barnaby Beans—our cheerful, slightly overcaffeinated holiday gift concierge.
                Tell him who you drew, their hobbies, age, euro budget, and vibe, and he will
                curate three spot-on gifts with handwritten-ready tag messages.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#matchmaker"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                >
                  <span>Start Matchmaking</span>
                  <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <span className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Coffee className="w-3.5 h-3.5 text-[#92400E]" aria-hidden="true" />
                  <span>3 tailored ideas in seconds</span>
                </span>
              </div>
            </div>

            {/* Quick sample persona starters */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <p className="text-xs font-medium text-slate-500">
                Or pre-fill Barnaby&apos;s clipboard with a sample recipient:
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PERSONAS.map((persona) => (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => onSelectPersona(persona)}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-[#F7F8FA] hover:bg-slate-100 hover:text-[#0F172A] border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                  >
                    {persona.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right studio photograph column */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {!imgError ? (
                <img
                  src={HERO_ATELIER_IMAGE}
                  alt="Kringle and Co. holiday gift-wrapping workbench with crimson ribbon, pine sprigs, kraft tags, and espresso"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[300px] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#123524] to-[#1E4D36] text-white">
                  <Gift className="w-10 h-10 mb-3 opacity-80" aria-hidden="true" />
                  <p className="font-display text-xl font-medium">Kringle &amp; Co. Atelier</p>
                  <p className="text-sm text-white/80 mt-1">
                    Espresso poured, ribbons cut, tags ready.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
