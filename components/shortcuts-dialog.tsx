"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useT } from "@/components/i18n-provider";

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg md:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">{t.dialogs.shortcutsTitle}</DialogTitle>
        </DialogHeader>
        <dl className="-mx-1 grid max-h-[min(65dvh,calc(100dvh-8rem))] gap-x-6 overflow-y-auto px-1 md:grid-cols-2">
          {t.shortcuts.map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-3 border-b border-dashed py-2 text-sm">
              <dt className="min-w-0 text-muted-foreground">{s.label}</dt>
              <dd className="shrink-0">
                <KbdGroup>
                  {s.keys.map((k) => (
                    <Kbd key={k} className="min-w-6 font-mono">
                      {k}
                    </Kbd>
                  ))}
                </KbdGroup>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
