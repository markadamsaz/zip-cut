# Zip Cut

A free video editor for your Mac, with Zip to help. Cut your clips, add words, music and captions, and export. No subscription and no watermark. From [markadamsaz.com](https://markadamsaz.com).

- **On your Mac.** Your videos and projects stay on it. Captions are made on it too, with a free speech model that is downloaded the first time.
- **Any shape.** Vertical for TikTok, Reels and Shorts, horizontal for YouTube, or square.
- **Zip can edit for you.** Connect OpenRouter, OpenAI, Anthropic, Google or Ollama with your own key and tell him what to change. Everything else works without it.
- **No tracking.** No analytics, ads or accounts.

Only use footage, music and faces you have the right to use.

## What you need

A Mac with Apple silicon (M1 or newer) and macOS 13 or newer.

## Build it

You need Node 22, pnpm 11, CMake 3, Ninja, Meson, pkgconf and Apple's command line tools.

```bash
pnpm install
pnpm build:wasm
(cd packages/creation-core && cmake -S . -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build)
apps/desktop/scripts/build-ffmpeg.sh /tmp/zip-cut-ffmpeg
scripts/build-dmg.sh
```

The installer ends up in `release/Zip Cut.dmg`. Open it and drag Zip Cut to Applications.

Test it with `pnpm test`, `pnpm typecheck` and `pnpm check:i18n`.

Zip's part of the app is in `apps/desktop/src/main/zip.ts` and `apps/web/public/welcome`. His terms and privacy policy are in `apps/web/public/legal`. Change the version line in both and the app asks people to agree again.

## Credits

Zip Cut is based on [OpenReel Video](https://github.com/Augani/openreel-video) 2.0.5 by Augustus Otu and contributors, shared under the [MIT License](LICENSE). This version has a new look, a guided setup, its own terms and privacy policy, and no analytics, cloud sharing or automatic updates. It is not made or endorsed by the OpenReel project. FFmpeg, which the app comes with, is under the [GPL](apps/desktop/LICENSES/FFMPEG.md).

- [Terms of Service](apps/web/public/legal/terms.md)
- [Privacy Policy](apps/web/public/legal/privacy.md)
- [All credits](apps/web/public/legal/credits.md)
