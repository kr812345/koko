// Canvas and Animation Settings
const canvas = document.getElementById("kokoCanvas");
const ctx = canvas.getContext("2d");

const statusBadge = document.getElementById("statusBadge");
const voiceIndicator = document.getElementById("voiceIndicator");
const kokoTitle = document.getElementById("kokoTitle");
const kokoBubble = document.getElementById("kokoBubble");
const voiceBtn = document.getElementById("voiceBtn");
const mockActionBtn = document.getElementById("mockActionBtn");

// Avatar States: 'Idle', 'Coding', 'Concern', 'Thinking', 'Celebrating', 'Listening'
let currentState = "Idle";
let lastState = "Idle";
let stateTimer = 0;

// Floating and animation properties
let baseScale = 1.0;
let floatOffset = 0;
let time = 0;
let isBlinking = false;
let blinkFrame = 0;
let particles = [];
let voiceActive = false;

// Color schemes per state
const colors = {
    Idle: { primary: "#6366f1", glow: "rgba(99, 102, 241, 0.4)", core: "#a5b4fc" },
    Coding: { primary: "#10b981", glow: "rgba(16, 185, 129, 0.4)", core: "#6ee7b7" },
    Concern: { primary: "#ef4444", glow: "rgba(239, 68, 68, 0.4)", core: "#fca5a5" },
    Thinking: { primary: "#f59e0b", glow: "rgba(245, 158, 11, 0.4)", core: "#fde047" },
    Celebrating: { primary: "#ec4899", glow: "rgba(236, 72, 153, 0.5)", core: "#fbcfe8" },
    Listening: { primary: "#06b6d4", glow: "rgba(6, 182, 212, 0.4)", core: "#67e8f9" }
};

// WebSocket connection to Python local daemon
let ws = null;
function initWebSocket() {
    ws = new WebSocket("ws://127.0.0.1:4949/ws/avatar");
    
    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.state) {
                setAvatarState(data.state, data.message);
            }
        } catch (err) {
            console.error("Failed to parse websocket message:", err);
        }
    };

    ws.onclose = () => {
        console.log("Disconnected from daemon. Trying to reconnect...");
        setTimeout(initWebSocket, 5000);
    };

    ws.onerror = (err) => {
        console.error("WebSocket connection error:", err);
    };
}

// Initial connection attempt
initWebSocket();

// Update UI text and color badges for each state
function setAvatarState(state, text = "") {
    if (!colors[state]) return;
    currentState = state;
    
    statusBadge.textContent = state;
    statusBadge.className = `status-badge ${state.toLowerCase()}`;
    
    if (text) {
        kokoBubble.innerHTML = `"${text}"`;
    } else {
        // Fallback default bubbles
        const defaults = {
            Idle: "Quietly observing. Ask me anything or start coding.",
            Coding: "Great flow. Tracking cognitive complexity index...",
            Concern: "Wait, let's analyze this before committing. Do you see the trade-off here?",
            Thinking: "Running structural simulation. Let's analyze architectural consequences...",
            Celebrating: "Incredible optimization! That refactoring was beautiful.",
            Listening: "Listening... Try speaking: 'Will this scale?' or 'Explain trade-offs'."
        };
        kokoBubble.innerHTML = `"${defaults[state]}"`;
    }
}

// Sparkle particles for Thinking / Celebrating states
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

