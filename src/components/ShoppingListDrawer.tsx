import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Copy, Plus, Trash2, X } from 'lucide-react';
import { formatEur } from '../constants/vibes';
import {
  WRAPPING_BLUEPRINTS,
  WRAPPING_SUPPLIES_BY_SHAPE,
  inferGiftShape,
} from '../constants/wrapping';
import type { GiftShape, GiftSuggestion } from '../types/gift';

export interface ShoppingChecklistItem {
  id: string;
  name: string;
  kind: 'gift' | 'supply' | 'custom';
  estimatedPriceEur: number;
  checked: boolean;
  includeInTotal: boolean;
}

interface ShoppingListDrawerProps {
  isOpen: boolean;
  gift: GiftSuggestion | null;
  shape: GiftShape;
  budgetEur: number;
  onClose: () => void;
}

function buildInitialChecklist(gift: GiftSuggestion | null, shape: GiftShape): ShoppingChecklistItem[] {
  const resolvedShape = gift ? inferGiftShape({ ...gift, giftShape: shape }) : shape;
  const supplies = WRAPPING_SUPPLIES_BY_SHAPE[resolvedShape] ?? WRAPPING_SUPPLIES_BY_SHAPE.box;

  const items: ShoppingChecklistItem[] = [];
  if (gift) {
    items.push({
      id: `gift-${gift.id}`,
      name: gift.title,
      kind: 'gift',
      estimatedPriceEur: gift.estimatedPriceEur,
      checked: false,
      includeInTotal: true,
    });
  }

  for (const supply of supplies) {
    items.push({
      id: `${supply.id}-${Date.now()}`,
      name: supply.name,
      kind: 'supply',
      estimatedPriceEur: supply.estimatedPriceEur,
      checked: false,
      includeInTotal: true,
    });
  }

  return items;
}

