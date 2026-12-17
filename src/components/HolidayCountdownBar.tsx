import { useEffect, useState } from 'react';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
}

function getTargetCountdown(monthIndex: number, dayOfMonth: number, now: Date): CountdownParts {
  const currentYear = now.getFullYear();
  const isToday = now.getMonth() === monthIndex && now.getDate() === dayOfMonth;

  let target = new Date(currentYear, monthIndex, dayOfMonth, 0, 0, 0, 0);
  if (!isToday && now.getTime() >= target.getTime()) {
    target = new Date(currentYear + 1, monthIndex, dayOfMonth, 0, 0, 0, 0);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isToday };
}

function formatCountdownText(parts: CountdownParts): string {
  if (parts.isToday) return 'Today!';
  const hh = String(parts.hours).padStart(2, '0');
  const mm = String(parts.minutes).padStart(2, '0');
  const ss = String(parts.seconds).padStart(2, '0');
  return `${parts.days}d ${hh}h ${mm}m ${ss}s`;
}

export function HolidayCountdownBar() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const christmasEve = getTargetCountdown(11, 24, now);
  const newYearsDay = getTargetCountdown(0, 1, now);

  return (
    <div
      aria-label="Live holiday countdowns"
      className="bg-[#123524] text-white border-b border-[#0D281B]"
    >
      <div className="max-w-6xl mx-auto px-6 min-h-9 py-1.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-1 text-xs">
        <span className="text-white/80 font-medium whitespace-nowrap">
          Holiday Dispatch Clock
        </span>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-white/80">Christmas Eve:</span>
            <span className="font-mono-tabular font-semibold text-white">
              {formatCountdownText(christmasEve)}
            </span>
          </div>

          <span className="text-white/35 hidden sm:inline" aria-hidden="true">
            ·
          </span>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-white/80">New Year&apos;s Day:</span>
            <span className="font-mono-tabular font-semibold text-white">
              {formatCountdownText(newYearsDay)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