// Main Render Loop
function render() {
    time += 0.05;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    
    // Physics and float behavior
    floatOffset = Math.sin(time) * 8;
    
    // Handle blinking cycles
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
    
    const theme = colors[currentState] || colors.Idle;
    
    // 1. Draw outer glow aura
    const glowRadius = 70 + Math.sin(time * 2) * 5;
    const radGlow = ctx.createRadialGradient(cx, cy + floatOffset, 10, cx, cy + floatOffset, glowRadius);
    radGlow.addColorStop(0, theme.primary);
    radGlow.addColorStop(0.3, theme.primary + "33");
    radGlow.addColorStop(1, "rgba(0,0,0,0)");
    
    ctx.beginPath();
    ctx.arc(cx, cy + floatOffset, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = radGlow;
    ctx.fill();

    // 2. Draw active sound waveforms if Listening
    if (currentState === "Listening") {
        ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            const waveScale = 1.0 + i * 0.2 + Math.sin(time * 4 - i) * 0.15;
            ctx.beginPath();
            ctx.arc(cx, cy + floatOffset, 65 * waveScale, 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // 3. Draw particles
    if (currentState === "Thinking" && Math.random() < 0.3) {
        particles.push(createParticle(cx + (Math.random() - 0.5) * 40, cy + 30 + floatOffset, theme.primary));
    }
    if (currentState === "Celebrating" && Math.random() < 0.5) {
        particles.push(createParticle(cx + (Math.random() - 0.5) * 30, cy + floatOffset, `hsl(${Math.random() * 360}, 80%, 60%)`));
    }

    particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;
        if (p.life <= 0) {
            particles.splice(idx, 1);
            return;
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // 4. Draw outer plasma orb body
    ctx.shadowColor = theme.primary;
    ctx.shadowBlur = 25;
    
    let shapeFactor = 1.0;
    if (currentState === "Concern") {
        // Slightly flatter/unstable shape
        shapeFactor = 1.0 + Math.sin(time * 10) * 0.05;
    } else if (currentState === "Coding") {
        // Slightly wider/focus shape
        shapeFactor = 1.05;
    }
    
    ctx.beginPath();
    ctx.ellipse(cx, cy + floatOffset, 50 * shapeFactor, 46, 0, 0, Math.PI * 2);
    
    const radCore = ctx.createRadialGradient(cx - 10, cy - 10 + floatOffset, 5, cx, cy + floatOffset, 50);
    radCore.addColorStop(0, "#ffffff");
    radCore.addColorStop(0.4, theme.core);
    radCore.addColorStop(1, theme.primary);
    
    ctx.fillStyle = radCore;
    ctx.fill();
    
    // Clear shadow styling for eyes
    ctx.shadowBlur = 0;

    // 5. Draw the cybernetic eye core
    let eyeY = cy + floatOffset - 2;
    let eyeX = cx;
    
    // Coding state mimics scanning code
    if (currentState === "Coding") {
        eyeX += Math.sin(time * 0.8) * 12;
    }
    
    let eyeHeight = 12;
    if (isBlinking) {
        eyeHeight = 12 * Math.abs(Math.cos(blinkFrame));
    }
    
    if (eyeHeight > 1.5) {
        // Draw main eye black slot
        ctx.fillStyle = "#1e1b4b";
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, 18, eyeHeight, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw inner glowing pupil
        ctx.fillStyle = theme.core;
        ctx.beginPath();
        let pupilRadius = 6 + Math.sin(time * 3) * 1.5;
        if (currentState === "Concern") pupilRadius = 4;
        ctx.arc(eyeX, eyeY, pupilRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupils reflection
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(eyeX - 2, eyeY - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    } else {
        // Simple blinking slot line
        ctx.strokeStyle = theme.core;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(eyeX - 18, eyeY);
        ctx.lineTo(eyeX + 18, eyeY);
        ctx.stroke();
    }

    requestAnimationFrame(render);
}

// Voice Indicator Toggle
voiceBtn.addEventListener("click", () => {
    voiceActive = !voiceActive;
    if (voiceActive) {
        voiceIndicator.textContent = "🎤 Listening";
        voiceIndicator.className = "voice-indicator active";
        setAvatarState("Listening");
    } else {
        voiceIndicator.textContent = "🎤 Off";
        voiceIndicator.className = "voice-indicator";
        setAvatarState("Idle");
    }
});

// Mock state cycler button to display visual animations offline
const statesOrder = ["Idle", "Coding", "Concern", "Thinking", "Celebrating"];
let stateIdx = 0;
mockActionBtn.addEventListener("click", () => {
    stateIdx = (stateIdx + 1) % statesOrder.length;
    setAvatarState(statesOrder[stateIdx]);
});

// Start loop
render();
console.log("Koko Avatar GUI Initialized.");
