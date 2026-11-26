import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

const distDir = path.join(root, 'ui', 'dist');
fs.mkdirSync(distDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(root, 'ui', 'panel.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
  platform: 'browser',
  target: ['es2022']
});

const jsBundle = result.outputFiles[0].text;

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AGY Omni Studio</title>
  <style>
    :root {
      --bg: var(--color-background-primary, #ffffff);
      --bg-sec: var(--color-background-secondary, #f6f8fa);
      --bg-ter: var(--color-background-tertiary, #eef2f6);
      --fg: var(--color-text-primary, #1f2328);
      --fg-sec: var(--color-text-secondary, #59636e);
      --border: var(--color-border-primary, #d0d7de);
      --accent: #3b82f6;
      --accent-soft: rgba(59, 130, 246, 0.12);
      --success: #10b981;
      --danger: #ef4444;
      --font: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      background: var(--bg);
      color: var(--fg);
      font-family: var(--font);
      font-size: 13px;
      line-height: 1.5;
      transition: opacity 0.15s ease;
    }
    body.loading { opacity: 0.72; pointer-events: none; }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .brand-title { font-size: 16px; font-weight: 700; letter-spacing: -0.01em; }
    .brand-sub { font-size: 11px; color: var(--fg-sec); }
    .metrics { display: flex; gap: 10px; }
    .metric {
      background: var(--bg-sec);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 6px 10px;
      text-align: center;
      min-width: 72px;
    }
    .m-val { display: block; font-size: 14px; font-weight: 700; color: var(--accent); }
    .m-lbl { display: block; font-size: 10px; color: var(--fg-sec); }
    .presets-bar {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      margin: 12px 0;
    }
    .presets-label { font-size: 12px; color: var(--fg-sec); font-weight: 600; margin-right: 4px; }
    .presets-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .preset-chip {
      border: 1px solid var(--border);
      background: var(--bg-sec);
      color: var(--fg);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .preset-chip:hover { border-color: var(--accent); }
    .preset-chip.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
      font-weight: 600;
    }
    .tabs {
      display: flex;
      gap: 4px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 12px;
    }
    .tab {
      background: transparent;
      border: none;
      border-bottom: 2px solid transparent;
      color: var(--fg-sec);
      padding: 8px 12px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .tab.active {
      color: var(--accent);
      border-bottom-color: var(--accent);
    }
    .toolbar { margin-bottom: 10px; }
    .search-input {
      width: 100%;
      padding: 7px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg-sec);
      color: var(--fg);
      font-size: 12px;
      outline: none;
    }
    .search-input:focus { border-color: var(--accent); }
    .grid-list { display: flex; flex-direction: column; gap: 10px; }
    .card {
      background: var(--bg-sec);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 12px;
    }
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .card-title {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-weight: 600;
      font-size: 13px;
    }
    .card-desc { font-size: 11px; color: var(--fg-sec); margin-top: 2px; }
    .badge {
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--bg-ter);
      color: var(--fg-sec);
      border: 1px solid var(--border);
    }
    .badge.accent {
      background: var(--accent-soft);
      color: var(--accent);
      border-color: transparent;
    }
    code {
      font-size: 11px;
      background: var(--bg-ter);
      padding: 1px 5px;
      border-radius: 4px;
      color: var(--fg-sec);
    }
    .skill-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px dashed var(--border);
    }
    .skill-row, .legacy-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 6px 8px;
      border-radius: 8px;
      background: var(--bg);
      border: 1px solid transparent;
      cursor: pointer;
    }
    .skill-row.on { border-color: var(--accent-soft); }
    .skill-info { flex: 1; min-width: 0; }
    .skill-title { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-weight: 500; font-size: 12px; }
    .skill-desc { font-size: 11px; color: var(--fg-sec); margin-top: 2px; }
    .toggle {
      width: 16px;
      height: 16px;
      accent-color: var(--accent);
      cursor: pointer;
      flex-shrink: 0;
    }
    .legacy-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      padding: 12px;
      margin-bottom: 10px;
      border-radius: 10px;
      background: var(--accent-soft);
      border: 1px solid var(--accent);
    }
    .btn-primary {
      background: var(--accent);
      color: #fff;
      border: none;
      border-radius: 8px;
      padding: 7px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
    .empty-state { text-align: center; padding: 32px 16px; color: var(--fg-sec); }
    .toast {
      position: fixed;
      bottom: 14px;
      right: 14px;
      padding: 8px 12px;
      border-radius: 8px;
      font-size: 12px;
      color: #fff;
      background: #1f2328;
      opacity: 0;
      transform: translateY(8px);
      transition: all 0.2s;
      pointer-events: none;
      max-width: 85vw;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
    .toast.success { background: var(--success); }
    .toast.error { background: var(--danger); }
  </style>
</head>
<body>
  <div id="app"></div>
  <script>${jsBundle}</script>
</body>
</html>
`;

fs.writeFileSync(path.join(distDir, 'panel.html'), html, 'utf-8');
console.log(`Built ${path.join(distDir, 'panel.html')} (${html.length} bytes)`);
