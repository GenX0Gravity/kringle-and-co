import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ConciergeDesk } from './components/ConciergeDesk';
import { ConciergeGuideFooter } from './components/ConciergeGuideFooter';
import { FestiveGiftTag } from './components/FestiveGiftTag';
import { GiftResultsSection } from './components/GiftResultsSection';
import { GiftVaultSection } from './components/GiftVaultSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HolidayCountdownBar } from './components/HolidayCountdownBar';
import { PrintTagModal } from './components/PrintTagModal';
import { ShoppingListDrawer } from './components/ShoppingListDrawer';
import { ShortlistDrawer } from './components/ShortlistDrawer';
import { TagStudioSection } from './components/TagStudioSection';
import { TeamDrawSection } from './components/TeamDrawSection';
import { WrappingStation } from './components/WrappingStation';
import type { QuickPersona } from './constants/vibes';
import { inferGiftShape } from './constants/wrapping';
import { auth, googleProvider } from './firebase';
import {
  deleteVaultGift,
  deleteVaultRecipient,
  loadGiftVault,
  saveRecipientAndGiftsToVault,
  toggleVaultGiftBought,
} from './services/vaultService';
import type {
  ConciergeFollowUpResponse,
  GiftShape,
  GiftSuggestion,
  MatchmakerRequest,
  MatchmakerResponse,
  PaperStyle,
  SavedGiftItem,
  VaultGiftIdea,
  VaultRecipient,
  VibeType,
} from './types/gift';

const STORAGE_KEY = 'kringle_shortlist_v1';

