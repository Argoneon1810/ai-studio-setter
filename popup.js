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

// --- Tab Switching ---
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    tabBtns.forEach(b => b.classList.toggle('active', b === btn));
    tabContents.forEach(c => c.classList.toggle('active', c.id === target));
    
    if (target === 'optimizer') {
      // Just update UI state based on known info, don't auto-scan page
      if (lastOptimizedText && lastOptimizedText !== config.inputText) {
        updateOptStatusUI('dirty');
      } else if (!unusedRuleLines.length) {
        updateOptStatusUI('unknown');
      }
    }
  });
});

// --- Config Management ---
let config = {
  scene: "Bible reading in front of the general public, in a calm hall.",
  sampleContext: `Persona
- Role: Professional Korean news anchor
- Tone: Calm, Authoritative, Restrained
Directors Notes (Meta-persona directives guiding the TTS actor. These must be strictly obeyed without affecting the core persona)
- Production Director: Governs flow, pacing, and contextual breaks (e.g., pausing sufficiently at commas).
- Audio Director: Governs acoustic constraints (e.g., minimize breath, strong DeHiss).
- Pronunciation Director: Governs specific articulation and emphasis rules for the given text.`,
  temperature: 1.0,
  audioProfile: `Vocal Characteristics
- Pitch: Low-pitched with a narrow pitch range
- Intonation: Restrained but natural prosody. Avoid dramatic melodic shifts, yet strictly preserve the organic cadence of human speech to prevent a robotic or synthetic tone
- Cadence at Pauses: At all internal pause points (commas, before quotes), ensure a clear and natural downward pitch shift. Strictly avoid holding a high or neutral pitch at breaks to ensure seamless audio splicing and prevent a theatrical 'hanging' tone
- Dynamics: Emphasize target words strictly via gentle and subtle volume amplitude. Restrain vocal effort and air pressure to avoid sounding aggressive or overly forceful
- Articulation: Highly articulate and clear
- Texture: Smooth, natural, and soft
- Dialogue Handling: Read quotes objectively without theatrical acting or exaggerated character voices, but maintain natural speech phrasing and rhythm to ensure a realistic flow
Pacing and Rhythm
- Target WPM: 120
- Pacing Style: Slightly fast but strictly controlled at target WPM
- Vowel Control: Keep syllable endings firm and crisp; strictly avoid trailing or drawn-out vowels
- Pause Logic: Execute distinct, elongated pauses at commas and before dialogue. Treat these internal breaks as strict timing pauses only, without any audible inhalation. Do not breathe. Treat the specific symbol '<-/->' as a hard context boundary indicating disconnected scopes; execute a deliberate pause at this symbol without vocalizing it, ensuring no continuity between the surrounding phrases.
Pronunciation Rules (Phoneme Overrides)
- 네: Replacement: 내, IPA: [nɛ], Purpose: Force standard open-mid front vowel [nɛ] to prevent the dialectal vowel shift to [ni] (e.g., strictly prevent '네가' from sounding like '니가')
- 어찌하여: IPA: [ʌ.t͈ɕi.ha.jʌ], Purpose: Force the tense/fortis consonant [t͈ɕ] for the syllable '찌'. Strictly prohibit the aspirated consonant [tɕʰ] to prevent the word from sounding like '어치하여' [ʌ.tɕʰi.ha.jʌ]
- 과자: IPA: [kwa.dʑa], Purpose: Force the lax/lenis consonant [k] for the syllable '과' as pronounced in '과일' (fruit). Strictly prohibit the tense/fortis consonant [k͈] to prevent the word from sounding like the dialectal '꽈자' [k͈wa.dʑa]
- 므낫세: Replacement: 므낟세, IPA: [mɯ.nat̚.s͈e], Purpose: Force precise articulation of the coda consonant to prevent the word from merging into '므나세'
- 때에: IPA: [t͈ɛ.e], Purpose: Force distinct pronunciation of '에' without additional stress. Strictly prohibit the addition of a palatal glide (e.g., must not sound like '때예' [t͈ɛ.je])
- 지휘관: Replacement: 지위관, IPA: [tɕi.wi.gwan], Purpose: Force pronunciation as '지위관' to prevent unnatural emphasis or excessive airflow on the '휘' syllable.
Audio Quality
- Mastering: Fully mastered, broadcast-ready audio
- Breathing Suppression: Absolute zero breathing sounds or inhalations
- Noise Control: Eliminate all digital artifacts, mechanical noise, and mouth clicks
Execution Constraints
- Fidelity: Absolute Zero Omission. Read the provided text exactly as written with 100% lexical accuracy.
- Modification Policy: DO NOT skip, summarize, or modify any words. Pay strict attention to consecutive similar words, repetitive pronouns, or overlapping phrasing (e.g., '너희는 너희를'). Ensure each individual token is fully and distinctly vocalized without collapsing or merging them.
- Annotation Handling: If the input text contains inline numerical markers (e.g., '1) 너희는 2) 너희를'), DO NOT vocalize the numbers or symbols. Treat these strictly as attention anchors indicating complex syntax or a need to clearly differentiate between similar expressions. Use them to force the distinct, separate pronunciation of the following words without skipping.
- Markdown Handling: Treat words wrapped in asterisk bold (e.g., '**word**') as passages with a history of recurrent mispronunciation. Apply zero creativity. Be exceptionally specific, strict, and mechanical in reading these explicitly marked words exactly as written.
- Completeness: Must narrate every single line from beginning to end without exception.
- Negative Constraints
- No breathing sounds
- No lip smacking
- No background hiss
- No drawn-out trailing vowels
- No sudden pitch spikes
- No theatrical acting
- No conversational tone
- No rising intonation at mid-sentence breaks or commas
- No skipping or collapsing repetitive/consecutive words
- No vocalization of numerical attention markers (e.g., '1)', '2)') or pause symbols (e.g., '<-/->')`,
  directorsNote: {
    style: "Empathetic",
    pace: "The Drift"
  },
  inputText: `(Master Director's Note: Do not be creative. Pause when it is directed, and read as it is directed.)
(Audio Director's Note: Read slow and patiently. Read '왕' very carefully and vividly, and be careful not to pronounce it as '완')

역대하 12장

**르호보암 왕**은 예루살렘에서 스스로 세력을 굳게 하여 다스리니라. (Note: '르호보암'과 '왕'을 각각 또렷하게 구분하여 읽되, 둘 사이에 공백을 두지 말 것) (Note: '왕은'의 '왕'은 '왕왕'의 '왕', '은'은 '은혜'의 '은'으로 읽기) (Note: 고유명사 '르호보암' 분명하게 읽기)

**르호보암**이 **왕위**에 오를 때에 나이가 사십 일 세라. (Note: '왕위'의 '왕'은 '왕래'의 '왕', '위험'의 '위'의 결합으로 발음) (Note: 고유명사 '르호보암' 분명하게 읽기)

예루살렘, **곧,** 여호와께서 **이스라엘**의 모든 지파 중에서 택하여, 그의 이름을 두신 성에서, 십 칠 년 동안 다스리니라. **르호보암**의 어머니의 이름은 **나아마**요, **암몬** 여인이더라. (Note: '곧' 전후에 충분히 여백을 두고, '곧' 역시 또렷하고 천천히 읽어, 발음을 틀리지 않도록 주의할 것) (Note: '르호보암', '이스라엘', '나아마', '암몬' 등의 고유명사 또렷하게 읽기)

**르호보암**이 악을 행하였으니, 이는 그가 1) 여호와를 구하는 2) 마음을 3) 굳게 하지 아니함이었더라. (Note: 고유명사 '르호보암' 분명하게 읽기) (Note: '여호와를 구하는'은 JEHOVAH를 rescue하는 것이 아니라, Pleasing to GOD 이므로, 강세 배치를 각별히 주의)

**르호보암**의 처음부터 끝까지의 행적은, 선지자 **스마야**와 선견자 **잇도**의 족보책에 기록되지 아니하였느냐? (Note: '선지자'는 '먼저 안 자'의 뜻. 또렷하게 읽기) (Note: '선견자'는 '먼저 본 자'의 뜻. 또렷하게 읽기) (Note: '르호보암', '스마야', '잇도' 등의 고유명사 분명하게 읽기)

**르호보암**과 **여로보암** 사이에 항상 전쟁이 있으니라 (Note: '르호보암', '여로보암' 등의 고유명사 분명하게 읽기)

**르호보암**이 1) 그의 조상들과 2) 함께 누우매, **다윗 성**에 장사되고, 그의 아들 **아비야**가 그를 대신하여 왕이 되니라 (Note: '다윗'과 '성'을 각각 또렷하게 구분하여 읽되, 둘 사이에 공백을 두지 말 것) (Note: 고유명사 '르호보암', '아비야' 등을 분명하게 읽기)`
};

