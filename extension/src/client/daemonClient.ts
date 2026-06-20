import WebSocket from 'ws';

export class DaemonClient {
    private socket: WebSocket | null = null;
    private url: string;
    private reconnectAttempts = 0;
    private maxReconnectDelay = 30000; // Max 30 seconds
    private isClosedIntentionally = false;
    private reconnectTimer: NodeJS.Timeout | null = null;

    constructor(url = 'ws://127.0.0.1:4949/ws/extension') {
        this.url = url;
    }

    public connect() {
        this.isClosedIntentionally = false;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
        }

        console.log(`Connecting to Koko Daemon at ${this.url}...`);
        this.socket = new WebSocket(this.url);

        this.socket.on('open', () => {
            console.log('Successfully connected to Koko Daemon.');
            this.reconnectAttempts = 0;
            this.send('extension_init', { timestamp: Date.now() });
        });

        this.socket.on('close', () => {
            if (!this.isClosedIntentionally) {
                console.log('Koko Daemon socket closed. Attempting reconnect...');
                this.scheduleReconnect();
            }
        });

        this.socket.on('error', (err) => {
            console.error('Koko Daemon connection error:', err.message);
            // Close event is automatically triggered following an error
        });
    }

    public send(type: string, payload: any) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({ type, payload }));
        }
    }

    public disconnect() {
        this.isClosedIntentionally = true;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
        }
        if (this.socket) {
            this.socket.close();
        }
    }

    private scheduleReconnect() {
        if (this.reconnectTimer) { return; }
        
        // Calculate reconnect delay using backoff (starts at 2s, caps at 30s)
        const delay = Math.min(2000 * Math.pow(1.5, this.reconnectAttempts++), this.maxReconnectDelay);
        console.log(`Scheduling reconnect attempt in ${Math.round(delay / 1000)} seconds.`);
        
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
        }, delay);
    }
}
