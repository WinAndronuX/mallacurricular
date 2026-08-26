<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { Menu, LayoutGrid, GraduationCap, Check } from 'lucide-svelte';
  import type { Curriculum } from '../schema/curriculum';
  import type { CurriculumEntry } from '../data/curricula';

  interface Props {
    curriculum: Curriculum;
    curriculumId: string;
    curricula: CurriculumEntry[];
    onBackToDashboard: () => void;
    onSwitchCurriculum: (id: string) => void;
  }

  let { curriculum, curriculumId, curricula, onBackToDashboard, onSwitchCurriculum }: Props = $props();

  let rootEl = $state<HTMLElement | null>(null);
  let open = $state(false);

  const otherCurricula = $derived(curricula.filter((entry) => entry.id !== curriculumId));

  function toggle() {
    open = !open;
  }

  function handleBackToDashboard() {
    open = false;
    onBackToDashboard();
  }

  function handleSwitch(id: string) {
    open = false;
    onSwitchCurriculum(id);
  }

  $effect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (rootEl && !rootEl.contains(event.target as Node)) {
        open = false;
      }
    }
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  });
</script>

<div class="fixed top-4 left-4 z-40" bind:this={rootEl}>
  <div class="panel rounded-full pl-1.5 pr-4 py-1.5 flex items-center gap-2.5 shadow-lg max-w-[min(80vw,22rem)]">
    <button
      class={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition ${
        open ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
      title={$_('nav.menu')}
      aria-label={$_('nav.menu')}
      onclick={toggle}
    >
      <Menu size={15} strokeWidth={2} />
    </button>
    <div class="min-w-0 leading-tight">
      <div class="text-xs font-bold text-slate-100 truncate">{curriculum.program.name}</div>
      <div class="text-[10px] text-slate-500 truncate">
        {curriculum.institution.name} · {curriculum.faculty.code}
      </div>
    </div>
  </div>

  {#if open}
    <div class="panel absolute top-full mt-2 left-0 rounded-xl p-1.5 flex flex-col gap-0.5 shadow-lg w-64 text-sm">
      <button
        class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 transition text-left"
        onclick={handleBackToDashboard}
      >
        <LayoutGrid size={14} class="text-cyan-300 flex-shrink-0" />
        <span>{$_('nav.backToDashboard')}</span>
      </button>

      {#if otherCurricula.length > 0}
        <div class="h-px bg-slate-800 my-1"></div>
        <div class="px-2.5 pt-1 pb-1.5 text-[10px] uppercase tracking-wide text-slate-500">
          {$_('nav.otherCurricula')}
        </div>
        {#each otherCurricula as entry (entry.id)}
          <button
            class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 transition text-left"
            onclick={() => handleSwitch(entry.id)}
          >
            <GraduationCap size={14} class="text-slate-400 flex-shrink-0" />
            <span class="truncate">{entry.curriculum.program.name}</span>
          </button>
        {/each}
      {/if}

      <div class="h-px bg-slate-800 my-1"></div>
      <div class="flex items-center gap-2 px-2.5 py-1.5 text-[11px] text-slate-500">
        <Check size={12} class="text-emerald-400 flex-shrink-0" />
        <span>{curriculum.program.degreeLevel} · {curriculum.totalTerms} {$_('nav.terms')} · {curriculum.totalCredits} {$_('header.credits')}</span>
      </div>
    </div>
  {/if}
</div>