// Load saved config
chrome.storage.local.get(['config'], (result) => {
  if (result.config) {
    config = result.config;
  }
  updateEditorFields();
});

function updateEditorFields() {
  document.getElementById('edit-scene').value = config.scene;
  document.getElementById('edit-context').value = config.sampleContext;
  document.getElementById('edit-audio').value = config.audioProfile;
  document.getElementById('edit-text').value = config.inputText;
  
  const temp = config.temperature || 1.0;
  document.getElementById('edit-temp').value = temp;
  document.getElementById('temp-display').textContent = temp.toFixed(1);
}

const editorIds = {
  'edit-scene': 'scene',
  'edit-context': 'sampleContext',
  'edit-audio': 'audioProfile',
  'edit-text': 'inputText',
  'edit-temp': 'temperature'
};

Object.keys(editorIds).forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', (e) => {
    let val = e.target.value;
    if (e.target.type === 'range' || e.target.type === 'number') {
      val = parseFloat(val);
      if (id === 'edit-temp') {
        document.getElementById('temp-display').textContent = val.toFixed(1);
      }
    }
    config[editorIds[id]] = val;
    chrome.storage.local.set({ config });
  });
});

// --- Optimizer Logic ---
let unusedRuleLines = [];
let lastOptimizedText = "";

