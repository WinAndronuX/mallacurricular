<script lang="ts">
  import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-svelte';

  interface Props {
    zoom: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onReset: () => void;
  }

  let { zoom, onZoomIn, onZoomOut, onReset }: Props = $props();
</script>

<div class="fixed bottom-4 right-4 z-40">
  <div class="panel rounded-lg p-1 flex flex-col items-center gap-0.5 shadow-lg">
    <button
      class="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition"
      title="Zoom in"
      aria-label="Zoom in"
      onclick={onZoomIn}
    >
      <ZoomIn size={13} strokeWidth={2} />
    </button>
    <span class="text-[9px] font-semibold text-slate-500 tabular-nums select-none leading-none py-0.5">
      {Math.round(zoom * 100)}%
    </span>
    <button
      class="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition"
      title="Zoom out"
      aria-label="Zoom out"
      onclick={onZoomOut}
    >
      <ZoomOut size={13} strokeWidth={2} />
    </button>
    <div class="h-px w-5 bg-slate-800 my-0.5"></div>
    <button
      class="w-7 h-7 rounded-md flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white transition"
      title="Reset zoom"
      aria-label="Reset zoom"
      onclick={onReset}
    >
      <RotateCcw size={12} strokeWidth={2} />
    </button>
  </div>
</div>
