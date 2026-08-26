<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { ChevronDown, X, Search } from 'lucide-svelte';
  import { normalize, type FacetOption } from '../data/searchIndex';

  interface Props {
    options: FacetOption[];
    value: string | null;
    placeholder: string;
    onChange: (value: string | null) => void;
  }

  let { options, value, placeholder, onChange }: Props = $props();

  const listboxId = `searchable-select-${Math.random().toString(36).slice(2)}`;

  let rootEl = $state<HTMLElement | null>(null);
  let inputEl = $state<HTMLInputElement | null>(null);
  let open = $state(false);
  let query = $state('');
  let highlightedIndex = $state(0);

  const selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? null);
  const filteredOptions = $derived(
    query ? options.filter((o) => normalize(o.label).includes(normalize(query))) : options,
  );

  function openDropdown() {
    open = true;
    query = '';
    highlightedIndex = 0;
    queueMicrotask(() => inputEl?.focus());
  }

  function closeDropdown() {
    open = false;
    query = '';
  }

  function toggle() {
    if (open) closeDropdown();
    else openDropdown();
  }

  function selectOption(optionValue: string | null) {
    onChange(optionValue);
    closeDropdown();
  }

  function clearSelection(event: MouseEvent) {
    event.stopPropagation();
    onChange(null);
  }

  function handleTriggerKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  }

  function handleInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      closeDropdown();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlightedIndex = Math.min(highlightedIndex + 1, filteredOptions.length - 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlightedIndex = Math.max(highlightedIndex - 1, 0);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const option = filteredOptions[highlightedIndex];
      if (option) selectOption(option.value);
    }
  }

  $effect(() => {
    query;
    highlightedIndex = 0;
  });

  $effect(() => {
    if (!open) return;
    function handleOutsideClick(event: MouseEvent) {
      if (rootEl && !rootEl.contains(event.target as Node)) closeDropdown();
    }
    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  });
</script>

<div class="relative" bind:this={rootEl}>
  <div
    role="combobox"
    aria-expanded={open}
    aria-haspopup="listbox"
    aria-controls={listboxId}
    tabindex="0"
    class={`w-full flex items-center gap-2 bg-slate-950/60 border rounded-lg text-sm px-3 py-2 transition cursor-pointer ${
      open ? 'border-cyan-500/60' : 'border-slate-800 hover:border-slate-700'
    }`}
    onclick={toggle}
    onkeydown={handleTriggerKeydown}
  >
    <span class={`flex-1 truncate ${selectedLabel ? 'text-slate-200' : 'text-slate-500'}`}>
      {selectedLabel ?? placeholder}
    </span>
    {#if selectedLabel}
      <button
        type="button"
        class="text-slate-500 hover:text-slate-300 flex-shrink-0"
        onclick={clearSelection}
      >
        <X size={14} />
      </button>
    {/if}
    <ChevronDown size={14} class="text-slate-500 flex-shrink-0 pointer-events-none" />
  </div>

  {#if open}
    <div
      id={listboxId}
      role="listbox"
      class="panel absolute top-full mt-1.5 left-0 right-0 rounded-xl shadow-lg z-10 overflow-hidden flex flex-col max-h-64"
    >
      <div class="p-2 border-b border-slate-800 flex-shrink-0">
        <div class="relative">
          <Search size={13} class="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            bind:this={inputEl}
            bind:value={query}
            onkeydown={handleInputKeydown}
            type="text"
            class="w-full bg-slate-950/60 border border-slate-800 rounded-lg pl-7 pr-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
        </div>
      </div>
      <div class="overflow-y-auto p-1">
        <button
          type="button"
          class={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
            value === null ? 'text-cyan-300 bg-cyan-500/10' : 'text-slate-300 hover:bg-slate-800'
          }`}
          onclick={() => selectOption(null)}
        >
          {placeholder}
        </button>
        {#each filteredOptions as option, i (option.value)}
          <button
            type="button"
            class={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition ${
              option.value === value
                ? 'text-cyan-300 bg-cyan-500/10'
                : i === highlightedIndex
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-300 hover:bg-slate-800'
            }`}
            onmouseenter={() => (highlightedIndex = i)}
            onclick={() => selectOption(option.value)}
          >
            {option.label}
          </button>
        {/each}
        {#if filteredOptions.length === 0}
          <div class="px-2.5 py-2 text-xs text-slate-500">{$_('searchModal.noOptions')}</div>
        {/if}
      </div>
    </div>
  {/if}
</div>
