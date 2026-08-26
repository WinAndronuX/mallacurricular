import type { CourseStatus } from '../schema/curriculum';

/** Visual status of a course card: stored progress, or a derived gating state. */
export type DisplayStatus = CourseStatus | 'available' | 'locked';

export function resolveDisplayStatus(
  storedStatus: CourseStatus | undefined,
  isUnlocked: boolean,
): DisplayStatus {
  if (storedStatus) return storedStatus;
  return isUnlocked ? 'available' : 'locked';
}

export const STATUS_CARD_CLASS: Record<DisplayStatus, string> = {
  approved: 'card-approved',
  failed: 'card-failed',
  'in-progress': 'card-taking',
  available: 'card-available',
  locked: 'card-locked',
  pending: 'card-locked',
};
