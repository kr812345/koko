export class WebSocketClient {
    constructor(url, onMessageCallback) {
        this.url = url;
        this.onMessageCallback = onMessageCallback;
        this.socket = null;
    }

    connect() {
        console.log(`Connecting to Koko Daemon WS at ${this.url}...`);
        this.socket = new WebSocket(this.url);

        this.socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (data.state && this.onMessageCallback) {
                    this.onMessageCallback(data.state, data.message);
                }
            } catch (err) {
                console.error("Failed to parse websocket frame:", err);
            }
        };

        this.socket.onclose = () => {
            console.log("Koko Daemon GUI channel disconnected. Reconnecting in 5s...");
            setTimeout(() => this.connect(), 5000);
        };

        this.socket.onerror = (err) => {
            console.error("WebSocket connection error:", err);
        };
    }
}
