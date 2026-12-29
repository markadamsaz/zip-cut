import { afterEach, expect, it, vi } from "vitest";
import type { Template } from "@openreel/core";
import { templateCloudService } from "./template-cloud-service";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("never connects to anything: Zip Cut has no template server", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect(await templateCloudService.listTemplates()).toEqual([]);
  expect(await templateCloudService.listScriptableTemplates()).toEqual([]);
  expect(await templateCloudService.getTemplate("x")).toBeNull();
  expect((await templateCloudService.uploadTemplate({} as Template)).success).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});
