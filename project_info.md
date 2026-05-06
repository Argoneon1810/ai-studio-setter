# overview
chrome extension 개발

# app behaviour
1. 이 크롬 익스텐션은 유저가 크롬 익스텐션을 클릭하면 팝업을 표시하며 작동 시작
2. (step by step execution)? 방식으로 동작해야 하며, 각 단계의 성패 여부를 보고해야 함

# app task
1. 현재 열려 있는 탭이 `https://aistudio.google.com/`가 맞는지 확인하기. 맞지 않다면 실패 보고
2. 선택된 모델이 `gemini-2.5-pro-preview-tts`이 맞는지 확인하기 (맞다면 `https://aistudio.google.com/generate-speech?model=gemini-2.5-pro-preview-tts`일 것). 아니라면 선택된 모델을 지정된 모델로 바꾸고 성공 보고. 바꾸는 데 실패했다면 실패 보고.
3. `scene`, `sample context`, `model settings`, `speaker settings - audio profile`, `speaker settings - Director's Note`, `speaker settings - voice`, `unnamed (읽을 텍스트 영역이나 이 칸에 따로 이름이 없음)`항목을 순서대로 `sample_filled.html`의 것으로 설정하기. 하나씩 성공 여부를 보고. 실패시 원래 넣으려고 했던 항목을 유저가 클립보드로 복사할 수 있도록 제공하여, 변경된 GUI 항목에 유저가 적절히 삽입할 수 있도록 보조.
4. 아무것도 입력하지 않은 `https://aistudio.google.com/generate-speech?model=gemini-2.5-pro-preview-tts`의 상태는 `sample_empty.html` 참고하기

## elements in `sample_filled.html`
### 1. Scene
- Physical and Environmental Setting
	- Bible reading in front of the general public, in a calm hall.
### 2. Sample Context
- Persona
	- Role: Professional Korean news anchor
	- Tone: Calm, Authoritative, Restrained
- Directors Notes (Meta-persona directives guiding the TTS actor. These must be strictly obeyed without affecting the core persona)
	- Production Director: Governs flow, pacing, and contextual breaks (e.g., pausing sufficiently at commas).
	- Audio Director: Governs acoustic constraints (e.g., minimize breath, strong DeHiss).
	- Pronunciation Director: Governs specific articulation and emphasis rules for the given text.

### 3. Run Settings > Audio Profile
- Vocal Characteristics
	- Pitch: Low-pitched with a narrow pitch range
	- Intonation: Restrained but natural prosody. Avoid dramatic melodic shifts, yet strictly preserve the organic cadence of human speech to prevent a robotic or synthetic tone
	- Cadence at Pauses: At all internal pause points (commas, before quotes), ensure a clear and natural downward pitch shift. Strictly avoid holding a high or neutral pitch at breaks to ensure seamless audio splicing and prevent a theatrical 'hanging' tone
	- Dynamics: Emphasize target words strictly via gentle and subtle volume amplitude. Restrain vocal effort and air pressure to avoid sounding aggressive or overly forceful
	- Articulation: Highly articulate and clear
	- Texture: Smooth, natural, and soft
	- Dialogue Handling: Read quotes objectively without theatrical acting or exaggerated character voices, but maintain natural speech phrasing and rhythm to ensure a realistic flow
- Pacing and Rhythm
	- Target WPM: 120
	- Pacing Style: Slightly fast but strictly controlled at target WPM
	- Vowel Control: Keep syllable endings firm and crisp; strictly avoid trailing or drawn-out vowels
	- Pause Logic: Execute distinct, elongated pauses at commas and before dialogue. Treat these internal breaks as strict timing pauses only, without any audible inhalation. Do not breathe. Treat the specific symbol '<-/->' as a hard context boundary indicating disconnected scopes; execute a deliberate pause at this symbol without vocalizing it, ensuring no continuity between the surrounding phrases.
