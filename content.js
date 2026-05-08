// --- GUI State Helpers ---

async function withSpeakerPanel(tasks) {
  if (!(await ensureSpeakerPanelOpen())) return { success: false, error: "Could not open Speaker settings." };
  const results = [];
  try {
    for (const task of tasks) {
      results.push(await task());
    }
  } finally {
    await closeSpeakerPanel();
  }
  // Return the results array so callers can access data returned by tasks
  const allSuccess = results.every(r => r && r.success);
  return { success: allSuccess, results };
}

async function withModelSettings(task) {
  const expandBtn = document.querySelector('button[aria-label*="Model settings"]');
  if (expandBtn) {
    const icon = expandBtn.querySelector('.material-symbols-outlined');
    if (icon && icon.textContent.trim() === 'expand_more') {
      expandBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }
  }
  return await task();
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const { action, data } = request;

  const handlers = {
    openModelSelectorDrawer: async (modelName) => {
      const targetModel = modelName || 'gemini-2.5-pro-preview-tts';
      // 1. URL check first (Primary)
      if (window.location.href.includes(`model=${targetModel}`)) return { success: true, alreadySet: true };

      // 2. GUI check
      const subtitle = document.querySelector('button.model-selector-card [data-test-id="model-name"]');
      const targetDisplayApprox = targetModel.replace(/-/g, ' ').toLowerCase();
      if (subtitle && subtitle.textContent.toLowerCase().includes(targetDisplayApprox)) return { success: true, alreadySet: true };

      // 3. Automation fallback: Open Drawer
      const card = document.querySelector('button.model-selector-card');
      if (!card) return { success: false, error: "Model selector card not found." };
      card.click();
      await new Promise(r => setTimeout(r, 1200)); // Only delay at parent action (Drawer Open)
      return { success: true };
    },

    filterAudioModels: async () => {
      // Just click Audio filter chip if visible
      const filterChips = Array.from(document.querySelectorAll('button[variant="filter-chip"]'));
      const audioChip = filterChips.find(c => c.textContent.trim().includes("Audio"));
      if (audioChip) {
        audioChip.click();
        return { success: true }; 
      }
      return { success: false, error: "Audio filter chip not found." };
    },

    selectTTSModel: async (modelName) => {
      const targetModel = modelName || 'gemini-2.5-pro-preview-tts';
      // Skip if already set
      if (window.location.href.includes(`model=${targetModel}`)) return { success: true };

      const modelBtn = document.getElementById(`model-carousel-row-models/${targetModel}`) ||
                       Array.from(document.querySelectorAll('button.content-button'))
                            .find(b => b.textContent.toLowerCase().includes(targetModel.toLowerCase()));
      
      if (modelBtn) {
        modelBtn.click();
        return { success: true }; 
      }
      return { success: false, error: `Failed to find '${targetModel}' in the drawer.` };
    },

    setScene: async (data) => {
      const el = await waitForField(["Scene", "장면"]);
      if (el) return { success: await injectValue(el, data) };
      return { success: false };
    },

    setContext: async (data) => {
      const el = await waitForField(["Sample context", "샘플 컨텍스트"]);
      if (el) return { success: await injectValue(el, data) };
      return { success: false };
    },

    // Dedicated context opening for parent
    openModelSettings: async () => {
      const expandBtn = document.querySelector('button[aria-label*="Model settings"]');
      if (expandBtn) {
        const icon = expandBtn.querySelector('.material-symbols-outlined');
        if (icon && icon.textContent.trim() === 'expand_more') {
          expandBtn.click();
          await new Promise(r => setTimeout(r, 800)); // Slightly increased
        }
        return { success: true };
      }
      return { success: false };
    },

    // Legacy handler, kept for batch compatibility if needed
    setModelSettings: async (data) => {
      const expandBtn = document.querySelector('button[aria-label*="Model settings"]');
      if (expandBtn) {
        const icon = expandBtn.querySelector('.material-symbols-outlined');
        if (icon && icon.textContent.trim() === 'expand_more') {
          expandBtn.click();
          await new Promise(r => setTimeout(r, 600));
        }
      }
      const el = await waitForField(["Model settings", "모델 설정"]);
      if (el) return { success: await injectValue(el, data) };
      return { success: true }; 
    },

    setTemperature: async (val) => {
      // Small loop to wait for slider to be interactable
      for (let i = 0; i < 10; i++) {
        const label = findElementByLabel(["Temperature", "온도"]);
        let slider = null;
        if (label) {
          const parent = label.parentElement;
          slider = parent.querySelector('ms-slider, input[type="range"]') || 
                   parent.parentElement.querySelector('ms-slider, input[type="range"]');
        }
        
        if (!slider) {
          slider = document.querySelector('ms-slider[aria-label*="Temperature"], ms-slider');
        }

        if (slider) {
          const input = slider.tagName === 'INPUT' ? slider : slider.querySelector('input[type="range"]');
          if (input) {
            input.value = val;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
            return { success: true };
          }
        }
        await new Promise(r => setTimeout(r, 200));
      }
      return { success: false, error: "Temperature slider not found or not interactable." };
    },

    ensureSpeakerPanelOpen: async () => {
      return { success: await ensureSpeakerPanelOpen() };
    },

    closeSpeakerPanel: async () => {
      return { success: await closeSpeakerPanel() };
    },

    setAudio: async (data) => {
      const section = Array.from(document.querySelectorAll('section.audio-profile-section, section'))
        .find(s => s.textContent.includes("Audio Profile"));
      const el = section ? section.querySelector('textarea') : await waitForField(["Audio Profile"]);
      if (el) return { success: await injectValue(el, data) };
      return { success: false };
    },
    
    setDirectorNote: async (data) => {
      const selectChipOption = async (labelStr, val) => {
        for (let i = 0; i < 10; i++) {
          const labels = Array.from(document.querySelectorAll('.attribute-label, .section-heading, .label, span'));
          const labelEl = labels.find(l => l.textContent.trim().includes(labelStr));
          const btn = labelEl?.parentElement.querySelector('button[ms-button]') || 
                      labelEl?.closest('.attribute-container')?.querySelector('button');
          
          if (btn) {
            btn.click();
            await new Promise(r => setTimeout(r, 800));
            const options = Array.from(document.querySelectorAll('button.mat-mdc-menu-item, [role="menuitem"], .mat-mdc-list-item'));
            const target = options.find(opt => opt.textContent.trim().toLowerCase().includes(val.toLowerCase()));
            if (target) { target.click(); return true; }
          }
          await new Promise(r => setTimeout(r, 300));
        }
        return false;
      };
      const s1 = await selectChipOption("Style", data.style);
      const s2 = await selectChipOption("Pace", data.pace);
      return { success: s1 || s2 };
    },

    setVoice: async (data) => {
      const voiceName = data || "Enceladus"; 
      for (let i = 0; i < 10; i++) {
        const voiceCard = document.querySelector(`.voice-card[data-voice-name="${voiceName}"]`) ||
                          Array.from(document.querySelectorAll('.voice-card')).find(c => c.textContent.includes(voiceName));
        if (voiceCard) {
          const btn = voiceCard.querySelector('.voice-card-content') || voiceCard;
          if (btn) {
            btn.click();
            await new Promise(r => setTimeout(r, 800));
            return { success: true };
          }
        }
        await new Promise(r => setTimeout(r, 300));
      }
      return { success: false, error: "Enceladus voice card not found." };
    },

    peekSpeakerDrawerData: async () => {
      // Assumes drawer is already open
      const section = Array.from(document.querySelectorAll('section.audio-profile-section, section'))
        .find(s => s.textContent.includes("Audio Profile"));
      const textarea = section?.querySelector('textarea');
      if (!textarea) return { success: false, error: "Audio Profile textarea not found in open drawer." };
      return { success: true, audioProfile: textarea.value };
    },

    setSpeakerDrawerData: async (data) => {
      // Assumes drawer is already open
      const section = Array.from(document.querySelectorAll('section.audio-profile-section, section'))
        .find(s => s.textContent.includes("Audio Profile"));
      const textarea = section?.querySelector('textarea');
      if (!textarea) return { success: false, error: "Audio Profile textarea not found in open drawer." };
      return { success: await injectValue(textarea, data) };
    },

    getPageText: async () => {
      const textareas = Array.from(document.querySelectorAll('textarea'))
        .filter(t => isVisible(t) && !t.closest('mat-dialog-container, .mdc-dialog'));
      
      const sceneEl = findElementByLabel(["Scene", "장면"]);
      const contextEl = findElementByLabel(["Sample context", "샘플 컨텍스트"]);
      
      const candidates = textareas.filter(t => t !== sceneEl && t !== contextEl);
      const mainArea = candidates.length > 0 
        ? candidates.reduce((prev, current) => {
            const prevLen = (prev.value?.length || 0) + (prev.placeholder?.length || 0);
            const currLen = (current.value?.length || 0) + (current.placeholder?.length || 0);
            return prevLen < currLen ? current : prev;
          })
        : null;

      return { success: true, pageText: mainArea ? mainArea.value : "" };
    },

    getOptimizerPageState: async () => {
      // Get the main TTS text from the page first
      const textareas = Array.from(document.querySelectorAll('textarea'))
        .filter(t => isVisible(t) && !t.closest('mat-dialog-container, .mdc-dialog'));
      
      const sceneEl = findElementByLabel(["Scene", "장면"]);
      const contextEl = findElementByLabel(["Sample context", "샘플 컨텍스트"]);
      
      const candidates = textareas.filter(t => t !== sceneEl && t !== contextEl);
      const mainArea = candidates.length > 0 
        ? candidates.reduce((prev, current) => {
            const prevLen = (prev.value?.length || 0) + (prev.placeholder?.length || 0);
            const currLen = (current.value?.length || 0) + (current.placeholder?.length || 0);
            return prevLen < currLen ? current : prev;
          })
        : null;

      const pageText = mainArea ? mainArea.value : "";

      // Then get the audio profile from the drawer
      const result = await withSpeakerPanel([async () => {
        const section = Array.from(document.querySelectorAll('section.audio-profile-section, section'))
          .find(s => s.textContent.includes("Audio Profile"));
        const textarea = section?.querySelector('textarea');
        if (!textarea) return { success: false, error: "Audio Profile textarea not found." };
        return { success: true, audioProfile: textarea.value };
      }]);
      
      if (result.success && result.results && result.results[0]) {
        return { 
          success: true, 
          audioProfile: result.results[0].audioProfile,
          pageText: pageText
        };
      }
      return { success: false, error: "Failed to read Speaker settings drawer." };
    },

    optimizePageAudio: async (data) => {
      const { inputText } = data;
      return await withSpeakerPanel([async () => {
        const section = Array.from(document.querySelectorAll('section.audio-profile-section, section'))
          .find(s => s.textContent.includes("Audio Profile"));
        const textarea = section?.querySelector('textarea');
        if (!textarea) return { success: false, error: "Audio Profile textarea not found on page." };

        const currentVal = textarea.value;
        const lines = currentVal.split('\n');
        let resultLines = [];
        let inRules = false;

        // 1. Clean input text by removing non-read notes: (.*Note :.*)
        const noteRegex = /\([^)]*Note\s*:[^)]*\)/gi;
        const cleanedText = (inputText || "").replace(noteRegex, "");
        
        for (let line of lines) {
          if (line.includes('Pronunciation Rules')) inRules = true;
          else if (inRules && line.startsWith('Audio Quality')) inRules = false;

          if (inRules && line.trim().startsWith('- ')) {
            const match = line.match(/^- ([^:]+):/);
            if (match) {
              const word = match[1].trim();
              const isNeeded = cleanedText.includes(word);
              
              if (!isNeeded) continue; 
            }
          }
          resultLines.push(line);
        }

        const finalOutput = resultLines.join('\n');
        return { success: await injectValue(textarea, finalOutput) };
      }]);
    },

    setText: async (data) => {
      const mainArea = await findMainTTSArea();
      if (mainArea) return { success: await injectValue(mainArea, data) };
      return { success: false, error: "Main TTS textarea not found." };
    },

    cleanText: async () => {
      try {
        const area = await findMainTTSArea();
        if (!area) return { success: false, error: "TTS Textarea not found." };

        const lines = area.value.split('\n');
        const cleanedLines = lines.map(line => {
          // 1. Remove verse numbers like "1. ", "12. " at start
          let cleaned = line.replace(/^\d+\.\s*/, '');
          // 2. Remove '○' if it's now at the start (after removing verse number) or originally at start
          if (cleaned.startsWith('○')) {
            cleaned = cleaned.substring(1).trim();
          }
          return cleaned;
        });

        return { success: await injectValue(area, cleanedLines.join('\n')) };
      } catch (e) {
        return { success: false, error: e.message };
      }
    },

    checkPageState: async () => {

      // Check if the page is in a state that matches current progress.
      const landingButton = Array.from(document.querySelectorAll('button.text-input-container'))
        .find(b => b.textContent.trim().includes("Turn text into natural-sounding speech"));
      
      const sceneEl = findElementByLabel(["Scene", "장면"]);
      
      // If landing button is present AND scene field is NOT present, we are at the landing state.
      // If BOTH are missing, the page might be loading or in an unknown state.
      // We consider "resetRequired" true if we are at the landing state,
      // because progress beyond model selection depends on the editor being open.
      return { success: true, resetRequired: (!!landingButton && !sceneEl) };
    }
  };

  if (handlers[action]) {
    Promise.resolve(handlers[action](data))
      .then(result => sendResponse(result))
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true;
  }
});

