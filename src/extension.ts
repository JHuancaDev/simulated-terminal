import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';


let panel: vscode.WebviewPanel | undefined;

export function activate(context: vscode.ExtensionContext) {

	// 🟢 Comando 1: escribir en la terminal
	context.subscriptions.push(
		vscode.commands.registerCommand('myextension.writeTerminal', async () => {

			if (!panel) {
				panel = vscode.window.createWebviewPanel(
					'terminalWebview',
					'Terminal Simulada',
					vscode.ViewColumn.One,
					{
						enableScripts: true,
						localResourceRoots: [
							vscode.Uri.joinPath(context.extensionUri, 'media')
						]
					}
				);

				panel.webview.html = getHtml(panel.webview, context);

				// 📥 Recibir mensajes desde la Webview
				panel.webview.onDidReceiveMessage(message => {
					const workspace = vscode.workspace.workspaceFolders?.[0];

					if (message.type === 'saveCast') {
						if (!workspace) {
							vscode.window.showErrorMessage('No hay un proyecto abierto');
							return;
						}

						const recordingsDir = path.join(
							workspace.uri.fsPath,
							'media',
							'recordings'
						);

						if (!fs.existsSync(recordingsDir)) {
							fs.mkdirSync(recordingsDir, { recursive: true });
						}

						const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

						const castPath = path.join(
							recordingsDir,
							`terminal-${timestamp}.cast`
						);

						fs.writeFileSync(castPath, message.data, 'utf8');

						convertCastToWebm(castPath);
					}


				});

				panel.onDidDispose(() => {
					panel = undefined;
				});
			}

			const input = await vscode.window.showInputBox({
				prompt: 'Ingresa un comando'
			});

			if (!input || !panel) return;

			panel.webview.postMessage({
				type: 'userInput',
				value: input
			});
		})
	);

	// 🟢 Comando 2: exportar grabación
	context.subscriptions.push(
		vscode.commands.registerCommand('myextension.exportCast', () => {

			if (!panel) {
				vscode.window.showWarningMessage('La terminal no está abierta');
				return;
			}

			panel.webview.postMessage({
				type: 'exportCast'
			});
		})
	);
}

function getHtml(webview: vscode.Webview, context: vscode.ExtensionContext): string {

	const cssUri = webview.asWebviewUri(
		vscode.Uri.joinPath(context.extensionUri, 'media', 'styles.css')
	);

	const jsUri = webview.asWebviewUri(
		vscode.Uri.joinPath(context.extensionUri, 'media', 'script.js')
	);

	return `
	<!DOCTYPE html>
	<html lang="en">
	<head>
		<meta charset="UTF-8">
		<link rel="stylesheet" href="${cssUri}">
	</head>
	<body>
		<div id="terminal"></div>
		<script src="${jsUri}"></script>
	</body>
	</html>
	`;
}

function convertCastToWebm(castPath: string) {
	const webmPath = castPath.replace('.cast', '.webm');

	const command = `agg "${castPath}" "${webmPath}"`;

	exec(command, (error, stdout, stderr) => {
		if (error) {
			vscode.window.showErrorMessage(
				`Error al convertir a WEBM:\n${stderr || error.message}`
			);
			return;
		}

		vscode.window.showInformationMessage(
			`WEBM generado: ${path.basename(webmPath)}`
		);
	});
}



export function deactivate() { }