async function updateOptStatusUI(statusType, message = "") {
  const statusEl = document.getElementById('opt-status');
  const emptyMsg = document.getElementById('opt-empty-msg');
  const hintEl = document.getElementById('opt-hint');
  const applyBtn = document.getElementById('apply-opt-btn');
  
  statusEl.className = 'opt-status-badge';
  hintEl.style.display = 'none';

  switch (statusType) {
    case 'optimized':
      statusEl.textContent = 'Optimized';
      statusEl.classList.add('status-optimized');
      emptyMsg.textContent = message || 'All rules on the page are relevant to current AI Studio text.';
      applyBtn.style.display = 'none';
      break;
    case 'dirty':
      statusEl.textContent = 'Dirty';
      statusEl.classList.add('status-dirty');
      emptyMsg.textContent = 'AI Studio text has changed! Optimized rules may be missing required entries for the new text.';
      hintEl.style.display = 'block';
      hintEl.textContent = 'Recommendation: Click "Restore All" to re-apply full profile, then re-check.';
      applyBtn.style.display = 'none';
      break;
    case 'unknown':
    default:
      statusEl.textContent = 'Unknown';
      statusEl.classList.add('status-unknown');
      emptyMsg.textContent = message || "Click 'Check' to scan current AI Studio status.";
      break;
  }
}

function scanUnusedRules(audioProfileToScan, pageText) {
  const unusedListEl = document.getElementById('unused-rules');
  const applyBtn = document.getElementById('apply-opt-btn');
  
  unusedListEl.innerHTML = '';
  unusedRuleLines = [];
  
  // 1. Check for text mismatch first
  if (lastOptimizedText && pageText !== lastOptimizedText) {
    updateOptStatusUI('dirty');
    return;
  }

  // 2. Scan rules against pageText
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
          
          li.innerHTML = `
            <div class="rule-name-wrapper">
              <span>${word}</span>
            </div>
            <span class="rule-status detected">Detected</span>
          `;
          unusedListEl.appendChild(li);
        }
      }
    }
  });
  
  if (unusedRuleLines.length > 0) {
    applyBtn.style.display = 'block';
    updateOptStatusUI('unknown', `${unusedRuleLines.length} unused rule(s) detected on page.`);
  } else {
    updateOptStatusUI('optimized');
  }
}