async function ensureSpeakerPanelOpen() {
  const panelTitle = Array.from(document.querySelectorAll('.mat-mdc-dialog-title, .title'))
    .find(el => el.textContent.includes("Speaker settings"));
  
  if (panelTitle && isVisible(panelTitle)) return true;

  const trigger = document.querySelector('button.active-voice-card-trigger') || 
                  document.querySelector('button[aria-label*="voice settings"]');
  
  if (trigger) {
    trigger.click();
    await new Promise(r => setTimeout(r, 1000)); // Optimized leading delay
    return true;
  }
  return false;
}

async function closeSpeakerPanel() {
  for (let i = 0; i < 10; i++) {
    const closeBtn = document.querySelector('button[mat-dialog-close]') || 
                     document.querySelector('button[data-test-close-button]') ||
                     document.querySelector('button[aria-label*="닫기"]') ||
                     document.querySelector('button[aria-label*="close"]') ||
                     Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Close') || b.textContent.includes('닫기'));
    
    if (closeBtn && isVisible(closeBtn)) {
      closeBtn.click();
      await new Promise(r => setTimeout(r, 1050)); // Adjusted to 70% (1050ms)
      return true;
    }
    await new Promise(r => setTimeout(r, 200));
  }
  return false;
}

async function waitForField(labels) {
  const find = () => findElementByLabel(labels);
  let el = find();
  
  if (!el) {
    const landingButton = Array.from(document.querySelectorAll('button.text-input-container'))
      .find(b => b.textContent.trim().includes("Turn text into natural-sounding speech"));
    
    if (landingButton) {
      landingButton.click();
      for (let i = 0; i < 10; i++) {
        await new Promise(r => setTimeout(r, 500));
        el = find();
        if (el) break;
      }
    }
  }
  return el;
}

