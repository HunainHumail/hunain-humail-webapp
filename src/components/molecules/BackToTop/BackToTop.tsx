"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/atoms/Button/Button";
import { Icon } from "@/components/atoms/Icon/Icon";
import { VisuallyHidden } from "@/components/atoms/VisuallyHidden/VisuallyHidden";
import { cn } from "@/lib/utils/cn";

export interface BackToTopProps {
  className?: string;
}

const SCROLL_THRESHOLD = 400;

export function BackToTop({ className }: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SCROLL_THRESHOLD);
    // Defer the initial read so the server and first client render stay hidden.
    const frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  if (!visible) return null;

  return createPortal(
    <Button
      variant="ghost"
      aria-label="Back to top"
      className={cn(
        "fixed z-[var(--z-overlay,40)] h-11 w-11 border-border bg-elevated p-0 text-text shadow-accent-glow",
        "right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(5rem+env(safe-area-inset-bottom))]",
        className,
      )}
      // Keep the DLS overlay value even when inline theme variables are omitted.
      style={{ zIndex: "var(--z-overlay, 40)" }}
      onPointerDown={(event) => event.preventDefault()}
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }}
    >
      <Icon name="arrow" className="h-5 w-5 -rotate-90" />
      <VisuallyHidden>Back to top</VisuallyHidden>
    </Button>,
    document.body,
  );
}
