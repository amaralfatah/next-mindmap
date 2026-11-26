"use client";

import { useReactFlow, useStore } from "@xyflow/react";
import { LocateFixedIcon, MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react";
import { IconButton } from "@/components/icon-button";
import { useT } from "@/components/i18n-provider";
import { centerSelectedNode, fitCanvas } from "./actions";

export function ZoomControls() {
  const t = useT();
  const flow = useReactFlow();
  const zoom = useStore((s) => s.transform[2]);

  const zoomIn = () => {
    const current = flow.getZoom();
    const next = Math.min(2.5, current * 1.35);
    flow.zoomTo(next, { duration: 100 });
  };

  const zoomOut = () => {
    const current = flow.getZoom();
    const next = Math.max(0.1, current / 1.35);
    flow.zoomTo(next, { duration: 100 });
  };

  return (
    <div className="pointer-events-auto absolute right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 hidden flex-col items-center gap-0.5 glass rounded-2xl border p-1 md:flex">
      <IconButton label={t.editor.zoomIn} keys={["Ctrl", "+"]} side="left" size="icon-sm" onClick={zoomIn} className="pointer-coarse:size-10">
        <PlusIcon />
      </IconButton>
      <button
        type="button"
        onClick={() => flow.zoomTo(1, { duration: 100 })}
        className="w-8 rounded-md py-0.5 text-center font-mono text-[11px] text-muted-foreground tabular-nums hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none cursor-pointer pointer-coarse:min-h-9 pointer-coarse:w-10"
        aria-label={t.editor.zoomReset}
      >
        {Math.round(zoom * 100)}%
      </button>
      <IconButton label={t.editor.zoomOut} keys={["Ctrl", "−"]} side="left" size="icon-sm" onClick={zoomOut} className="pointer-coarse:size-10">
        <MinusIcon />
      </IconButton>
      <span aria-hidden className="my-0.5 h-px w-5 bg-border" />
      <IconButton label={t.editor.fit} keys={["Ctrl", "0"]} side="left" size="icon-sm" onClick={() => fitCanvas(flow)} className="pointer-coarse:size-10">
        <MaximizeIcon />
      </IconButton>
      <IconButton
        label={t.editor.focus}
        side="left"
        size="icon-sm"
        onClick={() => centerSelectedNode(flow)}
        className="pointer-coarse:size-10"
      >
        <LocateFixedIcon />
      </IconButton>
    </div>
  );
}
