import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

/**
 * AGY Omni 模块化管理引擎
 * 负责读取模块注册表、持久化用户选择、同步激活的 skills/rules，
 * 以及检测和管理本地已安装的冗余旧插件。
 */
export class OmniManager {
  /**
   * @param {object} options
   * @param {string} options.pluginRoot 插件根目录绝对路径
   * @param {string} [options.dataDir] 持久化数据目录
   * @param {string} [options.geminiConfigDir] Antigravity 全局配置目录（默认 ~/.gemini/config）
   */
  constructor({ pluginRoot, dataDir, geminiConfigDir }) {
    this.pluginRoot = path.resolve(pluginRoot);
    this.dataDir = path.resolve(dataDir || path.join(this.pluginRoot, '.data'));
    this.geminiConfigDir = path.resolve(
      geminiConfigDir || path.join(os.homedir(), '.gemini', 'config')
    );
    this.registryPath = path.join(this.pluginRoot, 'registry', 'modules.json');
    this.statePath = path.join(this.dataDir, 'state.json');
    this.activeSkillsDir = path.join(this.pluginRoot, 'skills');
    this.activeRulesDir = path.join(this.pluginRoot, 'rules');

    this.registry = this.#loadRegistry();
    this.state = this.#loadOrInitState();
  }

  #loadRegistry() {
    const raw = fs.readFileSync(this.registryPath, 'utf-8');
    return JSON.parse(raw);
  }

  #loadOrInitState() {
    fs.mkdirSync(this.dataDir, { recursive: true });
    if (fs.existsSync(this.statePath)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(this.statePath, 'utf-8'));
        if (Array.isArray(parsed.enabledSkills) && Array.isArray(parsed.enabledRules)) {
          return parsed;
        }
      } catch {
        // 状态文件损坏时回退到默认预设
      }
    }
    const defaultPreset = this.registry.presets.find((p) => p.id === 'minimal') || this.registry.presets[0];
    const initial = this.#buildStateFromPreset(defaultPreset);
    this.#saveState(initial);
    this.syncActiveFiles(initial);
    return initial;
  }

  #buildStateFromPreset(preset) {
    const enabledSkills = [];
    for (const mod of this.registry.modules) {
      if (preset.modules.includes(mod.id)) {
        for (const sk of mod.skills) {
          enabledSkills.push(sk.id);
        }
      }
    }
    return {
      activePreset: preset.id,
      enabledSkills,
      enabledRules: [...preset.rules],
      updatedAt: new Date().toISOString()
    };
  }

  #saveState(state) {
    fs.mkdirSync(this.dataDir, { recursive: true });
    fs.writeFileSync(this.statePath, JSON.stringify(state, null, 2), 'utf-8');
  }

  /**
   * 将当前勾选的 Skills 和 Rules 同步到插件根目录的 skills/ 与 rules/AGENTS.md
   * @param {object} state
   */
  syncActiveFiles(state = this.state) {
    // 1. 重建 skills/ 目录（先清理再按需链接/复制）
    fs.rmSync(this.activeSkillsDir, { recursive: true, force: true });
    fs.mkdirSync(this.activeSkillsDir, { recursive: true });

    const enabledSkillSet = new Set(state.enabledSkills);
    for (const mod of this.registry.modules) {
      for (const sk of mod.skills) {
        if (!enabledSkillSet.has(sk.id)) continue;
        const srcDir = path.join(this.pluginRoot, sk.dir);
        const destDir = path.join(this.activeSkillsDir, sk.id);
        if (!fs.existsSync(srcDir)) continue;
        try {
          fs.symlinkSync(srcDir, destDir, 'dir');
        } catch {
          fs.cpSync(srcDir, destDir, { recursive: true });
        }
      }
    }

    // 2. 合并生成 rules/AGENTS.md
    fs.mkdirSync(this.activeRulesDir, { recursive: true });
    const enabledRuleSet = new Set(state.enabledRules);
    const ruleChunks = [
      '<!-- 由 AGY Omni 自动生成，请勿手动编辑；请在控制面板中开关规则 -->\n'
    ];
    for (const rule of this.registry.rules) {
      if (!enabledRuleSet.has(rule.id)) continue;
      const ruleFile = path.join(this.pluginRoot, rule.file);
      if (fs.existsSync(ruleFile)) {
        ruleChunks.push(fs.readFileSync(ruleFile, 'utf-8').trim());
      }
    }
    const agentsMdPath = path.join(this.activeRulesDir, 'AGENTS.md');
    if (ruleChunks.length > 1) {
      fs.writeFileSync(agentsMdPath, ruleChunks.join('\n\n---\n\n') + '\n', 'utf-8');
    } else {
      fs.rmSync(agentsMdPath, { force: true });
    }
  }

  /**
   * 应用预设方案
   * @param {string} presetId
   */
  applyPreset(presetId) {
    const preset = this.registry.presets.find((p) => p.id === presetId);
    if (!preset) {
      throw new Error(`未知预设: ${presetId}`);
    }
    this.state = this.#buildStateFromPreset(preset);
    this.#saveState(this.state);
    this.syncActiveFiles(this.state);
    return this.getDashboardState();
  }

  /**
   * 保存自定义勾选的技能与规则
   * @param {{ enabledSkills?: string[], enabledRules?: string[] }} selection
   */
  saveSelection({ enabledSkills, enabledRules }) {
    const validSkills = new Set(
      this.registry.modules.flatMap((m) => m.skills.map((s) => s.id))
    );
    const validRules = new Set(this.registry.rules.map((r) => r.id));

    const nextSkills = Array.isArray(enabledSkills)
      ? [...new Set(enabledSkills.filter((id) => validSkills.has(id)))]
      : this.state.enabledSkills;
    const nextRules = Array.isArray(enabledRules)
      ? [...new Set(enabledRules.filter((id) => validRules.has(id)))]
      : this.state.enabledRules;

    // 检查是否恰好匹配某个预设
    let matchedPreset = 'custom';
    for (const preset of this.registry.presets) {
      const expected = this.#buildStateFromPreset(preset);
      const sameSkills =
        expected.enabledSkills.length === nextSkills.length &&
        expected.enabledSkills.every((id) => nextSkills.includes(id));
      const sameRules =
        expected.enabledRules.length === nextRules.length &&
        expected.enabledRules.every((id) => nextRules.includes(id));
      if (sameSkills && sameRules) {
        matchedPreset = preset.id;
        break;
      }
    }

    this.state = {
      activePreset: matchedPreset,
      enabledSkills: nextSkills,
      enabledRules: nextRules,
      updatedAt: new Date().toISOString()
    };
    this.#saveState(this.state);
    this.syncActiveFiles(this.state);
    return this.getDashboardState();
  }

  /**
   * 扫描本地 ~/.gemini/config/plugins 与 config.json，识别可被替代的旧插件
   */
  scanLegacyPlugins() {
    const pluginsDir = path.join(this.geminiConfigDir, 'plugins');
    const configPath = path.join(this.geminiConfigDir, 'config.json');

    let configPlugins = {};
    if (fs.existsSync(configPath)) {
      try {
        configPlugins = JSON.parse(fs.readFileSync(configPath, 'utf-8')).plugins || {};
      } catch {
        configPlugins = {};
      }
    }

    // 收集被当前已启用模块/规则覆盖的旧插件名单
    const enabledSkillSet = new Set(this.state.enabledSkills);
    const enabledRuleSet = new Set(this.state.enabledRules);
    const coveredByOmni = new Set();

    for (const mod of this.registry.modules) {
      const hasAnyEnabled = mod.skills.some((s) => enabledSkillSet.has(s.id));
      if (hasAnyEnabled && Array.isArray(mod.replacesPlugins)) {
        mod.replacesPlugins.forEach((p) => coveredByOmni.add(p));
      }
    }
    for (const rule of this.registry.rules) {
      if (enabledRuleSet.has(rule.id) && Array.isArray(rule.replacesPlugins)) {
        rule.replacesPlugins.forEach((p) => coveredByOmni.add(p));
      }
    }

    if (!fs.existsSync(pluginsDir)) {
      return [];
    }

    const entries = fs.readdirSync(pluginsDir, { withFileTypes: true });
    const list = [];
    for (const entry of entries) {
      if ((!entry.isDirectory() && !entry.isSymbolicLink()) || entry.name === 'agy-omni') {
        continue;
      }
      const pDir = path.join(pluginsDir, entry.name);
      const manifestPath = path.join(pDir, 'plugin.json');
      let manifest = {};
      if (fs.existsSync(manifestPath)) {
        try {
          manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
        } catch {
          manifest = {};
        }
      }
      const enabled =
        configPlugins[entry.name]?.enabled !== undefined
          ? Boolean(configPlugins[entry.name].enabled)
          : !manifest.disabled;

      list.push({
        name: entry.name,
        displayName: manifest.displayName || manifest.name || entry.name,
        version: manifest.version || '-',
        enabled,
        coveredByOmni: coveredByOmni.has(entry.name)
      });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * 在 ~/.gemini/config/config.json 中启用或禁用指定旧插件
   * @param {string} pluginName
   * @param {boolean} enabled
   */
  toggleLegacyPlugin(pluginName, enabled) {
    if (!pluginName || pluginName === 'agy-omni') {
      throw new Error('无效的插件名称');
    }
    const configPath = path.join(this.geminiConfigDir, 'config.json');
    let config = {};
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    } else {
      fs.mkdirSync(this.geminiConfigDir, { recursive: true });
    }
    if (!config.plugins || typeof config.plugins !== 'object') {
      config.plugins = {};
    }
    config.plugins[pluginName] = {
      ...(config.plugins[pluginName] || {}),
      enabled: Boolean(enabled)
    };
    const tmpPath = `${configPath}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(config, null, 2), 'utf-8');
    fs.renameSync(tmpPath, configPath);
    return this.getDashboardState();
  }

  /**
   * 一键禁用所有已被当前已启用模块替代且仍处于开启状态的旧插件
   */
  disableReplacedLegacyPlugins() {
    const legacy = this.scanLegacyPlugins();
    const targets = legacy.filter((p) => p.enabled && p.coveredByOmni);
    for (const item of targets) {
      this.toggleLegacyPlugin(item.name, false);
    }
    return {
      disabledCount: targets.length,
      disabledPlugins: targets.map((t) => t.name),
      state: this.getDashboardState()
    };
  }

  /**
   * 汇总控制面板所需的完整状态与上下文预算估算
   */
  getDashboardState() {
    const enabledSkillSet = new Set(this.state.enabledSkills);
    const enabledRuleSet = new Set(this.state.enabledRules);

    let totalSkills = 0;
    let descriptionChars = 0;
    for (const mod of this.registry.modules) {
      for (const sk of mod.skills) {
        totalSkills += 1;
        if (enabledSkillSet.has(sk.id)) {
          descriptionChars += sk.id.length + sk.description.length + 12;
        }
      }
    }

    let ruleChars = 0;
    for (const rule of this.registry.rules) {
      if (enabledRuleSet.has(rule.id)) {
        const ruleFile = path.join(this.pluginRoot, rule.file);
        if (fs.existsSync(ruleFile)) {
          ruleChars += fs.readFileSync(ruleFile, 'utf-8').length;
        }
      }
    }

    const legacyPlugins = this.scanLegacyPlugins();
    const activeLegacyCount = legacyPlugins.filter((p) => p.enabled).length;

    return {
      version: this.registry.version,
      activePreset: this.state.activePreset,
      enabledSkills: this.state.enabledSkills,
      enabledRules: this.state.enabledRules,
      updatedAt: this.state.updatedAt,
      presets: this.registry.presets,
      rules: this.registry.rules,
      modules: this.registry.modules,
      legacyPlugins,
      metrics: {
        enabledSkillCount: this.state.enabledSkills.length,
        totalSkillCount: totalSkills,
        enabledRuleCount: this.state.enabledRules.length,
        totalRuleCount: this.registry.rules.length,
        estimatedTokens: Math.ceil((descriptionChars + ruleChars) / 3.5),
        activeLegacyCount,
        totalLegacyCount: legacyPlugins.length
      }
    };
  }
}
