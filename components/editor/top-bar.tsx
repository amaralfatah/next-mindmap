"use client";

import { useReactFlow } from "@xyflow/react";
import {
  ChevronLeftIcon,
  CloudAlertIcon,
  CloudCheckIcon,
  Columns2Icon,
  EllipsisIcon,
  KeyboardIcon,
  LoaderCircleIcon,
  LocateFixedIcon,
  MaximizeIcon,
  Redo2Icon,
  SearchIcon,
  Undo2Icon,
} from "lucide-react";
import Link from "next/link";
import { IconButton } from "@/components/icon-button";
import { AuthButton } from "@/components/auth-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useEditor, useMap } from "@/lib/editor/store";
import { useT } from "@/components/i18n-provider";
import { centerSelectedNode, fitCanvas } from "./actions";
import { useIsDemo } from "./demo-context";
import { SearchBar } from "./search-bar";

/** In the demo there is nothing to save; say so plainly where the save status usually sits. */
function DemoStatus() {
  const t = useT();
  return (
    <span className="inline-flex shrink-0 items-center rounded-md bg-accent px-1.5 py-0.5 text-xs font-medium text-accent-foreground">
      <span className="sm:hidden">{t.editor.demoShort}</span>
      <span className="max-sm:hidden">{t.editor.demoLabel}</span>
    </span>
  );
}

function SaveStatus() {
  const t = useT();
  const state = useEditor((s) => s.saveState);
  const failed = state === "error" || state === "conflict" || state === "deleted" || state === "signedOut";
  const label = state === "saving" ? t.editor.saving : failed ? t.editor.saveError : t.editor.saved;
  return (
    <span
      role="status"
      className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground data-[state=error]:text-destructive"
      data-state={failed ? "error" : state}
    >
      {state === "saving" ? (
        <LoaderCircleIcon className="size-3.5 animate-spin" />
      ) : failed ? (
        <CloudAlertIcon className="size-3.5" />
      ) : (
        <CloudCheckIcon className="size-3.5" />
      )}
      <span className="max-sm:sr-only">{label}</span>
    </span>
  );
}

export function TopBar() {
  const demo = useIsDemo();
  const t = useT();
  const map = useMap();
  const flow = useReactFlow();
  const canUndo = useEditor((s) => Boolean(s.history?.past.length));
  const canRedo = useEditor((s) => Boolean(s.history?.future.length));
  const searchOpen = useEditor((s) => s.search.open);
  const { undo, redo, balanceLayout, openSearch, setShortcutsOpen, startEdit } = useEditor.getState();

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-2 pb-2 pt-[max(0.625rem,env(safe-area-inset-top))] ps-[max(0.625rem,env(safe-area-inset-left))] pe-[max(0.625rem,env(safe-area-inset-right))]">
      <div className="pointer-events-auto flex min-w-0 max-w-[min(32rem,100%)] items-center gap-1 glass rounded-2xl border p-1 pe-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Link
                href={demo ? "/" : "/maps"}
                aria-label={t.editor.back}
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "px-1.5 pointer-coarse:h-10 pointer-coarse:min-w-10 pointer-coarse:justify-center",
                })}
              />
            }
          >
            <ChevronLeftIcon className="text-muted-foreground" />
          </TooltipTrigger>
          <TooltipContent side="bottom">{t.editor.back}</TooltipContent>
        </Tooltip>
        <button
          type="button"
          onClick={() => map && startEdit(map.rootId)}
          className="min-w-0 truncate rounded-md px-1.5 py-1 text-start text-[15px] font-semibold tracking-[-0.01em] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:max-w-[32rem] pointer-coarse:py-2"
          title={map?.title}
        >
          {map?.title}
        </button>
        {demo ? <DemoStatus /> : <SaveStatus />}
      </div>

      <div className="flex-1" />

      {searchOpen && <SearchBar />}

      <div className="pointer-events-auto flex shrink-0 items-center gap-0.5 glass rounded-2xl border p-1">
        {!searchOpen && (
          <IconButton label={t.editor.search} keys={["Ctrl", "F"]} onClick={openSearch} className="pointer-coarse:size-10">
            <SearchIcon />
          </IconButton>
        )}
        <IconButton label={t.editor.undo} keys={["Ctrl", "Z"]} onClick={undo} disabled={!canUndo} className="max-sm:hidden pointer-coarse:size-10">
          <Undo2Icon />
        </IconButton>
        <IconButton label={t.editor.redo} keys={["Ctrl", "Shift", "Z"]} onClick={redo} disabled={!canRedo} className="max-sm:hidden pointer-coarse:size-10">
          <Redo2Icon />
        </IconButton>
        <IconButton label={t.editor.balanceLayout} onClick={balanceLayout} className="max-sm:hidden pointer-coarse:size-10">
          <Columns2Icon />
        </IconButton>
        <IconButton label={t.editor.shortcuts} keys={["Ctrl", "/"]} onClick={() => setShortcutsOpen(true)} className="max-sm:hidden pointer-coarse:size-10">
          <KeyboardIcon />
        </IconButton>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={t.editor.moreActions}
                className="sm:hidden pointer-coarse:size-10"
              />
            }
          >
            <EllipsisIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto min-w-52">
            <DropdownMenuItem onClick={undo} disabled={!canUndo}>
              <Undo2Icon />
              {t.editor.undo}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={redo} disabled={!canRedo}>
              <Redo2Icon />
              {t.editor.redo}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={balanceLayout}>
              <Columns2Icon />
              {t.editor.balanceLayout}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => fitCanvas(flow)}>
              <MaximizeIcon />
              {t.editor.fit}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => centerSelectedNode(flow)}>
              <LocateFixedIcon />
              {t.editor.focus}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <AuthButton compact />
      </div>
    </header>
  );
}
