# Campus Compass · NaviCamp

NaviCamp is a mobile-first progressive web app for finding your way from **RVCE Gate 1** to the **CSE & AIML block**. It includes schematic outdoor paths and seven indoor destinations across the ground, first, second, and third floors.

## Features

- Search for rooms by name or code, or browse the interactive floor plans.
- Plan a route using step-free access or a monsoon detour that favours sheltered walkways.
- Report obstacles on this device and see routes recalculate. If the lift is unavailable, step-free routes can fall back to the ground-floor help desk.
- Follow a simulated walkthrough from the gate to your room, or advance through the directions manually.
- Use maps, room search, and routing offline after the app has cached its files.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open the address printed by Vite.

## Build and test offline mode

```sh
npm run build
npm run preview
```

Open the preview and wait until the header says **Offline ready**. Then disconnect from the network and reload to check the cached app. For deployment, serve the contents of `dist/` from an HTTPS static host.

## Try the demo

1. Keep **Main Gate (Gate 1)** as the starting point and choose **CS-301**.
2. Use **Demo simulator** to walk to the building, cross the entrance, and navigate to the third floor.
3. Enable **Step-free access**, then report **Main lift out of service** in **Live Alerts** to see the help desk fallback. Mark the report resolved to restore the original route.

The maps and distances are schematic. Position, pressure, and step counts are simulated. Obstacle reports stay in the browser that created them. Voice guidance depends on the browser’s available voices.
