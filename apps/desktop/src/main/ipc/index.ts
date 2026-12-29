import { ipcMain, type IpcMainInvokeEvent } from "electron";
import { z } from "zod";
import { hasAgreed } from "../zip";

/** Nothing in the app works before the terms are agreed to. */
export function requireTerms(): void {
  if (!hasAgreed()) throw new Error("Agree to the Zip Cut terms first.");
}

export function handle<TSchema extends z.ZodTypeAny, TResult>(
  channel: string,
  schema: TSchema,
  fn: (args: z.output<TSchema>, event: IpcMainInvokeEvent) => Promise<TResult> | TResult,
): void {
  ipcMain.handle(channel, async (event, raw) => {
    requireTerms();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(`[ipc] invalid payload for ${channel}: ${parsed.error.message}`);
    }
    return fn(parsed.data, event);
  });
}
