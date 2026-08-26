<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { CircleCheck, CircleX, RefreshCw, CircleDashed, Lock } from 'lucide-svelte';
  import type { Course } from '../schema/curriculum';
  import type { DisplayStatus } from '../utils/displayStatus';
  import { STATUS_CARD_CLASS } from '../utils/displayStatus';
  import { areaColorClasses } from '../utils/areaColor';

  interface Props {
    course: Course;
    displayStatus: DisplayStatus;
    onHover: (courseId: string) => void;
    onLeave: () => void;
    onSelect: (course: Course) => void;
  }

  let { course, displayStatus, onHover, onLeave, onSelect }: Props = $props();

  const cardClass = $derived(STATUS_CARD_CLASS[displayStatus]);
  const areaClass = $derived(areaColorClasses(course.areaCode));

  // Hover preview is a mouse-only affordance — touch/pen synthesize their own
  // enter/leave compatibility events that don't reliably pair up, which used
  // to leave a card looking permanently "hovered" after a tap.
  function handlePointerEnter(event: PointerEvent) {
    if (event.pointerType === 'mouse') onHover(course.id);
  }
  function handlePointerLeave(event: PointerEvent) {
    if (event.pointerType === 'mouse') onLeave();
  }
</script>

<div
  id={`course-card-${course.id}`}
  data-course-id={course.id}
  class={`card-base p-3 rounded-2xl border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 relative flex flex-col justify-between min-h-[115px] ${cardClass}`}
  onpointerenter={handlePointerEnter}
  onpointerleave={handlePointerLeave}
  role="button"
  tabindex="0"
  onkeydown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') onSelect(course);
  }}
>
  <div>
    <div class="flex items-center justify-between gap-1 mb-1.5">
      {#if course.areaCode}
        <span class={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${areaClass}`}>{course.areaCode}</span>
      {:else}
        <span></span>
      {/if}
      <span class="text-[10px] font-semibold text-slate-400">{$_('term.credits', { values: { count: course.credits } })}</span>
    </div>
    <h3 class="font-bold text-xs leading-snug text-slate-100">{course.name}</h3>
  </div>
  <div class="mt-2 pt-2 border-t border-white/10 flex items-center justify-between">
    {#if displayStatus === 'approved'}
      <span class="text-[10px] text-emerald-400 font-bold flex items-center gap-1"><CircleCheck size={11} />{$_('legend.approved')}</span>
    {:else if displayStatus === 'failed'}
      <span class="text-[10px] text-red-400 font-bold flex items-center gap-1"><CircleX size={11} />{$_('legend.failed')}</span>
    {:else if displayStatus === 'in-progress'}
      <span class="text-[10px] text-blue-400 font-bold flex items-center gap-1"><RefreshCw size={11} />{$_('legend.inProgress')}</span>
    {:else if displayStatus === 'available'}
      <span class="text-[10px] text-cyan-300 font-semibold flex items-center gap-1"><CircleDashed size={11} />{$_('legend.available')}</span>
    {:else}
      <span class="text-[10px] text-slate-500 font-medium flex items-center gap-1"><Lock size={11} />{$_('legend.locked')}</span>
    {/if}
    <span class="text-[9px] text-slate-500 uppercase font-semibold">
      {course.kind === 'mandatory' ? $_('course.mandatory') : $_('course.elective')}
    </span>
  </div>
</div>
