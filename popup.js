const toggleSwitch = document.querySelector('.theme-switch input[type="checkbox"]');
const currentTheme = localStorage.getItem('theme');

if (currentTheme) {
  document.body.classList.add(currentTheme);
  if (currentTheme === 'dark-mode') {
    toggleSwitch.checked = true;
  }
}

function switchTheme(e) {
  if (e.target.checked) {
    document.body.classList.add('dark-mode');
    localStorage.setItem('theme', 'dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
    localStorage.setItem('theme', 'light-mode');
  }
}

toggleSwitch.addEventListener('change', switchTheme, false);

// --- i18n Engine ---
let translations = {};
let currentLocale = 'en_US';

async function loadTranslations() {
  try {
    const response = await fetch('translate.json');
    translations = await response.json();
  } catch (e) {
    console.error("Failed to load translate.json", e);
  }
}

function t(key) {
  const baseLocale = currentLocale.split('_')[0];
  const dicts = [
    translations[currentLocale],
    translations[baseLocale],
    translations['default']
  ];

  for (const dict of dicts) {
    if (dict && dict[key]) return dict[key];
  }
  return key;
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const text = t(key);
    if (key === 'hint_opt_footer') {
      el.innerHTML = text;
    } else {
      el.textContent = text;
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.dataset.i18nTitle);
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });

  // Special cases for dynamic content
  updateOptStatusUI(lastOptStatusType, lastOptStatusMsg);
  
  // Update step cards in flatSteps
  flatSteps.forEach(node => {
    updateStatusUI(node.id, node.state);
  });
}

function populateLanguageSelector() {
  const select = document.getElementById('setting-language');
  if (!select) return;

  select.innerHTML = '';
  Object.keys(translations).forEach(locale => {
    if (locale === 'default') return;
    const option = document.createElement('option');
    option.value = locale;
    option.textContent = locale; // or a mapping like { "en_US": "English (US)" }
    select.appendChild(option);
  });
  select.value = currentLocale;
}

// --- Tab Switching ---
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

document.body.setAttribute('data-active-tab', 'automation');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach(b => b.classList.toggle('active', b === btn));
    tabContents.forEach(c => c.id === target ? c.classList.add('active') : c.classList.remove('active'));
    
    if (target === 'optimizer') {
      if (lastOptimizedText && lastOptimizedText !== config.inputText) {
        updateOptStatusUI('dirty');
      } else if (!unusedRuleLines.length) {
        updateOptStatusUI('unknown');
      }
    } else if (target === 'how-to-use') {
      loadHowToUse();
    }
  });
});

async function loadHowToUse() {
  const viewer = document.getElementById('markdown-viewer');
  const baseLocale = currentLocale.split('_')[0];
  const localesToTry = [currentLocale, baseLocale, 'default'];
  
  for (const loc of localesToTry) {
    try {
      const response = await fetch(`HOW_TO_USE/${loc}.md`);
      if (response.ok) {
        const text = await response.text();
        viewer.innerHTML = renderMarkdown(text);
        return;
      }
    } catch (e) {}
  }
  viewer.textContent = t('msg_failed_load_help');
}

