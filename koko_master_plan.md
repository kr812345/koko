# Koko (ExperienceOS) — Master Planning & System Architecture

This document serves as the master blueprint for building **Koko**, the AI Engineering Companion designed to compress five years of software engineering experience into one. Koko is not a code generator; it is a persistent senior engineer that guides junior to mid-level developers toward engineering wisdom.

---

## 1. System Topology & Architecture

To satisfy the core principles of **low performance overhead**, **privacy first**, and **unobtrusive persistence**, Koko is structured as a decentralized three-tier system:

```mermaid
graph TD
    subgraph Client Environment
        VSCode[VS Code Extension] -- Port: 4949 / JSON-RPC over WebSockets --> Core[Koko Daemon / Local Host]
        Terminal[Koko CLI wrapper] -- Event stream --> Core
        AvatarUI[Tauri Floating Avatar GUI] -- UI State/IPC --> Core
    end

    subgraph Koko Local Brain
        Core --> DB[(Local SQLite + Vector Store)]
        Core --> GraphEngine[Experience Graph Engine]
        GraphEngine --> DB
        Core --> AudioEngine[Local Voice System / VAD]
    end

    subgraph External Services
        Core -- Secure TLS / HTTPS --> LLM[LLM Orchestration Layer]
        Core -- Metrics & Weekly Analytics --> Analytics[Reporting Engine]
    end
```

### Components
1. **Koko Desktop GUI (The Avatar)**: A lightweight, floating, borderless desktop window that runs a 2D canvas-based or sprite-sheet-based animation system.
2. **VS Code Extension (The Context Engine)**: Observes editor events (file open, cursor changes, active typing speed, terminal diagnostics, compilation errors, and Git diffs) and pushes them to the local daemon.
3. **Koko Daemon (Local Brain)**: The orchestrator. Hosts the WebSocket server, processes local project structure, stores the Experience Graph, detects patterns, and interfaces with the LLM API.

---

## 2. Approved Tech Stack & System Configuration

Following the design alignment, the system configuration is finalized as follows:

| Component / Tier | Technology Selection | Rationale / Configuration |
| :--- | :--- | :--- |
| **Desktop GUI** | **Tauri (Rust backend + HTML5/CSS/TypeScript Canvas)** | **Selected for maximum performance on low-end devices.** Memory footprint kept to < 40MB. Integrates borderless transparent windowing and global keyboard hooks. |
| **VS Code Context** | **TypeScript + VS Code Extension API** | Monitering editor events, active buffers, cursor positioning, diagnostics, and terminal actions. |
| **Local Daemon** | **Python (FastAPI + SQLite)** | Manages local orchestrations. Runs the local parser (Tree-sitter), local vector embeddings, and audio VAD processing loop. |
| **AI Model Layer** | **Hybrid AI Architecture** | Local processing tracks code complexity and graph metadata. Complex reasoning (such as architecture modeling, security path simulations, and scalability simulators) is offloaded to remote API endpoints (e.g., Gemini/OpenAI) via secure TLS. |
| **Voice Activation** | **Dual Activation Mode** | Integrates **both** a continuous local background Wake-Word detector ("Hey Koko") using low-latency VAD (Silero VAD) **and** a global system-wide/IDE keyboard hotkey for manual Push-to-Talk (PTT) override. |

---

## 3. The Experience Graph Database Schema

The core differentiator of Koko is its **long-term engineering memory**. Instead of simple conversational history, Koko maps the developer's journey into an **Experience Graph**. 

Below is the conceptual entity-relationship mapping for SQLite:

```mermaid
erDiagram
    DEVELOPER ||--o{ PROJECT : "works_on"
    PROJECT ||--o{ SESSION : "has"
    SESSION ||--o{ ENGINEERING_EVENT : "logs"
    ENGINEERING_EVENT ||--o| CODE_SNIPPET : "analyzes"
    ENGINEERING_EVENT ||--o| SYSTEM_DIAGNOSTIC : "captures"
    ENGINEERING_EVENT ||--o{ EXPERIENCE_LESSON : "generates"
    EXPERIENCE_LESSON ||--o{ GRAPH_PATTERN : "maps_to"
```

### Schema Definitions

