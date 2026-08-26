<script lang="ts">
  import { isLoading } from 'svelte-i18n';
  import { curricula } from './lib/data/curricula';
  import CurriculumViewer from './lib/components/CurriculumViewer.svelte';
  import Dashboard from './lib/components/Dashboard.svelte';

  let activeCurriculumId = $state<string | null>(null);

  const activeEntry = $derived(curricula.find((entry) => entry.id === activeCurriculumId) ?? null);

  function handleSelect(id: string) {
    activeCurriculumId = id;
  }

  function handleBackToDashboard() {
    activeCurriculumId = null;
  }
</script>

{#if $isLoading}
  <div class="h-full flex items-center justify-center bg-slate-950 text-slate-400 text-sm">Loading…</div>
{:else if curricula.length === 0}
  <div class="h-full flex items-center justify-center bg-slate-950 text-red-400 text-sm p-8">
    <pre class="whitespace-pre-wrap max-w-2xl">No valid curriculum data found under src/data. Check the console for validation errors.</pre>
  </div>
{:else if activeEntry}
  <CurriculumViewer
    curriculum={activeEntry.curriculum}
    {curricula}
    onBackToDashboard={handleBackToDashboard}
    onSwitchCurriculum={handleSelect}
  />
{:else}
  <Dashboard {curricula} onSelect={handleSelect} />
{/if}
