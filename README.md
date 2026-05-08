# AI Studio Setter Chrome Extension

## Overview
This extension automates the setup of Google AI Studio's Speech Generation page.

## Features
- Step-by-step automation with success/failure reporting.
- Automatic field detection using labels and placeholders.
- Clipboard fallback: If a field fails to populate, the target content is provided for easy copying.
- Supports Korean and English UI labels.

## Installation

### Fresh Install

#### GitHub side
> without `git` cli
1. Click `Code` (the green button), and find `Download ZIP` in the popup.
2. Uncompress the zip into your desired directory. This directory will act as an installation directory of this extension. Do not move.
3. Go to the `Chrome Side` section and follow the rest.

> with `git` cli
1. Go to a directory that you want this extension to stay, and open `cmd`.
2. Type `git clone https://github.com/Argoneon1810/ai-studio-setter`.
3. Go to the `Chrome Side` section and follow the rest.

#### Chrome side
1. Open Chrome and go to `chrome://extensions/`.
2. Enable "Developer mode" in the top right.
3. Click "Load unpacked" and select this project folder.

### Update
**!!! Data Safety Warning !!!**
> **Backup Before Update**
- This extension is still in a work in progress. **It is highly probable that to update the extension will corrupt your valuable prompts**, and **it is not restorable**.
- Be sure to **BACK UP YOUR SETTINGS by WHATEVER MEAN** you can access.
- If backup feature exists in your current version, use it (`Settings` tab -> `Backup Settings`). But **Do Not Trust**. Some of the values you can set might be unintentionally excluded in the backup file.
- Before you commit updating the extension or clearing browser data, beware of this coincidences.

> To update, you can simply follow the exact same step of the fresh install.


## Usage
1. Navigate to `https://aistudio.google.com/generate-speech?model=gemini-2.5-pro-preview-tts`.
2. Click the extension icon in the toolbar.
3. Click "Start Automation".
4. Monitor the progress in the popup.

## Data Safety & Updates
- **Settings Persistence**: Your settings are stored in `chrome.storage.local` and will persist across extension updates.
- **CRITICAL WARNING**: Always **Backup your settings** (Settings Tab -> Backup) before updating the extension or clearing browser data. Technical failures or structural changes during updates can occasionally lead to data loss.
- **Recovery**: If the UI behaves unexpectedly after an update, use the "Reset Settings" button in the Settings tab to restore the default configuration, then re-import your backup if needed.

## Technical Details
- **Manifest V3**: Uses modern extension standards.
- **Content Scripts**: Injects logic directly into the AI Studio page.
- **Robust Selectors**: Uses proximity-based label searching to find inputs, making it resilient to minor UI changes.

## Dependencies
- awesome-design-md's CLAUDE DESIGN.MD has been used for GUI theme

## Note
This extension has been created with gemini-cli.