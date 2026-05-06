# AI Studio Setter - Project Memory & Architecture

## Project Overview
A Chrome Extension designed to automate the configuration of Google AI Studio for high-quality TTS generation (specifically for Bible reading scenarios).

## Architectural Insights (2026-05-05)

### 1. Robust Element Discovery (Proximity Strategy)
- **Problem**: Multiple textareas in AI Studio (Scene, Context, etc.) share similar parent structures, leading to selector collisions.
- **Solution**: Implemented a "Label-Following-Input" strategy. Find the exact label text first, then locate the nearest following input/textarea in the DOM order (`Node.DOCUMENT_POSITION_FOLLOWING`). This mirrors human visual reading order and is more resilient than parent-child depth matching.

### 2. Async Message Handling in Extensions
- **Problem**: Asynchronous handlers (like those involving `setTimeout` or waiting for DOM elements) in `content.js` would send responses to the popup before completion, causing false failure reports.
- **Solution**: Always wrap the handler execution in `Promise.resolve().then()` and critically return `true` from the `chrome.runtime.onMessage.addListener` callback to keep the message channel open for the asynchronous response.

### 3. State Management vs. DOM Manipulation
- **Problem**: Setting `el.value` directly often doesn't trigger the internal state updates of modern frameworks (Angular/React).
- **Solution**: 
    - Use `el.dispatchEvent(new Event('input', { bubbles: true }))` followed by `change`.
    - For high-stakes selections (like Voice), prefer direct `click()` events on the actual GUI buttons over value manipulation to ensure internal JS state sync.

### 4. Dynamic UI Navigation (Auto-Expansion)
- **Problem**: Many settings are hidden behind "Expand" buttons or in modal drawers.
- **Solution**: Created helper functions (`ensureSpeakerPanelOpen`, expansion checks) that verify the visibility of a section before attempting input. If hidden, the script programmatically clicks the trigger and waits for the animation to finish (approx. 500-800ms).

### 5. Design System Integration (Claude.com Style)
- **Theme**: Implemented a warm cream-based editorial theme using `Cormorant Garamond` (Serif substitute) and `Inter`.
- **Dark Mode**: Leveraged CSS variables for dynamic theme switching, persisting the user preference in `localStorage`.

## Maintenance
- Use `python3 build_zip.py` to regenerate the extension package after any modifications.
- Reference `awesome-deisgn-md/DESIGN.md` for any further visual tweaks.
