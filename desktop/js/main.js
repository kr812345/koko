import { WebSocketClient } from './client/wsClient.js';
import { AvatarStateMachine } from './avatar/stateMachine.js';
import { AvatarRenderer } from './avatar/renderer.js';

// Setup elements
const statusBadge = document.getElementById("statusBadge");
const voiceIndicator = document.getElementById("voiceIndicator");
const kokoBubble = document.getElementById("kokoBubble");
const voiceBtn = document.getElementById("voiceBtn");
const mockActionBtn = document.getElementById("mockActionBtn");

// Core modules
const renderer = new AvatarRenderer("kokoCanvas");
const stateMachine = new AvatarStateMachine((state, bubbleText) => {
    statusBadge.textContent = state;
    statusBadge.className = `status-badge ${state.toLowerCase()}`;
    kokoBubble.innerHTML = `"${bubbleText}"`;
});

// Connect to local python daemon WebSocket port
const wsClient = new WebSocketClient("ws://127.0.0.1:4949/ws/avatar", (state, message) => {
    stateMachine.transitionTo(state, message);
});
wsClient.connect();

// Loop and update variables
let time = 0;
let isBlinking = false;
let blinkFrame = 0;
let particles = [];
let voiceActive = false;

function createParticle(x, y, color) {
    return {
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03,
        size: 2 + Math.random() * 3,
        color: color
    };
}

// Unified Update/Animation Loop
function loop() {
    time += 0.05;
    
    // Smooth floating height modifier
    const floatOffset = Math.sin(time) * 8;
    
    // Blink cycle math
    if (!isBlinking && Math.random() < 0.005) {
        isBlinking = true;
        blinkFrame = 0;
    }
    if (isBlinking) {
        blinkFrame += 0.2;
        if (blinkFrame > Math.PI) {
            isBlinking = false;
        }
    }
    
    const cx = renderer.canvas.width / 2;
    const cy = renderer.canvas.height / 2;
    const activeColor = renderer.colors[stateMachine.currentState]?.primary || "#6366f1";

    // Spawning particles for dynamic animations
    if (stateMachine.currentState === "Thinking" && Math.random() < 0.3) {
        particles.push(createParticle(cx + (Math.random() - 0.5) * 40, cy + 30 + floatOffset, activeColor));
    }
    if (stateMachine.currentState === "Celebrating" && Math.random() < 0.5) {
        particles.push(createParticle(cx + (Math.random() - 0.5) * 30, cy + floatOffset, `hsl(${Math.random() * 360}, 80%, 60%)`));
    }

    // Execute drawing layers
    renderer.draw(
        stateMachine.currentState,
        time,
        floatOffset,
        isBlinking,
        blinkFrame,
        particles
    );

    requestAnimationFrame(loop);
}

// User Actions listeners
voiceBtn.addEventListener("click", async () => {
    voiceActive = !voiceActive;
    if (voiceActive) {
        voiceIndicator.textContent = "🎤 Listening";
        voiceIndicator.className = "voice-indicator active";
        stateMachine.transitionTo("Listening");
        
        // Trigger manual voice capture API on the daemon backend
        try {
            const response = await fetch("http://127.0.0.1:4949/api/voice-trigger", { method: "POST" });
            const data = await response.json();
            console.log("PTT Complete:", data.query);
        } catch (err) {
            console.error("Failed to run voice-trigger endpoint:", err);
            setTimeout(() => {
                if (voiceActive) voiceBtn.click(); // Reset state locally on connection error
            }, 1000);
        }
    } else {
        voiceIndicator.textContent = "🎤 Off";
        voiceIndicator.className = "voice-indicator";
        stateMachine.transitionTo("Idle");
    }
});

// Offline visual simulator trigger
const testStates = ["Idle", "Coding", "Concern", "Thinking", "Celebrating"];
let stateIdx = 0;
mockActionBtn.addEventListener("click", () => {
    stateIdx = (stateIdx + 1) % testStates.length;
    stateMachine.transitionTo(testStates[stateIdx]);
});

// Start loop
loop();
