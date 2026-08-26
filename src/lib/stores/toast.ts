import { writable } from 'svelte/store';

export type ToastVariant = 'info' | 'success' | 'warning';

export interface Toast {
  id: number;
  message: string;
  variant: ToastVariant;
}

let nextId = 1;

function createToastStore() {
  const { subscribe, update } = writable<Toast[]>([]);

  function push(message: string, variant: ToastVariant = 'info', durationMs = 3000) {
    const id = nextId++;
    update((toasts) => [...toasts, { id, message, variant }]);
    setTimeout(() => {
      update((toasts) => toasts.filter((t) => t.id !== id));
    }, durationMs);
  }

  return { subscribe, push };
}

export const toastStore = createToastStore();
