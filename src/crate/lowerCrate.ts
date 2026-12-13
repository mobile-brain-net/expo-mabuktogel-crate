import { lowerTopCrateToFloor } from './crateStore';
import type { CrateItem } from './crateTypes';

export function lowerCrate(): CrateItem | null {
  return lowerTopCrateToFloor();
}
