import { useState } from 'react';
import { Check, Copy, Gift, ListChecks, Printer, Trash2, X } from 'lucide-react';
import { formatEur } from '../constants/vibes';
import type { SavedGiftItem } from '../types/gift';

interface ShortlistDrawerProps {
  isOpen: boolean;
  items: SavedGiftItem[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onPrintTag: (item: SavedGiftItem) => void;
  onStartWrapping: (item: SavedGiftItem) => void;
  onOpenShoppingList: (item: SavedGiftItem) => void;
}

export function ShortlistDrawer({
  isOpen,
  items,
  onClose,
  onRemoveItem,
  onClearAll,
  onPrintTag,
  onStartWrapping,
  onOpenShoppingList,
}: ShortlistDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const totalEur = items.reduce((sum, entry) => sum + entry.gift.estimatedPriceEur, 0);

  async function handleCopy(entry: SavedGiftItem) {
    const text = `To: ${entry.recipientLabel}\n\n${entry.gift.giftTagMessage}\n\n— Secret Santa`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Secret Santa Shortlist"
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#0F172A]">
              Saved Shortlist
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {items.length} {items.length === 1 ? 'gift' : 'gifts'} · Stored locally in your
              browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortlist drawer"
            className="p-2 text-slate-500 hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-medium text-[#0F172A]">Your shortlist is empty</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Click &ldquo;Save&rdquo; on any gift card in Barnaby&apos;s tray to keep ideas and
                gift tags handy while you shop.
              </p>
            </div>
          ) : (
            items.map((entry) => {
              const isCopied = copiedId === entry.id;
              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-[#F7F8FA] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">
                        For {entry.recipientLabel} · {entry.gift.category}
                      </p>
                      <h3 className="font-display text-base font-semibold text-[#0F172A] mt-0.5">
                        {entry.gift.title}
                      </h3>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#123524] shrink-0">
                      {formatEur(entry.gift.estimatedPriceEur)}
                    </span>
                  </div>

                  <p className="text-xs italic text-slate-600 leading-relaxed">
                    &ldquo;{entry.gift.giftTagMessage}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(entry)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-200 rounded-md hover:border-slate-300 cursor-pointer"
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-[#123524]" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" aria-hidden="true" />
                            <span>Copy Tag</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onPrintTag(entry);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-slate-200 rounded-md hover:text-[#B91C1C] hover:border-[#B91C1C] cursor-pointer"
                      >
                        <Printer className="w-3 h-3" aria-hidden="true" />
                        <span>Print Tag</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onStartWrapping(entry);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-md cursor-pointer"
                      >
                        <Gift className="w-3 h-3" aria-hidden="true" />
                        <span>Wrap</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onOpenShoppingList(entry);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-md cursor-pointer"
                      >
                        <ListChecks className="w-3 h-3" aria-hidden="true" />
                        <span>Shopping List</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(entry.id)}
                      aria-label={`Remove ${entry.gift.title}`}
                      className="p-1.5 text-slate-400 hover:text-[#B91C1C] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-6 py-5 border-t border-slate-200 bg-[#F7F8FA] space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Estimated Shortlist Total</span>
            <span className="font-mono-tabular text-lg font-semibold text-[#123524]">
              {formatEur(totalEur)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="px-4 py-2.5 text-xs font-medium text-slate-600 hover:text-[#B91C1C] bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
