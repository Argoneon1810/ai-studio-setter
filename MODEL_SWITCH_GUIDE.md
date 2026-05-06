# Model Switching Guide (Google AI Studio)

This document outlines the GUI-based procedure for switching the model to **Gemini 2.5 Pro Preview TTS** when the current selection is incorrect.

## GUI Procedure

1.  **Open Model Selector**: Click the current model card to open the selection drawer.
    - **Selector**: `button.model-selector-card` (contains text "Gemini 2.5 Pro Preview TTS" or current model name).
2.  **Wait for Drawer**: Wait for the model selection drawer/modal to fully animate open.
3.  **Filter for Audio Models**: Click the "Audio" category chip to narrow down the list.
    - **Selector**: `button[variant="filter-chip"]` containing the text "Audio".
4.  **Select TTS Model**: Click the specific "Gemini 2.5 Pro Preview TTS" row.
    - **Selector**: `button#model-carousel-row-models/gemini-2.5-pro-preview-tts` or button containing "Gemini 2.5 Pro Preview TTS".

## Proposed Architecture (for Automation)

If implementing via the extension's automation engine, the following structure should be used:

### 1. Root Node: Set Model (Nested Parent)
- **ID**: `step-model-parent`
- **Action**: `openModelSelectorDrawer` (Content script handler to click the model card and wait).
- **Type**: Parent with Action (Nested).

### 2. Child Nodes:
- **Step 1: Filter Audio**
    - **Action**: `filterAudioModels` (Content script handler to click the "Audio" chip).
- **Step 2: Select Specific Model**
    - **Action**: `selectTTSModel` (Content script handler to click the Gemini 2.5 Pro row).

## Reference Selectors

### Model Selector Card
```html
<button class="model-selector-card">
  <span class="title">Gemini 2.5 Pro Preview TTS</span>
  <span class="subtitle">gemini-2.5-pro-preview-tts</span>
</button>
```

### Audio Filter Chip
```html
<button variant="filter-chip" class="ms-button-filter-chip"> Audio </button>
```

### Model Selection Button
```html
<button id="model-carousel-row-models/gemini-2.5-pro-preview-tts" class="content-button">
  <span class="model-title-text"> Gemini 2.5 Pro Preview TTS </span>
</button>
```
