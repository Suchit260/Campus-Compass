# Campus Compass · NaviCamp

NaviCamp is a mobile-first progressive web app for finding your way from **RVCE Gate 1** to the **CSE & AIML block**. It includes mapped outdoor paths and seven indoor destinations across the ground, first, second, and third floors.

## Features

- Search for rooms by name or code, or browse the interactive floor plans.
- Plan a route using step-free access or a monsoon detour that favours paths marked as sheltered.
- Use the trackpad to zoom around the pointer. Scroll down to zoom in and scroll up to zoom out. Pinch gestures and the on-map controls also work.
- Select **Use GPS** for live outdoor directions and a heading arrow when movement data is available. At the AIML approach, select **Continue indoors** and follow the existing floor plans.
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
2. Use the simulator to walk to the building, cross the entrance, and navigate to the third floor. The simulator switch is under **Route options**.
3. Open **Route options** and enable **Step-free access**, then report **Main lift out of service** in **Live Alerts** to see the help desk fallback. Mark the report resolved to restore the original route.

Indoor plans, pressure, and step counts are simulated. Live GPS needs location permission on HTTPS or localhost. GPS fixes are processed in the browser, and obstacle reports stay on the device. Check posted signs near the AIML entrance. Voice guidance depends on the browser’s available voices.

## Outdoor map data

The bundled RVCE extract in src/data/rvceOutdoor.json contains data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License (ODbL) 1.0. It covers RVCE and nearby roads in Bengaluru, using the campus boundary [way 55685638](https://www.openstreetmap.org/way/55685638). Outdoor routing is limited to connected paths in this extract. The AIML map pin marks the mapped approach near the building.
