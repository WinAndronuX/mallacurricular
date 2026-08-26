<script lang="ts">
  import { _ } from 'svelte-i18n';
  import type { Curriculum } from '../schema/curriculum';
  import type { ProgressMap } from '../utils/prerequisites';
  import { getTotalPassedCredits } from '../utils/prerequisites';

  interface Props {
    curriculum: Curriculum;
    progress: ProgressMap;
  }

  let { curriculum, progress }: Props = $props();

  const passedCredits = $derived(getTotalPassedCredits(curriculum, progress));
  const passedCount = $derived(curriculum.courses.filter((c) => progress[c.id] === 'approved').length);
  const percent = $derived(
    curriculum.totalCredits > 0 ? Math.min(100, Math.round((passedCredits / curriculum.totalCredits) * 100)) : 0,
  );
</script>

<div
  class="panel fixed top-4 right-4 z-40 rounded-full px-5 py-2.5 flex items-center gap-4 text-xs shadow-lg"
>
  <div class="flex flex-col leading-tight">
    <span class="text-[10px] text-slate-500">{$_('header.credits')}</span>
    <span class="font-bold text-sm text-amber-400">{passedCredits} / {curriculum.totalCredits}</span>
  </div>
  <div class="h-7 w-px bg-slate-800"></div>
  <div class="flex flex-col leading-tight">
    <span class="text-[10px] text-slate-500">{$_('header.coursesPassed')}</span>
    <span class="font-bold text-sm text-emerald-400">{passedCount} / {curriculum.courses.length}</span>
  </div>
  <div class="h-7 w-px bg-slate-800"></div>
  <div class="flex flex-col leading-tight">
    <span class="text-[10px] text-slate-500">{$_('header.progress')}</span>
    <span class="font-bold text-sm text-cyan-400">{percent}%</span>
  </div>
  <div class="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
    <div
      class="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-500"
      style={`width: ${percent}%`}
    ></div>
  </div>
</div>
