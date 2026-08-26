<script lang="ts">
  import { untrack } from 'svelte';
  import type { Course, Curriculum } from '../schema/curriculum';
  import type { ProgressMap } from '../utils/prerequisites';
  import { evaluateCourse } from '../utils/prerequisites';
  import type { DisplayStatus } from '../utils/displayStatus';
  import { resolveDisplayStatus } from '../utils/displayStatus';
  import { buildHeaderSegments } from '../utils/termLayout';
  import { clampZoom, zoomTowardPoint, clampPan, distanceBetween, midpointOf } from '../utils/panZoom';
  import TermColumn from './TermColumn.svelte';
  import ConnectionCanvas from './ConnectionCanvas.svelte';
  import ZoomControls from './ZoomControls.svelte';

  interface Props {
    curriculum: Curriculum;
    progress: ProgressMap;
    showConnections: boolean;
    pinnedCourseId: string | null;
    pathCourseIds: Set<string> | null;
    onCourseTap: (course: Course) => void;
  }

  let { curriculum, progress, showConnections, pinnedCourseId, pathCourseIds, onCourseTap }: Props = $props();

  let containerEl = $state<HTMLElement | null>(null);
  let wrapperEl = $state<HTMLElement | null>(null);
  let hoveredCourseId = $state<string | null>(null);

  const INITIAL_PAN_X = 32;
  const INITIAL_PAN_Y = 96;
  const ZOOM_STEP_FACTOR = 1.2;

  let panX = $state(INITIAL_PAN_X);
  let panY = $state(INITIAL_PAN_Y);
  let zoom = $state(1);
  let isDragging = $state(false);

  const activePointers = new Map<number, { x: number; y: number }>();
  let dragStart: { x: number; y: number } | null = null;
  let dragMoved = false;
  let pointerDownTarget: HTMLElement | null = null;
  let pinchStartDistance = 0;
  let pinchStartZoom = 1;

  const headerSegments = $derived(buildHeaderSegments(curriculum.termGroups, curriculum.totalTerms));
  const gridTemplateColumns = $derived(`repeat(${curriculum.totalTerms}, minmax(250px, 1fr))`);

  const coursesByTerm = $derived.by(() => {
    const map = new Map<number, Course[]>();
    for (let t = 1; t <= curriculum.totalTerms; t++) map.set(t, []);
    for (const course of curriculum.courses) {
      map.get(course.termNumber)?.push(course);
    }
    return map;
  });

  function displayStatusFor(course: Course): DisplayStatus {
    const evaluation = evaluateCourse(curriculum, course, progress);
    return resolveDisplayStatus(progress[course.id], evaluation.isUnlocked);
  }

  function handleHover(courseId: string) {
    hoveredCourseId = courseId;
  }
  function handleLeave() {
    hoveredCourseId = null;
  }

  function commitPan(nextPanX: number, nextPanY: number, nextZoom: number) {
    if (!containerEl || !wrapperEl) {
      panX = nextPanX;
      panY = nextPanY;
      zoom = nextZoom;
      return;
    }
    const clamped = clampPan(
      nextPanX,
      nextPanY,
      nextZoom,
      wrapperEl.offsetWidth,
      wrapperEl.offsetHeight,
      containerEl.clientWidth,
      containerEl.clientHeight,
    );
    panX = clamped.panX;
    panY = clamped.panY;
    zoom = nextZoom;
  }

  function applyZoomAt(clientX: number, clientY: number, nextZoom: number) {
    if (!containerEl) return;
    const rect = containerEl.getBoundingClientRect();
    const next = zoomTowardPoint(
      { panX, panY, zoom },
      clientX - rect.left,
      clientY - rect.top,
      nextZoom,
    );
    commitPan(next.panX, next.panY, next.zoom);
  }

  function viewportCenter(): { x: number; y: number } {
    if (!containerEl) return { x: 0, y: 0 };
    const rect = containerEl.getBoundingClientRect();
    return { x: rect.width / 2, y: rect.height / 2 };
  }

  function handleZoomIn() {
    const center = viewportCenter();
    applyZoomAt(
      (containerEl?.getBoundingClientRect().left ?? 0) + center.x,
      (containerEl?.getBoundingClientRect().top ?? 0) + center.y,
      zoom * ZOOM_STEP_FACTOR,
    );
  }
  function handleZoomOut() {
    const center = viewportCenter();
    applyZoomAt(
      (containerEl?.getBoundingClientRect().left ?? 0) + center.x,
      (containerEl?.getBoundingClientRect().top ?? 0) + center.y,
      zoom / ZOOM_STEP_FACTOR,
    );
  }
  function handleZoomReset() {
    commitPan(INITIAL_PAN_X, INITIAL_PAN_Y, 1);
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault();
    if (event.ctrlKey || event.metaKey) {
      const factor = Math.exp(-event.deltaY * 0.01);
      applyZoomAt(event.clientX, event.clientY, zoom * factor);
    } else {
      commitPan(panX - event.deltaX, panY - event.deltaY, zoom);
    }
  }

  // Touch taps wobble more than a mouse click (finger contact patch shifts
  // slightly while pressing), so they need a looser threshold or a light tap
  // gets misread as a drag and the selection never registers.
  const DRAG_THRESHOLD_MOUSE = 6;
  const DRAG_THRESHOLD_TOUCH = 14;
  let dragThreshold = DRAG_THRESHOLD_MOUSE;

  function handlePointerDown(event: PointerEvent) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (event.pointerType !== 'mouse') {
      // Suppresses the browser's synthetic compatibility mouse events
      // (mouseenter/mousedown/click) it would otherwise fire after this touch
      // interaction — without this, a tap leaves a card stuck in "hover"
      // (mouseenter fires, but no mouseleave ever follows a touch release).
      event.preventDefault();
      hoveredCourseId = null;
    }
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      // Some browsers reject capture for certain pointer types; drag/tap
      // tracking below doesn't strictly require it, so continue regardless
      // instead of letting the exception abort the rest of this handler.
    }
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size === 1) {
      dragStart = { x: event.clientX, y: event.clientY };
      dragMoved = false;
      dragThreshold = event.pointerType === 'mouse' ? DRAG_THRESHOLD_MOUSE : DRAG_THRESHOLD_TOUCH;
      pointerDownTarget = event.target as HTMLElement;
    } else if (activePointers.size === 2) {
      const [a, b] = Array.from(activePointers.values());
      pinchStartDistance = distanceBetween(a, b);
      pinchStartZoom = zoom;
      dragStart = null;
      pointerDownTarget = null;
    }
  }

  function handlePointerMove(event: PointerEvent) {
    if (!activePointers.has(event.pointerId)) return;
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size >= 2) {
      const [a, b] = Array.from(activePointers.values());
      const distance = distanceBetween(a, b);
      if (pinchStartDistance > 0) {
        const nextZoom = clampZoom(pinchStartZoom * (distance / pinchStartDistance));
        const mid = midpointOf(a, b);
        applyZoomAt(mid.x, mid.y, nextZoom);
      }
      return;
    }

    if (dragStart) {
      const dx = event.clientX - dragStart.x;
      const dy = event.clientY - dragStart.y;
      if (!dragMoved && Math.hypot(dx, dy) > dragThreshold) {
        dragMoved = true;
        isDragging = true;
      }
      if (dragMoved) {
        commitPan(panX + event.movementX, panY + event.movementY, zoom);
      }
    }
  }

  function handlePointerUp(event: PointerEvent) {
    const wasSinglePointerTap = activePointers.size === 1 && !dragMoved;
    activePointers.delete(event.pointerId);

    if (wasSinglePointerTap && pointerDownTarget) {
      const cardEl = pointerDownTarget.closest<HTMLElement>('[data-course-id]');
      const courseId = cardEl?.dataset.courseId;
      const course = courseId ? curriculum.courses.find((c) => c.id === courseId) : undefined;
      if (course) onCourseTap(course);
    }

    resetGestureState();
  }

  function handlePointerCancel(event: PointerEvent) {
    activePointers.delete(event.pointerId);
    resetGestureState();
  }

  function resetGestureState() {
    dragStart = null;
    dragMoved = false;
    isDragging = false;
    pinchStartDistance = 0;
    pointerDownTarget = null;

    if (activePointers.size === 1) {
      const [remaining] = Array.from(activePointers.values());
      dragStart = { x: remaining.x, y: remaining.y };
    }
  }

  $effect(() => {
    // Re-clamp once the canvas and its content are mounted (e.g. a small
    // viewport with the default pan/zoom could start out of bounds).
    if (containerEl && wrapperEl) {
      untrack(() => commitPan(panX, panY, zoom));
    }
  });

  $effect(() => {
    const handleResize = () => commitPan(panX, panY, zoom);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  });
