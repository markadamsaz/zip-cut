import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { isMobileBrowser, MobileBlocker } from "./MobileBlocker";

describe("web editor device gate", () => {
  it.each(["iPhone", "iPad", "Android 14", "Macintosh", "Silk/1.0"])("detects %s even in landscape", (userAgent) => {
    expect(isMobileBrowser({ userAgent, maxTouchPoints: 5 })).toBe(true);
  });
  it("keeps computers and touch laptops in the editor", () => {
    expect(isMobileBrowser({ userAgent: "Macintosh", maxTouchPoints: 0 })).toBe(false);
    expect(isMobileBrowser({ userAgent: "Windows NT", maxTouchPoints: 10 })).toBe(false);
  });
  it("sends people to our own site, never to the original app", () => {
    render(<MobileBlocker mobile />);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["https://markadamsaz.com"]);
  });
});
