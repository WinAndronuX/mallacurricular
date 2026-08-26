<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { LayoutGrid, Plus } from 'lucide-svelte';
  import type { CurriculumEntry } from '../data/curricula';
  import CurriculumCard from './CurriculumCard.svelte';
  import AddCurriculumCard from './AddCurriculumCard.svelte';
  import CurriculumSearchModal from './CurriculumSearchModal.svelte';

  interface Props {
    curricula: CurriculumEntry[];
    onSelect: (id: string) => void;
  }

  let { curricula, onSelect }: Props = $props();

  let showSearchModal = $state(false);

  function openSearchModal() {
    showSearchModal = true;
  }

  function closeSearchModal() {
    showSearchModal = false;
  }

  function handleModalSelect(id: string) {
    closeSearchModal();
    onSelect(id);
  }
</script>

<div class="h-full overflow-y-auto text-slate-100">
  <div class="max-w-5xl mx-auto px-6 py-10">
    <div class="flex items-center gap-3 mb-8">
      <div class="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
        <LayoutGrid size={20} strokeWidth={2} />
      </div>
      <div>
        <h1 class="text-lg font-bold text-slate-100">{$_('dashboard.title')}</h1>
        <p class="text-xs text-slate-500">{$_('dashboard.subtitle')}</p>
      </div>
      <button
        class="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition text-sm font-semibold"
        onclick={openSearchModal}
      >
        <Plus size={16} strokeWidth={2.5} />
        {$_('dashboard.startCurriculum')}
      </button>
    </div>

    {#if curricula.length === 0}
      <div class="panel rounded-2xl p-8 text-center text-sm text-slate-400">
        {$_('dashboard.empty')}
      </div>
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {#each curricula as entry (entry.id)}
          <CurriculumCard
            curriculumId={entry.id}
            curriculum={entry.curriculum}
            onOpen={() => onSelect(entry.id)}
          />
        {/each}
        <AddCurriculumCard onOpen={openSearchModal} />
      </div>
    {/if}
  </div>
</div>

{#if showSearchModal}
  <CurriculumSearchModal onClose={closeSearchModal} onSelect={handleModalSelect} />
{/if}