</script>

<main
  bind:this={containerEl}
  class={`h-full w-full overflow-hidden relative select-none touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
  onwheel={handleWheel}
  onpointerdown={handlePointerDown}
  onpointermove={handlePointerMove}
  onpointerup={handlePointerUp}
  onpointercancel={handlePointerCancel}
>
  <div
    class="absolute top-0 left-0"
    style={`transform: translate(${panX}px, ${panY}px); transform-origin: 0 0;`}
  >
    <div
      class="relative"
      bind:this={wrapperEl}
      style={`min-width: ${curriculum.totalTerms * 260}px; transform: scale(${zoom}); transform-origin: top left;`}
    >
      <ConnectionCanvas {curriculum} {wrapperEl} {showConnections} {hoveredCourseId} {pinnedCourseId} {pathCourseIds} />

      <div class="grid gap-6 mb-4" style={`grid-template-columns: ${gridTemplateColumns}`}>
        {#each headerSegments as segment}
          {#if segment.kind === 'group'}
            <div class="panel rounded-xl p-3 text-center" style={`grid-column: span ${segment.span}`}>
              <h2 class="font-bold text-amber-400 uppercase tracking-wider text-sm">{segment.group.name}</h2>
            </div>
          {:else}
            <div></div>
          {/if}
        {/each}
      </div>

      <div class="grid gap-6 items-start" style={`grid-template-columns: ${gridTemplateColumns}`}>
        {#each Array.from({ length: curriculum.totalTerms }, (_, i) => i + 1) as termNumber}
          <TermColumn
            {termNumber}
            termUnit={curriculum.termUnit}
            courses={coursesByTerm.get(termNumber) ?? []}
            {displayStatusFor}
            onHover={handleHover}
            onLeave={handleLeave}
            onSelect={onCourseTap}
          />
        {/each}
      </div>
    </div>
  </div>
</main>

<ZoomControls {zoom} onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onReset={handleZoomReset} />
