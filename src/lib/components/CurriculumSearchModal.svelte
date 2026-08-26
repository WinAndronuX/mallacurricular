<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { X, Search, ChevronRight } from 'lucide-svelte';
  import { getCountryFacets, getInstitutionFacets, getFacultyFacets, searchCurricula } from '../data/searchIndex';
  import SearchableSelect from './SearchableSelect.svelte';

  interface Props {
    onClose: () => void;
    onSelect: (id: string) => void;
  }

  let { onClose, onSelect }: Props = $props();

  let query = $state('');
  let country = $state<string | null>(null);
  let institutionCode = $state<string | null>(null);
  let facultyCode = $state<string | null>(null);

  const countryOptions = $derived(getCountryFacets());
  const institutionOptions = $derived(getInstitutionFacets(country));
  const facultyOptions = $derived(getFacultyFacets(country, institutionCode));

  const results = $derived(searchCurricula({ query, country, institutionCode, facultyCode }));

  const hasActiveFilters = $derived(Boolean(query || country || institutionCode || facultyCode));

  $effect(() => {
    if (institutionCode && !institutionOptions.some((o) => o.value === institutionCode)) {
      institutionCode = null;
    }
  });

  $effect(() => {
    if (facultyCode && !facultyOptions.some((o) => o.value === facultyCode)) {
      facultyCode = null;
    }
  });

  function clearFilters() {
    query = '';
    country = null;
    institutionCode = null;
    facultyCode = null;
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) onClose();
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div
  class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
  onclick={handleBackdropClick}
  role="presentation"
>
  <div class="panel rounded-2xl max-w-2xl w-full max-h-[85vh] shadow-2xl flex flex-col overflow-visible">
    <div class="p-5 border-b border-slate-800 bg-slate-900/50 rounded-t-2xl flex items-start justify-between flex-shrink-0">
      <div>
        <h3 class="text-lg font-bold text-white">{$_('searchModal.title')}</h3>
        <p class="text-xs text-slate-400 mt-1">{$_('searchModal.subtitle')}</p>
      </div>
      <button class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition" onclick={onClose}>
        <X size={18} />
      </button>
    </div>

    <div class="p-5 space-y-4 flex-shrink-0 border-b border-slate-800">
      <div class="relative">
        <Search size={16} class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          bind:value={query}
          placeholder={$_('searchModal.searchPlaceholder')}
          class="w-full bg-slate-950/60 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchableSelect
          options={countryOptions}
          value={country}
          placeholder={$_('searchModal.countryAll')}
          onChange={(v) => (country = v)}
        />
        <SearchableSelect
          options={institutionOptions}
          value={institutionCode}
          placeholder={$_('searchModal.institutionAll')}
          onChange={(v) => (institutionCode = v)}
        />
        <SearchableSelect
          options={facultyOptions}
          value={facultyCode}
          placeholder={$_('searchModal.facultyAll')}
          onChange={(v) => (facultyCode = v)}
        />
      </div>

      {#if hasActiveFilters}
        <button class="text-xs text-cyan-400 hover:text-cyan-300 transition" onclick={clearFilters}>
          {$_('searchModal.clearFilters')}
        </button>
      {/if}
    </div>

    <div class="overflow-y-auto rounded-b-2xl p-3 space-y-1.5">
      {#if results.length === 0}
        <div class="p-8 text-center text-sm text-slate-400">{$_('searchModal.noResults')}</div>
      {:else}
        {#each results as result (result.id)}
          <button
            class="w-full flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-slate-800/70 transition text-left"
            onclick={() => onSelect(result.id)}
          >
            <div class="min-w-0">
              <div class="text-sm font-semibold text-slate-100 truncate">{result.programName}</div>
              <div class="text-xs text-slate-500 truncate">
                {result.institutionName} · {result.facultyName} · {result.country.toUpperCase()}
              </div>
            </div>
            <ChevronRight size={16} class="text-slate-600 flex-shrink-0" />
          </button>
        {/each}
      {/if}
    </div>
  </div>
</div>
