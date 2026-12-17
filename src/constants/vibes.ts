import type { VibeType } from '../types/gift';

export interface VibeDefinition {
  id: VibeType;
  label: string;
  tagline: string;
  conciergeHint: string;
  imagePath: string;
  imageAlt: string;
}

export const VIBE_OPTIONS: VibeDefinition[] = [
  {
    id: 'practical',
    label: 'Practical',
    tagline: 'Clever everyday upgrades that never gather dust.',
    conciergeHint: 'Think insulated coffee gear, tactile desk essentials, or merino winter staples.',
    imagePath: '/src/assets/images/vibe_practical_gift_1797515288703.jpg',
    imageAlt: 'Minimalist practical gifts including a slate tumbler, merino wool beanie, and brass pocket tool',
  },
  {
    id: 'funny',
    label: 'Funny',
    tagline: 'Playful charmers guaranteed to spark table laughs.',
    conciergeHint: 'Witty mugs, absurdly good socks, or clever pocket party games—zero cheap gag junk.',
    imagePath: '/src/assets/images/vibe_funny_gift_1797515288869.jpg',
    imageAlt: 'Playful holiday gifts including a sculpted ceramic mug, striped wool socks, and wooden desktop game',
  },
  {
    id: 'sentimental',
    label: 'Sentimental',
    tagline: 'Heartfelt keepsakes with warmth and story.',
    conciergeHint: 'Linen journals, winter-scented candles, and keepsakes they will genuinely treasure.',
    imagePath: '/src/assets/images/vibe_sentimental_gift_1797515288200.jpg',
    imageAlt: 'Heartfelt gifts with linen keepsake journal, brass pen, smoked glass candle, and twine gift tag',
  },
  {
    id: 'techy',
    label: 'Techy',
    tagline: 'Crisp gadgets and sleek desk companions.',
    conciergeHint: 'Tactile keycaps, tidy chargers, smart mini tools, and clever digital conveniences.',
    imagePath: '/src/assets/images/vibe_techy_gift_1797515288572.jpg',
    imageAlt: 'Modern tech gifts including an anodized macro keypad, braided USB-C cable, and wireless charger',
  },
];

export const HERO_ATELIER_IMAGE = '/src/assets/images/hero_concierge_atelier_1797515288786.jpg';

export interface QuickPersona {
  id: string;
  label: string;
  recipientName: string;
  age: number;
  budgetEur: number;
  vibe: VibeType;
  hobbies: string;
  avoidNotes: string;
}

export const QUICK_PERSONAS: QuickPersona[] = [
  {
    id: 'coffee-vinyl',
    label: 'Espresso & Vinyl Enthusiast · €25',
    recipientName: 'Lukas',
    age: 29,
    budgetEur: 25,
    vibe: 'practical',
    hobbies: 'Pour-over coffee, indie vinyl records, cycling to work in chilly weather',
    avoidNotes: 'Already owns a French press',
  },
  {
    id: 'office-comedian',
    label: 'Deadpan Office Teammate · €20',
    recipientName: 'Clara',
    age: 34,
    budgetEur: 20,
    vibe: 'funny',
    hobbies: 'Spreadsheets, adopting stray houseplants, overly dramatic true-crime podcasts',
    avoidNotes: 'No food or snacks with nuts',
  },
  {
    id: 'cozy-baker',
    label: 'Sunday Sourdough & Book Lover · €35',
    recipientName: 'Oma Greta',
    age: 64,
    budgetEur: 35,
    vibe: 'sentimental',
    hobbies: 'Baking sourdough bread, handwritten recipes, gardening, mystery novels',
    avoidNotes: 'Prefers calm scents, no strong floral perfumes',
  },
  {
    id: 'desk-tinkerer',
    label: 'Mechanical Keyboard Tinkerer · €45',
    recipientName: 'Mateo',
    age: 24,
    budgetEur: 45,
    vibe: 'techy',
    hobbies: 'Custom mechanical keyboards, retro handheld games, late-night coding, matcha',
    avoidNotes: 'Uses USB-C everywhere, no proprietary dongles',
  },
];

export function formatEur(amount: number): string {
  return `€${amount.toFixed(2)}`;
}
