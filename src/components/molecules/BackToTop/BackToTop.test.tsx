import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { BackToTop } from "./BackToTop";

function scrollTo(y: number): void {
  act(() => {
    Object.defineProperty(window, "scrollY", { configurable: true, value: y });
    window.dispatchEvent(new Event("scroll"));
  });
}

function mockMotion(matches: boolean): void {
  vi.stubGlobal("matchMedia", vi.fn<(query: string) => MediaQueryList>(() => ({
    matches,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  })));
}

describe("BackToTop", () => {
  beforeEach(() => {
    scrollTo(0);
    mockMotion(false);
    vi.stubGlobal("scrollTo", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("starts hidden on the server even when the browser is scrolled", () => {
    scrollTo(500);
    expect(renderToString(<BackToTop />)).toBe("");
  });

  it("shows strictly above 400 and removes the control from tab order when hidden", () => {
    const { container } = render(<BackToTop />);
    expect(container.querySelector("button")).toBeNull();
    scrollTo(400);
    expect(screen.queryByRole("button")).toBeNull();
    scrollTo(401);
    const button = screen.getByRole("button", { name: "Back to top" });
    expect(button.tabIndex).toBe(0);
    expect(button.className).toContain("focus-visible:ring-focus-ring");
    expect(button.querySelector("svg")).not.toBeNull();
    scrollTo(400);
    expect(container.querySelector("button")).toBeNull();
  });

  it("scrolls to zero once on click", () => {
    render(<BackToTop />);
    scrollTo(500);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: "smooth" });
  });

  it.each(["{Enter}", " "])("supports native keyboard activation with %s", async (key) => {
    const user = userEvent.setup();
    render(<BackToTop />);
    scrollTo(500);
    screen.getByRole("button", { name: "Back to top" }).focus();
    await user.keyboard(key);
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: "smooth" });
  });

  it("uses instant scrolling for reduced motion", () => {
    mockMotion(true);
    render(<BackToTop />);
    scrollTo(500);
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: "auto" });
  });

  it("preserves input focus across visibility changes and pointer activation", () => {
    render(<><input aria-label="Contact" /><BackToTop /></>);
    const input = screen.getByRole("textbox", { name: "Contact" });
    input.focus();
    scrollTo(500);
    const button = screen.getByRole("button", { name: "Back to top" });
    expect(fireEvent.pointerDown(button)).toBe(false);
    fireEvent.click(button);
    scrollTo(0);
    expect(document.activeElement).toBe(input);
  });
});
