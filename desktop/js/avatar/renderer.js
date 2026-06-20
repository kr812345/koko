export class AvatarRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext("2d");
        
        this.colors = {
            Idle: { primary: "#6366f1", glow: "rgba(99, 102, 241, 0.4)", core: "#a5b4fc" },
            Coding: { primary: "#10b981", glow: "rgba(16, 185, 129, 0.4)", core: "#6ee7b7" },
            Concern: { primary: "#ef4444", glow: "rgba(239, 68, 68, 0.4)", core: "#fca5a5" },
            Thinking: { primary: "#f59e0b", glow: "rgba(245, 158, 11, 0.4)", core: "#fde047" },
            Celebrating: { primary: "#ec4899", glow: "rgba(236, 72, 153, 0.5)", core: "#fbcfe8" },
            Listening: { primary: "#06b6d4", glow: "rgba(6, 182, 212, 0.4)", core: "#67e8f9" }
        };
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    draw(state, time, floatOffset, isBlinking, blinkFrame, particles) {
        this.clear();
        
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        const theme = this.colors[state] || this.colors.Idle;

        // 1. Outer Glow Aura
        const glowRadius = 70 + Math.sin(time * 2) * 5;
        const radGlow = this.ctx.createRadialGradient(cx, cy + floatOffset, 10, cx, cy + floatOffset, glowRadius);
        radGlow.addColorStop(0, theme.primary);
        radGlow.addColorStop(0.3, theme.primary + "33");
        radGlow.addColorStop(1, "rgba(0,0,0,0)");
        
        this.ctx.beginPath();
        this.ctx.arc(cx, cy + floatOffset, glowRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = radGlow;
        this.ctx.fill();

        // 2. Sound Waveforms if Listening
        if (state === "Listening") {
            this.ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
            this.ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
                const waveScale = 1.0 + i * 0.2 + Math.sin(time * 4 - i) * 0.15;
                this.ctx.beginPath();
                this.ctx.arc(cx, cy + floatOffset, 65 * waveScale, 0, Math.PI * 2);
                this.ctx.stroke();
            }
        }

        // 3. Update and draw particles
        particles.forEach((p, idx) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            if (p.life <= 0) {
                particles.splice(idx, 1);
                return;
            }
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1.0;

        // 4. Main Plasma Body
        this.ctx.shadowColor = theme.primary;
        this.ctx.shadowBlur = 25;
        
        let shapeFactor = 1.0;
        if (state === "Concern") {
            shapeFactor = 1.0 + Math.sin(time * 10) * 0.05;
        } else if (state === "Coding") {
            shapeFactor = 1.05;
        }
        
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy + floatOffset, 50 * shapeFactor, 46, 0, 0, Math.PI * 2);
        
        const radCore = this.ctx.createRadialGradient(cx - 10, cy - 10 + floatOffset, 5, cx, cy + floatOffset, 50);
        radCore.addColorStop(0, "#ffffff");
        radCore.addColorStop(0.4, theme.core);
        radCore.addColorStop(1, theme.primary);
        
        this.ctx.fillStyle = radCore;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        // 5. Cybernetic Eye pupil
        let eyeY = cy + floatOffset - 2;
        let eyeX = cx;
        
        if (state === "Coding") {
            eyeX += Math.sin(time * 0.8) * 12;
        }
        
        let eyeHeight = 12;
        if (isBlinking) {
            eyeHeight = 12 * Math.abs(Math.cos(blinkFrame));
        }
        
        if (eyeHeight > 1.5) {
            this.ctx.fillStyle = "#1e1b4b";
            this.ctx.beginPath();
            this.ctx.ellipse(eyeX, eyeY, 18, eyeHeight, 0, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = theme.core;
            this.ctx.beginPath();
            let pupilRadius = 6 + Math.sin(time * 3) * 1.5;
            if (state === "Concern") pupilRadius = 4;
            this.ctx.arc(eyeX, eyeY, pupilRadius, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.fillStyle = "#ffffff";
            this.ctx.beginPath();
            this.ctx.arc(eyeX - 2, eyeY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            this.ctx.strokeStyle = theme.core;
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(eyeX - 18, eyeY);
            this.ctx.lineTo(eyeX + 18, eyeY);
            this.ctx.stroke();
        }
    }
}
