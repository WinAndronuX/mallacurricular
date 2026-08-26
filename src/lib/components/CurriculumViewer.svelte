<script lang="ts">
  import type { Course, CourseStatus, Curriculum } from '../schema/curriculum';
  import { getCurriculumId } from '../schema/curriculum';
  import type { CurriculumEntry } from '../data/curricula';
  import { createProgressStore } from '../stores/progress';
  import { toastStore } from '../stores/toast';
  import { getPrerequisiteChain } from '../utils/prerequisites';
  import { _ } from 'svelte-i18n';
  import StatsPill from './StatsPill.svelte';
  import Dock from './Dock.svelte';
  import LegendPanel from './LegendPanel.svelte';
  import Board from './Board.svelte';
  import CourseModal from './CourseModal.svelte';
  import ToastContainer from './ToastContainer.svelte';
  import CurriculumHeaderMenu from './CurriculumHeaderMenu.svelte';

  interface Props {
    curriculum: Curriculum;
    curricula: CurriculumEntry[];
    onBackToDashboard: () => void;
    onSwitchCurriculum: (id: string) => void;
  }

  let { curriculum, curricula, onBackToDashboard, onSwitchCurriculum }: Props = $props();

  const curriculumId = getCurriculumId(curriculum);
  const progressStore = createProgressStore(curriculumId);

  type InteractionMode = 'view' | 'select' | 'route';

  let showConnections = $state(false);
  let showLegend = $state(false);
  let interactionMode = $state<InteractionMode>('view');
  let pinnedCourseId = $state<string | null>(null);
  let pathCourseIds = $state<Set<string> | null>(null);
  let selectedCourse = $state<Course | null>(null);

  function handleQuickFill() {
    const [firstGroup] = curriculum.termGroups;
    if (!firstGroup) return;
    const termSet = new Set(firstGroup.termNumbers);
    const ids = curriculum.courses.filter((c) => termSet.has(c.termNumber)).map((c) => c.id);
    progressStore.setMany(ids, 'approved');
    toastStore.push($_('toast.quickFillDone'), 'success');
  }

  function handleToggleConnections() {
    showConnections = !showConnections;
  }

  function handleToggleLegend() {
    showLegend = !showLegend;
  }

  function handleReset() {
    progressStore.reset();
    toastStore.push($_('toast.resetDone'), 'info');
  }

  function clearFocus() {
    pinnedCourseId = null;
    pathCourseIds = null;
  }

  function setMode(mode: InteractionMode) {
    interactionMode = interactionMode === mode ? 'view' : mode;
    clearFocus();
  }

  function handleToggleSelectMode() {
    setMode('select');
  }

  function handleToggleRouteMode() {
    setMode('route');
  }

  function handleCourseTap(course: Course) {
    if (interactionMode === 'select') {
      pinnedCourseId = pinnedCourseId === course.id ? null : course.id;
      pathCourseIds = null;
    } else if (interactionMode === 'route') {
      if (pinnedCourseId === course.id) {
        clearFocus();
      } else {
        pinnedCourseId = course.id;
        pathCourseIds = getPrerequisiteChain(curriculum, course.id);
        toastStore.push($_('toast.pathReconstructed'), 'success');
      }
    } else {
      selectedCourse = course;
    }
  }

  function handleCloseModal() {
    selectedCourse = null;
  }

  function handleSetStatus(status: CourseStatus | null) {
    if (!selectedCourse) return;
    const course = selectedCourse;
    progressStore.setStatus(course.id, status);

    const key = status ?? 'pending';
    const messageKey = `toast.${key === 'in-progress' ? 'inProgress' : key}`;
    const variant = status === 'approved' ? 'success' : status === 'failed' ? 'warning' : 'info';
    toastStore.push($_(messageKey, { values: { name: course.name } }), variant);

    selectedCourse = null;
  }
</script>

<div class="h-full relative overflow-hidden text-slate-100">
  <Board
    {curriculum}
    progress={$progressStore}
    {showConnections}
    {pinnedCourseId}
    {pathCourseIds}
    onCourseTap={handleCourseTap}
  />

  <CurriculumHeaderMenu
    {curriculum}
    {curriculumId}
    {curricula}
    {onBackToDashboard}
    {onSwitchCurriculum}
  />

  <StatsPill {curriculum} progress={$progressStore} />

  {#if showLegend}
    <LegendPanel {curriculum} progress={$progressStore} />
  {/if}

  <Dock
    selectMode={interactionMode === 'select'}
    routeMode={interactionMode === 'route'}
    {showConnections}
    {showLegend}
    onToggleSelectMode={handleToggleSelectMode}
    onToggleRouteMode={handleToggleRouteMode}
    onToggleConnections={handleToggleConnections}
    onToggleLegend={handleToggleLegend}
    onQuickFill={handleQuickFill}
    onReset={handleReset}
  />

  {#if selectedCourse}
    <CourseModal
      {curriculum}
      progress={$progressStore}
      course={selectedCourse}
      onClose={handleCloseModal}
      onSetStatus={handleSetStatus}
    />
  {/if}

  <ToastContainer />
</div>