document.getElementById('check-opt-btn').addEventListener('click', async () => {
  const btn = document.getElementById('check-opt-btn');
  const originalText = btn.textContent;
  btn.textContent = 'Checking...';
  btn.disabled = true;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  try {
    const response = await chrome.tabs.sendMessage(tab.id, { action: 'getOptimizerPageState' });
    if (response && response.success) {
      scanUnusedRules(response.audioProfile, response.pageText);
    } else {
      updateOptStatusUI('unknown', 'Failed to read page data: ' + (response?.error || 'Unknown error'));
    }
  } catch (e) {
    updateOptStatusUI('unknown', 'Communication error: ' + e.message);
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
});

document.getElementById('apply-opt-btn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const applyBtn = document.getElementById('apply-opt-btn');
  
  applyBtn.disabled = true;
  applyBtn.textContent = 'Optimizing...';
  
  try {
    // 1. OPEN DRAWER ONCE
    await chrome.tabs.sendMessage(tab.id, { action: 'ensureSpeakerPanelOpen' });

    // 2. READ DATA IN OPEN DRAWER
    const pageData = await chrome.tabs.sendMessage(tab.id, { action: 'peekSpeakerDrawerData' });
    if (!pageData || !pageData.success) throw new Error("Could not read profile from drawer.");

    const audioProfile = pageData.audioProfile;
    const lines = audioProfile.split('\n');
    let resultLines = [];
    let inRules = false;

    // 3. GET PAGE TEXT (DEDICATED ACTION THAT DOES NOT CLOSE DRAWER)
    const textState = await chrome.tabs.sendMessage(tab.id, { action: 'getPageText' });
    const cleanedText = (textState.pageText || "").replace(/\([^)]*Note\s*:[^)]*\)/gi, "");

    // 4. UPDATE UI FOR EACH RULE SEQUENTIALLY
    for (let i = 0; i < unusedRuleLines.length; i++) {
      const item = document.getElementById(`rule-item-${i}`);
      const status = item.querySelector('.rule-status');
      status.textContent = 'Processing';
      status.className = 'rule-status processing';
      
      await new Promise(r => setTimeout(r, 400)); // Visual pipeline feel
      
      status.textContent = 'Deleted';
      status.className = 'rule-status deleted';
    }

    // 5. PERFORM ACTUAL FILTERING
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

    // 6. WRITE DATA IN OPEN DRAWER
    const finalOutput = resultLines.join('\n');
    await chrome.tabs.sendMessage(tab.id, { action: 'setSpeakerDrawerData', data: finalOutput });

    // 7. RECORD STATE & CLOSE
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
    applyBtn.textContent = 'Optimize';
  }
});

document.getElementById('restore-opt-btn').addEventListener('click', async () => {
  if (!confirm('Restore full profile? This will clear optimization state for current text.')) return;
  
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
        
        updateOptStatusUI('unknown', 'Full profile restored. Ready for new Check.');
        document.getElementById('unused-rules').innerHTML = '';
        document.getElementById('apply-opt-btn').style.display = 'none';
        
        await chrome.tabs.sendMessage(tab.id, { action: 'closeSpeakerPanel' });
      }
    }
  } catch (e) {
    alert('Error: ' + e.message);
  } finally {
    restoreBtn.disabled = false;
  }
});

// Load saved lastOptimizedText
chrome.storage.local.get(['lastOptimizedText'], (result) => {
  if (result.lastOptimizedText) {
    lastOptimizedText = result.lastOptimizedText;
  }
});

