import { writable } from 'svelte/store';
import type { CourseStatus } from '../schema/curriculum';
import type { ProgressMap } from '../utils/prerequisites';

function storageKey(curriculumId: string): string {
  return `curriculum-progress:${curriculumId}`;
}

function loadProgress(curriculumId: string): ProgressMap {
  try {
    const saved = localStorage.getItem(storageKey(curriculumId));
    return saved ? (JSON.parse(saved) as ProgressMap) : {};
  } catch {
    return {};
  }
}

export function createProgressStore(curriculumId: string) {
  const { subscribe, set, update } = writable<ProgressMap>(loadProgress(curriculumId));

  function persist(value: ProgressMap) {
    try {
      localStorage.setItem(storageKey(curriculumId), JSON.stringify(value));
    } catch {
      // localStorage unavailable; progress will not persist across reloads.
    }
  }

  return {
    subscribe,
    setStatus(courseId: string, status: CourseStatus | null) {
      update((state) => {
        const next = { ...state };
        if (status === null) {
          delete next[courseId];
        } else {
          next[courseId] = status;
        }
        persist(next);
        return next;
      });
    },
    setMany(courseIds: string[], status: CourseStatus) {
      update((state) => {
        const next = { ...state };
        for (const id of courseIds) next[id] = status;
        persist(next);
        return next;
      });
    },
    reset() {
      set({});
      persist({});
    },
  };
}
