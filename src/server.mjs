import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { OmniManager } from './manager.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseCliArgs(argv) {
  const args = {};
  for (const item of argv) {
    if (item.startsWith('--plugin-root=')) {
      args.pluginRoot = item.slice('--plugin-root='.length);
    } else if (item.startsWith('--data-dir=')) {
      args.dataDir = item.slice('--data-dir='.length);
    }
  }
  return args;
}

const cliArgs = parseCliArgs(process.argv.slice(2));
const pluginRoot = cliArgs.pluginRoot || path.resolve(__dirname, '..');
const dataDir = cliArgs.dataDir || process.env.AGY_OMNI_DATA_DIR || path.join(pluginRoot, '.data');
const uiHtmlPath = process.env.AGY_OMNI_APP_HTML || path.join(pluginRoot, 'ui', 'dist', 'panel.html');

const manager = new OmniManager({ pluginRoot, dataDir });

const APP_URI = 'ui://agy-omni/panel.html';

const server = new McpServer({
  name: 'agy-omni',
  version: '1.0.0'
});

// 注册 MCP App UI 资源（单文件自包含 HTML）
server.registerResource(
  'AGY Omni 控制面板',
  APP_URI,
  {
    description: 'AGY Omni 模块化功能与旧插件管理面板',
    mimeType: 'text/html;profile=mcp-app'
  },
  async () => {
    const html = fs.existsSync(uiHtmlPath)
      ? fs.readFileSync(uiHtmlPath, 'utf-8')
      : '<!doctype html><html><body><p>UI 尚未构建，请运行 npm run build:ui</p></body></html>';
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: 'text/html;profile=mcp-app',
          text: html,
          _meta: {
            ui: {
              prefersBorder: false
            }
          }
        }
      ]
    };
  }
);

// 1. 打开交互式控制面板（同时支持对话内联、右侧面板 aux_pane 与左侧边栏 global 入口）
server.registerTool(
  'open_control_panel',
  {
    title: 'AGY Omni 控制台',
    description: '打开 AGY Omni 模块化控制面板，可视化勾选启用技能模块、规则、预设方案并管理旧插件。',
    inputSchema: {},
    _meta: {
      ui: {
        resourceUri: APP_URI
      },
      'com.google.antigravity/ui': {
        entrypoints: [
          { type: 'aux_pane', title: 'AGY Omni 控制台' },
          { type: 'global', title: 'AGY Omni 控制台' }
        ]
      }
    }
  },
  async () => {
    const state = manager.getDashboardState();
    return {
      content: [
        {
          type: 'text',
          text: `AGY Omni 当前预设: ${state.activePreset}；已启用 ${state.metrics.enabledSkillCount}/${state.metrics.totalSkillCount} 个技能、${state.metrics.enabledRuleCount}/${state.metrics.totalRuleCount} 条规则，估算上下文开销约 ${state.metrics.estimatedTokens} tokens。`
        }
      ],
      structuredContent: state
    };
  }
);

// 2. 快速切换预设模式（模型与面板均可调用）
server.registerTool(
  'apply_preset',
  {
    title: '切换 AGY Omni 预设模式',
    description: '一键切换预设工作模式（minimal / fullstack / mobile / data-ai / research / all）。',
    inputSchema: {
      presetId: z.enum(['minimal', 'fullstack', 'mobile', 'data-ai', 'research', 'all'])
        .describe('目标预设模式 ID')
    },
    _meta: {
      ui: {
        resourceUri: APP_URI
      }
    }
  },
  async ({ presetId }) => {
    const state = manager.applyPreset(presetId);
    return {
      content: [
        {
          type: 'text',
          text: `已切换至预设「${presetId}」，当前启用 ${state.metrics.enabledSkillCount} 个技能与 ${state.metrics.enabledRuleCount} 条规则。新会话或刷新插件后生效。`
        }
      ],
      structuredContent: state
    };
  }
);

// 3. 面板专用工具：保存自定义模块/技能/规则勾选
server.registerTool(
  'app_save_selection',
  {
    title: '保存模块选择',
    description: '保存面板勾选的技能与规则并同步激活目录。',
    inputSchema: {
      enabledSkills: z.array(z.string()).optional(),
      enabledRules: z.array(z.string()).optional()
    },
    _meta: {
      ui: {
        visibility: ['app']
      }
    }
  },
  async ({ enabledSkills, enabledRules }) => {
    const state = manager.saveSelection({ enabledSkills, enabledRules });
    return {
      content: [{ type: 'text', text: '配置已保存' }],
      structuredContent: state
    };
  }
);

// 4. 面板专用工具：启用或禁用单个旧插件
server.registerTool(
  'app_toggle_legacy_plugin',
  {
    title: '切换旧插件状态',
    description: '在全局 config.json 中启用或禁用指定旧插件。',
    inputSchema: {
      pluginName: z.string(),
      enabled: z.boolean()
    },
    _meta: {
      ui: {
        visibility: ['app']
      }
    }
  },
  async ({ pluginName, enabled }) => {
    const state = manager.toggleLegacyPlugin(pluginName, enabled);
    return {
      content: [{ type: 'text', text: `${pluginName} 已${enabled ? '启用' : '禁用'}` }],
      structuredContent: state
    };
  }
);

// 5. 面板专用工具：一键禁用已被替代的冗余旧插件
server.registerTool(
  'app_disable_replaced_legacy',
  {
    title: '一键清理冗余旧插件',
    description: '禁用所有已被当前 AGY Omni 模块覆盖的旧插件。',
    inputSchema: {},
    _meta: {
      ui: {
        visibility: ['app']
      }
    }
  },
  async () => {
    const res = manager.disableReplacedLegacyPlugins();
    return {
      content: [{ type: 'text', text: `已禁用 ${res.disabledCount} 个冗余旧插件` }],
      structuredContent: res.state
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
