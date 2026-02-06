# Starlink Dashboard

A Dashboard for exploring SpaceX Starlink satellites.

Built in one day (spread across a month) as part of a cursus at IMT Atlantique.

# Quick Start

Prerequisites: Node.js ≥ 20. Recommended: pnpm.

```bash
pnpm install
pnpm dev
# then open http://localhost:3000
```

## Features

- 3D Earth map (`@react-three/fiber` + `drei`)
- Interactive collaboration: real-time drawing, camera following, peer-to-peer communication (Trystero)
- Starlink detail page: position, orbit, launch, TLE, metadata
- Dashboard: altitude chart (Chart.js), reactive table (React Table), CRT mode

## Architecture

- **Next.js (app dir)**: main routes in `src/app/page.tsx`, `src/app/map/page.tsx`, `src/app/starlink/[id]/page.tsx`.
  +- **Data & cache**: React Query (`src/api/starlink`)
- **Key components**: `Earth`, `Table`, `Altitude`, `CRT Switch`, `Rocket`, `BrushPainter`, `ConnectedUsers`, `BrushToolbar`.
- **Hooks**: `useTrystero` for peer-to-peer WebRTC connection management.
- **Styling**: Tailwind + retro classes in `globals.css` and `crt.css`.
- **Assets**: textures and visuals in `src/assets/`.

## Limitations / caveats

- API data can be incomplete (null lat/long), so some entries are not plotted.
- API data is also old and not updated.
- 3D performance: be mindful of point density. Selecting the nearest Starlink could be improved by using a QuadTree instead of looping over them.
- Limited accessibility for the 3D scene.

## Collaboration

The 3D map includes real-time collaboration features:

- **Peer-to-peer connection**: Decentralized WebRTC communication via Trystero (no central server)
- **Nickname system**: Each user can choose a display name
- **Connected users list**: Real-time panel showing all connected peers
- **Camera following**: Ability to follow another user's view in real-time
- **Collaborative drawing**: Brush tool to draw on the Earth globe
  - Each user can select their own color
  - Drawings are synchronized in real-time across all users
  - Clear function to reset the canvas
- **Automatic synchronization**: New arrivals automatically receive the current state (nicknames, drawings)

⚠️ **Development note**: React's dev server renders components twice (Strict Mode), which can cause issues with WebRTC connections. For testing collaboration features, it's recommended to use production mode:

```bash
pnpm run build
npx next start
```

Warning :

## ADR (Architecture Decisions)

Decisions are documented in `ADR/`.

## AI Usage

See `ADR/AI Usage.md` for details.

## Screenshots

![Main page of the dashboard.](previews/preview.png)
![3D Earth Visualization.](previews/preview2.png)
![Starlink Details.](previews/preview3.png)
