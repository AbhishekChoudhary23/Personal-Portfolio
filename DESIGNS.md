# Design history

The live site (`master`) runs **v6 Motion**. Every earlier design is saved as a git tag, so any of them can be previewed or put back later. Each tag also carries its own description: run `git tag -n20 "design-*"`, or open the tag on GitHub.

| Version | Tag | Built | In one line |
| --- | --- | --- | --- |
| **v6 Motion** (live) | `design-v6-motion` | Dec 2026 | Scroll-driven motion: a nested zoom "dive" through the AWS estate and a WORK portal. No 3D. |
| v5 Prism | `design-v5-prism` | Dec 2026 | Violet, cyan and coral glass over film grain, realistic interactive 3D models. |
| v4 Harbor glass | `design-v4-harbor-glass` | Dec 2026 | Frosted glass on deep navy, with an interactive SRE playground. |
| v3 SRE + 3D | `design-v3-sre-3d` | Nov 2026 | v2 plus a cursor-lit grid, the SRE logo and 3D ops models. |
| v2 Modern UI | `design-v2-modern-ui` | Nov 2026 | Dark terminal look with a mint accent; code restructured. |
| v1 Original | `design-v1-original` | 2024 – Jun 2026 | The first portfolio: starfield, 3D Earth and a neon-green accent. |

## v6 Motion (live)

- **Tag** `design-v6-motion`, commit `5a43561`, built on branch `motion-redesign-2026-12`.
- **Look:** "Runbook" palette. Dark: navy `#0c1220` with a periwinkle accent `#7d9bff`. Light: `#f2f4f7` with blue `#2e5bff`. Fonts: Schibsted Grotesk and JetBrains Mono.
- **Dive:** six nested scenes (AWS org, prod account, EKS cluster, worker node, pod, whoami). Scrolling zooms and rolls the camera into a framed tile until the next scene fills the screen. A HUD shows the breadcrumb path, a depth meter and a zoom readout.
- **WORK portal:** the screen fills with a slab that has WORK cut out of it. Scrolling flies through the O into the projects.
- **Also:** rolling-digit stats, hero letters that lift off on scroll, Lenis smooth scrolling, and a static fallback for reduced motion.

## v5 Prism

- **Tag** `design-v5-prism`, commit `48d081c`, built on branch `glass-redesign-2026-12`.
- **Look:** violet, cyan and coral glass over film grain, with a floating pill navbar. The logo and favicon were redrawn in this palette.
- **3D models:** a server rack, a pod cluster and a build pipeline, with studio reflections and contact shadows. Drag to rotate, click server drawers, crash pods and fail builds.
- **Skills:** always-open cards that boot up on scroll, a scroll-linked rail and a sticky "components online" board.

## v4 Harbor glass

- **Tag** `design-v4-harbor-glass`, commit `65e8d42`, built on branch `glass-redesign-2026-12`.
- **Look:** frosted-glass panels over teal, Kubernetes-blue and container-orange glows on deep navy `#06182a`. Fonts: Bricolage Grotesque, Geist and Geist Mono.
- **Playground:** three live demos. Containerize and ship (Dockerfile to image to registry to pods), a self-healing cluster (crash pods, drain nodes, traffic spike) and a rolling deploy that rolls back a bad build.
- **Also:** a Ctrl/Cmd+K command palette, an on-call hero card with metrics, and a light/dark toggle.

## v3 SRE + 3D

- **Tag** `design-v3-sre-3d`, commit `a6f1b33`, built on branches `cursor-fx-logo-2026-11` and `sre-logo-3d-2026-11`. This is what was live before v6.
- **Look:** the v2 mint theme, with a grid that lights up around the cursor and ripples on click, and a new SRE logo.
- **Operations section:** three 3D models (a server rack with status lights, a pod cluster and a build pipeline), built with react-three-fiber.

## v2 Modern UI

- **Tag** `design-v2-modern-ui`, commit `8fcc820`, built on branches `restructure-2026-11` and `ui-redesign-2026-11` (merged in PR #5).
- **Look:** near-black `#06080c` with a mint accent `#34e3a0`. Fonts: Space Grotesk, Inter and JetBrains Mono.
- **Also:** the code was restructured into data files and shared components, content was synced with the resume, and EmailJS sends mail directly.

## v1 Original

- **Tag** `design-v1-original`, commit `f5e94ab`, the last state before the November 2026 restructure.
- **Look:** dark `#090917` with a neon-green accent (magenta in light mode). Fonts: Poppins and Montserrat.
- **Also:** an animated hero background, a 3D starfield and a 3D Earth. All content lived in one `constants.js` file.

## Not saved: Status page (Dec 2026)

A status-page design was built on Dec 6, 2026: a green "All systems operational" banner, a 90-bar "career uptime" strip and IBM Plex fonts. It was never committed. The same day it was reworked into v4 Harbor glass before the first commit, so it cannot be restored. The branch `status-page-redesign-2026-12` has no commits of its own and only points at v3.

## Preview a design on your machine

This does not change the live site.

```powershell
git fetch --tags
git switch --detach design-v4-harbor-glass
npm install
npm start
```

To come back: `git switch master`, then `npm install` again, because the designs use different packages.

## Put an older design live

Render deploys whatever is on `master`. To make an older design live without rewriting history, copy its files onto `master` as a new commit:

```powershell
git switch master
git restore --source=design-v4-harbor-glass --staged --worktree -- . ':!DESIGNS.md' ':!README.md'
git commit -m "Switch live site to design v4 (Harbor glass)"
git push origin master
```

`git restore` makes every tracked file match the tag, including deleting files that the tag does not have. This file and the README are kept. `.env` is not tracked, so it stays, and every design reads the same EmailJS variables. To go back, run `git revert` on that commit and push.

v6 builds with Vite. v1 to v5 build with Create React App (`react-scripts`), which is deprecated: putting one of them live brings back its `npm audit` warnings and its public source maps.

## Adding the next design

Build it on its own branch, merge it to `master`, then tag it with a description and add a row above:

```powershell
git tag -a design-v7-name -m "v7 Name" -m "What it looks like and what is new."
git push origin design-v7-name
```
