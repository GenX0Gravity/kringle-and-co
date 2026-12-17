export type VibeType = 'practical' | 'funny' | 'sentimental' | 'techy';

export type GiftShape = 'box' | 'bottle' | 'soft' | 'awkward';

export type PaperStyle = 'porcelain' | 'pine' | 'kraft';

export interface MatchmakerRequest {
  recipientName?: string;
  hobbies: string;
  age: number;
  budgetEur: number;
  vibe: VibeType;
  avoidNotes?: string;
  refinement?: string;
  previousTitles?: string[];
}

export interface GiftSuggestion {
  id: string;
  title: string;
  category: string;
  estimatedPriceEur: number;
  explanation: string;
  giftTagMessage: string;
  whereToLook: string;
  wrappingTip: string;
  giftShape?: GiftShape;
}

export interface MatchmakerResponse {
  conciergeGreeting: string;
  caffeineCheck: string;
  budgetEur: number;
  vibe: VibeType;
  recipientLabel: string;
  suggestions: GiftSuggestion[];
  modelUsed: string;
}

export interface SavedGiftItem {
  id: string;
  savedAt: string;
  recipientLabel: string;
  vibe: VibeType;
  budgetEur: number;
  gift: GiftSuggestion;
}

export interface ConciergeFollowUpResponse {
  reply: string;
  updatedGift?: GiftSuggestion;
  modelUsed: string;
}

export interface VaultGiftIdea extends GiftSuggestion {
  recipientId: string;
  isBought: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface VaultRecipient {
  id: string;
  recipientName: string;
  age: number;
  hobbies: string;
  budgetEur: number;
  vibe: VibeType;
  avoidNotes: string;
  createdAtMs: number;
  updatedAtMs: number;
  gifts: VaultGiftIdea[];
}

