"use client";

import {
  BoldIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  CornerDownRightIcon,
  EllipsisIcon,
  ItalicIcon,
  Link2Icon,
  LinkIcon,
  ListPlusIcon,
  PaletteIcon,
  PencilIcon,
  SplineIcon,
  StickyNoteIcon,
  Trash2Icon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { IconButton } from "@/components/icon-button";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useEditor, useMap } from "@/lib/editor/store";
import { useT } from "@/components/i18n-provider";
import { branchColors, effectiveColor, type MindNode } from "@/lib/model";
import { cn } from "@/lib/utils";
import { removeSelected } from "./actions";
import { EmoticonPicker } from "./emoticon-picker";
import { NodeStylePicker } from "./node-style-picker";

/** Phones get a compact bar that fits 360px without scrolling, with 44px touch height. */
const touch = "h-11 w-9.5 min-w-9.5 min-[380px]:w-10 min-[380px]:min-w-10";

/** Accepts "example.com" as well as full URLs; only http(s) is kept. */
function normalizeLink(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) return undefined;
  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(url).href;
  } catch {
    return undefined;
  }
}

type PickerProps = { side?: "top" | "bottom"; className?: string };

function LinkForm({
  node,
  draft,
  setDraft,
  onDone,
  autoFocus,
}: {
  node: MindNode;
  draft: string;
  setDraft: (value: string) => void;
  onDone: () => void;
  autoFocus?: boolean;
}) {
  const t = useT();
  const patch = useEditor((s) => s.patch);

  function save(e: FormEvent) {
    e.preventDefault();
    patch({ link: normalizeLink(draft) }, node.id);
    onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-wrap items-center gap-1.5">
      <input
        autoFocus={autoFocus}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={t.editor.linkPlaceholder}
        aria-label={t.editor.link}
        inputMode="url"
        className="h-8 min-w-[8rem] flex-1 rounded-md border bg-background px-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm pointer-coarse:h-10"
      />
      <Button type="submit" size="sm" className="pointer-coarse:h-10 pointer-coarse:px-3">
        {t.editor.linkSave}
      </Button>
      {node.link && (
        <>
          <Button
            size="icon-sm"
            variant="ghost"
            nativeButton={false}
            aria-label={t.editor.linkOpen}
            title={t.editor.linkOpen}
            className="pointer-coarse:size-10"
            render={<a href={node.link} target="_blank" rel="noopener noreferrer" />}
          >
            <Link2Icon />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="pointer-coarse:h-10"
            onClick={() => {
              patch({ link: undefined }, node.id);
              onDone();
            }}
          >
            {t.editor.linkRemove}
          </Button>
        </>
      )}
    </form>
  );
}

export function LinkEditor({ node, side = "top", className }: { node: MindNode } & PickerProps) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(node.link ?? "");

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(node.link ?? "");
        setOpen(next);
      }}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t.editor.link}
                  aria-pressed={Boolean(node.link)}
                  className={cn("aria-pressed:bg-accent", className)}
                />
              }
            />
          }
        >
          <LinkIcon />
        </TooltipTrigger>
        <TooltipContent side={side}>{t.editor.link}</TooltipContent>
      </Tooltip>
      <PopoverContent side={side} className="w-[min(20rem,calc(100vw-1rem))] p-2">
        <LinkForm node={node} draft={draft} setDraft={setDraft} onDone={() => setOpen(false)} autoFocus />
      </PopoverContent>
    </Popover>
  );
}

