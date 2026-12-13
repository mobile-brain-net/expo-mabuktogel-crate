import { liftCrateOntoStack } from './crateStore';

export function liftCrate(crateId: string): { seated: boolean; weight: number } | null {
  return liftCrateOntoStack(crateId);
}
