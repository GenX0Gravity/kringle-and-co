import type { PaperStyle } from '../types/gift';

interface FestiveGiftTagProps {
  toName: string;
  fromName: string;
  message: string;
  giftTitle?: string;
  paper?: PaperStyle;
  showCutGuide?: boolean;
}

export function FestiveGiftTag({
  toName,
  fromName,
  message,
  giftTitle,
  paper = 'porcelain',
  showCutGuide = false,
}: FestiveGiftTagProps) {
  const isPine = paper === 'pine';
  const isKraft = paper === 'kraft';

  const outerBg = isPine
    ? 'bg-[#123524] text-white border-[#0D281B]'
    : isKraft
    ? 'bg-[#F3EFE6] text-[#1C1917] border-[#D6CCBA]'
    : 'bg-white text-[#0F172A] border-slate-200';

  const mutedText = isPine
    ? 'text-white/75'
    : isKraft
    ? 'text-[#57534E]'
    : 'text-slate-500';

  const primaryStroke = isPine ? '#D4AF37' : '#123524';
  const accentStroke = isPine ? '#F87171' : '#B91C1C';
  const berryFill = isPine ? '#F87171' : '#B91C1C';
  const leafFill = isPine ? '#A7F3D0' : '#123524';
  const grommetStroke = isPine ? '#FDE68A' : '#B91C1C';

  return (
    <div
      className={`relative mx-auto w-full max-w-[400px] select-none ${
        showCutGuide ? 'p-3 border border-dashed border-slate-300 rounded-2xl bg-white' : ''
      }`}
    >
      {/* Classic hang-tag silhouette with chamfered shoulders via clip-path wrapper */}
      <div
        className={`relative overflow-hidden border shadow-sm transition-colors ${outerBg}`}
        style={{
          borderRadius: '20px',
          clipPath:
            'polygon(44px 0%, calc(100% - 44px) 0%, 100% 44px, 100% 100%, 0% 100%, 0% 44px)',
        }}
      >
        {/* Full-bleed SVG holiday border + corner holly motifs + punched ribbon hole */}
        <svg
          viewBox="0 0 400 500"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Outer holiday border following the chamfered gift-tag shape */}
          <polygon
            points="46,10 354,10 390,46 390,490 10,490 10,46"
            fill="none"
            stroke={primaryStroke}
            strokeWidth="2"
            strokeOpacity="0.85"
          />

          {/* Inner stitched crimson holiday border */}
          <polygon
            points="51,18 349,18 382,51 382,482 18,482 18,51"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.25"
            strokeDasharray="6 5"
            strokeOpacity="0.8"
          />

          {/* Top-left corner holly sprig */}
          <g transform="translate(26, 54)" opacity="0.9">
            <path d="M0 16 C4 6, 14 2, 22 4 C16 12, 10 18, 0 16 Z" fill={leafFill} />
            <path d="M2 18 C12 16, 20 22, 22 30 C12 28, 4 24, 2 18 Z" fill={leafFill} />
            <circle cx="4" cy="17" r="3" fill={berryFill} />
            <circle cx="9" cy="14" r="2.6" fill={berryFill} />
          </g>

          {/* Top-right corner holly sprig */}
          <g transform="translate(374, 54) scale(-1, 1)" opacity="0.9">
            <path d="M0 16 C4 6, 14 2, 22 4 C16 12, 10 18, 0 16 Z" fill={leafFill} />
            <path d="M2 18 C12 16, 20 22, 22 30 C12 28, 4 24, 2 18 Z" fill={leafFill} />
            <circle cx="4" cy="17" r="3" fill={berryFill} />
            <circle cx="9" cy="14" r="2.6" fill={berryFill} />
          </g>

          {/* Bottom-left Nordic star ornament */}
          <g transform="translate(34, 462)" opacity="0.85">
            <path
              d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z"
              fill={accentStroke}
            />
          </g>

          {/* Bottom-right Nordic star ornament */}
          <g transform="translate(366, 462)" opacity="0.85">
            <path
              d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z"
              fill={accentStroke}
            />
          </g>
        </svg>

        {/* Tag Content */}
        <div className="relative z-10 px-9 pt-6 pb-9 flex flex-col items-center text-center min-h-[430px] justify-between">
          {/* Top ribbon hole & festive eyelet */}
          <div className="flex flex-col items-center gap-2.5 w-full">
            <div
              className="relative flex items-center justify-center w-9 h-9 rounded-full"
              title="Ribbon hole"
            >
              {/* Punched hole (white cutout) with reinforced eyelet ring */}
              <span
                className="w-6 h-6 rounded-full bg-white border-[3px] shadow-inner block"
                style={{ borderColor: grommetStroke }}
                aria-hidden="true"
              />
            </div>

            <div className={`text-[11px] font-medium tracking-wide ${mutedText}`}>
              Kringle &amp; Co. · Holiday Dispatch
            </div>
          </div>

          {/* Recipient & Gift-Tag Message */}
          <div className="w-full space-y-5 my-6">
            <div className="space-y-1">
              <p className={`text-xs font-medium ${mutedText}`}>To my Secret Santa match</p>
              <p className="font-display text-2xl font-semibold tracking-tight break-words">
                {toName.trim() || 'Friend'}
              </p>
            </div>

            <div
              className="mx-auto w-14 h-px"
              style={{ backgroundColor: accentStroke, opacity: 0.45 }}
              aria-hidden="true"
            />

            <blockquote className="font-display italic text-lg sm:text-xl leading-relaxed break-words px-1">
              &ldquo;{message.trim() || 'Wishing you warmth, joy, and holiday cheer!'}&rdquo;
            </blockquote>
          </div>

          {/* Sender & Gift Attribution */}
          <div className="w-full pt-4 border-t border-current/15 space-y-1.5">
            <div className={`flex items-center justify-between text-xs ${mutedText}`}>
              <span>
                From: <strong className="font-semibold text-current">{fromName.trim() || 'Your Secret Santa'}</strong>
              </span>
              <span className="font-mono-tabular">2026</span>
            </div>
            {giftTitle && (
              <p className={`text-[11px] truncate text-left ${mutedText}`}>
                Gift: {giftTitle}
              </p>
            )}
          </div>
        </div>
      </div>

      {showCutGuide && (
        <p className="mt-2 text-center text-[11px] text-slate-400">
          Trim along dashed outer guide and punch center eyelet for ribbon
        </p>
      )}
    </div>
  );
}
