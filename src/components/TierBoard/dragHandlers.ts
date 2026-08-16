import type { PlacementValue, TierId } from '../../data/types';
import { TIER_IDS } from '../../data/types';

export const POOL_DROP_ID = 'pool';

export function tierDropId(tierId: TierId): string {
  return `tier-${tierId}`;
}

export function resolveDropPlacement(
  overId: string | number | null | undefined
): PlacementValue | null {
  if (overId == null) return null;
  const id = String(overId);
  if (id === POOL_DROP_ID) return 'pool';
  const match = id.match(/^tier-(.+)$/);
  if (match && (TIER_IDS as string[]).includes(match[1])) {
    return match[1] as TierId;
  }
  return null;
}
