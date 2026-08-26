<script lang="ts">
  import { _ } from 'svelte-i18n';
  import type { Course, TermUnit } from '../schema/curriculum';
  import type { DisplayStatus } from '../utils/displayStatus';
  import CourseCard from './CourseCard.svelte';

  interface Props {
    termNumber: number;
    termUnit: TermUnit;
    courses: Course[];
    displayStatusFor: (course: Course) => DisplayStatus;
    onHover: (courseId: string) => void;
    onLeave: () => void;
    onSelect: (course: Course) => void;
  }

  let { termNumber, termUnit, courses, displayStatusFor, onHover, onLeave, onSelect }: Props = $props();

  const termCredits = $derived(courses.reduce((sum, c) => sum + c.credits, 0));
  const termLabel = $derived($_(`term.${termUnit}`, { values: { number: termNumber } }));
</script>

<div class="flex flex-col gap-3 min-w-[250px]">
  <div class="panel rounded-xl p-2.5 text-center">
    <span class="text-xs font-bold text-slate-300 block">{termLabel}</span>
    <span class="text-[10px] text-slate-500 font-medium">{$_('term.credits', { values: { count: termCredits } })}</span>
  </div>
  <div class="flex flex-col gap-3">
    {#each courses as course (course.id)}
      <CourseCard
        {course}
        displayStatus={displayStatusFor(course)}
        {onHover}
        {onLeave}
        {onSelect}
      />
    {/each}
  </div>
</div>
