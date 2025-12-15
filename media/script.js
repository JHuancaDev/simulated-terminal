const terminal = document.getElementById('terminal');

const castHeader = {
	version: 2,
	width: 80,
	height: 24,
	timestamp: Math.floor(Date.now() / 1000),
	env: {
		TERM: "xterm-256color"
	}
};

const castEvents = [];

let startTime = performance.now();

function record(text) {
	const time = (performance.now() - startTime) / 1000;
	castEvents.push([time, "o", text + "\r\n"]);
}

// Textos predeterminados
const responses = [
	{
		key: 'git clone',
		lines: [
			'Cloning into prueba-tecnica-efact...',
			'remote: Enumerating objects: 67, done.',
			'remote: Counting objects: 100% (67/67), done.',
			'remote: Compressing objects: 100% (58/58), done.',
			'remote: Total 67 (delta 5), reused 67 (delta 5), pack-reused 0 (from 0)',
			'Receiving objects: 100% (67/67), 322.79 KiB | 980.00 KiB/s, done.',
			'Resolving deltas: 100% (5/5), done.',
			'',
		]
	},
	{
		key: 'npm install',
		lines: [
			'npm warn deprecated inflight@1.0.6: This module is not supported, and leaks memory. Do not use it. Check out lru-cache if you want a good and tested way to coalesce async requests by a key value, which is much more comprehensive and powerful.',
			'npm warn deprecated rimraf@3.0.2: Rimraf versions prior to v4 are no longer supported',
			'npm warn deprecated glob@7.2.3: Glob versions prior to v9 are no longer supported',
			'',
			'added 584 packages, and audited 585 packages in 7s',
			'108 packages are looking for funding',
			'ㅤrun `npm fund` for details',
			'found 0 vulnerabilities',
			''
		]
	},
	{
		key: 'ng serve',
		lines: [
			'Initial chunk filesㅤㅤ| Namesㅤㅤㅤㅤㅤㅤ |ㅤRaw size',
			'main.jsㅤㅤㅤㅤㅤㅤㅤㅤ | mainㅤㅤㅤㅤㅤㅤㅤ|ㅤ48.69 kBㅤㅤㅤ|',
			'styles.cssㅤㅤㅤㅤㅤㅤㅤ| stylesㅤㅤㅤㅤㅤㅤ|ㅤ24 bytesㅤㅤㅤ|',
			'ㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤㅤ | Initial totalㅤㅤ|ㅤ49.01 kB',
			'Application bundle generation complete. [1.988 seconds] - 2025-12-14T06:04:57.568Z',
			'Watch mode enabled. Watching for file changes...',
			'NOTE: Raw file sizes do not reflect development server per-request transformations.',
			'ㅤ➜ㅤLocal:ㅤㅤhttp://localhost:4200/',
			'ㅤ➜ㅤpress h + enter to show help',
			''
		]
	},
	{
		key: 'npm start',
		lines: [
			'Compiled successfully!',
			'You can now view app-native in the browser.',
			'',
			'ㅤLocal:ㅤㅤㅤㅤㅤㅤㅤhttp://localhost:3000',
			'ㅤOn Your Network:ㅤhttp://<192.168.101.12>:3000',
			'',
			'Note that the development build is not optimized.',
			'To create a production build, use npm run build.',
			'',
			'webpack compiled successfully.',
			''
		]
	},
	{
		key: 'npm run dev',
		lines: [
			'ㅤVITEㅤv2.7.10ㅤready in 1500ms',
			'',
			'ㅤVITE v2.7.10ㅤdevㅤserverㅤrunning at:',
			'',
			'ㅤ>ㅤLocal:ㅤㅤhttp://localhost:3000/',
			'ㅤ>ㅤNetwork:ㅤhttp://192.168.1.5:3000/',
			'',
			'ㅤNote that the development build is not optimized.',
			'ㅤTo create a production build, run `npm run build`.',
			'',
			'ㅤVITE v2.7.10ㅤhmr update ready in 1500ms',
			'ㅤ00:00:00.000ㅤ[vite] Hot Module Replacement (HMR) connected',
			'',
		]
	},
	{
		key: 'composer install',
		lines: [
			'Loading composer repositories with package information',
			'Installing dependencies (including require-dev)',
			'Package operations: 50 installs, 0 updates, 0 removals',
			'...',
			'Package [name] is installed successfully',
			'',
		]
	},
	{
		key: 'php artisan serve',
		lines: [
			'Laravel development server started: http://127.0.0.1:8000',
			'',
		]
	}
];

window.addEventListener('message', event => {
	const { type, value } = event.data;

	if (type === 'userInput') {
		printLine(`developer@user-device ~ $ ${value}`);
		handleResponse(value);
	}

	if (type === 'exportCast') {
		const vscode = acquireVsCodeApi();

		const castFile = [
			JSON.stringify(castHeader),
			...castEvents.map(e => JSON.stringify(e))
		].join('\n');

		vscode.postMessage({
			type: 'saveCast',
			data: castFile
		});
	}


});



// Imprime línea normal (TODAS con user>)
function printLine(text) {
	const div = document.createElement('div');
	div.className = 'line';
	div.innerHTML = colorize(text);
	terminal.appendChild(div);
	scrollBottom();

	record(text);
}
/** 
// Efecto máquina de escribir con prefijo user>
async function typeLines(lines) {
	for (const line of lines) {
		const div = document.createElement('div');
		div.className = 'line';
		div.textContent = 'developer@user-device ~ $ ';
		terminal.appendChild(div);

		for (let i = 0; i < line.length; i++) {
			div.textContent += line[i];
			await sleep(15);
		}

		div.innerHTML = colorize(div.textContent);
		record(full);
	}
	scrollBottom();
}
	*/

async function typeLines(lines) {
	for (const line of lines) {
		const prompt = 'developer@user-device ~ $ ';
		const fullText = prompt + line;

		const div = document.createElement('div');
		div.className = 'line';
		div.textContent = prompt;
		terminal.appendChild(div);

		for (let i = 0; i < line.length; i++) {
			div.textContent += line[i];
			await sleep(15);
		}

		// aplicar colores SOLO visuales
		div.innerHTML = colorize(div.textContent);

		// grabar TEXTO PLANO
		record(fullText);
	}
	scrollBottom();
}


// Decide qué texto mostrar
function handleResponse(input) {
	const found = responses.find(r =>
		input.toLowerCase().includes(r.key)
	);

	if (found) {
		typeLines(found.lines);
	}
}

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

function scrollBottom() {
	terminal.scrollTop = terminal.scrollHeight;
}

function colorize(text) {
	return text
		// npm y cd
		.replace(/\b(npm|cd|git|clone)\b/g, '<span class="keyword">$1</span>')
		// warn
		.replace(/\bwarn\b/gi, '<span class="warn">$&</span>')
		// números
		.replace(/\b\d+(\.\d+)?\b/g, '<span class="number">$&</span>');
}
