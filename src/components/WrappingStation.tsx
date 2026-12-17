import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  SHAPE_LIST,
  WRAPPING_BLUEPRINTS,
  formatClock,
  formatDurationLabel,
} from '../constants/wrapping';
import type { GiftShape, GiftSuggestion } from '../types/gift';

interface WrappingStationProps {
  selectedGift: GiftSuggestion | null;
  activeShape: GiftShape;
  autoDetectedShape: boolean;
  isTimerRunning: boolean;
  sessionKey: number;
  onSelectShape: (shape: GiftShape) => void;
  onStartWrapping: () => void;
  onToggleRunning: () => void;
  onOpenShoppingList: () => void;
}

function ShapeIllustration({ shape, active }: { shape: GiftShape; active: boolean }) {
  const stroke = active ? '#FFFFFF' : '#123524';
  const accent = active ? '#FCA5A5' : '#B91C1C';

  if (shape === 'box') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <rect
          x="7"
          y="13"
          width="26"
          height="20"
          rx="2"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
        <line x1="7" y1="19" x2="33" y2="19" stroke={stroke} strokeWidth="2" />
        <line x1="20" y1="13" x2="20" y2="33" stroke={accent} strokeWidth="2" />
        <path d="M20 13 C16 8, 12 10, 15 13 C17 13, 20 13, 20 13 Z" fill={accent} />
        <path d="M20 13 C24 8, 28 10, 25 13 C23 13, 20 13, 20 13 Z" fill={accent} />
      </svg>
    );
  }
  if (shape === 'bottle') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <path
          d="M17 6 H23 V12 L27 17 V33 H13 V17 L17 12 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="15" y1="14" x2="25" y2="14" stroke={accent} strokeWidth="2" />
        <path d="M16 7 L20 4 L24 7" fill="none" stroke={accent} strokeWidth="1.75" />
      </svg>
    );
  }
  if (shape === 'soft') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
        <path
          d="M8 14 Q20 10 32 14 Q34 21 32 28 Q20 32 8 28 Q6 21 8 14 Z"
          fill="none"
          stroke={stroke}
          strokeWidth="2"
        />
        <line x1="20" y1="11" x2="20" y2="30" stroke={accent} strokeWidth="2" />
        <circle cx="20" cy="11" r="2" fill={accent} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
      <path
        d="M11 11 L29 11 L32 33 L8 33 Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M14 11 Q20 5 26 11" fill="none" stroke={accent} strokeWidth="2" />
      <line x1="10" y1="17" x2="30" y2="17" stroke={stroke} strokeWidth="1.5" strokeDasharray="2 2" />
    </svg>
  );
}

