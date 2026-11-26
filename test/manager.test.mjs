import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { OmniManager } from '../src/manager.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function createIsolatedWorkspace() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-omni-test-'));
  const pluginRoot = path.join(tmp, 'agy-omni');
  const dataDir = path.join(tmp, 'data');
  const geminiConfigDir = path.join(tmp, 'gemini-config');

  fs.mkdirSync(pluginRoot, { recursive: true });
  fs.cpSync(path.join(projectRoot, 'registry'), path.join(pluginRoot, 'registry'), { recursive: true });
  fs.cpSync(path.join(projectRoot, 'catalog'), path.join(pluginRoot, 'catalog'), { recursive: true });

  // 模拟旧插件环境
  const legacyPluginsDir = path.join(geminiConfigDir, 'plugins');
  fs.mkdirSync(path.join(legacyPluginsDir, 'chinese-toolkit'), { recursive: true });
  fs.writeFileSync(
    path.join(legacyPluginsDir, 'chinese-toolkit', 'plugin.json'),
    JSON.stringify({ name: 'chinese-toolkit', version: '1.0.0' })
  );
  fs.mkdirSync(path.join(legacyPluginsDir, 'flutter'), { recursive: true });
  fs.writeFileSync(
    path.join(legacyPluginsDir, 'flutter', 'plugin.json'),
    JSON.stringify({ name: 'flutter', version: '1.0.7' })
  );
  fs.writeFileSync(
    path.join(geminiConfigDir, 'config.json'),
    JSON.stringify({ theme: 'dark', plugins: {} })
  );

  return { tmp, pluginRoot, dataDir, geminiConfigDir };
}

test('OmniManager 初始化与预设切换同步 skills/rules', () => {
  const { tmp, pluginRoot, dataDir, geminiConfigDir } = createIsolatedWorkspace();
  try {
    const manager = new OmniManager({ pluginRoot, dataDir, geminiConfigDir });
    const initState = manager.getDashboardState();
    assert.equal(initState.activePreset, 'minimal');
    assert.equal(initState.metrics.enabledSkillCount, 2);
    assert.ok(fs.existsSync(path.join(pluginRoot, 'skills', 'omni-context-engineering', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(pluginRoot, 'rules', 'AGENTS.md')));

    const fullstackState = manager.applyPreset('fullstack');
    assert.equal(fullstackState.activePreset, 'fullstack');
    assert.ok(fullstackState.metrics.enabledSkillCount > 2);
    assert.ok(fs.existsSync(path.join(pluginRoot, 'skills', 'omni-modern-web', 'SKILL.md')));

    const customState = manager.saveSelection({
      enabledSkills: ['omni-gemini-api'],
      enabledRules: []
    });
    assert.equal(customState.activePreset, 'custom');
    assert.equal(customState.metrics.enabledSkillCount, 1);
    assert.equal(fs.existsSync(path.join(pluginRoot, 'rules', 'AGENTS.md')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('OmniManager 旧插件扫描与一键禁用覆盖插件', () => {
  const { tmp, pluginRoot, dataDir, geminiConfigDir } = createIsolatedWorkspace();
  try {
    const manager = new OmniManager({ pluginRoot, dataDir, geminiConfigDir });
    const before = manager.getDashboardState();
    const chinese = before.legacyPlugins.find((p) => p.name === 'chinese-toolkit');
    const flutter = before.legacyPlugins.find((p) => p.name === 'flutter');
    assert.equal(chinese.enabled, true);
    assert.equal(chinese.coveredByOmni, true);
    assert.equal(flutter.coveredByOmni, false);

    const res = manager.disableReplacedLegacyPlugins();
    assert.equal(res.disabledCount, 1);
    assert.deepEqual(res.disabledPlugins, ['chinese-toolkit']);

    const cfg = JSON.parse(fs.readFileSync(path.join(geminiConfigDir, 'config.json'), 'utf-8'));
    assert.equal(cfg.theme, 'dark');
    assert.equal(cfg.plugins['chinese-toolkit'].enabled, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('MCP Server 协议握手、UI 资源与 open_control_panel 调用', async () => {
  const uiFile = path.join(projectRoot, 'ui', 'dist', 'panel.html');
  assert.ok(fs.existsSync(uiFile), 'ui/dist/panel.html 必须先构建');

  const tmpData = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-omni-mcp-'));
  const child = spawn('node', [path.join(projectRoot, 'src', 'server.mjs'), `--data-dir=${tmpData}`], {
    stdio: ['pipe', 'pipe', 'pipe']
  });

  const responses = [];
  let buffer = '';
  child.stdout.on('data', (chunk) => {
    buffer += chunk.toString('utf-8');
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      if (line.trim()) responses.push(JSON.parse(line));
    }
  });

  const send = (msg) => child.stdin.write(JSON.stringify(msg) + '\n');

  send({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' }
    }
  });
  send({ jsonrpc: '2.0', method: 'notifications/initialized' });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  send({ jsonrpc: '2.0', id: 3, method: 'resources/read', params: { uri: 'ui://agy-omni/panel.html' } });
  send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'open_control_panel', arguments: {} } });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('MCP 响应超时')), 5000);
    const check = setInterval(() => {
      if (responses.length >= 4) {
        clearInterval(check);
        clearTimeout(timer);
        resolve();
      }
    }, 50);
  });

  child.kill();
  fs.rmSync(tmpData, { recursive: true, force: true });

  const initRes = responses.find((r) => r.id === 1);
  assert.ok(initRes.result.capabilities.tools);
  assert.ok(initRes.result.capabilities.resources);

  const toolsRes = responses.find((r) => r.id === 2);
  const openTool = toolsRes.result.tools.find((t) => t.name === 'open_control_panel');
  assert.equal(openTool._meta.ui.resourceUri, 'ui://agy-omni/panel.html');

  const uiRes = responses.find((r) => r.id === 3);
  assert.equal(uiRes.result.contents[0].mimeType, 'text/html;profile=mcp-app');
  assert.ok(uiRes.result.contents[0].text.includes('AGY Omni Studio'));

  const callRes = responses.find((r) => r.id === 4);
  assert.ok(callRes.result.structuredContent.modules.length === 7);
});
