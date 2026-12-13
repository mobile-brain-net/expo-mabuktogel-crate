import { useSyncExternalStore } from 'react';

import { getCrateSnapshot, stackWeightOf, subscribeCrateDeck } from './crateStore';
import type { CrateAttempt, CrateItem } from './crateTypes';

export function useCrateDeck(): {
  ready: boolean;
  loadLimit: number;
  lineMarkedOver: boolean;
  crates: readonly CrateItem[];
  floorCrates: readonly CrateItem[];
  stackCrates: readonly CrateItem[];
  stackWeight: number;
  roomLeft: number;
  attempts: readonly CrateAttempt[];
} {
  const snapshot = useSyncExternalStore(subscribeCrateDeck, getCrateSnapshot, getCrateSnapshot);
  const stackWeight = stackWeightOf(snapshot.deck);
  const floorCrates = snapshot.deck.crates.filter((crate) => crate.place === 'floor');
  const stackCrates = snapshot.deck.crates
    .filter((crate) => crate.place === 'stack')
    .slice()
    .sort((a, b) => (a.stackOrder ?? 0) - (b.stackOrder ?? 0));

  return {
    ready: snapshot.ready,
    loadLimit: snapshot.deck.loadLimit,
    lineMarkedOver: snapshot.deck.lineMarkedOver,
    crates: snapshot.deck.crates,
    floorCrates,
    stackCrates,
    stackWeight,
    roomLeft: snapshot.deck.loadLimit - stackWeight,
    attempts: snapshot.deck.attempts,
  };
}
