<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { X, Check, TriangleAlert } from 'lucide-svelte';
  import type { Course, CourseStatus, Curriculum } from '../schema/curriculum';
  import type { ProgressMap } from '../utils/prerequisites';
  import { evaluateCourse, getTotalPassedCredits } from '../utils/prerequisites';
  import type { PrerequisiteCheckResult } from '../utils/prerequisites';

  interface Props {
    curriculum: Curriculum;
    progress: ProgressMap;
    course: Course;
    onClose: () => void;
    onSetStatus: (status: CourseStatus | null) => void;
  }

  let { curriculum, progress, course, onClose, onSetStatus }: Props = $props();

  const status = $derived(progress[course.id] ?? null);
  const evaluation = $derived(evaluateCourse(curriculum, course, progress));

  function courseName(courseId: string): string {
    return curriculum.courses.find((c) => c.id === courseId)?.name ?? courseId;
  }

  function checkLabel(check: PrerequisiteCheckResult): string {
    const p = check.prerequisite;
    switch (p.type) {
      case 'course':
        if (p.relation === 'passed') return $_('prerequisite.coursePassed', { values: { name: courseName(p.courseId) } });
        if (p.relation === 'taken') return $_('prerequisite.courseTaken', { values: { name: courseName(p.courseId) } });
        return $_('prerequisite.courseInProgress', { values: { name: courseName(p.courseId) } });
      case 'term-group-complete': {
        const group = curriculum.termGroups.find((g) => g.id === p.groupId);
        return $_('prerequisite.termGroupComplete', { values: { name: group?.name ?? p.groupId } });
      }
      case 'credits-percentage': {
        const current = getTotalPassedCredits(curriculum, progress);
        const required = Math.ceil(curriculum.totalCredits * (p.minPercent / 100));
        return $_('prerequisite.creditsPercentage', {
          values: { percent: p.minPercent, current, required },
        });
      }
      case 'credits-threshold': {
        const current = getTotalPassedCredits(curriculum, progress);
        return $_('prerequisite.creditsThreshold', { values: { required: p.minCredits, current } });
      }
      case 'custom':
        return $_('prerequisite.custom', { values: { description: p.description } });
    }
  }

  const isLockedForPending = $derived(!evaluation.isUnlocked && status === null);

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) onClose();
  }
</script>

<div
  class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
  onclick={handleBackdropClick}
  role="presentation"
>
  <div class="panel rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
    <div class="p-5 border-b border-slate-800 bg-slate-900/50 flex items-start justify-between">
      <div>
        <div class="flex items-center gap-2 mb-1">
          {#if course.areaCode}
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-400 border border-slate-700">{course.areaCode}</span>
          {/if}
          <span class="text-xs font-semibold text-slate-400">{$_('term.credits', { values: { count: course.credits } })}</span>
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {course.kind === 'mandatory' ? $_('course.mandatory') : $_('course.elective')}
          </span>
        </div>
        <h3 class="text-xl font-bold text-white">{course.name}</h3>
        <p class="text-xs text-slate-400 mt-1">
          {$_(`term.${curriculum.termUnit}`, { values: { number: course.termNumber } })}
        </p>
      </div>
      <button class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition" onclick={onClose}>
        <X size={18} />
      </button>
    </div>

    <div class="p-5 space-y-5">
      <div class="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
        <span class="text-xs text-slate-400 font-medium">{$_('modal.currentStatus')}:</span>
        <div class="px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5
          {status === 'approved' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : ''}
          {status === 'failed' ? 'bg-red-500/20 text-red-300 border border-red-500/30' : ''}
          {status === 'in-progress' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : ''}
          {status === null && evaluation.isUnlocked ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : ''}
          {status === null && !evaluation.isUnlocked ? 'bg-slate-800 text-slate-400 border border-slate-700' : ''}
        ">
          {#if status === 'approved'}{$_('legend.approved')}
          {:else if status === 'failed'}{$_('legend.failed')}
          {:else if status === 'in-progress'}{$_('legend.inProgress')}
          {:else if evaluation.isUnlocked}{$_('legend.available')}
          {:else}{$_('legend.locked')}{/if}
        </div>
      </div>

      <div>
        <h4 class="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-2">
          {$_('modal.prerequisiteChecklist')}
        </h4>
        <div class="space-y-2 max-h-40 overflow-y-auto pr-1">
          {#if evaluation.checks.length === 0}
            <div class="text-xs text-slate-400 italic">{$_('course.noPrerequisites')}</div>
          {:else}
            {#each evaluation.checks as check, i (i)}
              <div
                class={`p-2.5 rounded-lg text-xs flex items-center justify-between border ${
                  check.satisfied
                    ? 'bg-emerald-950/30 text-emerald-300 border-emerald-800/30'
                    : 'bg-red-950/30 text-red-300 border-red-800/30'
                }`}
              >
                <span class="flex items-center gap-2">
                  {#if check.satisfied}<Check size={14} strokeWidth={2.5} />{:else}<X size={14} strokeWidth={2.5} />{/if}
                  {checkLabel(check)}
                </span>
                <span
                  class={`font-bold text-[10px] uppercase px-1.5 py-0.5 rounded ${
                    check.satisfied ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {check.satisfied ? $_('modal.satisfied') : $_('modal.missing')}
                </span>
              </div>
            {/each}
          {/if}
        </div>
      </div>

      <div>
        <h4 class="text-xs font-semibold uppercase text-slate-400 tracking-wider mb-2">
          {$_('modal.selectNewStatus')}
        </h4>
        <div class="grid grid-cols-2 gap-3">
          <button
            class="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={isLockedForPending}
            onclick={() => onSetStatus('approved')}
          >
            <span class="font-bold text-xs">{$_('modal.markApproved')}</span>
            <span class="text-[10px] text-emerald-400/80">{$_('modal.markApprovedHint')}</span>
          </button>
          <button
            class="p-3 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-300 flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={isLockedForPending}
            onclick={() => onSetStatus('failed')}
          >
            <span class="font-bold text-xs">{$_('modal.markFailed')}</span>
            <span class="text-[10px] text-red-400/80">{$_('modal.markFailedHint')}</span>
          </button>
          <button
            class="p-3 rounded-xl border border-blue-500/40 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 flex flex-col items-center justify-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={isLockedForPending}
            onclick={() => onSetStatus('in-progress')}
          >
            <span class="font-bold text-xs">{$_('modal.markInProgress')}</span>
            <span class="text-[10px] text-blue-400/80">{$_('modal.markInProgressHint')}</span>
          </button>
          <button
            class="p-3 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-300 flex flex-col items-center justify-center gap-1 transition cursor-pointer"
            onclick={() => onSetStatus(null)}
          >
            <span class="font-bold text-xs">{$_('modal.clear')}</span>
            <span class="text-[10px] text-slate-400">{$_('modal.clearHint')}</span>
          </button>
        </div>
      </div>

      {#if isLockedForPending}
        <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
          <TriangleAlert size={16} class="mt-0.5 flex-shrink-0" />
          <span>{$_('modal.lockedWarning')}</span>
        </div>
      {/if}
    </div>
  </div>
</div>
