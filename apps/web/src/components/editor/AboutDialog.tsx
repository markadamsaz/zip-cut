import { useEffect, useState } from "react";
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@openreel/ui";
import { version as webVersion } from "../../../package.json";

import { version as desktopVersion } from "../../../../desktop/package.json";
import { DOCS_URL, ISSUES_URL } from "./about-links";
import { useT } from "@openreel/i18n/react";

export { DOCS_URL, ISSUES_URL };

function runtimeLabel(): string {
  return typeof window !== "undefined" && window.openreel?.platform === "desktop" ? "Desktop app" : "Browser";
}

interface AboutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Version, licence and where to find help. */
export function AboutDialog({ open, onOpenChange }: AboutDialogProps) {
  const desktop = window.openreel?.platform === "desktop";
  const [nativeVersion, setNativeVersion] = useState(desktopVersion);
  useEffect(() => {
    if (!open || !desktop) return;
    let active = true;
    window.openreel?.mcp?.getAppInfo?.().then(info => {
      if (active && info.appVersion) setNativeVersion(info.appVersion);
    }).catch(() => {});
    return () => { active = false; };
  }, [desktop, open]);
  const t = useT();
  const link = (href: string, label: string) => (
    <Button asChild variant="outline" size="sm">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    </Button>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm" data-testid="about-dialog">
        <DialogHeader>
          <DialogTitle>{t("About Zip Cut")}</DialogTitle>
          <DialogDescription>{t("A free video editor for your Mac, by Mark Adams. Based on the open source project OpenReel Video.")}</DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[12px]">
          <dt className="text-fg-muted">{t("Version")}</dt>
          <dd className="text-fg" data-testid="about-version">{desktop ? nativeVersion : webVersion}</dd>
          <dt className="text-fg-muted">{t("Running as")}</dt>
          <dd className="text-fg">{t(runtimeLabel())}</dd>
          <dt className="text-fg-muted">{t("Licence")}</dt>
          <dd className="text-fg">
            <button type="button" className="underline decoration-fg-muted underline-offset-2 hover:text-accent" onClick={() => void window.zip?.("read", "credits")}>
              {t("MIT, see Credits")}
            </button>
          </dd>
        </dl>
        <div className="flex flex-wrap gap-2 pt-1">
          {link(DOCS_URL, "markadamsaz.com")}
          {(["terms", "privacy", "credits"] as const).map((doc) => (
            <Button key={doc} variant="outline" size="sm" onClick={() => void window.zip?.("read", doc)}>
              {t(doc === "terms" ? "Terms of Service" : doc === "privacy" ? "Privacy Policy" : "Credits")}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