#### 1. `experience_lessons`
Stores distilled engineering judgments generated from reflections.
```sql
CREATE TABLE experience_lessons (
    id TEXT PRIMARY KEY,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    project_id TEXT,
    context_snippet_id TEXT,
    problem_statement TEXT NOT NULL,
    decision_made TEXT NOT NULL,
    alternative_decisions TEXT, -- JSON Array of alternative designs
    trade_offs TEXT,            -- Markdown mapping: pros/cons
    future_consequences TEXT,   -- Maintenance, performance, scaling bottlenecks
    concept_tags TEXT,          -- JSON Array: ["Concurrency", "SQL-Injection"]
    difficulty_level INTEGER,   -- 1 (Beginner) to 5 (System Architect)
    repetition_count INTEGER DEFAULT 1,
    FOREIGN KEY(project_id) REFERENCES projects(id)
);
```

#### 2. `learning_preferences`
Tracks what teaching methodologies click best with the developer.
```sql
CREATE TABLE learning_preferences (
    developer_id TEXT PRIMARY KEY,
    preferred_complexity TEXT, -- "Explain like I'm 5", "Deep-Dive", "Socratic"
    frequently_repeated_concepts TEXT, -- JSON mapping of weights per concept
    last_reflection_date DATE
);
```

---

## 4. Koko Avatar State Machine

The avatar must feel alive and react to events without breaking flow. 

```mermaid
stateDiagram-v2
    [*] --> Sleeping : OS Starts / No IDE Open
    Sleeping --> Idle : IDE Opened / User Active
    
    state Idle {
        [*] --> Blinking
        Blinking --> LookingLeft
        LookingLeft --> LookingRight
        LookingRight --> Blinking
    }
    
    Idle --> Coding : User typing rapidly in IDE
    Coding --> Idle : Keystrokes stop for > 15s
    
    Idle --> Reading : Active scrolling / code highlight
    Reading --> Thinking : Highlighting complex block / Diagnostic found
    
    Thinking --> Teaching : Triggered explanation (Visual or Voice)
    Teaching --> Celebrating : Compilation error fixed / optimization validated
    Teaching --> Concern : High complexity / security flaw detected
    
    Concern --> Idle : Developer fixes issue / acknowledges
    Celebrating --> Idle : Timeout (3s)
    
    Idle --> Listening : "Hey Koko" / Microphone active
    Listening --> Thinking : Voice input finished
    
    Idle --> Sleeping : IDE closed / Screen Locked
```

### Event-Driven Triggers
* **Good abstraction (e.g. decoupling massive class)**: Trigger `Celebrating` (`🎉 "Nice separation of concerns."`).
* **High complexity index (cognitive complexity > 15 in method)**: Trigger `Concern` (`🤔 "Can we simplify this together?"`).
* **Secrets committed (RegEx match on Git Staging)**: Trigger `Panic / Concern` (`😱 "Let's fix this before Git remembers."`).
* **Successful optimization (reduced query latency)**: Trigger `Celebrating` (`🎉 "That saved unnecessary database calls."`).

---

## 5. MVP Feature Specifications (First 90 Days)

### Phase 1: Core Lifecycle & IPC (Days 1–30)
* **Goal**: Establish the communication loop between the IDE and the floating Desktop avatar.
* **Deliverables**:
  * Floating transparent Tauri desktop window displaying Koko's idle/coding sprite states.
  * VS Code Extension that monitors text buffers, terminal outputs, and file directories.
  * Local daemon implementing a JSON-RPC over WebSocket server to route messages.

### Phase 2: Context Engine & Basic Graph (Days 31–45)
* **Goal**: Build the context aggregator and seed the Experience Graph database.
* **Deliverables**:
  * AST parser integration (Tree-sitter) to gauge method size and cognitive complexity.
  * SQLite schema migration + vector database setup.
  * Directory structural analyzer (API routes, schemas, README parsing).

### Phase 3: Judgment Engine & Mentorship (Days 46–60)
* **Goal**: Create Koko's cognitive ability to explain trade-offs and code reasoning.
* **Deliverables**:
  * Prompt templates mapping codebase context to LLMs targeting **"Why"** rather than **"How"**.
  * Scalability Simulator rules mapping data structure choices to theoretical usage patterns (100 vs. 100k users).
  * Security/Performance lint rule interpreter that triggers Koko's animated state transition on detection.

### Phase 4: Voice & Active Interaction (Days 61–75)
* **Goal**: Enable voice command routing and natural speech.
* **Deliverables**:
  * Local Voice Activity Detection (VAD) listening pipeline.
  * Integration of speech-to-text (Whisper API) and text-to-speech (ElevenLabs or local model).
  * Implementation of core conversation intents: `"Will this scale?"`, `"What's the trade-off here?"`.

