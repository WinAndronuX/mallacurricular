<script lang="ts">
  import { Bell } from 'lucide-svelte';
  import { toastStore } from '../stores/toast';

  const VARIANT_CLASS: Record<string, string> = {
    info: 'bg-slate-800 border-slate-700 text-slate-100',
    success: 'bg-emerald-900/90 border-emerald-500/50 text-emerald-100',
    warning: 'bg-amber-900/90 border-amber-500/50 text-amber-100',
  };
</script>

<div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
  {#each $toastStore as toast (toast.id)}
    <div
      class={`px-4 py-3 rounded-xl border shadow-xl text-xs font-medium flex items-center gap-2 pointer-events-auto transition-all duration-300 ${VARIANT_CLASS[toast.variant]}`}
    >
      <Bell size={14} />
      <span>{toast.message}</span>
    </div>
  {/each}
</div>
