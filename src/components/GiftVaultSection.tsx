import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Gift,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  Printer,
  RefreshCw,
  Trash2,
  UserCheck,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { formatEur } from '../constants/vibes';
import type { VaultGiftIdea, VaultRecipient } from '../types/gift';

type VaultFilter = 'all' | 'unbought' | 'bought';

interface GiftVaultSectionProps {
  authReady: boolean;
  user: User | null;
  authError: string | null;
  isSigningIn: boolean;
  recipients: VaultRecipient[];
  isLoadingVault: boolean;
  vaultError: string | null;
  busyGiftIds: Set<string>;
  onSignIn: () => void;
  onSignOut: () => void;
  onRefreshVault: () => void;
  onToggleBought: (recipientId: string, gift: VaultGiftIdea) => void;
  onDeleteGift: (recipientId: string, giftId: string) => void;
  onDeleteRecipient: (recipient: VaultRecipient) => void;
  onLoadRecipientIntoMatchmaker: (recipient: VaultRecipient) => void;
  onStartWrappingGift: (gift: VaultGiftIdea) => void;
  onOpenShoppingList: (recipient: VaultRecipient, gift: VaultGiftIdea) => void;
  onPrintTag: (recipient: VaultRecipient, gift: VaultGiftIdea) => void;
}

