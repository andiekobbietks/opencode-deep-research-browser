<p align="center">
  <a href="https://opencode.ai">
    <picture>
      <source srcset="packages/console/app/src/asset/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset="packages/console/app/src/asset/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src="packages/console/app/src/asset/logo-ornate-light.svg" alt="OpenCode logo">
    </picture>
  </a>
</p>
<p align="center">Deep Research embedded browser experiment (based on OpenCode)</p>

> [!NOTE]
> This repository is based on [OpenCode](https://github.com/anomalyco/opencode) by Anomaly. It is an independent repo for Deep Research browser/SDK work, not an official OpenCode project and not endorsed by the upstream team. OpenCode and related upstream marks belong to their respective owners.

## Deep Research fork focus (embedded browser / standalone)

### Why this repo exists
This repo (`andiekobbietks/opencode-deep-research-browser`, based on `anomalyco/opencode`) is for a **Deep Research embedded browser** experiment: keep the OpenCode browser/tooling model, but make a standalone Deep Research browser/runtime path that can be evolved separately.

Related Deep Research SDK work: `https://github.com/andiekobbietks/deep-research-sdk` (provider-agnostic Deep Research SDK/primer, SwitchBoardUI, ChatGPT web-runtime adapter docs).

### How it works (measured from this repo)
- **OpenCode desktop/browser pane is Electron + Chromium (WebContents/CDP)**.
  - Evidence: `packages/gui-extensions/src/browser/chromium.ts` imports `electron` (`BrowserWindow`, `WebContents`) and `devtools-protocol`, and implements browser control (tabs/navigation/snapshot/input/capture/etc.).
  - Related files: `packages/gui-extensions/src/browser/profile/chromium.ts`, `packages/gui-extensions/src/browser/profile/chromium.test.ts`.
- **Agent control surface**: the embedded browser is exposed as OpenCode browser tools (`tools.browser.*`) in the OpenCode runtime (open/list/focus/close tab, navigate, snapshot, click/fill, evaluate, screenshot, console/network, etc.).
- **Desktop app code** lives in `packages/app/` (desktop/browser UI/tests) and desktop build/release files (`nix/desktop.nix`, `.github/release/*desktop*`).

### What it takes to make this work standalone (Deep Research browser)
1. **Use this repo as the base** and keep upstream attribution/license.
2. **Install toolchain/deps** (Node/Bun + Electron/desktop build deps; platform packaging tools).
3. **Extract or run the browser pane path** (`packages/gui-extensions/src/browser/*` + required app/runtime glue) as its own Deep Research desktop app.
4. **Keep tool parity**: preserve browser tool actions (tab control, snapshot refs, input, eval, console/network, capture) and session isolation.
5. **Add Deep Research layer**: connect to Deep Research SDK flows (preflight/routing/evidence/audit) instead of generic coding-agent only UI.
6. **Build/package** for Windows (exe/installer) and test.

### Practical size/cost (rough estimate)
- Fork/extract + deps + Electron desktop build artifacts: **~2–6+ GB** disk (rough estimate).
- Measured local constraint at time of writing: C: had ~0.99 GB free, so full local standalone build was not feasible on this machine.

### Status
Repo exists and this README documents the direction. Standalone Deep Research Electron/Chromium extraction/build is **not completed** in this environment.

## Upstream
- Upstream project: https://github.com/anomalyco/opencode
- License/attribution: keep upstream LICENSE and notices.


## Browser pane baseline screenshots (UI fidelity reference)

Captured by GitHub Actions workflow `pane-screenshots.yml` from `packages/app/component-tests/browser-pane-screenshots.spec.ts` (fixture-driven). These are baseline surface captures for UI-fidelity comparison; they are not a claim of full manual QA coverage.

1. Default pane (Alpha tab)  
   ![01 pane default alpha](docs/screenshots/pane/01-pane-default-alpha.png)

2. Tab switch (Beta)  
   ![02 pane tab beta](docs/screenshots/pane/02-pane-tab-beta.png)

3. History seeded  
   ![03 pane history seeded](docs/screenshots/pane/03-pane-history-seeded.png)

4. Popover/cover state  
   ![04 pane popover covered](docs/screenshots/pane/04-pane-popover-covered.png)

5. Picker active  
   ![05 pane picker active](docs/screenshots/pane/05-pane-picker-active.png)

6. Empty/unmounted pane state  
   ![06 pane empty unmounted](docs/screenshots/pane/06-pane-empty-unmounted.png)

Capture status: workflow-triggered; images appear in `docs/screenshots/pane/` after a successful capture run commits them.


## Ubuntu (Linux) app screenshot

Captured from the real Electron window on Ubuntu CI (Xvfb) by the `screenshot-linux` job in `.github/workflows/deep-research-browser-desktop-windows.yml` (run 47766409802: https://github.com/andiekobbietks/opencode-deep-research-browser/actions/runs/47766409802) using `packages/desktop/scripts/screenshot-app.mjs` (`webContents.capturePage`). The PNG below is that run's CI artifact, committed unedited.

7. Ubuntu/Linux — app window at first capture: browser pane takes the full window (New tab + address bar, "Open a page" empty state)
   ![07 linux app default](docs/screenshots/app/01-linux-app-default.png)

Capture fixes measured in CI: run 47723850567 captured the PNG but then hung in `app.close()` until the 30-minute job timeout (script now races close with a 10s timeout). Runs 47733364466–47740469801 showed a blank main area on first boot: the pane registered before the sidecar location finished activating its plugins, the `experimental.browser` RPC answered unavailable, and the pane marked the server permanently unsupported. The pane now treats early `rpc.unavailable` as retryable for 120s (renderer connection reopens with backoff) and auto-open waits for the first attachment state; run 47766409802 captures the pane on first boot, no reload.
## Scenario videos (Ubuntu CI, BDD)

Thirteen executable BDD scenarios (`packages/desktop/scripts/scenarios/browser-pane.feature`) run against the real Electron app on Ubuntu/Xvfb. Each video opens with an intro card, then shows the actions with captions and highlighted targets. Rendered with OpenCV/PIL from live `capturePage` frames; see `packages/desktop/scripts/scenarios/annotate.py`. A standalone presentation page with every video embedded: [presentation.html](presentation.html). Live: https://andiekobbietks.github.io/opencode-deep-research-browser/presentation.html

### 01. First boot opens the browser pane full-window

<video controls width="720" poster="docs/screenshots/scenarios/01-first-boot-opens-the-browser-pane-full-window.png" src="docs/screenshots/scenarios/01-first-boot-opens-the-browser-pane-full-window.webm"></video>

### 02. Navigate to the hello page from the address bar

<video controls width="720" poster="docs/screenshots/scenarios/02-navigate-to-the-hello-page-from-the-address-bar.png" src="docs/screenshots/scenarios/02-navigate-to-the-hello-page-from-the-address-bar.webm"></video>

### 03. The native page view renders the hello page

<video controls width="720" poster="docs/screenshots/scenarios/03-the-native-page-view-renders-the-hello-page.png" src="docs/screenshots/scenarios/03-the-native-page-view-renders-the-hello-page.webm"></video>

### 04. Follow the in-page link to the second page

<video controls width="720" poster="docs/screenshots/scenarios/04-follow-the-in-page-link-to-the-second-page.png" src="docs/screenshots/scenarios/04-follow-the-in-page-link-to-the-second-page.webm"></video>

### 05. Go back to the hello page

<video controls width="720" poster="docs/screenshots/scenarios/05-go-back-to-the-hello-page.png" src="docs/screenshots/scenarios/05-go-back-to-the-hello-page.webm"></video>

### 06. Go forward to the second page

<video controls width="720" poster="docs/screenshots/scenarios/06-go-forward-to-the-second-page.png" src="docs/screenshots/scenarios/06-go-forward-to-the-second-page.webm"></video>

### 07. Reload re-requests the page from the server

<video controls width="720" poster="docs/screenshots/scenarios/07-reload-re-requests-the-page-from-the-server.png" src="docs/screenshots/scenarios/07-reload-re-requests-the-page-from-the-server.webm"></video>

### 08. Open a second tab

<video controls width="720" poster="docs/screenshots/scenarios/08-open-a-second-tab.png" src="docs/screenshots/scenarios/08-open-a-second-tab.webm"></video>

### 09. Navigate the second tab to the hello page

<video controls width="720" poster="docs/screenshots/scenarios/09-navigate-the-second-tab-to-the-hello-page.png" src="docs/screenshots/scenarios/09-navigate-the-second-tab-to-the-hello-page.webm"></video>

### 10. Switch back to the first tab

<video controls width="720" poster="docs/screenshots/scenarios/10-switch-back-to-the-first-tab.png" src="docs/screenshots/scenarios/10-switch-back-to-the-first-tab.webm"></video>

### 11. Zoom in and reset zoom

<video controls width="720" poster="docs/screenshots/scenarios/11-zoom-in-and-reset-zoom.png" src="docs/screenshots/scenarios/11-zoom-in-and-reset-zoom.webm"></video>

### 12. Pick an element on the page

<video controls width="720" poster="docs/screenshots/scenarios/12-pick-an-element-on-the-page.png" src="docs/screenshots/scenarios/12-pick-an-element-on-the-page.webm"></video>

### 13. Close tabs down to the empty state

<video controls width="720" poster="docs/screenshots/scenarios/13-close-tabs-down-to-the-empty-state.png" src="docs/screenshots/scenarios/13-close-tabs-down-to-the-empty-state.webm"></video>
## License

Deep Research additions in this repository are **proprietary, source-available software** (see [LICENSE](LICENSE)): all rights reserved by Andie Kobbie Tech. You may view the source and run unmodified builds locally for personal evaluation only. No one other than Andie Kobbie Tech may commercialise this software or works derived from it \u2014 selling, licensing, sublicensing, or offering it as a product or service requires prior written permission. Portions derived from OpenCode remain under the MIT License \u2014 see [NOTICE](NOTICE) for both texts.
