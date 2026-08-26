<script lang="ts">
  import { _ } from 'svelte-i18n';
  import { MousePointer2, Workflow, Route, Info } from 'lucide-svelte';
  import DockMoreMenu from './DockMoreMenu.svelte';

  interface Props {
    selectMode: boolean;
    routeMode: boolean;
    showConnections: boolean;
    showLegend: boolean;
    onToggleSelectMode: () => void;
    onToggleRouteMode: () => void;
    onToggleConnections: () => void;
    onToggleLegend: () => void;
    onQuickFill: () => void;
    onReset: () => void;
  }

  let {
    selectMode,
    routeMode,
    showConnections,
    showLegend,
    onToggleSelectMode,
    onToggleRouteMode,
    onToggleConnections,
    onToggleLegend,
    onQuickFill,
    onReset,
  }: Props = $props();
</script>

{#snippet dockButton(Icon: typeof MousePointer2, label: string, onClick: () => void, active: boolean = false)}
  <button
    class={`w-9 h-9 rounded-lg flex items-center justify-center transition ${
      active ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
    title={label}
    aria-label={label}
    onclick={onClick}
  >
    <Icon size={16} strokeWidth={2} />
  </button>
{/snippet}

<div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
  <div class="panel rounded-xl px-1.5 py-1.5 flex items-center gap-1 shadow-lg">
    {@render dockButton(MousePointer2, $_('actions.selectMode'), onToggleSelectMode, selectMode)}
    {@render dockButton(Workflow, $_('actions.showConnections'), onToggleConnections, showConnections)}
    {@render dockButton(Route, $_('actions.reconstructPath'), onToggleRouteMode, routeMode)}
    {@render dockButton(Info, $_('legend.title'), onToggleLegend, showLegend)}
    <div class="w-px h-6 bg-slate-800 mx-0.5"></div>
    <DockMoreMenu {onQuickFill} {onReset} />
  </div>
</div>
