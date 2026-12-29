import { describe, expect, it } from "vitest";
import { stepLabel } from "./step-label";

describe("stepLabel", () => {
  it("turns tool names into plain words", () => {
    expect(stepLabel("add_clip", "add_clip applied")).toBe("Add clip");
    expect(stepLabel("list_media", "list_media ok")).toBe("List media");
    expect(stepLabel("trim_clip", "trim_clip failed")).toBe("Trim clip failed");
    expect(stepLabel("trim_clip")).toBe("Trim clip");
  });
  it("keeps summaries already written for people", () => {
    expect(stepLabel("create_text_clip", 'Created text "Hi"')).toBe('Created text "Hi"');
  });
});
