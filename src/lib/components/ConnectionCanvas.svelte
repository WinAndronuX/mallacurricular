<script lang="ts">
  import type { Curriculum } from '../schema/curriculum';
  import { getDependentCourses, getDirectPrerequisiteCourseIds } from '../utils/prerequisites';
  import { cubicBezierPath, leftEdge, rightEdge } from '../utils/layout';
  import type { OffsetBox } from '../utils/layout';

  interface Props {
    curriculum: Curriculum;
    wrapperEl: HTMLElement | null;
    showConnections: boolean;
    hoveredCourseId: string | null;
    pinnedCourseId: string | null;
    pathCourseIds: Set<string> | null;
  }

  let { curriculum, wrapperEl, showConnections, hoveredCourseId, pinnedCourseId, pathCourseIds }: Props = $props();

  interface LinePath {
    d: string;
    variant: 'neutral' | 'prereq' | 'dependent' | 'path';
  }

  let paths = $state<LinePath[]>([]);

  function cardBox(id: string): OffsetBox | null {
    if (!wrapperEl) return null;
    const el = wrapperEl.querySelector<HTMLElement>(`[data-course-id="${id}"]`);
    if (!el) return null;
    return { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
  }

  function applyCardHighlights() {
    if (!wrapperEl) return;
    wrapperEl.querySelectorAll('[data-course-id]').forEach((el) => {
      const id = (el as HTMLElement).dataset.courseId;
      el.classList.toggle('card-highlight-path', !!id && !!pathCourseIds?.has(id));
      el.classList.toggle('card-highlight-pinned', !!id && id === pinnedCourseId);
    });
  }

  function recompute() {
    if (!wrapperEl) {
      paths = [];
      return;
    }
    const next: LinePath[] = [];
    // Once a course is pinned (select/route mode), it stays the focus until
    // clicked again — hovering other cards must not draw their lines instead.
    const focusCourseId = pinnedCourseId ?? hoveredCourseId;

    if (showConnections) {
      for (const course of curriculum.courses) {
        const toBox = cardBox(course.id);
        if (!toBox) continue;
        for (const prereqId of getDirectPrerequisiteCourseIds(course)) {
          const fromBox = cardBox(prereqId);
          if (!fromBox) continue;
          next.push({
            d: cubicBezierPath(rightEdge(fromBox), leftEdge(toBox)),
            variant: 'neutral',
          });
        }
      }
    }

    if (focusCourseId) {
      const course = curriculum.courses.find((c) => c.id === focusCourseId);
      const focusBox = course ? cardBox(course.id) : null;
      if (course && focusBox) {
        for (const id of getDirectPrerequisiteCourseIds(course)) {
          const box = cardBox(id);
          if (!box) continue;
          next.push({
            d: cubicBezierPath(rightEdge(box), leftEdge(focusBox)),
            variant: 'prereq',
          });
        }
        for (const dependent of getDependentCourses(curriculum, course.id)) {
          const box = cardBox(dependent.id);
          if (!box) continue;
          next.push({
            d: cubicBezierPath(rightEdge(focusBox), leftEdge(box)),
            variant: 'dependent',
          });
        }
      }
    }

    if (pathCourseIds) {
      for (const courseId of pathCourseIds) {
        const course = curriculum.courses.find((c) => c.id === courseId);
        if (!course) continue;
        const toBox = cardBox(course.id);
        if (!toBox) continue;
        for (const prereqId of getDirectPrerequisiteCourseIds(course)) {
          if (!pathCourseIds.has(prereqId)) continue;
          const fromBox = cardBox(prereqId);
          if (!fromBox) continue;
          next.push({
            d: cubicBezierPath(rightEdge(fromBox), leftEdge(toBox)),
            variant: 'path',
          });
        }
      }
    }

    paths = next;
    applyCardHighlights();
  }

  $effect(() => {
    hoveredCourseId;
    pinnedCourseId;
    pathCourseIds;
    showConnections;
    wrapperEl;
    recompute();
  });

  $effect(() => {
    const handleResize = () => recompute();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  });
</script>

<svg class="connection-svg">
  {#each paths as path, i (i)}
    <path
      d={path.d}
      class={`fill-none ${
        path.variant === 'neutral'
          ? 'line-neutral'
          : path.variant === 'prereq'
            ? 'line-prereq'
            : path.variant === 'dependent'
              ? 'line-dependent'
              : 'line-path'
      }`}
    />
  {/each}
</svg>
