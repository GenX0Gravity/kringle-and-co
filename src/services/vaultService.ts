import type { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { inferGiftShape } from '../constants/wrapping';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type {
  GiftShape,
  GiftSuggestion,
  VaultGiftIdea,
  VaultRecipient,
  VibeType,
} from '../types/gift';

function cleanString(value: string | undefined | null, maxLen: number, fallback = ''): string {
  const cleaned = typeof value === 'string' ? value.trim() : '';
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

function clampNum(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

function sanitizeId(raw: string): string {
  const safe = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return safe || `id-${Date.now()}`;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  return Date.now();
}

export async function ensureUserVaultDoc(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = cleanString(user.displayName, 100, 'Secret Santa');

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currentName = existingSnap.data()?.displayName;
      if (currentName !== displayName) {
        await updateDoc(userRef, {
          displayName,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export interface SaveRecipientInput {
  uid: string;
  recipientId?: string;
  recipientName: string;
  age: number;
  hobbies: string;
  budgetEur: number;
  vibe: VibeType;
  avoidNotes?: string;
}

export async function saveRecipientAndGiftsToVault(
  user: User,
  recipientInput: SaveRecipientInput,
  gifts: GiftSuggestion[]
): Promise<string> {
  await ensureUserVaultDoc(user);

  const safeRecipientId = sanitizeId(
    recipientInput.recipientId || `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  );
  const recipientPath = `users/${user.uid}/recipients/${safeRecipientId}`;
  const recipientRef = doc(db, 'users', user.uid, 'recipients', safeRecipientId);

  const safeAge = Math.round(clampNum(recipientInput.age, 1, 120, 28));
  const safeBudget = Number(clampNum(recipientInput.budgetEur, 5, 5000, 25).toFixed(2));
  const safeName = cleanString(
    recipientInput.recipientName,
    80,
    `${safeAge}-year-old recipient`
  );
  const safeHobbies = cleanString(recipientInput.hobbies, 400, 'Thoughtful surprises');
  const safeAvoid = cleanString(recipientInput.avoidNotes, 240, '');

  try {
    const existingSnap = await getDoc(recipientRef);
    if (!existingSnap.exists()) {
      await setDoc(recipientRef, {
        ownerId: user.uid,
        recipientName: safeName,
        age: safeAge,
        hobbies: safeHobbies.length >= 2 ? safeHobbies : `${safeHobbies} gifts`,
        budgetEur: safeBudget,
        vibe: recipientInput.vibe,
        avoidNotes: safeAvoid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(recipientRef, {
        recipientName: safeName,
        age: safeAge,
        hobbies: safeHobbies.length >= 2 ? safeHobbies : `${safeHobbies} gifts`,
        budgetEur: safeBudget,
        vibe: recipientInput.vibe,
        avoidNotes: safeAvoid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, recipientPath);
  }

  if (gifts.length > 0) {
    const giftsCollectionPath = `${recipientPath}/gifts`;
    try {
      const batch = writeBatch(db);
      for (const gift of gifts) {
        const safeGiftId = sanitizeId(gift.id);
        const giftRef = doc(db, 'users', user.uid, 'recipients', safeRecipientId, 'gifts', safeGiftId);
        const shape: GiftShape = inferGiftShape(gift);

        batch.set(giftRef, {
          ownerId: user.uid,
          recipientId: safeRecipientId,
          title: cleanString(gift.title, 120, 'Curated Holiday Gift'),
          category: cleanString(gift.category, 40, 'Holiday'),
          estimatedPriceEur: Number(clampNum(gift.estimatedPriceEur, 0, 5000, safeBudget).toFixed(2)),
          explanation: cleanString(gift.explanation, 500, 'Tailored Secret Santa pick.'),
          giftTagMessage: cleanString(gift.giftTagMessage, 500, 'Happy Holidays from your Secret Santa!'),
          whereToLook: cleanString(gift.whereToLook, 120, 'Specialty shop'),
          wrappingTip: cleanString(gift.wrappingTip, 240, 'Wrap neatly with crimson ribbon.'),
          giftShape: shape,
          isBought: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, giftsCollectionPath);
    }
  }

  return safeRecipientId;
}

export async function loadGiftVault(uid: string): Promise<VaultRecipient[]> {
  const recipientsPath = `users/${uid}/recipients`;
  try {
    const recQuery = query(
      collection(db, 'users', uid, 'recipients'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const recSnap = await getDocs(recQuery);

    const recipients: VaultRecipient[] = await Promise.all(
      recSnap.docs.map(async (recDoc) => {
        const data = recDoc.data();
        const giftsPath = `users/${uid}/recipients/${recDoc.id}/gifts`;
        let gifts: VaultGiftIdea[] = [];

        try {
          const giftsQuery = query(
            collection(db, 'users', uid, 'recipients', recDoc.id, 'gifts'),
            where('ownerId', '==', uid),
            where('recipientId', '==', recDoc.id),
            limit(20)
          );
          const giftsSnap = await getDocs(giftsQuery);
          gifts = giftsSnap.docs
            .map((gDoc) => {
              const g = gDoc.data();
              return {
                id: gDoc.id,
                recipientId: recDoc.id,
                title: String(g.title ?? 'Holiday Gift'),
                category: String(g.category ?? 'Gift'),
                estimatedPriceEur: Number(g.estimatedPriceEur ?? 0),
                explanation: String(g.explanation ?? ''),
                giftTagMessage: String(g.giftTagMessage ?? ''),
                whereToLook: String(g.whereToLook ?? ''),
                wrappingTip: String(g.wrappingTip ?? ''),
                giftShape: (g.giftShape as GiftShape) ?? 'box',
                isBought: Boolean(g.isBought),
                createdAtMs: toMillis(g.createdAt),
                updatedAtMs: toMillis(g.updatedAt),
              };
            })
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, giftsPath);
        }

        return {
          id: recDoc.id,
          recipientName: String(data.recipientName ?? 'Secret Santa Recipient'),
          age: Number(data.age ?? 25),
          hobbies: String(data.hobbies ?? ''),
          budgetEur: Number(data.budgetEur ?? 25),
          vibe: (data.vibe as VibeType) ?? 'practical',
          avoidNotes: String(data.avoidNotes ?? ''),
          createdAtMs: toMillis(data.createdAt),
          updatedAtMs: toMillis(data.updatedAt),
          gifts,
        };
      })
    );

    return recipients.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, recipientsPath);
  }
}

export async function toggleVaultGiftBought(
  uid: string,
  recipientId: string,
  giftId: string,
  isBought: boolean
): Promise<void> {
  const path = `users/${uid}/recipients/${recipientId}/gifts/${giftId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'recipients', recipientId, 'gifts', giftId), {
      isBought,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteVaultGift(
  uid: string,
  recipientId: string,
  giftId: string
): Promise<void> {
  const path = `users/${uid}/recipients/${recipientId}/gifts/${giftId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'recipients', recipientId, 'gifts', giftId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function deleteVaultRecipient(
  uid: string,
  recipientId: string,
  giftIds: string[]
): Promise<void> {
  const recPath = `users/${uid}/recipients/${recipientId}`;
  try {
    if (giftIds.length > 0) {
      const batch = writeBatch(db);
      for (const giftId of giftIds) {
        batch.delete(doc(db, 'users', uid, 'recipients', recipientId, 'gifts', giftId));
      }
      await batch.commit();
    }
    await deleteDoc(doc(db, 'users', uid, 'recipients', recipientId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, recPath);
  }
}
