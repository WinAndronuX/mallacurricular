<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { GraduationCap, ChevronRight } from 'lucide-svelte';
  import type { Curriculum } from '../schema/curriculum';
  import { createProgressStore } from '../stores/progress';
  import { getTotalPassedCredits } from '../utils/prerequisites';

  interface Props {
    curriculumId: string;
    curriculum: Curriculum;
    onOpen: () => void;
  }

  let { curriculumId, curriculum, onOpen }: Props = $props();

  const progressStore = createProgressStore(curriculumId);

  const passedCredits = $derived(getTotalPassedCredits(curriculum, $progressStore));
  const passedCount = $derived(
    curriculum.courses.filter((c) => $progressStore[c.id] === 'approved').length,
  );
  const inProgressCount = $derived(
    curriculum.courses.filter((c) => $progressStore[c.id] === 'in-progress').length,
  );
  const percent = $derived(
    curriculum.totalCredits > 0
      ? Math.min(100, Math.round((passedCredits / curriculum.totalCredits) * 100))
      : 0,
  );
</script>

<button
  class="card-base rounded-2xl p-5 text-left flex flex-col gap-4 transition hover:border-cyan-500/60 hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
  onclick={onOpen}
>
  <div class="flex items-start justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <div class="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center flex-shrink-0">
        <GraduationCap size={20} strokeWidth={2} />
      </div>
      <div class="min-w-0">
        <h2 class="font-semibold text-slate-100 text-sm leading-tight truncate">{curriculum.program.name}</h2>
        <p class="text-xs text-slate-500 truncate">{curriculum.institution.name}</p>
      </div>
    </div>
    <ChevronRight size={16} class="text-slate-600 flex-shrink-0 mt-1" />
  </div>

  <div class="flex flex-wrap gap-1.5 text-[10px]">
    <span class="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{curriculum.faculty.name}</span>
    <span class="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 uppercase">{curriculum.country}</span>
    {#if inProgressCount > 0}
      <span class="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300"
        >{$_('dashboard.inProgressBadge', { values: { count: inProgressCount } })}</span
      >
    {/if}
  </div>

  <div class="mt-auto pt-3 border-t border-slate-800 flex flex-col gap-2">
    <div class="flex items-center justify-between text-xs">
      <span class="text-slate-500">{$_('dashboard.progressLabel')}</span>
      <span class="font-bold text-cyan-400">{percent}%</span>
    </div>
    <div class="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
      <div
        class="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500"
        style={`width: ${percent}%`}
      ></div>
    </div>
    <div class="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
      <span
        >{$_('header.coursesPassed')}: <span class="text-emerald-400 font-semibold"
          >{passedCount}/{curriculum.courses.length}</span
        ></span
      >
      <span
        >{$_('header.credits')}: <span class="text-amber-400 font-semibold"
          >{passedCredits}/{curriculum.totalCredits}</span
        ></span
      >
    </div>
  </div>
</button>
