import { useState, type FormEvent } from 'react';
import { Coffee, RotateCcw, Sparkles, AlertCircle } from 'lucide-react';
import { VIBE_OPTIONS, formatEur } from '../constants/vibes';
import type { MatchmakerRequest, VibeType } from '../types/gift';

interface ConciergeDeskProps {
  recipientName: string;
  hobbies: string;
  age: number;
  budgetEur: number;
  vibe: VibeType;
  avoidNotes: string;
  isLoading: boolean;
  errorMessage: string | null;
  onChangeField: <K extends keyof MatchmakerRequest>(field: K, value: MatchmakerRequest[K]) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const HOBBY_SPARKS = [
  'Specialty coffee',
  'Indoor plants',
  'Board games',
  'Sourdough baking',
  'Mechanical keyboards',
  'Trail running',
  'Vinyl records',
  'Sci-fi novels',
];

const BUDGET_PRESETS = [15, 25, 35, 50, 75];

export function ConciergeDesk({
  recipientName,
  hobbies,
  age,
  budgetEur,
  vibe,
  avoidNotes,
  isLoading,
  errorMessage,
  onChangeField,
  onSubmit,
  onReset,
}: ConciergeDeskProps) {
  const [vibeImgErrors, setVibeImgErrors] = useState<Record<string, boolean>>({});
  const activeVibe = VIBE_OPTIONS.find((item) => item.id === vibe) ?? VIBE_OPTIONS[0];

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  function handleAddHobbySpark(spark: string) {
    const trimmed = hobbies.trim();
    if (!trimmed) {
      onChangeField('hobbies', spark);
      return;
    }
    if (trimmed.toLowerCase().includes(spark.toLowerCase())) {
      return;
    }
    onChangeField('hobbies', `${trimmed}, ${spark.toLowerCase()}`);
  }

  return (
    <section id="matchmaker" className="py-12 lg:py-16 border-b border-slate-200 bg-[#F7F8FA]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#123524]">
              Concierge Intake · Step-by-Step Briefing
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Tell Barnaby who you&apos;re shopping for
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Four quick details are all our espresso-fueled concierge needs to stay strictly under
            your euro ceiling.
          </p>
        </div>

        <form
          onSubmit={handleFormSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left 7 columns: Structured concierge questions */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-7">
            {/* Q1: Hobbies */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="hobbies-input"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  01. What are their hobbies, quirks, or weekend obsessions?
                </label>
                <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">Required</span>
              </div>
              <textarea
                id="hobbies-input"
                rows={3}
                required
                maxLength={400}
                value={hobbies}
                onChange={(e) => onChangeField('hobbies', e.target.value)}
                placeholder="e.g., Pour-over coffee, houseplants, cycling to work, mystery paperbacks, and cozy wool socks..."
                className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#123524] focus:outline-none transition-colors"
              />
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-slate-500 mr-1">Quick add:</span>
                {HOBBY_SPARKS.map((spark) => (
                  <button
                    key={spark}
                    type="button"
                    onClick={() => handleAddHobbySpark(spark)}
                    className="px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-[#0F172A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + {spark}
                  </button>
                ))}
              </div>
            </div>

            {/* Q2: Age & Optional Name */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="age-input" className="block text-sm font-semibold text-[#0F172A]">
                  02. How old are they?
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="age-input"
                    type="number"
                    min={1}
                    max={120}
                    required
                    value={Number.isFinite(age) ? age : ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      onChangeField('age', Number.isFinite(val) ? val : 25);
                    }}
                    className="w-28 rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-2.5 text-sm font-mono-tabular text-[#0F172A] focus:bg-white focus:border-[#123524] focus:outline-none"
                  />
                  <span className="text-xs text-slate-500">years old (1–120)</span>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="recipient-name-input"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  First name for the gift tag
                </label>
                <input
                  id="recipient-name-input"
                  type="text"
                  maxLength={60}
                  value={recipientName}
                  onChange={(e) => onChangeField('recipientName', e.target.value)}
                  placeholder="Optional (e.g., Lukas)"
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#123524] focus:outline-none"
                />
              </div>
            </div>

            {/* Q3: Euro Budget */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label
                  htmlFor="budget-input"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  03. What is your Secret Santa budget in euros (€)?
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-500">Max</span>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-mono-tabular font-semibold text-[#123524]">
                      €
                    </span>
                    <input
                      id="budget-input"
                      type="number"
                      min={5}
                      max={5000}
                      step={1}
                      required
                      value={Number.isFinite(budgetEur) ? budgetEur : ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        onChangeField('budgetEur', Number.isFinite(val) ? val : 25);
                      }}
                      className="w-28 rounded-xl border border-slate-200 bg-[#F7F8FA] pl-7 pr-3 py-2 text-sm font-mono-tabular font-semibold text-[#123524] focus:bg-white focus:border-[#123524] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <input
                type="range"
                aria-label="Secret Santa budget slider in euros"
                min={5}
                max={150}
                step={5}
                value={Math.min(150, Math.max(5, budgetEur || 25))}
                onChange={(e) => onChangeField('budgetEur', Number(e.target.value))}
                className="w-full accent-[#B91C1C] cursor-pointer"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {BUDGET_PRESETS.map((preset) => {
                    const isSelected = budgetEur === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onChangeField('budgetEur', preset)}
                        className={`px-3 py-1.5 text-xs font-mono-tabular font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#123524] text-white border-[#123524]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        €{preset}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs text-slate-500">
                  Every idea guaranteed at or below {formatEur(budgetEur || 25)}
                </span>
              </div>
            </div>

            {/* Q4: Vibe Selector */}
            <div className="pt-6 border-t border-slate-200 space-y-3">
              <p className="text-sm font-semibold text-[#0F172A]">
                04. Pick the gift vibe
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {VIBE_OPTIONS.map((option) => {
                  const selected = vibe === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onChangeField('vibe', option.id)}
                      aria-pressed={selected}
                      className={`text-left px-4 py-3 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] ${
                        selected
                          ? 'bg-[#123524] text-white border-[#123524] shadow-sm'
                          : 'bg-[#F7F8FA] text-[#0F172A] border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-semibold whitespace-nowrap">{option.label}</div>
                      <div
                        className={`text-xs mt-1 line-clamp-2 ${
                          selected ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        {option.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional exclusions */}
            <div className="pt-6 border-t border-slate-200 space-y-2">
              <label
                htmlFor="avoid-input"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                Anything Barnaby should avoid? <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="avoid-input"
                type="text"
                maxLength={240}
                value={avoidNotes}
                onChange={(e) => onChangeField('avoidNotes', e.target.value)}
                placeholder="e.g., No alcohol, no scented candles, already has 10 mugs..."
                className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#123524] focus:outline-none"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit & Reset */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={onReset}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isLoading ? 'Barnaby Is Matchmaking...' : 'Find 3 Gift Ideas'}</span>
              </button>
            </div>
          </div>

          {/* Right 5 columns: Live Vibe Spotlight & Concierge Desk Preview */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              {!vibeImgErrors[activeVibe.id] ? (
                <img
                  src={activeVibe.imagePath}
                  alt={activeVibe.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setVibeImgErrors((prev) => ({ ...prev, [activeVibe.id]: true }))
                  }
                  className="w-full h-full object-cover transition-opacity duration-200"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#123524] text-white">
                  <Coffee className="w-8 h-8 mb-2 opacity-80" aria-hidden="true" />
                  <p className="font-display text-lg font-medium">{activeVibe.label} Curations</p>
                </div>
              )}
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#B91C1C]">
                  Vibe Spotlight · {activeVibe.label}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  Barnaby&apos;s {activeVibe.label} Playbook
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {activeVibe.conciergeHint}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Recipient</span>
                  <span className="font-medium text-[#0F172A] truncate max-w-[200px]">
                    {recipientName.trim() ? `${recipientName.trim()}, ` : ''}
                    {Number.isFinite(age) ? `${Math.round(age)} yrs` : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Euro ceiling</span>
                  <span className="font-mono-tabular font-semibold text-[#123524]">
                    {formatEur(Number.isFinite(budgetEur) ? budgetEur : 25)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Concierge caffeine state</span>
                  <span className="font-medium text-[#0F172A]">Espresso #4 · Wide awake</span>
                </div>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
