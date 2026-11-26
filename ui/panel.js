import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables
} from '@modelcontextprotocol/ext-apps';

const app = new App({ name: 'AGY Omni Studio', version: '1.0.0' }, {});

let state = null;
let activeTab = 'modules';
let searchQuery = '';
let busy = false;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.className = `toast show ${isError ? 'error' : 'success'}`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.className = 'toast';
  }, 2400);
}

async function callAppTool(name, args = {}) {
  if (busy) return;
  busy = true;
  document.body.classList.add('loading');
  try {
    const res = await app.callServerTool({ name, arguments: args });
    if (res?.structuredContent) {
      state = res.structuredContent;
      render();
    }
    const textMsg = res?.content?.[0]?.text;
    if (textMsg) showToast(textMsg);
  } catch (err) {
    showToast(`操作失败: ${err?.message || err}`, true);
  } finally {
    busy = false;
    document.body.classList.remove('loading');
  }
}

function toggleSkill(skillId, checked) {
  const next = new Set(state.enabledSkills);
  if (checked) next.add(skillId);
  else next.delete(skillId);
  callAppTool('app_save_selection', {
    enabledSkills: [...next],
    enabledRules: state.enabledRules
  });
}

function toggleModule(modId, checked) {
  const mod = state.modules.find((m) => m.id === modId);
  if (!mod) return;
  const next = new Set(state.enabledSkills);
  for (const sk of mod.skills) {
    if (checked) next.add(sk.id);
    else next.delete(sk.id);
  }
  callAppTool('app_save_selection', {
    enabledSkills: [...next],
    enabledRules: state.enabledRules
  });
}

function toggleRule(ruleId, checked) {
  const next = new Set(state.enabledRules);
  if (checked) next.add(ruleId);
  else next.delete(ruleId);
  callAppTool('app_save_selection', {
    enabledSkills: state.enabledSkills,
    enabledRules: [...next]
  });
}

