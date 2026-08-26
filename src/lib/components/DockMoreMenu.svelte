<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { MoreHorizontal, Zap, RotateCcw } from 'lucide-svelte';

  interface Props {
    onQuickFill: () => void;
    onReset: () => void;
  }

  let { onQuickFill, onReset }: Props = $props();

  let rootEl = $state<HTMLElement | null>(null);
  let open = $state(false);

  function toggle() {
    open = !open;
  }

  function handleQuickFill() {
    onQuickFill();
    open = false;
  }

  function handleReset() {
    onReset();
    open = false;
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

<div class="relative" bind:this={rootEl}>
  {#if open}
    <div class="panel absolute bottom-full mb-2 right-0 rounded-xl p-1 flex flex-col gap-0.5 shadow-lg w-52 text-sm">
      <button
        class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 transition text-left"
        onclick={handleQuickFill}
      >
        <Zap size={14} class="text-indigo-300 flex-shrink-0" />
        <span>{$_('actions.quickFillFirstGroup')}</span>
      </button>
      <button
        class="flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 transition text-left"
        onclick={handleReset}
      >
        <RotateCcw size={13} class="text-red-300 flex-shrink-0" />
        <span>{$_('actions.reset')}</span>
      </button>
    </div>
  {/if}

  <button
    class={`w-9 h-9 rounded-lg flex items-center justify-center transition ${
      open ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
    title={$_('actions.moreActions')}
    aria-label={$_('actions.moreActions')}
    onclick={toggle}
  >
    <MoreHorizontal size={16} strokeWidth={2} />
  </button>
</div>
