import { useEffect, useState, type FormEvent } from 'react';
import {
  Bookmark,
  Check,
  Coffee,
  Copy,
  Gift,
  ListChecks,
  MessageCircle,
  Printer,
  RefreshCw,
  Send,
  AlertCircle,
} from 'lucide-react';
import { VIBE_OPTIONS, formatEur } from '../constants/vibes';
import type { GiftSuggestion, MatchmakerResponse } from '../types/gift';

interface GiftResultsSectionProps {
  result: MatchmakerResponse | null;
  isLoading: boolean;
  isRefining: boolean;
  errorMessage: string | null;
  savedIds: Set<string>;
  onRetry: () => void;
  onRefreshNewBatch: () => void;
  onSaveGift: (gift: GiftSuggestion) => void;
  onSaveAllToVault: () => void;
  isSavingVault: boolean;
  vaultSavedSuccess: boolean;
  vaultSaveError: string | null;
  isUserSignedIn: boolean;
  onPrintTag: (gift: GiftSuggestion) => void;
  onStartWrapping: (gift: GiftSuggestion) => void;
  onOpenShoppingList: (gift: GiftSuggestion) => void;
  onSwapSingleGift: (gift: GiftSuggestion, instruction: string) => Promise<void>;
}

export function GiftResultsSection({
  result,
  isLoading,
  isRefining,
  errorMessage,
  savedIds,
  onRetry,
  onRefreshNewBatch,
  onSaveGift,
  onSaveAllToVault,
  isSavingVault,
  vaultSavedSuccess,
  vaultSaveError,
  isUserSignedIn,
  onPrintTag,
  onStartWrapping,
  onOpenShoppingList,
  onSwapSingleGift,
}: GiftResultsSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [swappingId, setSwappingId] = useState<string | null>(null);
  const [refineTargetIndex, setRefineTargetIndex] = useState<number>(0);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [refineBanner, setRefineBanner] = useState<string | null>(null);

  const [isGeneratingHint, setIsGeneratingHint] = useState(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);
  const [hintCopied, setHintCopied] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);

  useEffect(() => {
    setHintMessage(null);
    setHintCopied(false);
    setHintError(null);
  }, [result]);

  async function handleDropAHint() {
    if (!result || result.suggestions.length === 0) return;
    setIsGeneratingHint(true);
    setHintError(null);
    setHintCopied(false);

    try {
      const response = await fetch('/api/drop-a-hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vibe: result.vibe,
          gifts: result.suggestions.map((g) => ({
            title: g.title,
            category: g.category,
            estimatedPriceEur: g.estimatedPriceEur,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate a hint message right now.');
      }
      const message = String(data.hintMessage || '').trim();
      setHintMessage(message);

      try {
        await navigator.clipboard.writeText(message);
        setHintCopied(true);
      } catch {
        setHintCopied(false);
      }
    } catch (err) {
      setHintError(err instanceof Error ? err.message : 'Could not craft your hint.');
    } finally {
      setIsGeneratingHint(false);
    }
  }

  async function handleCopyHintAgain() {
    if (!hintMessage) return;
    try {
      await navigator.clipboard.writeText(hintMessage);
      setHintCopied(true);
    } catch {
      setHintCopied(false);
    }
  }

  async function handleCopyTag(gift: GiftSuggestion) {
    const recipient = result?.recipientLabel ?? 'Friend';
    const fullText = `To: ${recipient}\n\n${gift.giftTagMessage}\n\n— Your Secret Santa`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(gift.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === gift.id ? null : prev));
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  }

  async function handleQuickSwap(gift: GiftSuggestion) {
    setSwappingId(gift.id);
    setRefineBanner(null);
    try {
      await onSwapSingleGift(
        gift,
        `Swap "${gift.title}" for a completely different ${result?.vibe ?? 'thoughtful'} gift idea under €${result?.budgetEur ?? 25}.`
      );
    } finally {
      setSwappingId(null);
    }
  }

  async function handleRefineSubmit(e: FormEvent) {
    e.preventDefault();
    if (!result || !refinePrompt.trim()) return;
    const targetGift = result.suggestions[refineTargetIndex] ?? result.suggestions[0];
    if (!targetGift) return;

    setSwappingId(targetGift.id);
    setRefineBanner(null);
    try {
      await onSwapSingleGift(targetGift, refinePrompt.trim());
      setRefineBanner(`Barnaby updated Pick 0${refineTargetIndex + 1} with your note.`);
      setRefinePrompt('');
    } finally {
      setSwappingId(null);
    }
  }

  const activeVibe = result
    ? VIBE_OPTIONS.find((item) => item.id === result.vibe) ?? VIBE_OPTIONS[0]
    : VIBE_OPTIONS[0];

  return (
    <section id="gift-tray" className="py-12 lg:py-16 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#123524]">
              Curated Gift Tray · Euro Budget Verified
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Three Tailored Gift Ideas
            </h2>
          </div>

          {result && !isLoading && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  void handleDropAHint();
                }}
                disabled={isGeneratingHint}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isGeneratingHint
                    ? 'Writing Hint...'
                    : hintCopied
                    ? 'Hint Copied!'
                    : 'Drop a Hint'}
                </span>
              </button>

              <button
                type="button"
                onClick={onSaveAllToVault}
                disabled={isSavingVault}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isSavingVault
                    ? 'Saving to Vault...'
                    : vaultSavedSuccess
                    ? 'Saved in Gift Vault'
                    : isUserSignedIn
                    ? 'Save All to Gift Vault'
                    : 'Sign In & Save to Vault'}
                </span>
              </button>

              <button
                type="button"
                onClick={onRefreshNewBatch}
                disabled={isRefining}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Deal 3 Fresh Ideas</span>
              </button>
            </div>
          )}
        </div>

        {/* Loading skeleton */}
        {isLoading && (
          <div className="space-y-8" aria-live="polite">
            <div className="p-6 rounded-2xl border border-slate-200 bg-[#F7F8FA] flex items-center gap-4">
              <Coffee className="w-6 h-6 text-[#B91C1C] shrink-0" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#0F172A]">
                  Barnaby is double-checking prices in euros and scribbling gift tags...
                </p>
                <p className="text-xs text-slate-500">
                  Pulling an extra shot of espresso and pairing 3 distinct gifts within your budget.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 h-80 animate-pulse"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error state */}
        {!isLoading && errorMessage && !result && (
          <div
            role="alert"
            className="p-6 rounded-2xl border border-red-200 bg-red-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#B91C1C] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#991B1B]">
                  Barnaby couldn&apos;t finish that tray
                </p>
                <p className="text-sm text-[#991B1B]/90 mt-0.5">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Retry Match
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !errorMessage && !result && (
          <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-10 text-center space-y-3">
            <Gift className="w-8 h-8 mx-auto text-[#123524]" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#0F172A]">
              Your wrapping tray is ready
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Fill out the four details in the Matchmaker above—or click one of the quick sample
              recipients—and Barnaby will deliver three euro-budgeted gifts right here.
            </p>
          </div>
        )}

        {/* Loaded Results */}
        {!isLoading && result && (
          <div className="space-y-8">
            {/* Concierge greeting bar */}
            <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#123524]">Barnaby Beans</span>
                  <span aria-hidden="true">·</span>
                  <span>{result.caffeineCheck}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeVibe.label} Vibe</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    Budget Ceiling {formatEur(result.budgetEur)}
                  </span>
                </div>
                <p className="text-base text-[#0F172A] leading-relaxed">
                  &ldquo;{result.conciergeGreeting}&rdquo;
                </p>
              </div>
            </div>

            {vaultSaveError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-sm text-[#991B1B] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{vaultSaveError}</span>
                </div>
                <button
                  type="button"
                  onClick={onSaveAllToVault}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
                >
                  Retry Save
                </button>
              </div>
            )}

            {hintError && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-sm text-[#991B1B] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{hintError}</span>
              </div>
            )}

            {hintMessage && (
              <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-semibold text-[#B91C1C]">
                    Family Group Chat Hint · {hintCopied ? 'Copied to clipboard' : 'Ready to copy'}
                  </p>
                  <p className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
                    {hintMessage}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyHintAgain();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {hintCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#123524]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {refineBanner && (
              <div className="px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50 text-sm text-[#123524] flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{refineBanner}</span>
              </div>
            )}

            {/* 3-Column Gift Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {result.suggestions.map((gift, index) => {
                const isSaved = savedIds.has(gift.id);
                const isCopied = copiedId === gift.id;
                const isCardSwapping = swappingId === gift.id;
                const savings = Math.max(0, result.budgetEur - gift.estimatedPriceEur);

                return (
                  <article
                    key={gift.id}
                    className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      isCardSwapping ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Card header: unboxed metadata + tabular euro price */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="text-xs text-slate-500 min-w-0">
                          <span className="font-mono-tabular font-semibold text-[#B91C1C]">
                            0{index + 1}
                          </span>
                          <span className="mx-1.5" aria-hidden="true">
                            ·
                          </span>
                          <span className="truncate">{gift.category}</span>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono-tabular text-lg font-semibold text-[#123524]">
                            {formatEur(gift.estimatedPriceEur)}
                          </div>
                          <div className="text-[11px] font-mono-tabular text-slate-500">
                            {savings > 0.01
                              ? `${formatEur(savings)} under budget`
                              : 'Right on budget'}
                          </div>
                        </div>
                      </div>

                      {/* Title & Explanation */}
                      <div className="space-y-2">
                        <h3 className="font-display text-xl font-semibold text-[#0F172A] leading-snug">
                          {gift.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-600">{gift.explanation}</p>
                      </div>

                      {/* Where to find & wrapping note */}
                      <div className="pt-4 border-t border-slate-200 space-y-2 text-xs text-slate-600">
                        <div>
                          <span className="font-semibold text-[#0F172A]">Where to look: </span>
                          <span>{gift.whereToLook}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-[#0F172A]">Wrap tip: </span>
                          <span>{gift.wrappingTip}</span>
                        </div>
                      </div>
                    </div>

                    {/* Personalized Gift-Tag Block */}
                    <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
                      <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-medium text-[#123524]">
                            To: {result.recipientLabel}
                          </span>
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-slate-300 bg-white"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="font-display italic text-sm leading-relaxed text-[#0F172A]">
                          &ldquo;{gift.giftTagMessage}&rdquo;
                        </p>
                        <div className="text-[11px] text-slate-500 text-right">
                          — Secret Santa
                        </div>
                      </div>

                      {/* Card Action Row */}
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyTag(gift)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#123524]" aria-hidden="true" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Copy Tag</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onPrintTag(gift)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-slate-200 hover:border-[#B91C1C] hover:text-[#B91C1C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Print Tag</span>
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleQuickSwap(gift)}
                              disabled={isCardSwapping || isRefining}
                              title="Swap this gift for another idea"
                              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              {isCardSwapping ? 'Swapping...' : 'Swap'}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSaveGift(gift)}
                              aria-pressed={isSaved}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                isSaved
                                  ? 'bg-[#123524] text-white border-[#123524]'
                                  : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{isSaved ? 'Saved' : 'Save'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => onStartWrapping(gift)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
                          >
                            <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Start Wrapping</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenShoppingList(gift)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123524]"
                          >
                            <ListChecks className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Shopping List</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Interactive Follow-Up Refiner */}
            <form
              onSubmit={handleRefineSubmit}
              className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-4"
            >
              <div className="flex items-center gap-3 shrink-0">
                <label htmlFor="refine-pick-select" className="text-xs font-semibold text-[#0F172A]">
                  Tweak a pick:
                </label>
                <select
                  id="refine-pick-select"
                  value={refineTargetIndex}
                  onChange={(e) => setRefineTargetIndex(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#123524] focus:outline-none"
                >
                  {result.suggestions.map((gift, idx) => (
                    <option key={gift.id} value={idx}>
                      0{idx + 1}. {gift.title.slice(0, 28)}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                maxLength={240}
                value={refinePrompt}
                onChange={(e) => setRefinePrompt(e.target.value)}
                placeholder="Ask Barnaby to adjust (e.g., 'Make it easier to pack in carry-on luggage' or 'Make the tag funnier')"
                className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#123524] focus:outline-none"
              />

              <button
                type="submit"
                disabled={isRefining || !refinePrompt.trim()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isRefining ? 'Updating...' : 'Ask Barnaby'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
