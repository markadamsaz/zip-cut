import type { ScriptableTemplate, Template, TemplateSummary } from "@openreel/core";

/**
 * Zip Cut has no server. The original app kept shared templates on its own one, so this keeps the same shape and
 * answers "nothing there" without connecting to anything. Templates people save stay on their Mac.
 */
interface CloudTemplate extends TemplateSummary {
  author?: string;
}

const NO_SERVER = "Zip Cut saves templates on this Mac only.";

export class TemplateCloudService {
  async listTemplates(): Promise<CloudTemplate[]> {
    return [];
  }

  async getTemplate(_id: string): Promise<Template | null> {
    return null;
  }

  async uploadTemplate(_template: Template, _options: { signal?: AbortSignal } = {}): Promise<{ success: boolean; error?: string }> {
    return { success: false, error: NO_SERVER };
  }

  async listScriptableTemplates(_options: { signal?: AbortSignal } = {}): Promise<ScriptableTemplate[]> {
    return [];
  }
}

export const templateCloudService = new TemplateCloudService();
