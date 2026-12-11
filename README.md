# C&C Fight Scene Simulator

A browser-based prototype for staging short 2D fight and shooting scenes and drafting prompts for Google Flow.

## Current prototype

- Choose a hand-to-hand or shooting scene.
- Preview punch, kick, block, dodge, counter, throw, aim, shoot, reload, and cover actions.
- Change character labels, scene duration, and camera framing.
- Drag the two placeholder fighters to reposition them.
- Build a simple shot list and copy a Google Flow prompt.

## Run locally

Open `index.html` in a modern browser. No build step or external dependencies are required.

## Publish with GitHub Pages

1. Open this repository on GitHub.
2. Select **Settings**, then **Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Return to the Pages settings to see the published site URL when deployment finishes.

## Roadmap

1. Improve 2D character rigs and choreography.
2. Add editable scene timing and per-beat character positions.
3. Add a real 3D stage and camera using Three.js.
4. Package a desktop build.

This is an early visual prototype. The fighters are simple CSS placeholders; the app does not yet render full-body 3D models or generate video. The Google Flow feature creates a text prompt for you to paste into Flow.
