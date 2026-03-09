# Tropical Arcade Racer

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Main menu screen with tropical theme (palm trees, sunset colors), Campaign and Settings buttons
- Campaign mode: 3D low poly tropical race track with gentle swirls, smooth corners, elevation changes
- Car controller: accelerate, brake, steer with arcade-style physics
- Camera following behind car (third-person)
- HUD: speedometer, lap counter (3 laps), race timer, finish line detection, "Race Complete!" overlay
- Settings screen: keybind customization (Accelerate/Brake/Left/Right), audio sliders (Master/Music/SFX), graphics quality dropdown (Low/Medium/High), Back button
- Settings persistence to localStorage

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan

### Backend
- Minimal Motoko backend (project scaffold). No persistent game state needed for base version — all state is local.

### Frontend
- React Three Fiber (R3F) canvas for 3D rendering
- Three.js geometry for low poly track, palm trees, ocean, sand, sky gradient
- Custom car physics: velocity, steering angle, friction — arcade feel (no cannon.js needed for simple driving)
- Track defined as a series of bezier curve waypoints forming a closed loop with elevation changes
- Collision kept simple: car stays on track via waypoint-based constraint or invisible wall mesh
- Lap detection via finish line trigger zone
- Settings stored in localStorage; loaded at startup
- Keybind remapping UI with click-to-capture input
- Audio context for engine sounds and background music (Web Audio API)
- Low poly art: flat shading (THREE.MeshLambertMaterial or MeshBasicMaterial), vertex colors
- Performance: instance palm trees, minimal lights (1 directional + ambient), draw call budgeting
- UI overlay (React DOM) for HUD, menus layered over R3F canvas

### Screens
1. MainMenu — animated tropical scene, Campaign / Settings buttons
2. Game — R3F canvas + HUD overlay
3. Settings — sliders, dropdowns, keybind capture, Back button