function renderMarkdown(md) {
  const lines = md.split('\n');
  let html = '';
  let inList = false;

  for (let line of lines) {
    line = line.trim();
    if (!line) {
      if (inList) { html += '</ul>'; inList = false; }
      html += '<br>';
      continue;
    }

    if (line.startsWith('# ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h1 style="font-family: var(--font-serif); font-size: 20px; color: var(--color-primary); margin-top: 16px; margin-bottom: 8px;">${line.slice(2)}</h1>`;
    } else if (line.startsWith('## ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h2 style="font-family: var(--font-serif); font-size: 18px; color: var(--color-primary); margin-top: 14px; margin-bottom: 6px;">${line.slice(3)}</h2>`;
    } else if (line.startsWith('### ')) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h3 style="font-size: 16px; margin-top: 12px; margin-bottom: 4px;">${line.slice(4)}</h3>`;
    } else if (line.startsWith('- ')) {
      if (!inList) {
        html += '<ul style="padding-left: 20px; margin: 0;">';
        inList = true;
      }
      let content = line.slice(2);
      content = content.replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>');
      content = content.replace(/`(.*)`/g, '<code style="background: var(--color-hairline); padding: 2px 4px; border-radius: 4px;">$1</code>');
      html += `<li style="margin-bottom: 4px;">${content}</li>`;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      let content = line;
      content = content.replace(/\*\*(.*)\*\*/g, '<strong>$1</strong>');
      content = content.replace(/`(.*)`/g, '<code style="background: var(--color-hairline); padding: 2px 4px; border-radius: 4px;">$1</code>');
      html += `<p style="margin: 4px 0;">${content}</p>`;
    }
  }

  if (inList) html += '</ul>';
  return html;
}

// --- Config Management ---
let config = {};
let defaultSettings = {};

async function initializeConfig() {
  await loadTranslations();

  try {
    const response = await fetch('default_setting.json');
    const data = await response.json();
    defaultSettings = data.config || {};
    config = { ...defaultSettings };

    chrome.storage.local.get(['config'], (result) => {
      if (result.config) {
        config = { ...config, ...result.config };
      }
      currentLocale = config.language || 'en_US';
      updateEditorFields();
      populateLanguageSelector();
      applyTranslations();
      initUI(); 
    });
  } catch (e) {
    console.error("Failed to load default_setting.json:", e);
  }
}

function updateEditorFields() {
  const fields = {
    'edit-model-name': 'ttsModelName',
    'edit-voice-style': 'voiceStyle',
    'edit-voice-pace': 'voicePace',
    'edit-voice-name': 'voiceName',
    'edit-scene': 'scene',
    'edit-context': 'sampleContext',
    'edit-audio': 'audioProfile',
    'edit-text': 'inputText',
    'setting-insert-sample': 'insertTTSProject',
    'edit-temp': 'temperature',
    'setting-language': 'language'
  };

  Object.entries(fields).forEach(([id, key]) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (el.type === 'checkbox') {
      el.checked = config[key] !== false;
    } else {
      el.value = config[key] !== undefined ? config[key] : (defaultSettings[key] || "");
      if (id === 'edit-temp') {
        document.getElementById('temp-display').textContent = parseFloat(el.value).toFixed(1);
      }
    }
  });
}

// --- Backup & Restore Logic ---
const METADATA_IDENTIFIER = "ai-studio-setter-settings";

async function backupSettings() {
  const backupData = {
    "__AI_STUDIO_SETTER_METADATA__": {
      "version": "1.0",
      "type": "config_backup",
      "identifier": METADATA_IDENTIFIER,
      "timestamp": new Date().toISOString()
    },
    "config": config
  };

  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  chrome.downloads.download({
    url: url,
    filename: 'custom_setting.json',
    saveAs: true
  }, () => {
    URL.revokeObjectURL(url);
  });
}

async function restoreSettings(file) {
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      const metadata = data["__AI_STUDIO_SETTER_METADATA__"];
      if (!metadata || metadata.identifier !== METADATA_IDENTIFIER) {
        alert(t('msg_invalid_backup'));
        return;
      }

      if (!confirm(t('msg_confirm_restore'))) {
        return;
      }

      const importedConfig = data.config;
      if (importedConfig) {
        config = { ...defaultSettings, ...importedConfig };
        await chrome.storage.local.set({ config });
        updateEditorFields();
        alert(t('msg_restore_success'));
        location.reload(); 
      } else {
        alert(t('msg_invalid_config'));
      }
    } catch (err) {
      alert(t('msg_fail_parse_json') + err.message);
    }
  };
  reader.readAsText(file);
}

async function resetSettings() {
  if (confirm(t('msg_confirm_reset'))) {
    await chrome.storage.local.remove('config');
    config = { ...defaultSettings };
    updateEditorFields();
    alert(t('msg_reset_success'));
    location.reload();
  }
}

const editorIds = {
  'edit-model-name': 'ttsModelName',
  'edit-voice-style': 'voiceStyle',
  'edit-voice-pace': 'voicePace',
  'edit-voice-name': 'voiceName',
  'edit-scene': 'scene',
  'edit-context': 'sampleContext',
  'edit-audio': 'audioProfile',
  'edit-text': 'inputText',
  'edit-temp': 'temperature',
  'setting-insert-sample': 'insertTTSProject',
  'setting-language': 'language'
};

// --- Optimizer Logic ---
let unusedRuleLines = [];
let lastOptimizedText = "";
let lastOptStatusType = 'unknown';
let lastOptStatusMsg = "";

async function updateOptStatusUI(statusType, message = "") {
  lastOptStatusType = statusType;
  lastOptStatusMsg = message;

  const statusEl = document.getElementById('opt-status');
  const emptyMsg = document.getElementById('opt-empty-msg');
  const hintEl = document.getElementById('opt-hint');
  const applyBtn = document.getElementById('apply-opt-btn');
  
  if (!statusEl) return;

  statusEl.className = 'opt-status-badge';
  hintEl.style.display = 'none';

  switch (statusType) {
    case 'optimized':
      statusEl.textContent = t('opt_status_optimized');
      statusEl.classList.add('status-optimized');
      emptyMsg.textContent = message || t('msg_full_restored'); // Simplified
      applyBtn.style.display = 'none';
      break;
    case 'dirty':
      statusEl.textContent = t('opt_status_dirty');
      statusEl.classList.add('status-dirty');
      emptyMsg.textContent = t('hint_opt_dirty');
      hintEl.style.display = 'block';
      hintEl.textContent = t('hint_opt_manual');
      applyBtn.style.display = 'none';
      break;
    case 'unknown':
    default:
      statusEl.textContent = t('opt_status_unknown');
      statusEl.classList.add('status-unknown');
      emptyMsg.textContent = message || t('hint_opt_empty');
      break;
  }
}

function scanUnusedRules(audioProfileToScan, pageText) {
  const unusedListEl = document.getElementById('unused-rules');
  const applyBtn = document.getElementById('apply-opt-btn');
  
  unusedListEl.innerHTML = '';
  unusedRuleLines = [];
  
  if (lastOptimizedText && pageText !== lastOptimizedText) {
    updateOptStatusUI('dirty');
    return;
  }

  const noteRegex = /\([^)]*Note\s*:[^)]*\)/gi;
  const cleanedText = (pageText || "").replace(noteRegex, "");

  const lines = audioProfileToScan.split('\n');
  let inRulesSection = false;
  
  lines.forEach((line, index) => {
    if (line.includes('Pronunciation Rules')) inRulesSection = true;
    else if (inRulesSection && line.startsWith('Audio Quality')) inRulesSection = false;
    
    if (inRulesSection && line.trim().startsWith('- ')) {
      const match = line.match(/^- ([^:]+):/);
      if (match) {
        const word = match[1].trim();
        if (!cleanedText.includes(word)) {
          unusedRuleLines.push({ index, word, line });
          const li = document.createElement('li');
          li.className = 'unused-item';
          li.id = `rule-item-${unusedRuleLines.length - 1}`;
          li.innerHTML = `<div class="rule-name-wrapper"><span>${word}</span></div><span class="rule-status detected">${t('rule_status_detected')}</span>`;
          unusedListEl.appendChild(li);
        }
      }
    }
  });
  
  if (unusedRuleLines.length > 0) {
    applyBtn.style.display = 'block';
    updateOptStatusUI('unknown', unusedRuleLines.length + " " + t('msg_fail_read_page')); // Reusing msg key loosely for demo
  } else {
    updateOptStatusUI('optimized');
  }
}

// --- Automation Engine Logic ---
const stepsConfig = [
  {
    id: 'step-precheck-parent',
    children: [
      { id: 'step-tab', action: 'checkTab' },
      {
        id: 'step-model-selector-parent',
        action: 'openModelSelectorDrawer',
        dataKey: 'ttsModelName',
        children: [
          { id: 'step-model-filter', action: 'filterAudioModels', dataKey: 'ttsModelName' },
          { id: 'step-model-select', action: 'selectTTSModel', dataKey: 'ttsModelName' }
        ]
      }
    ]
  },
  {
    id: 'step-base-parent',
    children: [
      { id: 'step-scene', action: 'setScene', dataKey: 'scene' },
      { id: 'step-context', action: 'setContext', dataKey: 'sampleContext' }
    ]
  },
  {
    id: 'step-model-parent',
    action: 'openModelSettings',
    children: [
      { id: 'step-temp', action: 'setTemperature', dataKey: 'temperature' }
    ]
  },
  {
    id: 'step-speaker-parent',
    action: 'ensureSpeakerPanelOpen',
    children: [
      { id: 'step-audio', action: 'setAudio', dataKey: 'audioProfile' },
      { id: 'step-director', action: 'setDirectorNote', dataKey: 'directorsNote' },
      { id: 'step-voice', action: 'setVoice' }
    ],
    finally: 'closeSpeakerPanel'
  },
  { id: 'step-text', action: 'setText', dataKey: 'inputText', isIndependent: true }
];

function buildTree(stepDefs, parent = null) {
  return stepDefs.map(def => {
    const node = { ...def, parent, state: 'pending', _contextActive: false, isIndependent: !!def.isIndependent };
    if (def.children) {
      node.children = buildTree(def.children, node);
    }
    return node;
  });
}

const rootSteps = buildTree(stepsConfig);
const flatSteps = [];

function flatten(nodes) {
  nodes.forEach(n => {
    flatSteps.push(n);
    if (n.children) flatten(n.children);
  });
}
flatten(rootSteps);

function initUI() {
  chrome.storage.local.get(['stepStates', 'lastOptimizedText'], (result) => {
    const savedStates = result.stepStates || {};
    if (result.lastOptimizedText) {
      lastOptimizedText = result.lastOptimizedText;
    }

    flatSteps.forEach(node => {
      if (savedStates[node.id]) {
        node.state = savedStates[node.id];
        updateStatusUI(node.id, node.state);
      }
      
      const el = document.getElementById(node.id);
      if (el) {
        const nameEl = el.querySelector('.step-name');
        
        if (nameEl) {
          if (node.action && node.children && !nameEl.querySelector('.parent-action-badge')) {
            const badge = document.createElement('span');
            badge.className = 'parent-action-badge';
            badge.textContent = t('badge_action');
            nameEl.appendChild(badge);
          }
          if (node.isIndependent && !nameEl.querySelector('.independent-badge')) {
            const badge = document.createElement('span');
            badge.className = 'independent-badge';
            badge.textContent = t('badge_independent');
            nameEl.appendChild(badge);
          }
        }

        if (node.id === 'step-text') {
          el.classList.toggle('disabled', config.insertTTSProject === false);
        }

        el.addEventListener('click', (e) => {
          e.stopPropagation();
          runStep(node.id);
        });
      }
    });

    attachGlobalListeners();
    checkPageState();
  });
}

function attachGlobalListeners() {
  document.getElementById('start-btn').addEventListener('click', async () => {
    if (isGlobalProcessing) return;
    isGlobalProcessing = true;
    let pipelineFailed = false;
    try {
      for (const rootNode of rootSteps) {
        if (rootNode.id === 'step-text' && config.insertTTSProject === false) continue;
        if (pipelineFailed && !rootNode.isIndependent) continue;

        const success = await executeNode(rootNode);
        if (!success && !rootNode.isIndependent) {
          pipelineFailed = true;
        }
      }
    } finally {
      isGlobalProcessing = false;
    }
  });

  document.getElementById('refresh-btn').addEventListener('click', () => {
    if (confirm(t('msg_confirm_reset_steps'))) resetSteps();
  });

  Object.keys(editorIds).forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', (e) => {
      let val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      if (e.target.type === 'range' || e.target.type === 'number') {
        val = parseFloat(val);
        if (id === 'edit-temp') document.getElementById('temp-display').textContent = val.toFixed(1);
      }
      
      config[editorIds[id]] = val;
      chrome.storage.local.set({ config });

      if (id === 'setting-insert-sample') {
        document.getElementById('step-text').classList.toggle('disabled', !val);
      }

      if (id === 'setting-language') {
        currentLocale = val;
        applyTranslations();
      }
    });
  });

  document.getElementById('clean-text-btn').addEventListener('click', async () => {
    const btn = document.getElementById('clean-text-btn');
    const originalText = t('btn_clean_tts');
    btn.textContent = t('msg_cleaning');
    btn.disabled = true;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'cleanText' });
      if (response && response.success) {
        btn.textContent = t('msg_cleaned');
        setTimeout(() => { btn.textContent = originalText; btn.disabled = false; }, 1500);
      } else {
        alert(t('msg_failed') + (response?.error || 'Unknown error'));
        btn.textContent = originalText; btn.disabled = false;
      }
    } catch (e) {
      alert(t('msg_comm_error') + e.message);
      btn.textContent = originalText; btn.disabled = false;
    }
  });

  document.getElementById('check-opt-btn').addEventListener('click', async () => {
    const btn = document.getElementById('check-opt-btn');
    const originalText = t('btn_check');
    btn.textContent = t('msg_checking');
    btn.disabled = true;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'getOptimizerPageState' });
      if (response && response.success) scanUnusedRules(response.audioProfile, response.pageText);
      else updateOptStatusUI('unknown', t('msg_fail_read_page') + (response?.error || 'Unknown error'));
    } catch (e) {
      updateOptStatusUI('unknown', t('msg_comm_error') + e.message);
    } finally {
      btn.textContent = originalText; btn.disabled = false;
    }
  });

  document.getElementById('apply-opt-btn').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const applyBtn = document.getElementById('apply-opt-btn');
    applyBtn.disabled = true;
    applyBtn.textContent = t('msg_optimizing');
    try {
      await chrome.tabs.sendMessage(tab.id, { action: 'ensureSpeakerPanelOpen' });
      const pageData = await chrome.tabs.sendMessage(tab.id, { action: 'peekSpeakerDrawerData' });
      if (!pageData || !pageData.success) throw new Error(t('msg_fail_read_drawer'));

      const audioProfile = pageData.audioProfile;
      const lines = audioProfile.split('\n');
      let resultLines = [];
      let inRules = false;

      const textState = await chrome.tabs.sendMessage(tab.id, { action: 'getPageText' });
      const cleanedText = (textState.pageText || "").replace(/\([^)]*Note\s*:[^)]*\)/gi, "");

      for (let i = 0; i < unusedRuleLines.length; i++) {
        const item = document.getElementById(`rule-item-${i}`);
        const status = item.querySelector('.rule-status');
        status.textContent = t('rule_status_processing');
        status.className = 'rule-status processing';
        await new Promise(r => setTimeout(r, 400));
        status.textContent = t('rule_status_deleted');
        status.className = 'rule-status deleted';
      }

      for (let line of lines) {
        if (line.includes('Pronunciation Rules')) inRules = true;
        else if (inRules && line.startsWith('Audio Quality')) inRules = false;
        if (inRules && line.trim().startsWith('- ')) {
          const match = line.match(/^- ([^:]+):/);
          if (match) {
            const word = match[1].trim();
            if (!cleanedText.includes(word)) continue; 
          }
        }
        resultLines.push(line);
      }

      await chrome.tabs.sendMessage(tab.id, { action: 'setSpeakerDrawerData', data: resultLines.join('\n') });
      lastOptimizedText = textState.pageText;
      chrome.storage.local.set({ lastOptimizedText });
      await new Promise(r => setTimeout(r, 600));
      await chrome.tabs.sendMessage(tab.id, { action: 'closeSpeakerPanel' });
      updateOptStatusUI('optimized');
      applyBtn.style.display = 'none';
    } catch (e) {
      alert('Error: ' + e.message);
      await chrome.tabs.sendMessage(tab.id, { action: 'closeSpeakerPanel' });
    } finally {
      applyBtn.disabled = false;
      applyBtn.textContent = t('btn_optimize');
    }
  });

  document.getElementById('restore-opt-btn').addEventListener('click', async () => {
    if (!confirm(t('msg_confirm_restore_full'))) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const restoreBtn = document.getElementById('restore-opt-btn');
    restoreBtn.disabled = true;
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'ensureSpeakerPanelOpen' });
      if (response && response.success) {
        const setRes = await chrome.tabs.sendMessage(tab.id, { action: 'setAudio', data: config.audioProfile });
        if (setRes && setRes.success) {
          lastOptimizedText = "";
          chrome.storage.local.set({ lastOptimizedText: "" });
          updateOptStatusUI('unknown', t('msg_full_restored'));
          document.getElementById('unused-rules').innerHTML = '';
          document.getElementById('apply-opt-btn').style.display = 'none';
          await chrome.tabs.sendMessage(tab.id, { action: 'closeSpeakerPanel' });
        }
      }
    } catch (e) { alert('Error: ' + e.message); } 
    finally { restoreBtn.disabled = false; }
  });

  document.getElementById('backup-btn').addEventListener('click', backupSettings);
  document.getElementById('restore-btn').addEventListener('click', () => document.getElementById('restore-file-input').click());
  document.getElementById('restore-file-input').addEventListener('change', (e) => {
    restoreSettings(e.target.files[0]);
    e.target.value = '';
  });
  document.getElementById('reset-settings-btn').addEventListener('click', resetSettings);
  document.getElementById('copy-btn').addEventListener('click', () => {
    const text = document.getElementById('copy-text');
    text.select();
    document.execCommand('copy');
  });
}

async function checkPageState() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url.includes('aistudio.google.com')) {
    const hasProgress = flatSteps.some(n => n.id !== 'step-tab' && n.state !== 'pending');
    if (hasProgress) resetSteps();
    return;
  }
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'checkPageState' });
    if (response && response.success) {
      const hasProgress = flatSteps.some(n => n.id !== 'step-tab' && n.state !== 'pending');
      if (response.resetRequired && hasProgress) resetSteps();
      else if (!response.landingButtonVisible && !response.sceneVisible && hasProgress) resetSteps();
    }
  } catch (e) {}
}

function resetSteps() {
  flatSteps.forEach(node => { node.state = 'pending'; node._contextActive = false; updateStatusUI(node.id, 'pending'); });
  chrome.storage.local.set({ stepStates: {} });
  hideClipboard();
}

function updateStatusUI(id, status) {
  const el = document.querySelector(`#${id} .status`);
  if (el) { el.textContent = t('status_' + status); el.className = `status ${status}`; }
}

function setState(node, state, bubble = true) {
  node.state = state;
  updateStatusUI(node.id, state);
  if (bubble && node.parent) evaluateParentState(node.parent);
}

function evaluateParentState(parent) {
  const children = parent.children;
  if (!children) return;
  const allSuccess = children.every(c => c.state === 'success');
  const anyFailure = children.some(c => c.state === 'failure');
  const anyProcessing = children.some(c => c.state === 'processing');
  const anySuccess = children.some(c => c.state === 'success');
  let newState = 'pending';
  if (anyFailure) newState = 'failure';
  else if (allSuccess) newState = 'success';
  else if (anyProcessing || anySuccess) newState = 'processing';
  if (parent._internalProcessing) newState = 'processing';
  if (parent.state !== newState) {
    parent.state = newState;
    updateStatusUI(parent.id, newState);
    if (parent.parent) evaluateParentState(parent.parent);
  }
}

async function ensureContext(node) {
  const ancestors = [];
  let curr = node.parent;
  while (curr) { if (curr.action) ancestors.unshift(curr); curr = curr.parent; }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  for (const anc of ancestors) {
    if (!anc._contextActive) {
      anc._internalProcessing = true;
      setState(anc, 'processing', true);
      try {
        const data = anc.dataKey ? config[anc.dataKey] : (anc.data || '');
        const response = await chrome.tabs.sendMessage(tab.id, { action: anc.action, data });
        if (response && response.success) anc._contextActive = true;
        else { setState(anc, 'failure', true); throw new Error(`Failed to open context: ${anc.id}`); }
      } finally { anc._internalProcessing = false; evaluateParentState(anc); }
    }
  }
}

async function cleanupContext(node) {
  const ancestors = [];
  let curr = node.parent;
  while (curr) { if (curr.finally) ancestors.push(curr); curr = curr.parent; }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  for (const anc of ancestors) {
    if (anc._contextActive) {
      const response = await chrome.tabs.sendMessage(tab.id, { action: anc.finally });
      if (response && response.success) anc._contextActive = false;
      evaluateParentState(anc);
    }
  }
}

async function executeNode(node, isBatch = false) {
  if (node.id === 'step-text' && config.insertTTSProject === false) return true;

  const el = document.getElementById(node.id);
  if (el) el.classList.add('active');
  if (!isBatch && node.parent) {
    try { await ensureContext(node); } catch (e) { if (el) el.classList.remove('active'); return false; }
  }
  setState(node, 'processing', true);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    let isAlreadySet = false;
    if (node.action) {
      let response;
      if (node.action === 'checkTab') {
        response = tab.url.includes('aistudio.google.com') ? { success: true } : { success: false, error: "Please open Google AI Studio." };
      } else {
        let data = node.id === 'step-director' ? { style: config.voiceStyle, pace: config.voicePace } :
                   (node.id === 'step-voice' ? config.voiceName : (node.dataKey ? config[node.dataKey] : (node.data || '')));
        response = await chrome.tabs.sendMessage(tab.id, { action: node.action, data });
      }
      if (!response || !response.success) {
        setState(node, 'failure', true);
        if (el) el.classList.remove('active');
        if (!node.children) showClipboard(response?.error || (node.dataKey ? config[node.dataKey] : (node.data || '')));
        if (!isBatch) await cleanupContext(node);
        return false;
      }
      if (response && response.alreadySet) isAlreadySet = true;
      if (node.children) node._contextActive = true;
    }
    if (node.children) {
      if (isAlreadySet) {
        const markSuccess = (n) => { setState(n, 'success', false); if (n.children) n.children.forEach(markSuccess); };
        node.children.forEach(markSuccess);
      } else {
        for (const child of node.children) {
          if (!(await executeNode(child, true))) {
            if (el) el.classList.remove('active');
            if (!isBatch) await cleanupContext(node);
            return false;
          }
        }
      }
    }
    if (node.finally && !isBatch) {
      const response = await chrome.tabs.sendMessage(tab.id, { action: node.finally });
      if (response && response.success) node._contextActive = false;
    }
    if (!isBatch && node.parent) await cleanupContext(node);
    setState(node, 'success', true);
    if (el) el.classList.remove('active');
    return true;
  } catch (e) {
    setState(node, 'failure', true);
    if (el) el.classList.remove('active');
    if (!isBatch) await cleanupContext(node);
    return false;
  }
}

let isGlobalProcessing = false;
const runStep = async (stepId) => {
  if (isGlobalProcessing) return;
  
  const node = flatSteps.find(n => n.id === stepId);
  if (node.id === 'step-text' && config.insertTTSProject === false) return;

  isGlobalProcessing = true;
  try {
    const prereq = getEffectivePrerequisite(node);
    if (prereq && prereq.state !== 'success') { alert(t('msg_prereq_required') + t(prereq.id.replace(/-/g, '_'))); return; }
    await executeNode(node);
  } finally { isGlobalProcessing = false; }
};

function getEffectivePrerequisite(node) {
  if (node.isIndependent) return null;

  if (!node.parent) {
    const idx = rootSteps.findIndex(n => n.id === node.id);
    return idx === 0 ? null : rootSteps[idx - 1];
  }
  const idx = node.parent.children.findIndex(n => n.id === node.id);
  return idx === 0 ? getEffectivePrerequisite(node.parent) : node.parent.children[idx - 1];
}

function showClipboard(data) {
  const area = document.getElementById('clipboard-area');
  const text = document.getElementById('copy-text');
  document.body.classList.add('has-clipboard');
  text.value = typeof data === 'object' ? JSON.stringify(data, null, 2) : data;
  if (document.querySelector('.tab-btn.active')?.dataset.tab === 'automation') area.style.display = 'block';
}

function hideClipboard() {
  document.getElementById('clipboard-area').style.display = 'none';
  document.body.classList.remove('has-clipboard');
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeConfig);
else initializeConfig();
