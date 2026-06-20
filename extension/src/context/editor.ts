import * as vscode from 'vscode';
import { DaemonClient } from '../client/daemonClient';

export function registerEditorWatcher(client: DaemonClient): vscode.Disposable[] {
    const disposables: vscode.Disposable[] = [];
    let idleTimer: NodeJS.Timeout | null = null;
    const idleTimeoutMs = 15000; // 15 seconds

    // 1. Text changed listener
    const docChangeDisposable = vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document.uri.scheme !== 'file') {
            return;
        }

        // Throttle and send typing update with buffer contents
        client.send('typing', {
            fileName: event.document.fileName,
            languageId: event.document.languageId,
            content: event.document.getText()
        });

        // Reset idle timer
        if (idleTimer) {
            clearTimeout(idleTimer);
        }
        idleTimer = setTimeout(() => {
            client.send('idle', { lastActiveFile: event.document.fileName });
        }, idleTimeoutMs);
    });

    disposables.push(docChangeDisposable);

    // Return cleanup hook to clear timer
    disposables.push(new vscode.Disposable(() => {
        if (idleTimer) {
            clearTimeout(idleTimer);
        }
    }));

    return disposables;
}