export function ColorPicker({ nodeId, side = "top", className = touch }: { nodeId: string } & PickerProps) {
  const t = useT();
  const map = useMap();
  const patch = useEditor((s) => s.patch);
  if (!map) return null;
  const node = map.nodes[nodeId];
  const current = effectiveColor(map, nodeId);
  const isMain = node.parentId === map.rootId;

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={<Button variant="ghost" size="icon" aria-label={t.editor.color} disabled={node.parentId === null} className={className} />}
            />
          }
        >
          <span className="relative">
            <PaletteIcon />
            <span
              aria-hidden
              className="absolute -right-1 -bottom-1 size-2 rounded-full ring-2 ring-background"
              style={{ background: current ? `var(--branch-${current})` : "var(--muted-foreground)" }}
            />
          </span>
        </TooltipTrigger>
        <TooltipContent side={side}>{t.editor.color}</TooltipContent>
      </Tooltip>
      <PopoverContent side={side} className="w-auto p-2">
        <div className="grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={t.editor.color}>
          {!isMain && (
            <button
              type="button"
              role="radio"
              aria-checked={!node.color}
              onClick={() => patch({ color: undefined }, nodeId)}
              className={cn(
                "grid size-8 place-items-center rounded-full border border-dashed text-[10px] font-semibold text-muted-foreground transition-transform duration-140 ease-out active:scale-95 [@media(hover:hover)]:hover:scale-110 pointer-coarse:size-10",
                !node.color && "ring-2 ring-ink ring-offset-2 ring-offset-popover",
              )}
              title={t.editor.autoColor}
              aria-label={t.editor.autoColor}
            >
              A
            </button>
          )}
          {branchColors.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={node.color === c}
              aria-label={t.editor.colorNames[c]}
              title={t.editor.colorNames[c]}
              onClick={() => patch({ color: c }, nodeId)}
              className={cn(
                "size-8 rounded-full transition-transform duration-140 ease-out active:scale-95 [@media(hover:hover)]:hover:scale-110 pointer-coarse:size-10",
                node.color === c && "ring-2 ring-ink ring-offset-2 ring-offset-popover",
              )}
              style={{ background: `var(--branch-${c})` }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MoreNodeActions({ node, isRoot, hasChildren }: { node: MindNode; isRoot: boolean; hasChildren: boolean }) {
  const t = useT();
  const s = useEditor.getState();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(node.link ?? "");

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(node.link ?? "");
        setOpen(next);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t.editor.moreActions}
            className={cn(open && "bg-accent", touch)}
          />
        }
      >
        <EllipsisIcon />
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-[min(19.5rem,calc(100vw-1rem))] gap-2 p-2">
        <div className="grid grid-cols-2 gap-1">
          <Button
            type="button"
            variant="ghost"
            aria-pressed={Boolean(node.bold)}
            className="h-10 justify-start gap-2 rounded-lg px-2.5 text-sm font-normal aria-pressed:bg-accent"
            onClick={() => s.patch({ bold: !node.bold })}
          >
            <BoldIcon />
            {t.editor.bold}
          </Button>
          <Button
            type="button"
            variant="ghost"
            aria-pressed={Boolean(node.italic)}
            className="h-10 justify-start gap-2 rounded-lg px-2.5 text-sm font-normal aria-pressed:bg-accent"
            onClick={() => s.patch({ italic: !node.italic })}
          >
            <ItalicIcon />
            {t.editor.italic}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={isRoot || !hasChildren}
            className="h-10 justify-start gap-2 rounded-lg px-2.5 text-sm font-normal"
            onClick={() => {
              s.toggleCollapse();
              setOpen(false);
            }}
          >
            {node.collapsed ? <ChevronsUpDownIcon /> : <ChevronsDownUpIcon />}
            {node.collapsed ? t.editor.expand : t.editor.collapse}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-10 justify-start gap-2 rounded-lg px-2.5 text-sm font-normal"
            onClick={() => {
              s.startConnect();
              setOpen(false);
            }}
          >
            <SplineIcon />
            {t.editor.connect}
          </Button>
        </div>
        <div className="border-t pt-2">
          <p className="mb-1.5 flex items-center gap-1.5 px-0.5 text-xs font-medium text-muted-foreground">
            <LinkIcon className="size-3.5" />
            {t.editor.link}
          </p>
          <LinkForm node={node} draft={draft} setDraft={setDraft} onDone={() => setOpen(false)} />
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Actions for the selected node on phones, where a bar under the thumb beats one beside the node. */
export function NodeToolbar() {
  const t = useT();
  const map = useMap();
  const selectedId = useEditor((s) => s.selectedId);
  const notesOpen = useEditor((s) => s.notesOpen);
  const s = useEditor.getState();
  if (!map || !map.nodes[selectedId]) return null;
  const node = map.nodes[selectedId];
  const isRoot = node.parentId === null;
  const hasChildren = node.childIds.length > 0;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center ps-[max(0.5rem,env(safe-area-inset-left))] pe-[max(0.5rem,env(safe-area-inset-right))] pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:hidden">
      <div
        role="toolbar"
        aria-label={t.editor.nodeActions}
        className="pointer-events-auto flex max-w-full items-center gap-0 overflow-x-auto glass rounded-2xl border p-1.5 [scrollbar-width:none]"
      >
        <IconButton
          label={t.editor.addChild}
          keys={["Tab"]}
          side="top"
          onClick={() => s.addChild()}
          className={cn("font-semibold text-ink", touch)}
        >
          <CornerDownRightIcon />
        </IconButton>
        <IconButton
          label={t.editor.addSibling}
          keys={["Enter"]}
          side="top"
          onClick={() => s.addSibling()}
          disabled={isRoot}
          className={cn("font-semibold text-ink", touch)}
        >
          <ListPlusIcon />
        </IconButton>
        <IconButton label={t.editor.edit} keys={["F2"]} side="top" onClick={() => s.startEdit()} className={touch}>
          <PencilIcon />
        </IconButton>
        <ColorPicker nodeId={selectedId} />
        <NodeStylePicker node={node} side="top" align="center" className={touch} />
        <EmoticonPicker node={node} side="top" align="center" className={touch} />
        <IconButton
          label={t.editor.note}
          keys={["Ctrl", "."]}
          side="top"
          aria-pressed={notesOpen}
          className={cn("aria-pressed:bg-accent", touch)}
          onClick={() => s.setNotesOpen(!notesOpen)}
        >
          <StickyNoteIcon />
        </IconButton>
        <MoreNodeActions key={node.id} node={node} isRoot={isRoot} hasChildren={hasChildren} />
        <IconButton
          label={t.editor.delete}
          keys={["Del"]}
          side="top"
          onClick={removeSelected}
          disabled={isRoot}
          className={cn("hover:bg-destructive/10 hover:text-destructive", touch)}
        >
          <Trash2Icon />
        </IconButton>
      </div>
    </div>
  );
}
