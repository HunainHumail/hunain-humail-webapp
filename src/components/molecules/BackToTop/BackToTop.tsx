"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/atoms/Button/Button";
import { Icon } from "@/components/atoms/Icon/Icon";
import { VisuallyHidden } from "@/components/atoms/VisuallyHidden/VisuallyHidden";
import { cn } from "@/lib/utils/cn";

export interface BackToTopProps {
  className?: string;
}

const SCROLL_THRESHOLD = 400;

function subscribe(onChange: () => void): () => void {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

function getSnapshot(): boolean {
  return window.scrollY > SCROLL_THRESHOLD;
}

function getServerSnapshot(): boolean {
  return false;
}

export function BackToTop({ className }: BackToTopProps) {
  const visible = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!visible) return null;

  return (
    <Button
      variant="ghost"
      aria-label="Back to top"
      className={cn(
        "fixed bottom-[calc(env(safe-area-inset-bottom,0px)+6rem)] right-[max(1rem,env(safe-area-inset-right,0px))] z-raised h-11 w-11 border border-border bg-elevated p-0 text-text shadow-accent-glow",
        className,
      )}
      onPointerDown={(event) => {
        // Keep a focused contact field and its on-screen keyboard in place.
        event.preventDefault();
      }}
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
    >
      <Icon name="arrow" className="h-5 w-5 -rotate-90" />
      <VisuallyHidden>Back to top</VisuallyHidden>
    </Button>
  );
}
