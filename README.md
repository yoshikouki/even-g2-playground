# even-g2-playground

An exploration playground for building Even Hub apps for Even G2 smart glasses.

## Overview

This repository is a minimal starter for experimenting with the Even Hub SDK inside the Even App WebView environment. The app is loaded by the Even App on iPhone, then communicates with the glasses through the WebView bridge exposed by `@evenrealities/even_hub_sdk`.

The project includes:

- A Vite + TypeScript frontend entrypoint
- A Bun + Hono backend with a simple health check
- An `app.json` manifest for Even Hub packaging
- A small SDK sample that initializes the bridge, reads device info, creates a text container, and listens for touch-related events

## What is Even G2 / Even Hub SDK?

Even G2 is a smart glasses platform that can render app UI from WebView-hosted web applications. The Even Hub SDK provides a bridge between the web app and the Even App, which then relays commands and events to the glasses. That lets web code:

- read device information
- create and update Even Hub containers
- listen for user interaction events
- communicate with future backend APIs

## Tech Stack

- Bun
- Hono
- Vite
- TypeScript
- `@evenrealities/even_hub_sdk@^0.0.9`

## Setup

```bash
bun install
bun run dev
```

To run the backend in another terminal:

```bash
bun run dev:server
```

## Connect to a Real Device

Package the app with the globally installed `evenhub-cli`, then connect it from the Even App:

```bash
bun run pack
evenhub qr
```

Open the generated QR code from the Even App on iPhone to load the app in WebView and connect it to your Even G2 device.

## Available Scripts

- `bun run dev` - start the Vite frontend dev server
- `bun run dev:server` - start the Hono backend server
- `bun run build` - build the frontend
- `bun run pack` - package the Even Hub app with the globally installed `evenhub-cli`

## License

MIT
