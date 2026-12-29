import { contextBridge, ipcRenderer } from "electron";

/** The intro and the terms pages get this one function and nothing else from the app. */
contextBridge.exposeInMainWorld("zip", (act: string, value = "") => ipcRenderer.invoke("zip:ask", act, value));
