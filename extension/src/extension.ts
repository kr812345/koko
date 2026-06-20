import * as vscode from 'vscode';
import WebSocket from 'ws';

let socket: WebSocket | null = null;
let reconnectTimer: NodeJS.Timeout | null = null;
let idleTimer: NodeJS.Timeout | null = null;

export function activate(context: vscode.ExtensionContext) {
    console.log('Koko Context Engine Extension Activated.');

    connectToDaemon();

    // Event 1: Monitor document change (Typing / Edit buffer)
    const onDocChange = vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document.uri.scheme !== 'file') {
            return;
        }
        sendEvent('typing', {
            fileName: event.document.fileName,
            languageId: event.document.languageId
        });

        // Throttle idle state detection
        if (idleTimer) {
            clearTimeout(idleTimer);
        }
        idleTimer = setTimeout(() => {
            sendEvent('idle', {});
        }, 15000);
    });

    // Event 2: Monitor Diagnostics (Lint errors, compiler warnings)
    const onDiagnosticsChange = vscode.languages.onDidChangeDiagnostics((event) => {
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor) { return; }
        
        const activeUri = activeEditor.document.uri;
        if (event.uris.some(uri => uri.toString() === activeUri.toString())) {
            const diagnostics = vscode.languages.getDiagnostics(activeUri);
            const errors = diagnostics.filter(d => d.severity === vscode.DiagnosticSeverity.Error);
            if (errors.length > 0) {
                sendEvent('diagnostic_error', {
                    message: errors[0].message,
                    source: errors[0].source,
                    code: errors[0].code
                });
            }
        }
    });

    // Register Command 1: Explain Code
    const explainCmd = vscode.commands.registerCommand('koko.explainCode', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const selection = editor.document.getText(editor.selection);
            sendEvent('command_triggered', {
                command: 'explainCode',
                selection: selection || editor.document.getText()
            });
            vscode.window.showInformationMessage('Sent code fragment to Koko for trade-off evaluation.');
        }
    });

    // Register Command 2: Scale Simulator Trigger
    const scaleCmd = vscode.commands.registerCommand('koko.willItScale', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const selection = editor.document.getText(editor.selection);
            sendEvent('command_triggered', {
                command: 'willItScale',
                selection: selection || editor.document.getText()
            });
            vscode.window.showInformationMessage('Triggered Koko Scalability Simulator.');
        }
    });

    context.subscriptions.push(onDocChange, onDiagnosticsChange, explainCmd, scaleCmd);
}

function connectToDaemon() {
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
    }

    socket = new WebSocket('ws://127.0.0.1:4949/ws/extension');

    socket.on('open', () => {
        console.log('Connected to Koko Daemon');
        sendEvent('extension_init', { version: '0.1.0' });
    });

    socket.on('close', () => {
        console.log('Koko Daemon connection closed. Reconnecting in 5 seconds...');
        scheduleReconnect();
    });

    socket.on('error', (err) => {
        console.error('Koko Daemon socket error: ', err.message);
        scheduleReconnect();
    });
}

function scheduleReconnect() {
    if (!reconnectTimer) {
        reconnectTimer = setTimeout(() => {
            reconnectTimer = null;
            connectToDaemon();
        }, 5000);
    }
}

function sendEvent(type: string, payload: any) {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type, payload }));
    }
}

export function deactivate() {
    if (socket) {
        socket.close();
    }
    if (reconnectTimer) {
        clearTimeout(reconnectTimer);
    }
    if (idleTimer) {
        clearTimeout(idleTimer);
    }
}