- Pronunciation Rules (Phoneme Overrides)
	- 네: Replacement: 내, IPA: [nɛ], Purpose: Force standard open-mid front vowel [nɛ] to prevent the dialectal vowel shift to [ni] (e.g., strictly prevent '네가' from sounding like '니가')
	- 어찌하여: IPA: [ʌ.t͈ɕi.ha.jʌ], Purpose: Force the tense/fortis consonant [t͈ɕ] for the syllable '찌'. Strictly prohibit the aspirated consonant [tɕʰ] to prevent the word from sounding like '어치하여' [ʌ.tɕʰi.ha.jʌ]
	- 과자: IPA: [kwa.dʑa], Purpose: Force the lax/lenis consonant [k] for the syllable '과' as pronounced in '과일' (fruit). Strictly prohibit the tense/fortis consonant [k͈] to prevent the word from sounding like the dialectal '꽈자' [k͈wa.dʑa]
	- 므낫세: Replacement: 므낟세, IPA: [mɯ.nat̚.s͈e], Purpose: Force precise articulation of the coda consonant to prevent the word from merging into '므나세'
	- 때에: IPA: [t͈ɛ.e], Purpose: Force distinct pronunciation of '에' without additional stress. Strictly prohibit the addition of a palatal glide (e.g., must not sound like '때예' [t͈ɛ.je])
	- 지휘관: Replacement: 지위관, IPA: [tɕi.wi.gwan], Purpose: Force pronunciation as '지위관' to prevent unnatural emphasis or excessive airflow on the '휘' syllable.
- Audio Quality
	- Mastering: Fully mastered, broadcast-ready audio
	- Breathing Suppression: Absolute zero breathing sounds or inhalations
	- Noise Control: Eliminate all digital artifacts, mechanical noise, and mouth clicks
- Execution Constraints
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
		- No vocalization of numerical attention markers (e.g., '1)', '2)') or pause symbols (e.g., '<-/->')

### 4. Run Settings > Director's Note (드롭다운 선택)
- Style: `Empathetic`
- Pace: `The Drift`
- Accent: `None` (또는 기본값)

### 5. Sample Text Input

```
(Master Director's Note: Do not be creative. Pause when it is directed, and read as it is directed.)
(Audio Director's Note: Read slow and patiently. Read '왕' very carefully and vividly, and be careful not to pronounce it as '완')

역대하 12장

**르호보암 왕**은 예루살렘에서 스스로 세력을 굳게 하여 다스리니라. (Note: '르호보암'과 '왕'을 각각 또렷하게 구분하여 읽되, 둘 사이에 공백을 두지 말 것) (Note: '왕은'의 '왕'은 '왕왕'의 '왕', '은'은 '은혜'의 '은'으로 읽기) (Note: 고유명사 '르호보암' 분명하게 읽기)

**르호보암**이 **왕위**에 오를 때에 나이가 사십 일 세라. (Note: '왕위'의 '왕'은 '왕래'의 '왕', '위험'의 '위'의 결합으로 발음) (Note: 고유명사 '르호보암' 분명하게 읽기)

예루살렘, **곧,** 여호와께서 **이스라엘**의 모든 지파 중에서 택하여, 그의 이름을 두신 성에서, 십 칠 년 동안 다스리니라. **르호보암**의 어머니의 이름은 **나아마**요, **암몬** 여인이더라. (Note: '곧' 전후에 충분히 여백을 두고, '곧' 역시 또렷하고 천천히 읽어, 발음을 틀리지 않도록 주의할 것) (Note: '르호보암', '이스라엘', '나아마', '암몬' 등의 고유명사 또렷하게 읽기)

**르호보암**이 악을 행하였으니, 이는 그가 1) 여호와를 구하는 2) 마음을 3) 굳게 하지 아니함이었더라. (Note: 고유명사 '르호보암' 분명하게 읽기) (Note: '여호와를 구하는'은 JEHOVAH를 rescue하는 것이 아니라, Pleasing to GOD 이므로, 강세 배치를 각별히 주의)

**르호보암**의 처음부터 끝까지의 행적은, 선지자 **스마야**와 선견자 **잇도**의 족보책에 기록되지 아니하였느냐? (Note: '선지자'는 '먼저 안 자'의 뜻. 또렷하게 읽기) (Note: '선견자'는 '먼저 본 자'의 뜻. 또렷하게 읽기) (Note: '르호보암', '스마야', '잇도' 등의 고유명사 분명하게 읽기)

**르호보암**과 **여로보암** 사이에 항상 전쟁이 있으니라 (Note: '르호보암', '여로보암' 등의 고유명사 분명하게 읽기)

**르호보암**이 1) 그의 조상들과 2) 함께 누우매, **다윗 성**에 장사되고, 그의 아들 **아비야**가 그를 대신하여 왕이 되니라 (Note: '다윗'과 '성'을 각각 또렷하게 구분하여 읽되, 둘 사이에 공백을 두지 말 것) (Note: 고유명사 '르호보암', '아비야' 등을 분명하게 읽기)
```