// --- Existing Automation Logic (Generalized tree with Context Satisfaction) ---
const stepsConfig = [
  {
    id: 'step-precheck-parent',
    children: [
      { id: 'step-tab', action: 'checkTab' },
      {
        id: 'step-model-selector-parent',
        action: 'openModelSelectorDrawer',
        children: [
          { id: 'step-model-filter', action: 'filterAudioModels' },
          { id: 'step-model-select', action: 'selectTTSModel' }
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
  { id: 'step-text', action: 'setText', dataKey: 'inputText' }
];

function buildTree(stepDefs, parent = null) {
  return stepDefs.map(def => {
    const node = { ...def, parent, state: 'pending', _contextActive: false };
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
  flatSteps.forEach(node => {
    // Add visual badge if node has an action and children (is a context manager)
    if (node.action && node.children) {
      const el = document.getElementById(node.id);
      if (el) {
        const nameEl = el.querySelector('.step-name');
        if (nameEl && !nameEl.querySelector('.parent-action-badge')) {
          const badge = document.createElement('span');
          badge.className = 'parent-action-badge';
          badge.textContent = 'Action';
          nameEl.appendChild(badge);
        }
      }
    }
    
    // Add click listener
    const el = document.getElementById(node.id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        runStep(node.id);
      });
    }
  });
}

// Ensure UI is initialized after DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUI);
} else {
  initUI();
}

// Get the true prerequisite by evaluating preceding siblings across the tree
function getEffectivePrerequisite(node) {
  if (!node.parent) {
    const siblings = rootSteps;
    const idx = siblings.findIndex(n => n.id === node.id);
    if (idx === 0) return null;
    return siblings[idx - 1];
  } else {
    const siblings = node.parent.children;
    const idx = siblings.findIndex(n => n.id === node.id);
    if (idx === 0) {
      return getEffectivePrerequisite(node.parent);
    }
    return siblings[idx - 1];
  }
}

function updateStatusUI(id, status) {
  const el = document.querySelector(`#${id} .status`);
  if (el) {
    el.textContent = status.charAt(0).toUpperCase() + status.slice(1);
    el.className = `status ${status}`;
  }
}

function setState(node, state, bubble = true) {
  node.state = state;
  updateStatusUI(node.id, state);
  if (bubble && node.parent) {
    evaluateParentState(node.parent);
  }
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
  
  // Keep processing if the parent is explicitly performing its context action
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
  while (curr) {
    if (curr.action) ancestors.unshift(curr);
    curr = curr.parent;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  for (const anc of ancestors) {
    if (!anc._contextActive) {
      anc._internalProcessing = true;
      setState(anc, 'processing', true);
      try {
        const response = await chrome.tabs.sendMessage(tab.id, { action: anc.action });
        if (response && response.success) {
          anc._contextActive = true;
          // No redundant delay here; content.js handles its own animation wait
        } else {
          setState(anc, 'failure', true);
          throw new Error(`Failed to open context: ${anc.id}`);
        }
      } finally {
        anc._internalProcessing = false;
        evaluateParentState(anc); 
      }
    }
  }
}

async function cleanupContext(node) {
  const ancestors = [];
  let curr = node.parent;
  while (curr) {
    if (curr.finally) ancestors.push(curr);
    curr = curr.parent;
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  for (const anc of ancestors) {
    if (anc._contextActive) {
      const response = await chrome.tabs.sendMessage(tab.id, { action: anc.finally });
      // Only set to false if we are sure it closed (or attempted to)
      if (response && response.success) {
        anc._contextActive = false;
      }
      evaluateParentState(anc);
    }
  }
}

async function executeNode(node, isBatch = false) {
  const el = document.getElementById(node.id);
  if (el) el.classList.add('active');
  
  // 1. Prepare UI Context if individual run
  if (!isBatch && node.parent) {
    try {
      await ensureContext(node);
    } catch (e) {
      if (el) el.classList.remove('active');
      return false;
    }
  }

  setState(node, 'processing', true);
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  try {
    // 2. Run self action
    if (node.action) {
      let response;
      if (node.action === 'checkTab') {
        response = tab.url.includes('aistudio.google.com') ? { success: true } : { success: false };
      } else {
        const data = node.dataKey ? config[node.dataKey] : (node.data || '');
        response = await chrome.tabs.sendMessage(tab.id, { action: node.action, data });
      }
      
      if (!response || !response.success) {
        setState(node, 'failure', true);
        if (el) el.classList.remove('active');
        if (!node.children) showClipboard(node.dataKey ? config[node.dataKey] : (node.data || ''));
        if (!isBatch) await cleanupContext(node);
        return false;
      }

      if (node.children) node._contextActive = true;
    }
    
    // 3. Run children sequentially
    if (node.children) {
      for (const child of node.children) {
        const success = await executeNode(child, true);
        if (!success) {
          if (el) el.classList.remove('active');
          if (!isBatch) await cleanupContext(node);
          return false;
        }
      }
    }
    
    // 4. Run finally action (only for the node that was actually clicked)
    if (node.finally && !isBatch) {
      const response = await chrome.tabs.sendMessage(tab.id, { action: node.finally });
      if (response && response.success) {
        node._contextActive = false;
      }
    }
    
    // 5. Cleanup context if this was a standalone child run
    // Moved BEFORE setState to ensure Success badge only appears AFTER the delay
    if (!isBatch && node.parent) {
      await cleanupContext(node);
    }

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
  isGlobalProcessing = true;
  
  try {
    const node = flatSteps.find(n => n.id === stepId);
    const prereq = getEffectivePrerequisite(node);
    if (prereq && prereq.state !== 'success') {
      alert(`Please complete the prerequisite: ${prereq.id}`);
      return;
    }
    await executeNode(node);
  } finally {
    isGlobalProcessing = false;
  }
};

document.getElementById('start-btn').addEventListener('click', async () => {
  if (isGlobalProcessing) return;
  isGlobalProcessing = true;
  
  try {
    for (const rootNode of rootSteps) {
      const success = await executeNode(rootNode);
      if (!success) break;
    }
  } finally {
    isGlobalProcessing = false;
  }
});

function showClipboard(data) {
  const area = document.getElementById('clipboard-area');
  const text = document.getElementById('copy-text');
  area.style.display = 'block';
  text.value = typeof data === 'object' ? JSON.stringify(data, null, 2) : data;
}

document.getElementById('copy-btn').addEventListener('click', () => {
  const text = document.getElementById('copy-text');
  text.select();
  document.execCommand('copy');
});
