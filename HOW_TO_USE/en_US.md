# How to Use AI Studio Setter

AI Studio Setter is a tool that automates Google AI Studio's TTS settings to make creating Bible reading audio easier.

## Key Features

1. **Automation (Run Tab)**:
   - Automatically performs repetitive tasks required for TTS generation.
   - Execution Steps:
      1. Model Selection (Default: Gemini 2.5 Pro Preview TTS)
      2. Set Scene and Sample Context
      3. Adjust Model Settings - Temperature
      4. Set Audio Profile and Director's Note
      5. Select Voice (Default: Enceladus)
      6. Insert Sample Text

2. **Edit Settings (Edit Tab)**:
   - Review or modify the text to be inserted in each automation step.
   - Changes are saved automatically.

3. **Optimization (Optimize Tab)**:
   - Automatically detects and removes pronunciation rules in the Audio Profile that are not included in the current input text. This saves tokens and improves generation speed/quality.

## Advanced TTS Syntax and Tips

Utilize Audio Profile and TTS model characteristics for more sophisticated audio.

- **Additional Director's Notes**: Insert instructions within the text or at the end of lines using `(Note: ...)` format. This provides individual guidance for specific sentences beyond the base profile.
- **Emphasis**: Wrap words that need attention with `**word**` or `__word__`. This is effective for words that are frequently mispronounced.
- **Identification Aids**: Use numbering like `1)`, `2)`, `3)` to help identify content in complex sentence structures.
- **Context Separation**: Use `<-/->` symbols to mark completely separated contexts. Useful when comma insertion alone isn't enough to prevent the TTS from merging unrelated phrases.

### Cautions

AI quality may degrade in other areas if too many constraints are applied. Use caution not to over-constrain the model.

## Usage Steps

1. Access [Google AI Studio](https://aistudio.google.com/).
2. Click `Start Automation` in the `Run` tab.
3. Wait until all steps turn green (`Success`).
4. If it stops or a `Failure` occurs, re-running that step usually fixes it. If not, copy the text from the `Manual Action Required` area and paste it manually.

## Precautions

- Avoid interacting with the browser window during automation.
- If a step fails, you can click it to retry.
- Automation may not work if the page structure changes.
