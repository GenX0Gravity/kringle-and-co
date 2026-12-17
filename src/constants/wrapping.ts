import type { GiftShape, GiftSuggestion } from '../types/gift';

export interface WrappingStep {
  stepNumber: number;
  title: string;
  durationSec: number;
  instruction: string;
}

export interface WrappingBlueprint {
  shape: GiftShape;
  label: string;
  summary: string;
  steps: WrappingStep[];
}

export const WRAPPING_BLUEPRINTS: Record<GiftShape, WrappingBlueprint> = {
  box: {
    shape: 'box',
    label: 'Box',
    summary: 'Crisp hospital corners and a tight ribbon cross.',
    steps: [
      {
        stepNumber: 1,
        title: 'Measure the paper',
        durationSec: 45,
        instruction:
          'Roll out wrapping paper, center the box face-down, and trim with 3 cm seam overlap plus half the box height on both ends.',
      },
      {
        stepNumber: 2,
        title: 'Fold and tape',
        durationSec: 90,
        instruction:
          'Tape the center seam tightly, fold side triangles inward at 45° for crisp edges, and seal both ends cleanly.',
      },
      {
        stepNumber: 3,
        title: 'Ribbon and gift tag',
        durationSec: 45,
        instruction:
          'Wrap crimson ribbon underneath, cross over the top, tie a firm bow, and thread on your Secret Santa tag.',
      },
    ],
  },
  bottle: {
    shape: 'bottle',
    label: 'Bottle',
    summary: 'Pleated base and fanned collar crown for cylinders & tumblers.',
    steps: [
      {
        stepNumber: 1,
        title: 'Measure the paper sleeve',
        durationSec: 45,
        instruction:
          'Measure circumference plus 2 cm overlap, leaving 12 cm extra paper above the cap or lid for a fanned top.',
      },
      {
        stepNumber: 2,
        title: 'Fold and tape',
        durationSec: 90,
        instruction:
          'Roll snugly and tape the vertical seam, pleat the bottom circle flat, then accordion-fold the top collar.',
      },
      {
        stepNumber: 3,
        title: 'Cinch neck and tag',
        durationSec: 45,
        instruction:
          'Tie baker’s twine or ribbon tightly below the pleated collar, fan out the top paper, and hang your gift tag.',
      },
    ],
  },
  soft: {
    shape: 'soft',
    label: 'Soft',
    summary: 'Tidy folded parcel for socks, knits, scarves, and totes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Measure the paper',
        durationSec: 45,
        instruction:
          'Fold the soft item into a neat flat rectangle (or wrap in tissue first) and cut paper with generous side flaps.',
      },
      {
        stepNumber: 2,
        title: 'Fold and tape',
        durationSec: 75,
        instruction:
          'Wrap like a snug bakery parcel, crease the soft edges gently without squishing, and secure seams with tape.',
      },
      {
        stepNumber: 3,
        title: 'Twine belly-band & tag',
        durationSec: 45,
        instruction:
          'Circle the parcel twice with twine to lock the shape in place and tuck a pine sprig beneath the gift tag.',
      },
    ],
  },
  awkward: {
    shape: 'awkward',
    label: 'Awkward',
    summary: 'Custom paper gift-bag gusset for plants, mugs, and odd shapes.',
    steps: [
      {
        stepNumber: 1,
        title: 'Measure a wide pouch',
        durationSec: 60,
        instruction:
          'Cut a tall sheet wide enough to wrap comfortably around the widest point plus 8 cm extra for side gussets.',
      },
      {
        stepNumber: 2,
        title: 'Fold and tape gusset bag',
        durationSec: 105,
        instruction:
          'Tape into a tube, fold up 8 cm at the bottom, flatten into a diamond, and fold & tape the top/bottom flaps into a standing base.',
      },
      {
        stepNumber: 3,
        title: 'Cuff top and tie tag',
        durationSec: 60,
        instruction:
          'Lower the awkward gift inside, fold the top cuff over twice, punch or tape ribbon across, and attach your tag.',
      },
    ],
  },
};

export const SHAPE_LIST: GiftShape[] = ['box', 'bottle', 'soft', 'awkward'];

export interface WrappingSupplyTemplate {
  id: string;
  name: string;
  estimatedPriceEur: number;
}

export const WRAPPING_SUPPLIES_BY_SHAPE: Record<GiftShape, WrappingSupplyTemplate[]> = {
  box: [
    { id: 'box-paper', name: 'Holiday wrapping paper roll', estimatedPriceEur: 2.5 },
    { id: 'box-tape', name: 'Double-sided or clear tape', estimatedPriceEur: 1.8 },
    { id: 'box-ribbon', name: 'Crimson satin ribbon spool', estimatedPriceEur: 2.2 },
    { id: 'box-tag', name: 'Blank kraft gift tag', estimatedPriceEur: 0.6 },
  ],
  bottle: [
    { id: 'bottle-paper', name: 'Heavyweight wrapping sheet & tissue', estimatedPriceEur: 2.4 },
    { id: 'bottle-tape', name: 'Clear adhesive tape', estimatedPriceEur: 1.5 },
    { id: 'bottle-twine', name: "Red & white baker's twine", estimatedPriceEur: 1.8 },
    { id: 'bottle-tag', name: 'Neck-tie gift tag', estimatedPriceEur: 0.6 },
  ],
  soft: [
    { id: 'soft-tissue', name: 'White tissue paper pack', estimatedPriceEur: 1.9 },
    { id: 'soft-paper', name: 'Kraft wrapping paper', estimatedPriceEur: 2.2 },
    { id: 'soft-tape', name: 'Double-sided tape', estimatedPriceEur: 1.8 },
    { id: 'soft-twine', name: 'Twine & gift tag set', estimatedPriceEur: 1.2 },
  ],
  awkward: [
    { id: 'awkward-paper', name: 'Extra-wide wrapping sheet', estimatedPriceEur: 3.2 },
    { id: 'awkward-tape', name: 'Strong craft tape', estimatedPriceEur: 2.0 },
    { id: 'awkward-ribbon', name: 'Grosgrain ribbon & gift tag', estimatedPriceEur: 2.4 },
    { id: 'awkward-filler', name: 'Tissue paper filler pack', estimatedPriceEur: 1.8 },
  ],
};

export function formatDurationLabel(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function formatClock(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function inferGiftShape(gift: Pick<GiftSuggestion, 'title' | 'category' | 'wrappingTip' | 'giftShape'>): GiftShape {
  if (gift.giftShape && SHAPE_LIST.includes(gift.giftShape)) {
    return gift.giftShape;
  }
  const text = `${gift.title} ${gift.category} ${gift.wrappingTip}`.toLowerCase();

  if (
    /\b(bottle|tumbler|thermos|flask|wine|olive oil|syrup|candle jar|jar|carafe|french press|grinder|spray|mister|shaker)\b/.test(
      text
    )
  ) {
    return 'bottle';
  }
  if (
    /\b(socks|beanie|scarf|sweater|hoodie|tote|apron|blanket|throw|pillow|plush|t-shirt|shirt|gloves|mittens|towel|hat|cap)\b/.test(
      text
    )
  ) {
    return 'soft';
  }
  if (
    /\b(plant|pot|mug|cup|lamp|kettle|dripper|watering|ornament|statue|figurine|pan|bowl|teapot|stand|tripod|headphones)\b/.test(
      text
    )
  ) {
    return 'awkward';
  }
  return 'box';
}