export function ShoppingListDrawer({
  isOpen,
  gift,
  shape,
  budgetEur,
  onClose,
}: ShoppingListDrawerProps) {
  const [items, setItems] = useState<ShoppingChecklistItem[]>(() =>
    buildInitialChecklist(gift, shape)
  );
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('2.00');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setItems(buildInitialChecklist(gift, shape));
      setCopied(false);
    }
  }, [isOpen, gift, shape]);

  if (!isOpen) return null;

  const blueprint = WRAPPING_BLUEPRINTS[shape];
  const totalEur = items.reduce(
    (sum, item) => (item.includeInTotal ? sum + item.estimatedPriceEur : sum),
    0
  );
  const isOverBudget = totalEur > budgetEur + 0.001;
  const deltaEur = Math.abs(totalEur - budgetEur);
  const checkedCount = items.filter((item) => item.checked).length;

  function toggleChecked(id: string) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  }

  function toggleIncludeInTotal(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, includeInTotal: !item.includeInTotal } : item
      )
    );
  }

  function updateItemPrice(id: string, rawVal: string) {
    const num = Number(rawVal);
    if (!Number.isFinite(num) || num < 0) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, estimatedPriceEur: Number(num.toFixed(2)) } : item
      )
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function handleAddCustomItem(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    const price = Number(newPrice);
    if (!trimmed || !Number.isFinite(price) || price < 0) return;

    setItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: trimmed,
        kind: 'custom',
        estimatedPriceEur: Number(price.toFixed(2)),
        checked: false,
        includeInTotal: true,
      },
    ]);
    setNewName('');
    setNewPrice('2.00');
  }

  async function handleCopyList() {
    const lines = items.map((item) => {
      const box = item.checked ? '[x]' : '[ ]';
      const priceLabel = item.includeInTotal ? formatEur(item.estimatedPriceEur) : '€0.00 (owned)';
      return `${box} ${item.name} — ${priceLabel}`;
    });
    const footer = `Total: ${formatEur(totalEur)} (Budget: ${formatEur(budgetEur)}${
      isOverBudget ? ` — OVER BUDGET by ${formatEur(deltaEur)}` : ''
    })`;
    const text = `Secret Santa Shopping List (${blueprint.label} wrap)\n\n${lines.join('\n')}\n\n${footer}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Gift and Wrapping Shopping List"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col border-l border-slate-200 shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-semibold text-[#0F172A]">
              Shopping List
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {blueprint.label} wrap supplies · {checkedCount}/{items.length} checked · Budget{' '}
              <span className="font-mono-tabular font-medium text-[#0F172A]">
                {formatEur(budgetEur)}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping list"
            className="p-2 text-slate-500 hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Checklist Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-3.5 transition-colors ${
                item.checked
                  ? 'bg-slate-50 border-slate-200 opacity-75'
                  : 'bg-[#F7F8FA] border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <label className="flex items-start gap-3 min-w-0 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleChecked(item.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 accent-[#123524] cursor-pointer shrink-0"
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        item.checked ? 'line-through text-slate-500' : 'text-[#0F172A]'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.kind === 'gift'
                        ? 'Chosen Gift'
                        : item.kind === 'supply'
                        ? `${blueprint.label} Wrapping Supply`
                        : 'Extra Item'}
                      {!item.includeInTotal && ' · Already owned (excluded from total)'}
                    </div>
                  </div>
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono-tabular text-slate-500">
                      €
                    </span>
                    <input
                      type="number"
                      aria-label={`Price in euros for ${item.name}`}
                      min={0}
                      max={5000}
                      step={0.1}
                      disabled={!item.includeInTotal}
                      value={item.includeInTotal ? item.estimatedPriceEur : 0}
                      onChange={(e) => updateItemPrice(item.id, e.target.value)}
                      className="w-20 rounded-lg border border-slate-200 bg-white pl-5 pr-2 py-1 text-xs font-mono-tabular font-semibold text-[#0F172A] disabled:bg-slate-100 disabled:text-slate-400 focus:border-[#123524] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center justify-between gap-2 pl-7">
                <button
                  type="button"
                  onClick={() => toggleIncludeInTotal(item.id)}
                  className="text-xs font-medium text-slate-600 hover:text-[#0F172A] underline underline-offset-2 cursor-pointer"
                >
                  {item.includeInTotal ? 'Already have at home' : 'Include cost'}
                </button>

                {item.kind !== 'gift' && (
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1 text-slate-400 hover:text-[#B91C1C] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Add custom supply */}
          <form
            onSubmit={handleAddCustomItem}
            className="pt-3 border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={80}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Add supply (e.g., Gift bag, bow)"
              className="flex-1 rounded-lg border border-slate-200 bg-[#F7F8FA] px-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#123524] focus:outline-none"
            />
            <div className="relative w-20 shrink-0">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono-tabular text-slate-500">
                €
              </span>
              <input
                type="number"
                aria-label="New supply euro price"
                min={0}
                max={1000}
                step={0.1}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-[#F7F8FA] pl-5 pr-2 py-2 text-xs font-mono-tabular text-[#0F172A] focus:bg-white focus:border-[#123524] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!newName.trim()}
              aria-label="Add item to shopping list"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Footer Total & Red Over-Budget Alert */}
        <div className="px-6 py-5 border-t border-slate-200 bg-[#F7F8FA] space-y-4">
          <div
            role={isOverBudget ? 'alert' : undefined}
            className={`rounded-xl border p-4 space-y-1.5 transition-colors ${
              isOverBudget
                ? 'bg-red-50 border-red-300 text-[#B91C1C]'
                : 'bg-white border-slate-200 text-[#0F172A]'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <span
                className={`text-sm font-semibold ${
                  isOverBudget ? 'text-[#B91C1C]' : 'text-slate-700'
                }`}
              >
                Estimated Total
              </span>
              <span
                className={`font-mono-tabular text-xl font-bold ${
                  isOverBudget ? 'text-[#B91C1C]' : 'text-[#123524]'
                }`}
              >
                {formatEur(totalEur)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={isOverBudget ? 'text-[#991B1B] font-medium flex items-center gap-1.5' : 'text-slate-500'}>
                {isOverBudget ? (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Over {formatEur(budgetEur)} budget by {formatEur(deltaEur)}
                    </span>
                  </>
                ) : (
                  <span>Within {formatEur(budgetEur)} budget</span>
                )}
              </span>

              {!isOverBudget && (
                <span className="font-mono-tabular text-[#123524] font-medium">
                  {formatEur(deltaEur)} remaining
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopyList}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#123524]" aria-hidden="true" />
                  <span>Copied List</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy List</span>
                </>
              )}
            </button>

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