export function GiftVaultSection({
  authReady,
  user,
  authError,
  isSigningIn,
  recipients,
  isLoadingVault,
  vaultError,
  busyGiftIds,
  onSignIn,
  onSignOut,
  onRefreshVault,
  onToggleBought,
  onDeleteGift,
  onDeleteRecipient,
  onLoadRecipientIntoMatchmaker,
  onStartWrappingGift,
  onOpenShoppingList,
  onPrintTag,
}: GiftVaultSectionProps) {
  const [filter, setFilter] = useState<VaultFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const allGifts = recipients.flatMap((r) => r.gifts);
  const boughtGifts = allGifts.filter((g) => g.isBought);
  const boughtTotalEur = boughtGifts.reduce((sum, g) => sum + g.estimatedPriceEur, 0);

  const filteredRecipients = recipients
    .map((rec) => {
      if (filter === 'all') return rec;
      const matchingGifts = rec.gifts.filter((g) =>
        filter === 'bought' ? g.isBought : !g.isBought
      );
      return { ...rec, gifts: matchingGifts };
    })
    .filter((rec) => filter === 'all' || rec.gifts.length > 0);

  return (
    <section id="gift-vault" className="py-12 lg:py-16 border-b border-slate-200 bg-[#F7F8FA]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#123524]">
              Cloud Gift Vault · Synced with Firebase
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Your Gift Vault
            </h2>
          </div>

          {authReady && user && (
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <span className="text-xs text-slate-600 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#123524]" aria-hidden="true" />
                <span>{user.displayName || user.email || 'Signed In'}</span>
              </span>

              <button
                type="button"
                onClick={onRefreshVault}
                disabled={isLoadingVault}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Auth Loading */}
        {!authReady && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 animate-pulse h-44" />
        )}

        {/* Signed Out Gate */}
        {authReady && !user && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#123524]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Private Account Vault</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                Save every recipient profile &amp; track what you&apos;ve bought
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Sign in with Google to save each Secret Santa recipient&apos;s hobbies, euro
                budget, and tailored gift ideas in Firestore. Mark gifts as bought as you shop and
                pick up right where you left off whenever you log back in.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#991B1B]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        )}

        {/* Signed In Vault */}
        {authReady && user && (
          <div className="space-y-6">
            {/* Summary Metrics & Filter Controls */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                <span>
                  <strong className="font-mono-tabular text-[#0F172A]">{recipients.length}</strong>{' '}
                  {recipients.length === 1 ? 'Recipient' : 'Recipients'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="font-mono-tabular text-[#0F172A]">{allGifts.length}</strong>{' '}
                  Saved {allGifts.length === 1 ? 'Idea' : 'Ideas'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="font-mono-tabular text-[#123524]">{boughtGifts.length}</strong>{' '}
                  Bought
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Bought Total:{' '}
                  <strong className="font-mono-tabular text-[#123524]">
                    {formatEur(boughtTotalEur)}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F7F8FA] border border-slate-200 rounded-lg self-start lg:self-auto">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'unbought', label: 'Need to Buy' },
                    { id: 'bought', label: 'Bought' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === tab.id
                        ? 'bg-white text-[#0F172A] shadow-sm'
                        : 'text-slate-600 hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {vaultError && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-red-200 bg-red-50 flex flex-wrap items-center justify-between gap-3 text-sm text-[#991B1B]"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{vaultError}</span>
                </div>
                <button
                  type="button"
                  onClick={onRefreshVault}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {isLoadingVault ? (
              <div className="grid grid-cols-1 gap-6">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 bg-white p-6 h-48 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredRecipients.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
                <Gift className="w-7 h-7 mx-auto text-[#123524]" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                  {recipients.length === 0
                    ? 'Your Gift Vault is empty'
                    : 'No gifts match this filter'}
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {recipients.length === 0
                    ? 'Generate 3 gift ideas in the Matchmaker above and click "Save All to Vault" or "Save" on any card to store your recipients here.'
                    : 'Try switching back to "All" to view every saved recipient and gift idea.'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredRecipients.map((recipient) => {
                  const isConfirmingDelete = confirmDeleteId === recipient.id;
                  const recipientBoughtCount = recipient.gifts.filter((g) => g.isBought).length;

                  return (
                    <article
                      key={recipient.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6"
                    >
                      {/* Recipient Profile Header */}
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-mono-tabular font-semibold text-[#123524]">
                              Budget {formatEur(recipient.budgetEur)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>Age {recipient.age}</span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize">{recipient.vibe} vibe</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {recipientBoughtCount}/{recipient.gifts.length} bought
                            </span>
                          </div>

                          <h3 className="font-display text-2xl font-semibold text-[#0F172A]">
                            {recipient.recipientName}
                          </h3>

                          <p className="text-sm text-slate-600">
                            <span className="font-medium text-[#0F172A]">Hobbies: </span>
                            {recipient.hobbies}
                          </p>

                          {recipient.avoidNotes && (
                            <p className="text-xs text-slate-500">
                              <span className="font-medium text-slate-700">Avoid: </span>
                              {recipient.avoidNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onLoadRecipientIntoMatchmaker(recipient)}
                            className="px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Load in Matchmaker
                          </button>

                          {isConfirmingDelete ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteId(null);
                                  onDeleteRecipient(recipient);
                                }}
                                className="px-3 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(recipient.id)}
                              aria-label={`Delete recipient ${recipient.recipientName}`}
                              className="p-2 text-slate-400 hover:text-[#B91C1C] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Saved Gift Ideas for Recipient */}
                      {recipient.gifts.length === 0 ? (
                        <div className="pt-4 border-t border-slate-200 text-sm text-slate-500">
                          No gift ideas saved under this recipient yet.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200 border-t border-slate-200">
                          {recipient.gifts.map((gift) => {
                            const isBusy = busyGiftIds.has(gift.id);
                            return (
                              <div
                                key={gift.id}
                                className="py-5 first:pt-5 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                              >
                                <div className="space-y-1.5 min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                    <span>{gift.category}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono-tabular font-semibold text-[#123524]">
                                      {formatEur(gift.estimatedPriceEur)}
                                    </span>
                                    {gift.isBought && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="font-semibold text-[#123524]">
                                          Purchased
                                        </span>
                                      </>
                                    )}
                                  </div>

                                  <h4
                                    className={`font-display text-lg font-semibold ${
                                      gift.isBought
                                        ? 'line-through text-slate-500'
                                        : 'text-[#0F172A]'
                                    }`}
                                  >
                                    {gift.title}
                                  </h4>

                                  <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                                    {gift.explanation}
                                  </p>

                                  <p className="text-xs italic text-slate-500">
                                    Tag: &ldquo;{gift.giftTagMessage}&rdquo;
                                  </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => onToggleBought(recipient.id, gift)}
                                    aria-pressed={gift.isBought}
                                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                                      gift.isBought
                                        ? 'bg-[#123524] text-white border-[#123524]'
                                        : 'bg-white text-[#0F172A] border-slate-200 hover:border-[#123524]'
                                    }`}
                                  >
                                    {gift.isBought ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Bought</span>
                                      </>
                                    ) : (
                                      <>
                                        <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Mark Bought</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onStartWrappingGift(gift)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] bg-white hover:bg-red-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Start Wrapping</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onOpenShoppingList(recipient, gift)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <ListChecks className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Shopping List</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onPrintTag(recipient, gift)}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] hover:text-[#B91C1C] bg-white border border-slate-200 hover:border-[#B91C1C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Print Tag</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => onDeleteGift(recipient.id, gift.id)}
                                    aria-label={`Remove ${gift.title} from ${recipient.recipientName}`}
                                    className="p-2 text-slate-400 hover:text-[#B91C1C] transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