export function WrappingStation({
  selectedGift,
  activeShape,
  autoDetectedShape,
  isTimerRunning,
  sessionKey,
  onSelectShape,
  onStartWrapping,
  onToggleRunning,
  onOpenShoppingList,
}: WrappingStationProps) {
  const blueprint = WRAPPING_BLUEPRINTS[activeShape];
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingSec, setRemainingSec] = useState(blueprint.steps[0].durationSec);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isAllDone, setIsAllDone] = useState(false);

  // Reset step timer cleanly when shape or session changes
  useEffect(() => {
    const nextBlueprint = WRAPPING_BLUEPRINTS[activeShape];
    setStepIndex(0);
    setRemainingSec(nextBlueprint.steps[0].durationSec);
    setCompletedSteps([]);
    setIsAllDone(false);
  }, [activeShape, sessionKey]);

  // Live 1s countdown ticker for the active wrapping step
  useEffect(() => {
    if (!isTimerRunning || isAllDone) return;

    const interval = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev > 1) {
          return prev - 1;
        }
        // Current step completed — advance or celebrate!
        setCompletedSteps((done) => (done.includes(stepIndex) ? done : [...done, stepIndex]));
        if (stepIndex < blueprint.steps.length - 1) {
          const nextIdx = stepIndex + 1;
          setStepIndex(nextIdx);
          return blueprint.steps[nextIdx].durationSec;
        }
        setIsAllDone(true);
        return 0;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, isAllDone, stepIndex, blueprint]);

  const currentStep = blueprint.steps[stepIndex] ?? blueprint.steps[0];
  const stepProgress =
    currentStep.durationSec > 0
      ? Math.min(1, Math.max(0, (currentStep.durationSec - remainingSec) / currentStep.durationSec))
      : 1;

  function jumpToStep(index: number) {
    const clamped = Math.max(0, Math.min(blueprint.steps.length - 1, index));
    setIsAllDone(false);
    setStepIndex(clamped);
    setRemainingSec(blueprint.steps[clamped].durationSec);
  }

  function handleCompleteCurrentStep() {
    setCompletedSteps((done) => (done.includes(stepIndex) ? done : [...done, stepIndex]));
    if (stepIndex < blueprint.steps.length - 1) {
      const nextIdx = stepIndex + 1;
      setStepIndex(nextIdx);
      setRemainingSec(blueprint.steps[nextIdx].durationSec);
    } else {
      setIsAllDone(true);
      setRemainingSec(0);
    }
  }

  function handleResetTimer() {
    setIsAllDone(false);
    setCompletedSteps([]);
    setStepIndex(0);
    setRemainingSec(blueprint.steps[0].durationSec);
  }

  const totalRoutineSeconds = blueprint.steps.reduce((acc, step) => acc + step.durationSec, 0);

  return (
    <section id="wrapping-station" className="py-12 lg:py-16 border-b border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#123524]">
              Wrapping Station · Visual Step-by-Step Timer
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Wrap It Like a Holiday Pro
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenShoppingList}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123524]"
            >
              <ListChecks className="w-4 h-4 shrink-0 text-[#123524]" aria-hidden="true" />
              <span>Shopping List</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleResetTimer();
                onStartWrapping();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C]"
            >
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Start Wrapping</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 columns: Selected Gift + Shape Picker */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 space-y-3">
              <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                <span className="font-medium text-[#123524]">
                  {selectedGift ? 'Chosen Gift' : 'Ready to Wrap'}
                </span>
                <span className="font-mono-tabular">
                  Total ~{formatDurationLabel(totalRoutineSeconds)}
                </span>
              </div>

              <h3 className="font-display text-xl font-semibold text-[#0F172A]">
                {selectedGift ? selectedGift.title : 'Pick any gift above or choose a shape below'}
              </h3>

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedGift
                  ? selectedGift.wrappingTip
                  : 'Click "Start Wrapping" on any generated gift card—or select a gift shape right here—to launch Barnaby’s paced wrapping timer.'}
              </p>

              {selectedGift && autoDetectedShape && (
                <p className="text-xs text-[#B91C1C] font-medium pt-1">
                  Auto-selected shape: {blueprint.label} (switch anytime below)
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#0F172A]">
                Gift Shape ({blueprint.label})
              </p>
              <div className="grid grid-cols-2 gap-3">
                {SHAPE_LIST.map((shapeKey) => {
                  const item = WRAPPING_BLUEPRINTS[shapeKey];
                  const active = activeShape === shapeKey;
                  return (
                    <button
                      key={shapeKey}
                      type="button"
                      onClick={() => onSelectShape(shapeKey)}
                      aria-pressed={active}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C1C] ${
                        active
                          ? 'bg-[#123524] text-white border-[#123524]'
                          : 'bg-[#F7F8FA] text-[#0F172A] border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                    >
                      <ShapeIllustration shape={shapeKey} active={active} />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold whitespace-nowrap">{item.label}</div>
                        <div
                          className={`text-[11px] truncate ${
                            active ? 'text-white/75' : 'text-slate-500'
                          }`}
                        >
                          {item.steps.length} timed steps
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 7 columns: Visual Step-by-Step Timer */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 sm:p-8 space-y-6">
            {isAllDone ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#123524] text-white mx-auto flex items-center justify-center">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#123524]">
                    {blueprint.label} Routine Complete
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#0F172A]">
                    Crisp creases, tight ribbon—ready for the tree!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    Barnaby gives those corners a 10/10. Attach your printed gift tag and reward
                    yourself with a biscuit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleResetTimer();
                    onStartWrapping();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Wrap Another</span>
                </button>
              </div>
            ) : (
              <>
                {/* Active Step Timer Display */}
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#B91C1C]">
                        Step {currentStep.stepNumber} of {blueprint.steps.length} ·{' '}
                        {blueprint.label} Method
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                        Step {currentStep.stepNumber}: {currentStep.title} (
                        {formatDurationLabel(currentStep.durationSec)})
                      </h3>
                    </div>

                    <div
                      aria-live="polite"
                      className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-[#123524]"
                    >
                      {formatClock(remainingSec)}
                    </div>
                  </div>

                  {/* GPU-composited progress bar */}
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full w-full bg-[#B91C1C] origin-left transition-transform duration-300"
                      style={{ transform: `scaleX(${stepProgress})` }}
                    />
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {currentStep.instruction}
                  </p>

                  {/* Timer Controls */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={onToggleRunning}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#123524] hover:bg-[#0D281B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isTimerRunning ? (
                          <>
                            <Pause className="w-4 h-4" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4" aria-hidden="true" />
                            <span>{stepProgress > 0 ? 'Resume' : 'Start Timer'}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setRemainingSec((s) => s + 15)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono-tabular font-medium text-[#0F172A] bg-[#F7F8FA] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>15s</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleResetTimer}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={stepIndex === 0}
                        onClick={() => jumpToStep(stepIndex - 1)}
                        aria-label="Previous wrapping step"
                        className="p-2 text-slate-600 hover:text-[#0F172A] bg-white border border-slate-200 rounded-lg disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={handleCompleteCurrentStep}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#123524] bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>
                          {stepIndex < blueprint.steps.length - 1 ? 'Done, Next Step' : 'Finish Wrap'}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Visual Track */}
                <div className="space-y-2.5">
                  {blueprint.steps.map((step, idx) => {
                    const isCurrent = idx === stepIndex;
                    const isDone = completedSteps.includes(idx);

                    return (
                      <button
                        key={step.stepNumber}
                        type="button"
                        onClick={() => jumpToStep(idx)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-white border-[#123524] shadow-sm'
                            : isDone
                            ? 'bg-white/70 border-slate-200 text-slate-500'
                            : 'bg-white/60 border-slate-200 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full text-xs font-mono-tabular font-semibold flex items-center justify-center shrink-0 ${
                              isDone
                                ? 'bg-[#123524] text-white'
                                : isCurrent
                                ? 'bg-[#B91C1C] text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : step.stepNumber}
                          </span>
                          <span
                            className={`text-sm font-medium truncate ${
                              isCurrent ? 'text-[#0F172A] font-semibold' : 'text-slate-700'
                            }`}
                          >
                            Step {step.stepNumber}: {step.title}
                          </span>
                        </div>

                        <span className="font-mono-tabular text-xs font-medium text-slate-500 shrink-0">
                          ({formatDurationLabel(step.durationSec)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
