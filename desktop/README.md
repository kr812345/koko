# Koko Desktop GUI (Tauri Window)

This component contains the floating desktop avatar client built with Tauri (Rust core wrapper + HTML5/CSS/JS frontend).

## Installation Prerequisites

Tauri requires Rust and system dependencies:

### 1. Install Rust & Cargo
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

### 2. Linux System Dependencies
For Ubuntu/Debian based systems:
```bash
sudo apt update
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

## Running the Web Simulation

Before compiling Rust, you can run the mock HTML avatar simulation directly in the browser:
```bash
# Launch a local server or open index.html directly
npx serve .
```

## Initializing Tauri Project

Once Rust is installed:
```bash
# Initialize Tauri structure
npx tauri init
```
Choose `./index.html` as the asset path and `http://localhost:1420` (or local file paths) for development.