### Phase 5: Reflection Engine & Weekly Analytics (Days 76–90)
* **Goal**: Close the learning loop with daily check-ins and weekly progression scores.
* **Deliverables**:
  * Automated Daily Reflection trigger (prompts user for 1 minute when IDE closes for the day).
  * Weekly growth score visualization dashboard displayed directly within the desktop UI or via a VS Code webview.
  * End-to-end testing, memory optimization, and beta package builds.

---

## 6. Strategic Risk Assessment & Mitigations

> [!WARNING]
> **Risk 1: Developer Distraction (The "Clippy" Effect)**
> * *Issue*: Constant avatar animations or text popups will irritate developers, leading to uninstallation.
> * *Mitigation*: Implement a strict *cooldown gate* (maximum 1 proactive intervention every 30 minutes unless a critical issue like security/secrets leakage is found). Keep animations slow, subtle, and peripheral.

> [!IMPORTANT]
> **Risk 2: Code Privacy & Security**
> * *Issue*: Sending entire proprietary repositories to commercial LLM models violates corporate policies.
> * *Mitigation*: Keep AST parsing, complexity calculation, and pattern matching 100% local. Send only isolated code context snippets and summarized system designs to LLM API endpoints. Allow configuration of local models (e.g. Llama 3 via Ollama) for enterprise deployments.

> [!TIP]
> **Risk 3: Latency in Voice Interaction**
> * *Issue*: A lag of > 1.5 seconds from speaking to response breaks the illusion of a live mentor.
> * *Mitigation*: Stream voice tokens dynamically. Start playing audio responses while the LLM is still generating subsequent sentences. Use local audio caching for recurring phrases (e.g., "Looking into it...", "Let me check...").

---

## 7. Modular Production File Hierarchy

To ensure code maintainability, clean separation of concerns, testability, and horizontal scalability, we organize the project directories as follows:

### 7.1 Local Daemon (Python Core Brain)
Structured around the repository pattern and clean separation between API routers, background services, and storage repositories:
* `daemon/app/config.py`: Loads environment variables, configurations, paths, and API keys.
* `daemon/app/database/db.py`: Establishes the thread-safe connection to the SQLite instance.
* `daemon/app/database/models.py`: Structural definitions representing database entities.
* `daemon/app/database/repository.py`: CRUD operations executing specific Experience Graph logs and updates.
* `daemon/app/services/complexity.py`: Evaluates method size and AST-based complexity.
* `daemon/app/services/hybrid_llm.py`: Interfaces with Gemini/OpenAI API endpoints with customized prompts.
* `daemon/app/services/voice.py`: Manages the background audio recording thread and local voice activity threshold.
* `daemon/app/api/websockets.py`: Houses WebSocket routers that coordinate events from the extension to the avatar client.
* `daemon/app/api/endpoints.py`: Standard REST API endpoints (reflection, analytics).
* `daemon/main.py`: Main app instance runner using `uvicorn`.

### 7.2 VS Code Extension (TypeScript Context Engine)
Follows modular listener interfaces:
* `extension/src/client/daemonClient.ts`: Core WebSocket client managing binary and text messaging with auto-reconnection.
* `extension/src/context/editor.ts`: Detects text changes, scrolling speed, and active user keystrokes.
* `extension/src/context/diagnostics.ts`: Listens to warning/error signals from IDE compiler extensions.
* `extension/src/context/git.ts`: Watches repository diff buffers and committed code markers.
* `extension/src/commands/explain.ts`: Implementation of the explain trade-offs action.
* `extension/src/commands/scale.ts`: Implementation of the scalability simulation action.
* `extension/src/extension.ts`: Main activation/deactivation hooks.

### 7.3 Desktop Avatar (Tauri Web Frontend)
Separates the Canvas animation state machines from standard client interface hooks:
* `desktop/index.html`: Base view layer.
* `desktop/index.css`: Global styling design tokens.
* `desktop/js/client/wsClient.js`: Communicates directly with daemon avatar websocket port.
* `desktop/js/avatar/stateMachine.js`: Tracks transitions and active visual moods (Idle, Coding, Concern).
* `desktop/js/avatar/renderer.js`: Redraws canvas layers including vector graphics and particle parameters.
* `desktop/js/avatar/particles.js`: Physics update logic for particle bursts.
* `desktop/js/main.js`: Core entry coordinator.
