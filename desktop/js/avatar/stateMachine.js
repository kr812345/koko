export class AvatarStateMachine {
    constructor(onStateChangeCallback) {
        this.currentState = "Idle";
        this.onStateChangeCallback = onStateChangeCallback;
        
        this.defaultMessages = {
            Idle: "Quietly observing. Ask me anything or start coding.",
            Coding: "Great flow. Tracking cognitive complexity index...",
            Concern: "Wait, let's analyze this before committing. Do you see the trade-offs here?",
            Thinking: "Running structural simulation. Let's analyze architectural consequences...",
            Celebrating: "Incredible optimization! That refactoring was beautiful.",
            Listening: "Listening... Try speaking: 'Will this scale?' or 'Explain trade-offs'."
        };
    }

    transitionTo(state, message = "") {
        if (!this.defaultMessages[state]) {
            console.error(`Invalid state transition: ${state}`);
            return;
        }

        this.currentState = state;
        const speechBubble = message || this.defaultMessages[state];
        
        if (this.onStateChangeCallback) {
            this.onStateChangeCallback(state, speechBubble);
        }
    }
}