async function injectValue(el, value) {
  if (!el) return false;
  const safeValue = value || "";
  
  el.focus();
  await new Promise(r => setTimeout(r, 100));

  el.value = safeValue;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  
  if (el.getAttribute('contenteditable') === 'true') {
    el.innerText = safeValue;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  await new Promise(r => setTimeout(r, 200));
  const currentVal = el.value || el.innerText || "";
  
  if (currentVal.length < safeValue.length * 0.5) {
    try {
      el.select();
      document.execCommand('insertText', false, safeValue);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {
      console.error("execCommand failed", e);
    }
  }

  el.blur();
  const finalVal = el.value || el.innerText || "";
  return finalVal.length > 0;
}

function findElementByLabel(labels) {
  const allElements = Array.from(document.querySelectorAll('label, span, div, p, h1, h2, h3'));
  
  const labelCandidates = allElements.filter(el => {
    const text = el.textContent.trim().toLowerCase();
    return labels.some(l => text === l.toLowerCase() || text.startsWith(l.toLowerCase()));
  }).sort((a, b) => a.textContent.length - b.textContent.length);

  const allInputs = Array.from(document.querySelectorAll('textarea, input, [role="textbox"]'))
    .filter(isVisible);

  for (const label of labelCandidates) {
    if (label.htmlFor) {
      const el = document.getElementById(label.htmlFor);
      if (el && isVisible(el)) return el;
    }

    const inside = label.querySelector('textarea, input, [role="textbox"]');
    if (inside && isVisible(inside)) return inside;

    const followingInputs = allInputs.filter(input => 
      (label.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING)
    );
    
    if (followingInputs.length > 0) {
      const input = followingInputs[0];
      return input;
    }
  }

  for (const l of labels) {
    const el = document.querySelector(`textarea[placeholder*="${l}"], input[placeholder*="${l}"]`);
    if (el && isVisible(el)) return el;
  }

  return null;
}

function isVisible(el) {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

async function findMainTTSArea() {
  const textareas = Array.from(document.querySelectorAll('textarea'))
    .filter(t => isVisible(t) && !t.closest('mat-dialog-container, .mdc-dialog'));

  const sceneEl = findElementByLabel(["Scene", "장면"]);
  const contextEl = findElementByLabel(["Sample context", "샘플 컨텍스트"]);

  const candidates = textareas.filter(t => t !== sceneEl && t !== contextEl);
  if (candidates.length === 0) return null;

  return candidates.reduce((prev, current) => {
    const prevLen = (prev.value?.length || 0) + (prev.placeholder?.length || 0);
    const currLen = (current.value?.length || 0) + (current.placeholder?.length || 0);
    return prevLen < currLen ? current : prev;
  });
}
