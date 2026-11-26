"use client";

import { Toaster } from "@/components/ui/sonner";

export function AppToaster() {
  return (
    <Toaster
      position="bottom-center"
      offset={88}
      mobileOffset={{ bottom: "calc(5rem + env(safe-area-inset-bottom, 0px))" }}
    />
  );
}
