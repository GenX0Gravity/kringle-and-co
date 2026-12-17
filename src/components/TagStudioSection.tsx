import { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import type { PaperStyle } from '../types/gift';
import { FestiveGiftTag } from './FestiveGiftTag';

interface TagStudioSectionProps {
  toName: string;
  fromName: string;
  message: string;
  giftTitle?: string;
  paper: PaperStyle;
  onChangeToName: (value: string) => void;
  onChangeFromName: (value: string) => void;
  onChangeMessage: (value: string) => void;
  onChangePaper: (paper: PaperStyle) => void;
  onPrintTag: () => void;
}

export function TagStudioSection({
  toName,
  fromName,
  message,
  giftTitle,
  paper,
  onChangeToName,
  onChangeFromName,
  onChangeMessage,
  onChangePaper,
  onPrintTag,
}: TagStudioSectionProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const formatted = `To: ${toName}\n\n${message}\n\nFrom: ${fromName}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="tag-studio" className="py-12 lg:py-16 border-b border-slate-200 bg-[#F7F8FA]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-8 space-y-1.5">
          <p className="text-xs font-medium text-[#123524]">
            Gift-Tag Studio · Customizer &amp; Print Preview
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
            Polish &amp; Print Your Gift Tag
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left editor */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="tag-to" className="block text-xs font-semibold text-[#0F172A]">
                  To
                </label>
                <input
                  id="tag-to"
                  type="text"
                  maxLength={60}
                  value={toName}
                  onChange={(e) => onChangeToName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#123524] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tag-from" className="block text-xs font-semibold text-[#0F172A]">
                  From
                </label>
                <input
                  id="tag-from"
                  type="text"
                  maxLength={60}
                  value={fromName}
                  onChange={(e) => onChangeFromName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#123524] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tag-message" className="block text-xs font-semibold text-[#0F172A]">
                Tag Message
              </label>
              <textarea
                id="tag-message"
                rows={4}
                maxLength={400}
                value={message}
                onChange={(e) => onChangeMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#0F172A] focus:bg-white focus:border-[#123524] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F172A]">Card Stock</p>
              <div className="flex flex-wrap gap-2">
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
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      paper === stock.id
                        ? 'bg-[#123524] text-white border-[#123524]'
                        : 'bg-[#F7F8FA] text-slate-700 border-slate-200 hover:bg-white'
                    }`}
                  >
                    {stock.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Copied Tag Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copy Tag Text</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onPrintTag}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Tag</span>
              </button>
            </div>
          </div>

          {/* Right festive gift tag preview */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <FestiveGiftTag
              toName={toName}
              fromName={fromName}
              message={message}
              giftTitle={giftTitle}
              paper={paper}
              showCutGuide
            />
          </div>
        </div>
      </div>
    </section>
  );
}
