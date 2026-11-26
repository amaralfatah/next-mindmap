"use client";

import { ChevronDownIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "@/components/icon-button";
import { useEditor } from "@/lib/editor/store";
import { useT } from "@/components/i18n-provider";

export function SearchBar() {
  const t = useT();
  const search = useEditor((s) => s.search);
  const { setQuery, stepSearch, closeSearch } = useEditor.getState();
  const input = useRef<HTMLInputElement>(null);
  const openTick = useEditor((s) => s.search.open);

  useEffect(() => {
    input.current?.focus();
    input.current?.select();
  }, [openTick]);

  return (
    <div
      role="search"
      className="pointer-events-auto flex h-10 items-center gap-1 glass rounded-xl border p-1 ps-2.5 pointer-coarse:h-11 max-md:absolute max-md:left-[max(0.625rem,env(safe-area-inset-left))] max-md:right-[max(0.625rem,env(safe-area-inset-right))] max-md:top-[calc(max(0.625rem,env(safe-area-inset-top))+3.5rem)] md:w-64 lg:w-80"
    >
      <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
      <input
        ref={input}
        value={search.query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            stepSearch(e.shiftKey ? -1 : 1);
          } else if (e.key === "Escape") {
            e.preventDefault();
            closeSearch();
          }
        }}
        placeholder={t.editor.searchPlaceholder}
        aria-label={t.editor.search}
        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm"
      />
      {search.query && (
        <span className="shrink-0 px-1 text-xs text-muted-foreground tabular-nums" aria-live="polite">
          {t.editor.searchCount(search.results.length ? search.index + 1 : 0, search.results.length)}
        </span>
      )}
      <IconButton label={t.editor.previous} keys={["Shift", "Enter"]} size="icon-sm" onClick={() => stepSearch(-1)} disabled={!search.results.length} className="pointer-coarse:size-9">
        <ChevronUpIcon />
      </IconButton>
      <IconButton label={t.editor.next} keys={["Enter"]} size="icon-sm" onClick={() => stepSearch(1)} disabled={!search.results.length} className="pointer-coarse:size-9">
        <ChevronDownIcon />
      </IconButton>
      <IconButton label={t.editor.closeSearch} keys={["Esc"]} size="icon-sm" onClick={closeSearch} className="pointer-coarse:size-9">
        <XIcon />
      </IconButton>
    </div>
  );
}
