import { Printer, SlidersHorizontal, X } from 'lucide-react';
import type { PaperStyle } from '../types/gift';
import { FestiveGiftTag } from './FestiveGiftTag';

interface PrintTagModalProps {
  isOpen: boolean;
  toName: string;
  fromName: string;
  message: string;
  giftTitle?: string;
  paper: PaperStyle;
  onChangePaper: (paper: PaperStyle) => void;
  onPrintNow: () => void;
  onEditInStudio: () => void;
  onClose: () => void;
}

export function PrintTagModal({
  isOpen,
  toName,
  fromName,
  message,
  giftTitle,
  paper,
  onChangePaper,
  onPrintNow,
  onEditInStudio,
  onClose,
}: PrintTagModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Festive Gift Tag"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#F7F8FA] border border-slate-200 shadow-xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#123524]">Print-Ready Gift Tag</p>
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              Tag Preview for {toName || 'Recipient'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close print preview"
            className="p-2 text-slate-500 hover:text-[#0F172A] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Festive Tag Preview */}
        <div className="p-6 sm:p-8 space-y-5">
          <FestiveGiftTag
            toName={toName}
            fromName={fromName}
            message={message}
            giftTitle={giftTitle}
            paper={paper}
            showCutGuide
          />

          {/* Quick Card Stock Switcher */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(
              [
                { id: 'porcelain', label: 'Porcelain White' },
                { id: 'kraft', label: 'Kraft Linen' },
                { id: 'pine', label: 'Nordic Pine' },
              ] as const
            ).map((stock) => (
              <button
                key={stock.id}
                type="button"
                onClick={() => onChangePaper(stock.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  paper === stock.id
                    ? 'bg-[#123524] text-white border-[#123524]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {stock.label}
              </button>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onEditInStudio}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customize Wording</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={onPrintNow}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print Tag</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
