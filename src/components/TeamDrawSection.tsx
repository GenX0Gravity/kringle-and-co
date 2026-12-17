import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Users,
} from 'lucide-react';
import { formatEur } from '../constants/vibes';

interface TeamDrawSectionProps {
  onShopForMatch: (recipientName: string, budgetEur?: number) => void;
}

interface DrawAssignment {
  giver: string;
  receiver: string;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a random derangement so nobody ever draws themselves.
 * Uses uniform rejection sampling first and falls back to Sattolo's cyclic
 * shuffle so a valid zero-self-match assignment is always guaranteed in O(n).
 */
function generateSecretSantaAssignments(names: string[]): DrawAssignment[] {
  const n = names.length;
  if (n < 2) {
    throw new Error('Need at least 2 participants for a draw.');
  }

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidates = shuffleArray(names);
    const hasSelfMatch = names.some((giver, idx) => giver === candidates[idx]);
    if (!hasSelfMatch) {
      return names.map((giver, idx) => ({
        giver,
        receiver: candidates[idx],
      }));
    }
  }

  // Deterministic cyclic derangement fallback over a shuffled order
  const cycle = shuffleArray(names);
  const receiverByGiver = new Map<string, string>();
  for (let i = 0; i < cycle.length; i += 1) {
    receiverByGiver.set(cycle[i], cycle[(i + 1) % cycle.length]);
  }

  return names.map((giver) => ({
    giver,
    receiver: receiverByGiver.get(giver)!,
  }));
}

