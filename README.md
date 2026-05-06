# AI Studio Setter Chrome Extension

## Overview
This extension automates the setup of Google AI Studio's Speech Generation page.

## Features
- Step-by-step automation with success/failure reporting.
- Automatic field detection using labels and placeholders.
- Clipboard fallback: If a field fails to populate, the target content is provided for easy copying.
- Supports Korean and English UI labels.

## Installation
1. Open Chrome and go to `chrome://extensions/`.
2. Enable "Developer mode" in the top right.
3. Click "Load unpacked" and select this project folder.

## Usage
1. Navigate to `https://aistudio.google.com/generate-speech?model=gemini-2.5-pro-preview-tts`.
2. Click the extension icon in the toolbar.
3. Click "Start Automation".
4. Monitor the progress in the popup.

## Technical Details
- **Manifest V3**: Uses modern extension standards.
- **Content Scripts**: Injects logic directly into the AI Studio page.
- **Robust Selectors**: Uses proximity-based label searching to find inputs, making it resilient to minor UI changes.

## Dependencies
- awesome-design-md's CLAUDE DESIGN.MD has been used for GUI theme

## Note
This extension has been created with gemini-cli.