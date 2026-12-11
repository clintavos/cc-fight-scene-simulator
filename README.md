# C&C Fight Scene Simulator

A browser-based guided scene planner for building short 2D fight and shooting sequences and preparing prompts for Google Flow.

## Guided workflow

1. **Setup:** Choose hand-to-hand or shooting action, name the characters, describe the setting, and choose a visual style.
2. **Choreography:** Add action beats in order, select a camera angle for each beat, and reorder or remove beats.
3. **Preview:** Play the action beats sequentially on the simple 2D placeholder stage and set a total clip duration from 5–15 seconds.
4. **Flow prompt:** Review and copy a continuity-focused text prompt to paste into Google Flow.

## Run locally

Open `index.html` in a modern browser. No build step or external dependencies are required.

## Publish with GitHub Pages

This project is published from the repository root on the `main` branch. GitHub Pages automatically rebuilds when changes are pushed to the branch.

## Important limitations

- The stage is a simple 2D placeholder preview, not a full character animation system or editable 3D environment.
- The app does not generate or export video files.
- The Flow prompt is text guidance that the user copies into Google Flow. Video generation happens in Flow.
- Character names and the setting are prompt inputs; detailed visual character references should also be supplied in the video-generation tool for stronger consistency.

## Roadmap

1. Improve 2D character rigs, movement, and action reactions.
2. Add per-beat character positioning and more precise timing.
3. Add a real 3D stage, characters, and cameras using Three.js.
4. Explore video export and direct video-generation integrations.
5. Package a desktop build.
