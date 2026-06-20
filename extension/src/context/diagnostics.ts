import * as vscode from 'vscode';
import { DaemonClient } from '../client/daemonClient';

export function registerDiagnosticsWatcher(client: DaemonClient): vscode.Disposable {
    return vscode.languages.onDidChangeDiagnostics((event) => {
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor) {
            return;
        }

        const activeUri = activeEditor.document.uri;
        // Check if current modified file diagnostics changed
        const isCurrentFileModified = event.uris.some(
            (uri) => uri.toString() === activeUri.toString()
        );

        if (isCurrentFileModified) {
            const fileDiagnostics = vscode.languages.getDiagnostics(activeUri);
            
            // Extract severity-level errors
            const errors = fileDiagnostics.filter(
                (d) => d.severity === vscode.DiagnosticSeverity.Error
            );

            if (errors.length > 0) {
                // Forward the first diagnostic error to the Koko Daemon
                client.send('diagnostic_error', {
                    message: errors[0].message,
                    source: errors[0].source,
                    line: errors[0].range.start.line
                });
            }
        }
    });
}
