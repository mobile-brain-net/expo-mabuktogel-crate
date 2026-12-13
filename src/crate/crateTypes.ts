export type CratePlace = 'floor' | 'stack';

export type CrateItem = {
  id: string;
  /** Weight already painted on the crate. */
  weight: number;
  place: CratePlace;
  /** Order on the stack when place is stack (0 = bottom). */
  stackOrder: number | null;
};

export type CrateAttempt = {
  id: string;
  crateId: string;
  weight: number;
  at: string;
  /** true when the lift stayed under the load line */
  seated: boolean;
};

export type CrateDeck = {
  loadLimit: number;
  lineMarkedOver: boolean;
  crates: CrateItem[];
  attempts: CrateAttempt[];
};