function render() {
  const root = document.getElementById('app');
  if (!state) {
    root.innerHTML = `<div class="empty-state">正在连接 AGY Omni 引擎...</div>`;
    return;
  }

  const m = state.metrics;
  const enabledSkillSet = new Set(state.enabledSkills);
  const enabledRuleSet = new Set(state.enabledRules);
  const q = searchQuery.trim().toLowerCase();

  const presetChips = state.presets
    .map(
      (p) => `
      <button class="preset-chip ${state.activePreset === p.id ? 'active' : ''}"
              data-preset="${escapeHtml(p.id)}"
              title="${escapeHtml(p.description)}">
        ${escapeHtml(p.name)}
      </button>`
    )
    .join('');

  let tabBody = '';

  if (activeTab === 'modules') {
    const modCards = state.modules
      .map((mod) => {
        const filteredSkills = mod.skills.filter(
          (sk) =>
            !q ||
            sk.name.toLowerCase().includes(q) ||
            sk.id.toLowerCase().includes(q) ||
            sk.description.toLowerCase().includes(q) ||
            mod.name.toLowerCase().includes(q)
        );
        if (q && filteredSkills.length === 0) return '';

        const enabledCount = mod.skills.filter((s) => enabledSkillSet.has(s.id)).length;
        const allEnabled = enabledCount === mod.skills.length && mod.skills.length > 0;
        const partial = enabledCount > 0 && enabledCount < mod.skills.length;

        const skillRows = filteredSkills
          .map((sk) => {
            const on = enabledSkillSet.has(sk.id);
            return `
            <label class="skill-row ${on ? 'on' : ''}">
              <div class="skill-info">
                <div class="skill-title">
                  <span>${escapeHtml(sk.name)}</span>
                  <code>${escapeHtml(sk.id)}</code>
                </div>
                <div class="skill-desc">${escapeHtml(sk.description)}</div>
              </div>
              <input type="checkbox" class="toggle" data-skill="${escapeHtml(sk.id)}" ${on ? 'checked' : ''} />
            </label>`;
          })
          .join('');

        return `
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-title">
                <span>${escapeHtml(mod.name)}</span>
                <span class="badge">${enabledCount}/${mod.skills.length}</span>
              </div>
              <div class="card-desc">${escapeHtml(mod.description)}</div>
            </div>
            <label class="switch-wrap" title="全选/取消本模块">
              <input type="checkbox" class="toggle" data-module="${escapeHtml(mod.id)}"
                     ${allEnabled ? 'checked' : ''}
                     data-indeterminate="${partial ? '1' : '0'}" />
            </label>
          </div>
          <div class="skill-list">${skillRows}</div>
        </section>`;
      })
      .join('');

    tabBody = `
      <div class="toolbar">
        <input id="search-input" class="search-input" type="search"
               placeholder="搜索模块或技能名称 / 关键词..."
               value="${escapeHtml(searchQuery)}" />
      </div>
      <div class="grid-list">${modCards || '<div class="empty-state">未找到匹配的技能</div>'}</div>
    `;
  } else if (activeTab === 'rules') {
    const ruleCards = state.rules
      .map((rule) => {
        const on = enabledRuleSet.has(rule.id);
        return `
        <label class="card rule-card ${on ? 'on' : ''}">
          <div class="card-header">
            <div>
              <div class="card-title">
                <span>${escapeHtml(rule.name)}</span>
                <code>${escapeHtml(rule.id)}</code>
              </div>
              <div class="card-desc">${escapeHtml(rule.description)}</div>
            </div>
            <input type="checkbox" class="toggle" data-rule="${escapeHtml(rule.id)}" ${on ? 'checked' : ''} />
          </div>
        </label>`;
      })
      .join('');
    tabBody = `<div class="grid-list">${ruleCards}</div>`;
  } else if (activeTab === 'legacy') {
    const replaceableCount = state.legacyPlugins.filter((p) => p.enabled && p.coveredByOmni).length;
    const rows = state.legacyPlugins
      .map((p) => {
        return `
        <div class="legacy-row">
          <div class="skill-info">
            <div class="skill-title">
              <span>${escapeHtml(p.displayName)}</span>
              <code>${escapeHtml(p.name)}</code>
              <span class="badge">v${escapeHtml(p.version)}</span>
              ${p.coveredByOmni ? '<span class="badge accent">已被当前模块覆盖</span>' : ''}
            </div>
          </div>
          <input type="checkbox" class="toggle" data-legacy="${escapeHtml(p.name)}" ${p.enabled ? 'checked' : ''} />
        </div>`;
      })
      .join('');

    tabBody = `
      <div class="legacy-banner">
        <div>
          <strong>旧插件冲突检测</strong>
          <div class="card-desc">共检测到 ${m.totalLegacyCount} 个旧插件，其中 ${m.activeLegacyCount} 个处于启用状态（${replaceableCount} 个已被当前已选模块覆盖）。</div>
        </div>
        <button id="btn-disable-replaced" class="btn-primary" ${replaceableCount === 0 ? 'disabled' : ''}>
          一键禁用已覆盖插件 (${replaceableCount})
        </button>
      </div>
      <div class="card">
        <div class="skill-list">${rows || '<div class="empty-state">未检测到其他旧插件</div>'}</div>
      </div>
    `;
  }

  root.innerHTML = `
    <header class="header">
      <div class="brand">
        <div class="brand-title">AGY Omni Studio</div>
        <div class="brand-sub">模块化技能与上下文控制中心 · v${escapeHtml(state.version)}</div>
      </div>
      <div class="metrics">
        <div class="metric"><span class="m-val">${m.enabledSkillCount}/${m.totalSkillCount}</span><span class="m-lbl">启用技能</span></div>
        <div class="metric"><span class="m-val">${m.enabledRuleCount}/${m.totalRuleCount}</span><span class="m-lbl">全局规则</span></div>
        <div class="metric"><span class="m-val">~${m.estimatedTokens}</span><span class="m-lbl">估算 Tokens</span></div>
      </div>
    </header>

    <section class="presets-bar">
      <span class="presets-label">场景预设:</span>
      <div class="presets-list">${presetChips}</div>
    </section>

    <nav class="tabs">
      <button class="tab ${activeTab === 'modules' ? 'active' : ''}" data-tab="modules">功能模块 (${m.enabledSkillCount})</button>
      <button class="tab ${activeTab === 'rules' ? 'active' : ''}" data-tab="rules">全局规则 (${m.enabledRuleCount})</button>
      <button class="tab ${activeTab === 'legacy' ? 'active' : ''}" data-tab="legacy">旧插件管理 (${m.activeLegacyCount})</button>
    </nav>

    <main class="main">${tabBody}</main>
    <div id="toast" class="toast"></div>
  `;

  // 设置半选状态
  root.querySelectorAll('input[data-indeterminate="1"]').forEach((el) => {
    el.indeterminate = true;
  });

  // 绑定事件
  root.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callAppTool('apply_preset', { presetId: btn.getAttribute('data-preset') });
    });
  });

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-tab');
      render();
    });
  });

  const searchEl = document.getElementById('search-input');
  if (searchEl) {
    searchEl.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      render();
      const restored = document.getElementById('search-input');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });
  }

  root.querySelectorAll('input[data-module]').forEach((el) => {
    el.addEventListener('change', () => {
      toggleModule(el.getAttribute('data-module'), el.checked);
    });
  });

  root.querySelectorAll('input[data-skill]').forEach((el) => {
    el.addEventListener('change', () => {
      toggleSkill(el.getAttribute('data-skill'), el.checked);
    });
  });

  root.querySelectorAll('input[data-rule]').forEach((el) => {
    el.addEventListener('change', () => {
      toggleRule(el.getAttribute('data-rule'), el.checked);
    });
  });

  root.querySelectorAll('input[data-legacy]').forEach((el) => {
    el.addEventListener('change', () => {
      callAppTool('app_toggle_legacy_plugin', {
        pluginName: el.getAttribute('data-legacy'),
        enabled: el.checked
      });
    });
  });

  const btnDisableReplaced = document.getElementById('btn-disable-replaced');
  if (btnDisableReplaced) {
    btnDisableReplaced.addEventListener('click', () => {
      callAppTool('app_disable_replaced_legacy', {});
    });
  }
}

app.ontoolresult = (result) => {
  if (result?.structuredContent) {
    state = result.structuredContent;
    render();
  }
};

app.onhostcontextchanged = (ctx) => {
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

render();
(async () => {
  await app.connect();
  const ctx = app.getHostContext();
  if (ctx?.theme) applyDocumentTheme(ctx.theme);
  if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
})();
