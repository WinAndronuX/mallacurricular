<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { Check, TriangleAlert } from 'lucide-svelte';
  import type { Curriculum } from '../schema/curriculum';
  import type { ProgressMap } from '../utils/prerequisites';
  import { isTermGroupComplete } from '../utils/prerequisites';

  interface Props {
    curriculum: Curriculum;
    progress: ProgressMap;
  }

  let { curriculum, progress }: Props = $props();
</script>

<div class="panel fixed bottom-16 left-1/2 -translate-x-1/2 z-40 rounded-xl px-5 py-4 text-xs w-[min(90vw,640px)] shadow-lg">
  <span class="text-slate-300 font-semibold block mb-3">{$_('legend.title')}</span>

  <div class="flex flex-wrap items-center gap-4 mb-3">
    <div class="flex items-center gap-1.5">
      <span class="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
      <span class="text-slate-300">{$_('legend.approved')}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/50"></span>
      <span class="text-slate-300">{$_('legend.failed')}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50"></span>
      <span class="text-slate-300">{$_('legend.inProgress')}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="w-3 h-3 rounded-md border border-cyan-400 bg-slate-800"></span>
      <span class="text-slate-300">{$_('legend.available')}</span>
    </div>
    <div class="flex items-center gap-1.5">
      <span class="w-3 h-3 rounded-md border border-slate-600 bg-slate-950 opacity-60"></span>
      <span class="text-slate-400">{$_('legend.locked')}</span>
    </div>
  </div>

  {#if curriculum.termGroups.length > 0}
    <div class="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800">
      {#each curriculum.termGroups as group (group.id)}
        {@const complete = isTermGroupComplete(curriculum, group.id, progress)}
        <div
          class={`flex items-center gap-2 px-3 py-1 rounded-md font-medium text-xs border ${
            complete
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
          }`}
        >
          {#if complete}
            <Check size={12} strokeWidth={2.5} />
          {:else}
            <TriangleAlert size={12} strokeWidth={2.5} />
          {/if}
          <span>{group.name}: {complete ? $_('legend.approved') : $_('legend.locked')}</span>
        </div>
      {/each}
    </div>
  {/if}
</div>