function readSavedShortlist(): SavedGiftItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedGiftItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [recipientName, setRecipientName] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [age, setAge] = useState<number>(28);
  const [budgetEur, setBudgetEur] = useState<number>(25);
  const [vibe, setVibe] = useState<VibeType>('practical');
  const [avoidNotes, setAvoidNotes] = useState('');

  const [result, setResult] = useState<MatchmakerResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [savedItems, setSavedItems] = useState<SavedGiftItem[]>(() => readSavedShortlist());
  const [isBagOpen, setIsBagOpen] = useState(false);

  const [tagToName, setTagToName] = useState('My Secret Santa Match');
  const [tagFromName, setTagFromName] = useState('Your Secret Santa');
  const [tagMessage, setTagMessage] = useState(
    'Wishing you warm mugs, good cheer, and zero tangled fairy lights this holiday season.'
  );
  const [tagGiftTitle, setTagGiftTitle] = useState<string | undefined>(undefined);
  const [tagPaper, setTagPaper] = useState<PaperStyle>('porcelain');
  const [isPrintTagModalOpen, setIsPrintTagModalOpen] = useState(false);

  const [wrappingGift, setWrappingGift] = useState<GiftSuggestion | null>(null);
  const [wrappingShape, setWrappingShape] = useState<GiftShape>('box');
  const [autoDetectedShape, setAutoDetectedShape] = useState(false);
  const [isWrappingRunning, setIsWrappingRunning] = useState(false);
  const [wrappingSessionKey, setWrappingSessionKey] = useState(0);

  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);
  const [shoppingGift, setShoppingGift] = useState<GiftSuggestion | null>(null);
  const [shoppingShape, setShoppingShape] = useState<GiftShape>('box');
  const [shoppingBudgetEur, setShoppingBudgetEur] = useState<number>(25);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [vaultRecipients, setVaultRecipients] = useState<VaultRecipient[]>([]);
  const [isLoadingVault, setIsLoadingVault] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [busyGiftIds, setBusyGiftIds] = useState<Set<string>>(new Set());

  const [activeVaultRecipientId, setActiveVaultRecipientId] = useState<string | undefined>(undefined);
  const [isSavingVault, setIsSavingVault] = useState(false);
  const [vaultSavedSuccess, setVaultSavedSuccess] = useState(false);
  const [vaultSaveError, setVaultSaveError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setVaultRecipients([]);
        setVaultError(null);
      }
    });
    return unsubscribe;
  }, []);

  async function refreshGiftVault(targetUser?: User | null) {
    const activeUser = targetUser ?? user;
    if (!activeUser) return;
    setIsLoadingVault(true);
    setVaultError(null);
    try {
      const loaded = await loadGiftVault(activeUser.uid);
      setVaultRecipients(loaded);
    } catch {
      setVaultError('Unable to load your Gift Vault right now. Please try refreshing.');
    } finally {
      setIsLoadingVault(false);
    }
  }

  useEffect(() => {
    if (authReady && user) {
      void refreshGiftVault(user);
    }
  }, [authReady, user?.uid]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [savedItems]);

  const savedIds = useMemo(() => new Set(savedItems.map((item) => item.gift.id)), [savedItems]);

  function handleFieldChange<K extends keyof MatchmakerRequest>(
    field: K,
    value: MatchmakerRequest[K]
  ) {
    setVaultSavedSuccess(false);
    if (field === 'recipientName') {
      setRecipientName(String(value ?? ''));
      setActiveVaultRecipientId(undefined);
    }
    if (field === 'hobbies') setHobbies(String(value ?? ''));
    if (field === 'age') setAge(Number(value));
    if (field === 'budgetEur') setBudgetEur(Number(value));
    if (field === 'vibe') setVibe(value as VibeType);
    if (field === 'avoidNotes') setAvoidNotes(String(value ?? ''));
  }

  function scrollToElement(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function runMatchmaker(previousTitles: string[] = []) {
    if (!hobbies.trim() || hobbies.trim().length < 2) {
      setErrorMessage('Please tell Barnaby at least one hobby or interest first.');
      return;
    }
    if (!Number.isFinite(age) || age < 1 || age > 120) {
      setErrorMessage('Please enter an age between 1 and 120.');
      return;
    }
    if (!Number.isFinite(budgetEur) || budgetEur < 5 || budgetEur > 5000) {
      setErrorMessage('Please choose a euro budget between €5 and €5,000.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/matchmaker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: recipientName.trim(),
          hobbies: hobbies.trim(),
          age: Math.round(age),
          budgetEur: Number(budgetEur),
          vibe,
          avoidNotes: avoidNotes.trim(),
          previousTitles,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not generate gift suggestions right now.');
      }

      const match = data as MatchmakerResponse;
      setResult(match);
      setVaultSavedSuccess(false);
      setVaultSaveError(null);
      if (match.suggestions.length > 0) {
        setTagToName(match.recipientLabel || 'My Secret Santa Match');
        setTagMessage(match.suggestions[0].giftTagMessage);
        setTagGiftTitle(match.suggestions[0].title);
      }
      setTimeout(() => scrollToElement('gift-tray'), 80);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Something went wrong talking to Barnaby.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSwapSingleGift(targetGift: GiftSuggestion, instruction: string) {
    if (!result) return;
    setIsRefining(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/concierge-refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: instruction,
          hobbies: hobbies.trim(),
          recipientName: recipientName.trim(),
          age: Math.round(age),
          budgetEur: result.budgetEur,
          vibe: result.vibe,
          targetGiftTitle: targetGift.title,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not update that gift right now.');
      }

      const followUp = data as ConciergeFollowUpResponse;
      if (followUp.updatedGift) {
        setResult((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            conciergeGreeting: followUp.reply || prev.conciergeGreeting,
            suggestions: prev.suggestions.map((item) =>
              item.id === targetGift.id ? followUp.updatedGift! : item
            ),
          };
        });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Barnaby hit a hiccup updating that pick.';
      setErrorMessage(message);
    } finally {
      setIsRefining(false);
    }
  }

  function handleSelectPersona(persona: QuickPersona) {
    setRecipientName(persona.recipientName);
    setAge(persona.age);
    setBudgetEur(persona.budgetEur);
    setVibe(persona.vibe);
    setHobbies(persona.hobbies);
    setAvoidNotes(persona.avoidNotes);
    setActiveVaultRecipientId(undefined);
    setVaultSavedSuccess(false);
    setErrorMessage(null);
    scrollToElement('matchmaker');
  }

  function handleReset() {
    setRecipientName('');
    setHobbies('');
    setAge(28);
    setBudgetEur(25);
    setVibe('practical');
    setAvoidNotes('');
    setActiveVaultRecipientId(undefined);
    setVaultSavedSuccess(false);
    setErrorMessage(null);
  }

  async function handleSignIn(): Promise<User | null> {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
      setAuthError(message);
      return null;
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    setAuthError(null);
    await signOut(auth);
  }

  async function saveGiftsToVault(giftsToSave: GiftSuggestion[], explicitUser?: User | null) {
    if (!result) return;
    let activeUser = explicitUser ?? user;
    if (!activeUser) {
      activeUser = await handleSignIn();
      if (!activeUser) {
        scrollToElement('gift-vault');
        return;
      }
    }

    setIsSavingVault(true);
    setVaultSaveError(null);
    try {
      const savedRecipientId = await saveRecipientAndGiftsToVault(
        activeUser,
        {
          uid: activeUser.uid,
          recipientId: activeVaultRecipientId,
          recipientName: recipientName.trim() || result.recipientLabel,
          age: Math.round(age),
          hobbies: hobbies.trim(),
          budgetEur: result.budgetEur,
          vibe: result.vibe,
          avoidNotes: avoidNotes.trim(),
        },
        giftsToSave
      );
      setActiveVaultRecipientId(savedRecipientId);
      setVaultSavedSuccess(true);
      await refreshGiftVault(activeUser);
    } catch {
      setVaultSaveError('Could not save to your Gift Vault. Please try again.');
    } finally {
      setIsSavingVault(false);
    }
  }

  function handleSaveGift(gift: GiftSuggestion) {
    if (!result) return;
    const alreadySaved = savedItems.some((entry) => entry.gift.id === gift.id);
    setSavedItems((prev) => {
      if (alreadySaved) {
        return prev.filter((entry) => entry.gift.id !== gift.id);
      }
      const nextItem: SavedGiftItem = {
        id: `saved-${gift.id}`,
        savedAt: new Date().toISOString(),
        recipientLabel: result.recipientLabel,
        vibe: result.vibe,
        budgetEur: result.budgetEur,
        gift,
      };
      return [nextItem, ...prev];
    });

    if (!alreadySaved && user) {
      void saveGiftsToVault([gift], user);
    }
  }

  async function handleToggleVaultGiftBought(recipientId: string, gift: VaultGiftIdea) {
    if (!user) return;
    const nextBought = !gift.isBought;
    setBusyGiftIds((prev) => new Set(prev).add(gift.id));
    setVaultError(null);

    // Optimistic update with rollback on error
    setVaultRecipients((prev) =>
      prev.map((rec) =>
        rec.id === recipientId
          ? {
              ...rec,
              gifts: rec.gifts.map((g) =>
                g.id === gift.id ? { ...g, isBought: nextBought } : g
              ),
            }
          : rec
      )
    );

    try {
      await toggleVaultGiftBought(user.uid, recipientId, gift.id, nextBought);
    } catch {
      setVaultRecipients((prev) =>
        prev.map((rec) =>
          rec.id === recipientId
            ? {
                ...rec,
                gifts: rec.gifts.map((g) =>
                  g.id === gift.id ? { ...g, isBought: gift.isBought } : g
                ),
              }
            : rec
        )
      );
      setVaultError('Could not update bought status. Please retry.');
    } finally {
      setBusyGiftIds((prev) => {
        const next = new Set(prev);
        next.delete(gift.id);
        return next;
      });
    }
  }

  async function handleDeleteVaultGift(recipientId: string, giftId: string) {
    if (!user) return;
    setBusyGiftIds((prev) => new Set(prev).add(giftId));
    setVaultError(null);
    try {
      await deleteVaultGift(user.uid, recipientId, giftId);
      setVaultRecipients((prev) =>
        prev.map((rec) =>
          rec.id === recipientId
            ? { ...rec, gifts: rec.gifts.filter((g) => g.id !== giftId) }
            : rec
        )
      );
    } catch {
      setVaultError('Could not delete that gift idea. Please retry.');
    } finally {
      setBusyGiftIds((prev) => {
        const next = new Set(prev);
        next.delete(giftId);
        return next;
      });
    }
  }

  async function handleDeleteVaultRecipient(recipient: VaultRecipient) {
    if (!user) return;
    setVaultError(null);
    try {
      await deleteVaultRecipient(
        user.uid,
        recipient.id,
        recipient.gifts.map((g) => g.id)
      );
      setVaultRecipients((prev) => prev.filter((rec) => rec.id !== recipient.id));
      if (activeVaultRecipientId === recipient.id) {
        setActiveVaultRecipientId(undefined);
      }
    } catch {
      setVaultError('Could not delete recipient profile. Please retry.');
    }
  }

  function handleLoadRecipientIntoMatchmaker(recipient: VaultRecipient) {
    setRecipientName(recipient.recipientName);
    setAge(recipient.age);
    setBudgetEur(recipient.budgetEur);
    setVibe(recipient.vibe);
    setHobbies(recipient.hobbies);
    setAvoidNotes(recipient.avoidNotes);
    setActiveVaultRecipientId(recipient.id);
    setVaultSavedSuccess(false);
    setErrorMessage(null);
    scrollToElement('matchmaker');
  }

  function handlePrintTag(gift: GiftSuggestion, explicitRecipient?: string) {
    const resolvedRecipient =
      explicitRecipient?.trim() ||
      result?.recipientLabel ||
      recipientName.trim() ||
      'My Secret Santa Match';
    setTagToName(resolvedRecipient);
    setTagMessage(gift.giftTagMessage);
    setTagGiftTitle(gift.title);
    setIsPrintTagModalOpen(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
      });
    });
  }

  function handleStartWrappingGift(gift: GiftSuggestion) {
    const pickedShape = inferGiftShape(gift);
    setWrappingGift(gift);
    setWrappingShape(pickedShape);
    setAutoDetectedShape(true);
    setWrappingSessionKey((k) => k + 1);
    setIsWrappingRunning(true);
    setTimeout(() => scrollToElement('wrapping-station'), 60);
  }

  function handleStartWrappingStation() {
    if (!wrappingGift && result && result.suggestions.length > 0) {
      const firstGift = result.suggestions[0];
      setWrappingGift(firstGift);
      setWrappingShape(inferGiftShape(firstGift));
      setAutoDetectedShape(true);
    }
    setWrappingSessionKey((k) => k + 1);
    setIsWrappingRunning(true);
  }

  function handleOpenShoppingList(
    gift: GiftSuggestion | null,
    overrideShape?: GiftShape,
    overrideBudgetEur?: number
  ) {
    const resolvedShape = overrideShape ?? (gift ? inferGiftShape(gift) : wrappingShape);
    const resolvedBudget =
      overrideBudgetEur ?? result?.budgetEur ?? (Number.isFinite(budgetEur) ? budgetEur : 25);
    setShoppingGift(gift);
    setShoppingShape(resolvedShape);
    setShoppingBudgetEur(resolvedBudget);
    setIsShoppingListOpen(true);
  }

  return (
    <>
      <div className="app-screen-shell min-h-screen flex flex-col bg-[#F7F8FA] text-[#0F172A]">
        <HolidayCountdownBar />
        <Header
          savedCount={savedItems.length}
          onOpenBag={() => setIsBagOpen(true)}
          onStartFresh={handleReset}
        />

        <main className="flex-1">
          <HeroSection onSelectPersona={handleSelectPersona} />

          <ConciergeDesk
            recipientName={recipientName}
            hobbies={hobbies}
            age={age}
            budgetEur={budgetEur}
            vibe={vibe}
            avoidNotes={avoidNotes}
            isLoading={isLoading}
            errorMessage={errorMessage}
            onChangeField={handleFieldChange}
            onSubmit={() => runMatchmaker([])}
            onReset={handleReset}
          />

          <GiftResultsSection
            result={result}
            isLoading={isLoading}
            isRefining={isRefining}
            errorMessage={errorMessage}
            savedIds={savedIds}
            onRetry={() => runMatchmaker([])}
            onRefreshNewBatch={() =>
              runMatchmaker(result ? result.suggestions.map((s) => s.title) : [])
            }
            onSaveGift={handleSaveGift}
            onSaveAllToVault={() => {
              if (result) {
                void saveGiftsToVault(result.suggestions);
              }
            }}
            isSavingVault={isSavingVault}
            vaultSavedSuccess={vaultSavedSuccess}
            vaultSaveError={vaultSaveError}
            isUserSignedIn={Boolean(user)}
            onPrintTag={(gift) => handlePrintTag(gift, result?.recipientLabel)}
            onStartWrapping={handleStartWrappingGift}
            onOpenShoppingList={(gift) => handleOpenShoppingList(gift)}
            onSwapSingleGift={handleSwapSingleGift}
          />

          <TeamDrawSection
            onShopForMatch={(matchedName, teamBudgetEur) => {
              setRecipientName(matchedName);
              if (teamBudgetEur !== undefined && teamBudgetEur >= 5) {
                setBudgetEur(teamBudgetEur);
              }
              setActiveVaultRecipientId(undefined);
              setVaultSavedSuccess(false);
              scrollToElement('matchmaker');
            }}
          />

          <GiftVaultSection
            authReady={authReady}
            user={user}
            authError={authError}
            isSigningIn={isSigningIn}
            recipients={vaultRecipients}
            isLoadingVault={isLoadingVault}
            vaultError={vaultError}
            busyGiftIds={busyGiftIds}
            onSignIn={() => {
              void handleSignIn();
            }}
            onSignOut={() => {
              void handleSignOut();
            }}
            onRefreshVault={() => {
              void refreshGiftVault();
            }}
            onToggleBought={(recipientId, gift) => {
              void handleToggleVaultGiftBought(recipientId, gift);
            }}
            onDeleteGift={(recipientId, giftId) => {
              void handleDeleteVaultGift(recipientId, giftId);
            }}
            onDeleteRecipient={(recipient) => {
              void handleDeleteVaultRecipient(recipient);
            }}
            onLoadRecipientIntoMatchmaker={handleLoadRecipientIntoMatchmaker}
            onStartWrappingGift={handleStartWrappingGift}
            onOpenShoppingList={(recipient, gift) =>
              handleOpenShoppingList(gift, gift.giftShape, recipient.budgetEur)
            }
            onPrintTag={(recipient, gift) => handlePrintTag(gift, recipient.recipientName)}
          />

          <WrappingStation
            selectedGift={wrappingGift}
            activeShape={wrappingShape}
            autoDetectedShape={autoDetectedShape}
            isTimerRunning={isWrappingRunning}
            sessionKey={wrappingSessionKey}
            onSelectShape={(shape) => {
              setWrappingShape(shape);
              setAutoDetectedShape(false);
              setWrappingSessionKey((k) => k + 1);
            }}
            onStartWrapping={handleStartWrappingStation}
            onToggleRunning={() => setIsWrappingRunning((running) => !running)}
            onOpenShoppingList={() => handleOpenShoppingList(wrappingGift, wrappingShape)}
          />

          <TagStudioSection
            toName={tagToName}
            fromName={tagFromName}
            message={tagMessage}
            giftTitle={tagGiftTitle}
            paper={tagPaper}
            onChangeToName={setTagToName}
            onChangeFromName={setTagFromName}
            onChangeMessage={setTagMessage}
            onChangePaper={setTagPaper}
            onPrintTag={() => window.print()}
          />
        </main>

        <ConciergeGuideFooter />

        <ShortlistDrawer
          isOpen={isBagOpen}
          items={savedItems}
          onClose={() => setIsBagOpen(false)}
          onRemoveItem={(id) =>
            setSavedItems((prev) => prev.filter((item) => item.id !== id))
          }
          onClearAll={() => setSavedItems([])}
          onPrintTag={(entry) => handlePrintTag(entry.gift, entry.recipientLabel)}
          onStartWrapping={(entry) => handleStartWrappingGift(entry.gift)}
          onOpenShoppingList={(entry) =>
            handleOpenShoppingList(entry.gift, undefined, entry.budgetEur)
          }
        />

        <ShoppingListDrawer
          isOpen={isShoppingListOpen}
          gift={shoppingGift}
          shape={shoppingShape}
          budgetEur={shoppingBudgetEur}
          onClose={() => setIsShoppingListOpen(false)}
        />

        <PrintTagModal
          isOpen={isPrintTagModalOpen}
          toName={tagToName}
          fromName={tagFromName}
          message={tagMessage}
          giftTitle={tagGiftTitle}
          paper={tagPaper}
          onChangePaper={setTagPaper}
          onPrintNow={() => window.print()}
          onEditInStudio={() => {
            setIsPrintTagModalOpen(false);
            setTimeout(() => scrollToElement('tag-studio'), 60);
          }}
          onClose={() => setIsPrintTagModalOpen(false)}
        />
      </div>

      {/* Dedicated Print-Only Stage: only this single festive gift tag prints */}
      <div className="print-only-stage">
        <FestiveGiftTag
          toName={tagToName}
          fromName={tagFromName}
          message={tagMessage}
          giftTitle={tagGiftTitle}
          paper={tagPaper}
          showCutGuide
        />
      </div>
    </>
  );
}
