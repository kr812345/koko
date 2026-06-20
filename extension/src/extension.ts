import * as vscode from 'vscode';
import { DaemonClient } from './client/daemonClient';
import { registerEditorWatcher } from './context/editor';
import { registerDiagnosticsWatcher } from './context/diagnostics';

const daemonClient = new DaemonClient();

export function activate(context: vscode.ExtensionContext) {
    console.log('Koko Context Engine Activated.');

    // 1. Initialize WebSocket Connection
    daemonClient.connect();

    // 2. Register context watchers
    const editorDisposables = registerEditorWatcher(daemonClient);
    const diagnosticsDisposable = registerDiagnosticsWatcher(daemonClient);
    context.subscriptions.push(...editorDisposables, diagnosticsDisposable);

    // 3. Register user commands
    const explainCmd = vscode.commands.registerCommand('koko.explainCode', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const selection = editor.document.getText(editor.selection);
            daemonClient.send('command_triggered', {
                command: 'explainCode',
                selection: selection || editor.document.getText()
            });
            vscode.window.showInformationMessage('Sent code fragment to Koko for trade-off evaluation.');
        }
    });

    const scaleCmd = vscode.commands.registerCommand('koko.willItScale', () => {
        const editor = vscode.window.activeTextEditor;
        if (editor) {
            const selection = editor.document.getText(editor.selection);
            daemonClient.send('command_triggered', {
                command: 'willItScale',
                selection: selection || editor.document.getText()
            });
            vscode.window.showInformationMessage('Sent architecture context to Koko Scale Simulator.');
        }
    });

    context.subscriptions.push(explainCmd, scaleCmd);
}

export function deactivate() {
    console.log('Deactivating Koko Context Engine.');
    daemonClient.disconnect();
}
