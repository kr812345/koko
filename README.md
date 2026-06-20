# Koko (ExperienceOS) — AI Engineering Companion

Koko is a lightweight, hybrid AI companion designed to help developers build engineering judgment. Koko floats on your screen as a 2D animated avatar, listens to voice prompts (continuous wake-word + push-to-talk), parses your IDE code, and maps your path to seniority via an **Experience Graph**.

## Project Directory Structure

```text
koko/
├── README.md               # Main developer setup guidelines
├── daemon/                 # Python Local Brain Daemon (FastAPI, SQLite, SQLite-Vec)
│   ├── main.py             # WebSocket orchestrator & local HTTP API
│   ├── requirements.txt    # Python dependencies (fastapi, uvicorn, websockets)
│   └── database/           # SQLite Experience Graph schema & migrations
├── extension/              # VS Code Extension (Context Engine)
│   ├── package.json        # Extension configuration
│   └── src/                # Extension source code
└── desktop/                # Tauri Floating Window GUI (Rust + TS Canvas)
    └── README.md           # Instructions to set up Tauri / Rust dependencies
```

## Running the MVP Components

### 1. The Daemon (Local Brain)
Ensure Python 3.12+ is installed, then:
```bash
cd daemon
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
```

### 2. VS Code Extension
```bash
cd extension
npm install
npm run compile # Compiles typescript
# Press F5 in VS Code to launch the Extension Development Host
```

### 3. Tauri Desktop GUI
Make sure Rust and Cargo are installed (see `desktop/README.md` for details):
```bash
cd desktop
npm install
npm run tauri dev
```
# koko
