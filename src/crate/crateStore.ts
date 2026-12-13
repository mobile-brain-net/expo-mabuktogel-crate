import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CrateAttempt, CrateDeck, CrateItem } from './crateTypes';

const STORAGE_KEY = 'mabuktogel.crate.deck.v1';

type CrateSnapshot = {
  ready: boolean;
  deck: CrateDeck;
};

type Listener = () => void;

const LOAD_LIMIT = 72;

function seedCrates(): CrateItem[] {
  const weights = [18, 24, 12, 30, 15, 22, 9, 28, 16, 20];
  return weights.map((weight, index) => ({
    id: `crate-${index + 1}`,
    weight,
    place: 'floor' as const,
    stackOrder: null,
  }));
}

function seedDeck(): CrateDeck {
  return {
    loadLimit: LOAD_LIMIT,
    lineMarkedOver: false,
    crates: seedCrates(),
    attempts: [],
  };
}

let deck: CrateDeck = seedDeck();
let ready = false;
let snapshot: CrateSnapshot = { ready, deck };
const listeners = new Set<Listener>();
let hydratePromise: Promise<void> | null = null;
let writeChain: Promise<void> = Promise.resolve();

function commit(next: CrateDeck, isReady: boolean) {
  deck = next;
  ready = isReady;
  snapshot = { ready, deck };
  listeners.forEach((listener) => listener());
}

function persist() {
  const payload = JSON.stringify(deck);
  writeChain = writeChain
    .then(() => AsyncStorage.setItem(STORAGE_KEY, payload))
    .then(() => undefined)
    .catch(() => undefined);
}

function makeAttemptId(): string {
  return `lift-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function normalizeDeck(value: unknown): CrateDeck {
  if (!value || typeof value !== 'object') {
    return seedDeck();
  }
  const raw = value as Partial<CrateDeck>;
  const loadLimit = typeof raw.loadLimit === 'number' && raw.loadLimit > 0 ? raw.loadLimit : LOAD_LIMIT;
  if (!Array.isArray(raw.crates) || raw.crates.length === 0) {
    return seedDeck();
  }

  const crates: CrateItem[] = [];
  for (const entry of raw.crates) {
    if (!entry || typeof entry !== 'object') {
      continue;
    }
    const row = entry as Partial<CrateItem>;
    if (typeof row.id !== 'string' || typeof row.weight !== 'number') {
      continue;
    }
    if (row.place !== 'floor' && row.place !== 'stack') {
      continue;
    }
    crates.push({
      id: row.id,
      weight: row.weight,
      place: row.place,
      stackOrder: typeof row.stackOrder === 'number' ? row.stackOrder : null,
    });
  }
  if (crates.length === 0) {
    return seedDeck();
  }

  const attempts: CrateAttempt[] = [];
  if (Array.isArray(raw.attempts)) {
    for (const entry of raw.attempts) {
      if (!entry || typeof entry !== 'object') {
        continue;
      }
      const row = entry as Partial<CrateAttempt>;
      if (
        typeof row.id !== 'string' ||
        typeof row.crateId !== 'string' ||
        typeof row.weight !== 'number' ||
        typeof row.at !== 'string' ||
        typeof row.seated !== 'boolean'
      ) {
        continue;
      }
      attempts.push({
        id: row.id,
        crateId: row.crateId,
        weight: row.weight,
        at: row.at,
        seated: row.seated,
      });
    }
  }

  return {
    loadLimit,
    lineMarkedOver: Boolean(raw.lineMarkedOver),
    crates,
    attempts,
  };
}

export function subscribeCrateDeck(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getCrateSnapshot(): CrateSnapshot {
  return snapshot;
}

export function hydrateCrateDeck(): Promise<void> {
  if (!hydratePromise) {
    hydratePromise = loadCrateDeck();
  }
  return hydratePromise;
}

async function loadCrateDeck(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      commit(seedDeck(), true);
      persist();
      return;
    }
    commit(normalizeDeck(JSON.parse(raw) as unknown), true);
  } catch {
    commit(seedDeck(), true);
  }
}

export function stackWeightOf(deckState: CrateDeck): number {
  return deckState.crates
    .filter((crate) => crate.place === 'stack')
    .reduce((sum, crate) => sum + crate.weight, 0);
}

export function nextStackOrder(deckState: CrateDeck): number {
  let max = -1;
  for (const crate of deckState.crates) {
    if (crate.place === 'stack' && crate.stackOrder != null && crate.stackOrder > max) {
      max = crate.stackOrder;
    }
  }
  return max + 1;
}

/** Lift a floor crate onto the stack. Over the load line → stays on floor, line marked over. */
export function liftCrateOntoStack(crateId: string): { seated: boolean; weight: number } | null {
  const crate = deck.crates.find((row) => row.id === crateId);
  if (!crate || crate.place !== 'floor') {
    return null;
  }

  const current = stackWeightOf(deck);
  const would = current + crate.weight;
  const seated = would <= deck.loadLimit;
  const attempt: CrateAttempt = {
    id: makeAttemptId(),
    crateId: crate.id,
    weight: crate.weight,
    at: new Date().toISOString(),
    seated,
  };

  if (!seated) {
    commit(
      {
        ...deck,
        lineMarkedOver: true,
        attempts: [attempt, ...deck.attempts],
      },
      ready,
    );
    persist();
    return { seated: false, weight: crate.weight };
  }

  const order = nextStackOrder(deck);
  const crates = deck.crates.map((row) =>
    row.id === crateId ? { ...row, place: 'stack' as const, stackOrder: order } : row,
  );
  commit(
    {
      ...deck,
      crates,
      attempts: [attempt, ...deck.attempts],
    },
    ready,
  );
  persist();
  return { seated: true, weight: crate.weight };
}

/** Return the top stack crate to the floor. */
export function lowerTopCrateToFloor(): CrateItem | null {
  const stacked = deck.crates
    .filter((row) => row.place === 'stack' && row.stackOrder != null)
    .sort((a, b) => (b.stackOrder ?? 0) - (a.stackOrder ?? 0));
  const top = stacked[0];
  if (!top) {
    return null;
  }
  const crates = deck.crates.map((row) =>
    row.id === top.id ? { ...row, place: 'floor' as const, stackOrder: null } : row,
  );
  commit({ ...deck, crates }, ready);
  persist();
  return top;
}

/** Wipe the over-mark when the stack is empty. */
export function redrawLoadLine(): boolean {
  if (stackWeightOf(deck) > 0) {
    return false;
  }
  if (!deck.lineMarkedOver) {
    return true;
  }
  commit({ ...deck, lineMarkedOver: false }, ready);
  persist();
  return true;
}

/** Put every crate back on the floor and clear the mark. */
export function resetCrateDeck(): void {
  const crates = deck.crates.map((row) => ({
    ...row,
    place: 'floor' as const,
    stackOrder: null,
  }));
  commit(
    {
      ...deck,
      crates,
      lineMarkedOver: false,
      attempts: [],
    },
    ready,
  );
  persist();
}
