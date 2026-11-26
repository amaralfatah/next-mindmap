"use client";

import type { ReactFlowInstance } from "@xyflow/react";
import { toast } from "sonner";
import { useEditor } from "@/lib/editor/store";
import { getT } from "@/lib/i18n";
import { descendantCount } from "@/lib/model";

type FlowViewportControl = Pick<ReactFlowInstance, "fitView" | "getNode" | "setCenter" | "getZoom">;

/** Fits the entire map comfortably into the current viewport. */
export function fitCanvas(flow: FlowViewportControl): void {
  void flow.fitView({ padding: 0.2, duration: 300, maxZoom: 1.2 });
}

/** Centers the viewport on the currently selected node without changing zoom. */
export function centerSelectedNode(flow: FlowViewportControl): void {
  const s = useEditor.getState();
  const node = flow.getNode(s.selectedId);
  if (node) {
    void flow.setCenter(node.position.x + (node.width ?? 0) / 2, node.position.y + (node.height ?? 0) / 2, {
      zoom: flow.getZoom(),
      duration: 240,
    });
  } else {
    s.requestFocus();
  }
}

/**
 * Deletes the selected node. Deleting a whole branch is easy to do by accident with one key,
 * so it says what went and offers Undo right there.
 */
export function removeSelected(): void {
  const t = getT();
  const s = useEditor.getState();
  const map = s.history?.present.map;
  const node = map?.nodes[s.selectedId];
  if (!map || !node || node.parentId === null) return;
  const hidden = descendantCount(map, node.id);
  s.remove();
  if (hidden === 0) return;
  toast(t.editor.deleted(node.text, hidden), {
    id: "deleted",
    action: { label: t.editor.undo, onClick: () => useEditor.getState().undo() },
  });
}
