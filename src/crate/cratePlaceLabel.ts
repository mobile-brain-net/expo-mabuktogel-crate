import type { CrateItem } from './crateTypes';

export function cratePlaceLabel(crate: CrateItem, stackCrates: readonly CrateItem[]): string {
  if (crate.place === 'floor') {
    return 'On the floor';
  }
  const index = stackCrates.findIndex((row) => row.id === crate.id);
  if (index < 0) {
    return 'On the stack';
  }
  if (index === 0) {
    return 'Stack bottom';
  }
  if (index === stackCrates.length - 1) {
    return 'Stack top';
  }
  return `Stack step ${index + 1}`;
}
