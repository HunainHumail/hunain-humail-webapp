import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BackToTop } from "./BackToTop";

function scrollTo(y: number): void {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  fireEvent.scroll(window);
}

describe("BackToTop", () => {
  beforeEach(() => {
    scrollTo(0);
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    vi.spyOn(window, "matchMedia").mockImplementation((query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    }));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("starts hidden on the server and only appears above 400px", () => {
    expect(renderToString(<BackToTop />)).toBe("");
    render(<BackToTop />);
    expect(screen.queryByRole("button")).toBeNull();
    act(() => scrollTo(400));
    expect(screen.queryByRole("button")).toBeNull();
    act(() => scrollTo(401));
    const button = screen.getByRole("button", { name: "Back to top" });
    expect(button.parentElement).toBe(document.body);
    expect(button.style.zIndex).toBe("var(--z-overlay, 40)");
    expect(button.querySelector("svg")).not.toBeNull();
    expect(button.className).toContain("focus-visible:ring-focus-ring");
    act(() => scrollTo(400));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("scrolls once per click, Enter, or Space activation", async () => {
    const user = userEvent.setup();
    render(<BackToTop />);
    act(() => scrollTo(500));
    const button = screen.getByRole("button", { name: "Back to top" });
    await user.click(button);
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    button.focus();
    await user.keyboard("{Enter}");
    expect(window.scrollTo).toHaveBeenCalledTimes(2);
    await user.keyboard(" ");
    expect(window.scrollTo).toHaveBeenCalledTimes(3);
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });
  });

  it("uses instant scrolling for reduced motion", () => {
    vi.mocked(window.matchMedia).mockReturnValue({
      matches: true,
    } as unknown as MediaQueryList);
    render(<BackToTop />);
    act(() => scrollTo(500));
    fireEvent.click(screen.getByRole("button", { name: "Back to top" }));
    expect(window.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: "auto" });
  });

  it("preserves input focus while appearing and on pointer activation", async () => {
    const user = userEvent.setup();
    render(<><input aria-label="Message" /><BackToTop /></>);
    const input = screen.getByRole("textbox");
    input.focus();
    act(() => scrollTo(500));
    expect(document.activeElement).toBe(input);
    await user.click(screen.getByRole("button", { name: "Back to top" }));
    expect(document.activeElement).toBe(input);
    act(() => scrollTo(0));
    expect(document.activeElement).toBe(input);
  });
});