export function TeamDrawSection({ onShopForMatch }: TeamDrawSectionProps) {
  const [namesText, setNamesText] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [drawError, setDrawError] = useState<string | null>(null);

  const [assignments, setAssignments] = useState<DrawAssignment[] | null>(null);
  const [drawBudgetEur, setDrawBudgetEur] = useState<number | undefined>(undefined);
  const [revealedGiver, setRevealedGiver] = useState<string | null>(null);
  const [checkedGivers, setCheckedGivers] = useState<Set<string>>(new Set());

  const parsedNames = useMemo(
    () =>
      namesText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    [namesText]
  );

  function handleDrawNames() {
    setDrawError(null);

    if (parsedNames.length < 2) {
      setDrawError(
        'Please enter at least 2 team member names (one per line) before drawing.'
      );
      return;
    }

    if (parsedNames.length > 100) {
      setDrawError('Please keep the team draw to 100 participants or fewer.');
      return;
    }

    const seen = new Set<string>();
    for (const name of parsedNames) {
      const normalized = name.toLowerCase();
      if (seen.has(normalized)) {
        setDrawError(
          `Duplicate name "${name}" found. Add a last initial so every teammate has a unique name button.`
        );
        return;
      }
      seen.add(normalized);
    }

    let parsedBudget: number | undefined;
    if (budgetInput.trim().length > 0) {
      const numeric = Number(budgetInput);
      if (!Number.isFinite(numeric) || numeric < 1 || numeric > 5000) {
        setDrawError('Optional budget must be between €1 and €5,000, or left blank.');
        return;
      }
      parsedBudget = Math.round(numeric * 100) / 100;
    }

    const nextAssignments = generateSecretSantaAssignments(parsedNames);
    setAssignments(nextAssignments);
    setDrawBudgetEur(parsedBudget);
    setRevealedGiver(null);
    setCheckedGivers(new Set());
  }

  function handleSelectPerson(giver: string) {
    setRevealedGiver(giver);
    setCheckedGivers((prev) => {
      const next = new Set(prev);
      next.add(giver);
      return next;
    });
  }

  function handleHideMatch() {
    setRevealedGiver(null);
  }

  function handleResetDraw() {
    setAssignments(null);
    setDrawBudgetEur(undefined);
    setRevealedGiver(null);
    setCheckedGivers(new Set());
    setDrawError(null);
  }

  const activeAssignment =
    assignments && revealedGiver
      ? assignments.find((entry) => entry.giver === revealedGiver) ?? null
      : null;

  return (
    <section id="team-draw" className="py-12 lg:py-16 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#123524]">
              Team Secret Santa Draw · Pass-the-Screen Reveal
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Run a Private Team Draw
            </h2>
          </div>

          <p className="text-sm text-slate-600 max-w-md">
            Enter teammates one per line, draw guaranteed self-match-free pairs, and let each
            person peek at their match one at a time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 columns: Team Roster & Draw Controls */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor="team-names-input" className="text-sm font-semibold text-[#0F172A]">
                  Team member names (one per line)
                </label>
                <span className="font-mono-tabular text-xs text-slate-500">
                  {parsedNames.length} {parsedNames.length === 1 ? 'person' : 'people'}
                </span>
              </div>

              <textarea
                id="team-names-input"
                rows={6}
                disabled={Boolean(assignments)}
                value={namesText}
                onChange={(e) => {
                  setNamesText(e.target.value);
                  setDrawError(null);
                }}
                placeholder={'Maria\nLukas\nPriya\nTom\nSofia'}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#123524] focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="team-budget-input" className="block text-sm font-semibold text-[#0F172A]">
                Optional budget in euros (€)
              </label>
              <div className="relative max-w-[200px]">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono-tabular font-semibold text-[#123524]">
                  €
                </span>
                <input
                  id="team-budget-input"
                  type="number"
                  min={1}
                  max={5000}
                  step="1"
                  disabled={Boolean(assignments)}
                  value={budgetInput}
                  onChange={(e) => {
                    setBudgetInput(e.target.value);
                    setDrawError(null);
                  }}
                  placeholder="Optional (e.g. 20)"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3.5 py-2.5 text-sm font-mono-tabular text-[#0F172A] placeholder:text-slate-400 focus:border-[#123524] focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>
            </div>

            {drawError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991B1B]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{drawError}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDrawNames}
                disabled={Boolean(assignments)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Draw Names</span>
              </button>

              <button
                type="button"
                onClick={handleResetDraw}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reset Draw</span>
              </button>
            </div>
          </div>

          {/* Right 7 columns: Private Click-to-Reveal Stage */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            {!assignments ? (
              <div className="min-h-[300px] flex flex-col items-center justify-center text-center space-y-3 py-8">
                <Users className="w-8 h-8 text-[#123524]" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                  Waiting for your team list
                </h3>
                <p className="text-sm text-slate-600 max-w-md">
                  Add everyone&apos;s name on the left and click &ldquo;Draw Names&rdquo;. We&apos;ll
                  generate locked name buttons here so each person can privately reveal their own
                  Secret Santa match.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#123524]">
                      {assignments.length} Matches Drawn
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {drawBudgetEur !== undefined
                        ? `Team budget ${formatEur(drawBudgetEur)}`
                        : 'No fixed budget'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {checkedGivers.size}/{assignments.length} peeked
                    </span>
                  </div>
                </div>

                {/* Individual Name Buttons */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Click only your own name to see who you drew:
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {assignments.map((entry) => {
                      const isActive = revealedGiver === entry.giver;
                      const hasChecked = checkedGivers.has(entry.giver);
                      return (
                        <button
                          key={entry.giver}
                          type="button"
                          onClick={() => handleSelectPerson(entry.giver)}
                          aria-pressed={isActive}
                          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-[#B91C1C] text-white border-[#B91C1C] shadow-sm'
                              : hasChecked
                              ? 'bg-[#F7F8FA] text-[#123524] border-[#123524]/40 hover:bg-slate-100'
                              : 'bg-white text-[#0F172A] border-slate-200 hover:border-[#123524]'
                          }`}
                        >
                          {hasChecked && !isActive ? (
                            <Check className="w-3.5 h-3.5 text-[#123524]" aria-hidden="true" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 opacity-75" aria-hidden="true" />
                          )}
                          <span>{entry.giver}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Private Match Reveal Box */}
                {activeAssignment ? (
                  <div
                    role="region"
                    aria-live="polite"
                    aria-label={`${activeAssignment.giver} match reveal`}
                    className="rounded-2xl border border-[#123524]/25 bg-[#FAF9F6] p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#B91C1C]">
                          Private Reveal for {activeAssignment.giver}
                        </p>
                        <p className="text-sm text-slate-600">You are Secret Santa for:</p>
                        <h3 className="font-display text-3xl font-semibold text-[#123524] tracking-tight pt-1">
                          {activeAssignment.receiver}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={handleHideMatch}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Hide Match</span>
                      </button>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-600">
                        {drawBudgetEur !== undefined ? (
                          <>
                            Team gift budget:{' '}
                            <strong className="font-mono-tabular text-[#123524]">
                              {formatEur(drawBudgetEur)}
                            </strong>
                          </>
                        ) : (
                          'Click "Hide Match" before passing the screen to the next teammate.'
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          const matchedReceiver = activeAssignment.receiver;
                          handleHideMatch();
                          onShopForMatch(matchedReceiver, drawBudgetEur);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#123524] bg-white hover:bg-emerald-50 border border-[#123524]/30 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Hide &amp; Find Gift Ideas</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F7F8FA] p-6 text-center space-y-1.5">
                    <p className="text-sm font-semibold text-[#0F172A]">Match Hidden</p>
                    <p className="text-xs text-slate-500">
                      Safe to pass the device! The next teammate can click their name above when no
                      one else is looking.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
