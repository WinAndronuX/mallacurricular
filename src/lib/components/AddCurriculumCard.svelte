<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { Plus } from 'lucide-svelte';

  interface Props {
    onOpen: () => void;
  }

  let { onOpen }: Props = $props();
</script>

<button
  class="rounded-2xl border-2 border-dashed border-slate-700 hover:border-cyan-500/60 text-slate-500 hover:text-cyan-300 flex flex-col items-center justify-center gap-2 p-5 min-h-[168px] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
  onclick={onOpen}
  aria-label={$_('dashboard.addCurriculumCardLabel')}
>
  <div class="w-10 h-10 rounded-xl border-2 border-dashed border-current flex items-center justify-center">
    <Plus size={20} strokeWidth={2.5} />
  </div>
  <span class="text-xs font-semibold">{$_('dashboard.addCurriculumCardLabel')}</span>
</button>
