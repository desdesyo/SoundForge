# SoundForge — база знаний и обязательные правила

Версия: 1.8.0. Статус: браузерная архитектура утверждена; доступны FM-, гитарный и флейтовый синтезаторы, а также генератор оригинальных музыкальных групп Drill.

## Назначение
SoundForge — автономная среда создания звуков по естественно-языковому описанию. Пользователь описывает результат; оператор переводит запрос в JSON по утверждённой схеме и выбирает зарегистрированный шаблон. Движок создаёт звук локально в браузере. Результат можно прослушать, скачать и сохранить в библиотеку проекта.

Цель — не набор коротких сигналов, а система сложных звуков: одиночных событий, инструментов, групп событий, длинных последовательностей и звуковых сцен.

## Запрет обязательных платных и серверных зависимостей
- Основной рендер выполняется на устройстве пользователя в современном браузере.
- Не использовать платные API, платные SaaS, аренду GPU/VM, обязательные облачные функции или внешние генеративные сервисы.
- Не требовать Python, NumPy, серверного Node.js или GitHub Actions для создания и прослушивания звука.
- GitHub — версионируемое хранилище кода, шаблонов, базы знаний, лицензированных исходных библиотек и результатов.
- GitHub Actions может быть необязательным помощником для проверки репозитория, но не является частью движка.
- После загрузки интерфейс должен стремиться к офлайн-работе; сеть нужна для получения обновлений и публикации файлов.
- Не загружать аудио пользователя на сервер без явного действия пользователя.

## Целевая архитектура
1. Operator/task planner — перевод описания в JSON по утверждённому контракту.
2. Knowledge base — правила, возможности, шаблоны, ограничения, лицензии, критерии проверки.
3. Browser UI — ввод задачи, выбор шаблона/окружения/режима, прослушивание, экспорт.
4. DSP engine на JavaScript/TypeScript — локальная генерация и обработка сигнала.
5. Web Audio API — мониторинг, воспроизведение, маршрутизация и интерактивное управление.
6. AudioWorklet — будущий модуль для потоковой генерации в реальном времени и низкой задержки.
7. WASM — необязательная локальная оптимизация тяжёлых DSP-алгоритмов; не обязательна для базового запуска.
8. GitHub Sound Library — шаблоны, исходные записи, индекс, результаты и отчёты.

Текущая версия использует JavaScript DSP и WAV-экспорт в браузере. FM-движок реализует генератор несущей/модулятора, ADSR, LFO-вибрато, low-pass фильтр и полифоническое live-воспроизведение. Гитарный движок использует алгоритм Karplus–Strong: возбуждение струны шумовым импульсом, петлю задержки с затуханием, демпфирование, атаку щипка и простую составляющую корпуса. Оба движка поддерживают live note-on/note-off и локальный WAV-экспорт. AudioWorklet и WASM остаются будущими необязательными этапами.

## Обязательный рабочий процесс
1. Прочитать эту базу знаний, OPERATOR_POLICY.md, protocol/command.schema.json и templates/catalog.json.
2. Определить тип: одиночный звук, группа/последовательность, инструмент, удержание клавиши, loop или звуковая сцена.
3. Найти точный активный шаблон; проверить операции, окружения и режимы.
4. Если шаблон заблокирован или отсутствует, не рендерить заглушку. Зафиксировать недостающие данные/алгоритм.
5. Создать задачу с уникальным ID и воспроизводимым seed.
6. Выполнить локальный рендер, экспортировать WAV и отчёт.
7. Проверить декодирование, sample rate, каналы, разрядность, длительность, peak/clipping и хеш при сохранении.
8. Отдельно оценить звук на слух. Если реальное прослушивание недоступно, статус остаётся pending_listening.
9. Не перезаписывать принятые результаты. Новые версии получают новый ID и отдельную папку.

## Статусы шаблонов и запрет импровизации
- enabled — рецепт зарегистрирован, код рендера реализован и проверен технически.
- requires_library — алгоритм зависит от исходных записей/таблиц, которые ещё не добавлены, не лицензированы или не проиндексированы.
- blocked — отсутствует реализация или не выполнены требования безопасности/лицензирования.

Нельзя заменять реалистичный запрос писком, свистом, случайным шумом, произвольным семплом или неутверждённым шаблоном. Не выдумывать настройки DSP. Все ADSR, осцилляторы, модуляции, фильтры, эффекты, loop points, release, тайминги, панорама, окружение и экспорт должны находиться в версионируемых шаблонах.

## Целевые звуковые семейства

### Инструменты и тональные источники
FM/AM-синтез, аддитивный и субтрактивный синтез; ADSR attack/decay/sustain/release; key-down/hold и key-up; непрерывное воспроизведение и loop с контролем шва; ноты и velocity; бас, синтезаторные тембры, скрипка с тремоло, гитара и артикуляции. Многослойные инструменты должны учитывать атаку, корпус, струну/язык/механику, гармоники и шум трения.

### Реальные события и материалы
Шаги, бег, прыжки, падения, одежда и контакт с поверхностью; предметы, двери, металл, дерево, стекло, ткань, вода, транспорт и окружение. Сложные механические/оружейные звуки строить слоями и не выдавать один импульс за готовый реалистичный результат.

### Животные и голосовые источники
Мяуканье кошки и другие вокализации строить на лицензированных размеченных записях и контролируемых pitch/time/formant-процессах. Не объявлять синтез убедительным без прослушивания и достаточного исходного материала.

### Группы и сцены
Несколько независимо редактируемых источников с общей временной шкалой; согласованная акустика помещения/улицы; воспроизводимые вариации по seed; отсутствие механического копирования одного и того же фрагмента.

## Семейство флейт (1.3.0)\n\nДобавлен локальный процедурный синтез флейтового семейства: концертная поперечная флейта, пикколо, альтовая флейта, флейта Пана и блокфлейта. Модель формирует основной тон и верхние гармоники, шум дыхания, шум атаки (chiff), задержанное вибрато и плавный release. Пресеты хранятся в templates/catalog.json, воспроизведение и WAV-экспорт выполняются в браузере. Это синтетические приближения, не записи настоящих инструментов; качество сходства требует отдельного прослушивания.\n\n## Пространство и эффекты
Каждый шаблон явно описывает ранние отражения и задержки, реверберацию и decay, эхо/delay, фильтрацию и спектральные изменения среды, стереоположение и дистанцию, окклюзию/приглушение и движение источника, если эти возможности поддерживаются. Профили: сухая улица, улица после дождя, небольшая комната, большое помещение, промышленный ангар и нейтральное пространство. Не применять один универсальный reverb ко всем материалам.

## Пользовательские библиотеки
Предусмотреть наборы instrument_waveforms, instrument_envelopes, animal_vocalizations, species_labels, source_licenses, weapon_transients, mechanism_layers, environment_impulses, guitar_notes, guitar_articulations, room impulse responses и Foley/material recordings. Для каждого источника хранить происхождение, лицензию, тип, частоту дискретизации, каналы, длительность, метки, loop points, нормализацию и хеш. Неизвестная лицензия не означает разрешение на распространение. Оригиналы не модифицировать.

## Форматы и мобильная производительность
Базовый экспорт: WAV PCM 16/24-bit, mono/stereo, 44.1/48/96 kHz. Сохранять JSON-задачу и JSON-отчёт рядом с аудио. Приоритет — Android Chrome и desktop Chromium. Длительные задачи переносить в Worker/AudioWorklet; ограничивать ресурсы, предусмотреть прогресс, отмену и обработку ошибок. Не требовать установки приложения или локальной сборочной среды.

## Текущая реализация и честные границы
Браузерная версия локально реализует четыре активных шаблона: footstep_wet_asphalt_v1, human_running_wet_asphalt_v1, fm_synth_voice_v1 и guitar_pluck_v1. FM-пресеты: Soft Pad, Round Bass, FM Bell. Гитарные пресеты: акустическая со стальными струнами, классическая нейлоновая, электрогитара с чистым звуком, электрогитара с перегрузом, акустическая 12-струнная. Гитары являются процедурными щипковыми моделями, а не записями настоящих инструментов; их акустическая достоверность требует прослушивания и дальнейшей настройки. Остальные гибридные семейства остаются requires_library и не исполняются. Технический экспорт не доказывает акустическую достоверность; нужна реальная оценка прослушиванием. Предыдущий Python-рендер остаётся историческим кодом и не является обязательным runtime.

## План развития
A. Браузерный рендер и экспорт существующих активных шаблонов.  
B. Валидация JSON по общей схеме и единый контракт между оператором и UI.  
C. Web Audio playback, loop/hold-release и управление нотами — базовая реализация FM-клавиатуры добавлена; доработать полифонию/петли и экспорт фраз.  
D. DSP: FM-осцилляторы, фильтр, ADSR и LFO — первая версия реализована; расширять алгоритмы и тестировать на слух.  
E. Сцены, группы, таймлайн, панорама и пространственные профили.  
F. Импорт и индексация пользовательских аудиобаз с лицензиями.  
G. Гибридные шаблоны: инструменты, животные, механика; первая процедурная гитарная модель Karplus–Strong и пять тембров добавлены, дальнейшая настройка требует прослушивания.  
H. AudioWorklet для live-режима; WASM только при необходимости и локально.  
I. Автономное кеширование/PWA, GitHub sync и проверяемые релизы.

Ни один этап не завершён только по наличию файла. Нужны технические тесты и отдельное подтверждение качества на слух.

### Актуальный статус дорожной карты (2026-12-10)

- **A — частично:** локальный browser render/export работает для нескольких активных семейств и генераторов; универсальный исполнитель всех шаблонов и полный экспорт фраз/проектов ещё не завершены.
- **B — частично:** есть protocol JSON schema и проверки отдельных шаблонов; единая runtime-валидация по схеме не подключена ко всем путям UI и рендера.
- **C — частично:** Web Audio keyboard, ADSR note-off, voice pool и MIDI file import/export в секвенсоре реализованы; sustain pedal, live MIDI input/CC, loop recording и полноценная запись фраз остаются.
- **D — частично:** FM до 4 операторов, AM, additive, ADSR на оператор, фильтр и LFO есть; дальнейшие алгоритмы и Android/browser audio QA + пользовательское прослушивание остаются.
- **E — частично:** Sequencer v2 реализует 8 дорожек, Piano Roll, длительность нот, Velocity, track-gain automation, секционный arrange timeline, JSON project save/load, MIDI import/export, master WAV и 8 stem WAV в ZIP. Ограничения: до 16 тактов, automation пока только громкость дорожки с 16-step кривой на секцию; полноценный clip-based DAW, универсальные сцены и общий spatial mixer остаются.
- **F — не реализовано:** импорт, индексация и лицензирование пользовательских sample/audio libraries.
- **G — частично:** есть синтезаторы, пять гитарных и пять флейтовых тембров; гибридные шаблоны животных и механики, а также более реалистичные акустические семейства остаются.
- **H — не реализовано:** AudioWorklet live engine; WASM не вводить без подтверждённой необходимости и только локально.
- **I — частично:** GitHub Pages CI/deploy и error registry работают; PWA/offline cache, синхронизация пользовательских проектов и формализованные проверяемые релизы остаются.

Sequencer v2: browser-only проектный инструмент с 8 дорожками, 16 шагами на такт, 40–240 BPM, named sections, localStorage + JSON project save/load, piano roll MIDI 36–84, note duration, velocity per track/step, track-gain automation, section arrangement, Standard MIDI File import/export, master PCM24 WAV и 8 отдельных PCM24 stem WAV в ZIP. CI проверяет project schema, multi-section render, velocity, automation, MIDI roundtrip, WAV и ZIP. Границы: максимум 16 тактов на рендер, MIDI импорт квантуется к 1/16 и использует первый tempo event; SMPTE timing не поддерживается; Piano Roll сейчас редактирует первый такт выбранной секции; automation — только громкость дорожки, кривая повторяется по тактам секции. Проект сохраняется локально в браузере/JSON, облачной синхронизации нет. Это ещё не полноценный DAW. Browser/Android interaction и слуховая оценка остаются отдельной ручной проверкой.


## Генератор музыкальных групп Drill (1.4.0)

Шаблон `drill_beat_v1` — локальный browser-DSP генератор оригинального Dark Drill. Текущий рецепт: UK Drill, 142 BPM, 4/4, F minor, 32 такта (около 54.1 секунды), секции intro/main/breakdown/drop/variation/outro. Слои: синтезированный kick, snare, closed/open hats, clap, низкая перкуссия, монофонический 808 с реальным glide между нотами (не менее двух осмысленных слайдов на четыре такта), редкая минорная гитарная фигура, сдержанный pad, riser и crash. Seed обеспечивает воспроизводимую вариацию. Экспортный ZIP содержит стереомастер WAV, четыре моно stem WAV, 18 отдельных звуков WAV, `project.json`, `task.json` и `report.json`. WAV PCM 24-bit, 48 kHz. Техническая проверка включает целостность ZIP CRC, RIFF/WAVE заголовки, формат мастера, длительность и отсутствие цифрового клиппинга. Технический тест не заменяет прослушивание: `listening_status` остаётся `pending_listening` до оценки пользователем.


## Drill production doctrine (1.5.0) — mandatory, not advisory

The Drill generator is deliberately constrained to a coherent UK Drill. These are implementation invariants, not prompt suggestions:
- Session: 138–145 BPM, 4/4, half-time feel; current default 142 BPM.
- Harmony: natural-minor basis; choose the key first and tune every bass note to the scale.
- Bass: mono/one-note-at-a-time 808, controlled portamento between named pitches (not a one-shot upward pitch wobble), sustained notes with space for kick, at least two intentional pitch slides in each four-bar phrase; do not slide every note.
- Drums: beat-3 half-time snare anchor, syncopated kick with offbeat placements, triplet-capable hats with swing, velocity accents/ghost notes, short dry snare and restrained percussion.
- Melody: one sparse motif (piano, strings, bell, guitar or licensed sample) in a minor scale; use silence and short phrases, avoid continuous chord/melody stacking, preserve a clear vocal lane.
- Form: intro, main/verse, breakdown/transition, drop/hook, variation, outro. Use dropouts and returns (especially bass and drums) rather than generic risers on every transition.
- Mix: separate sub from kick transient, keep melodic layers out of the low end, apply restrained sidechain/ducking and saturation only where it improves translation to small speakers.
- Regional coherence: the current template uses a UK Drill pocket. Chicago patterns are a separate future template, not randomly blended into this one.
- Sampling: no copying article examples or commercial records. Only original synthesis or user-provided/approved samples with documented usage rights.

Sources used as production references (summarized, not copied): Tracklib, “How to Make a Drill Beat From Scratch” (https://www.tracklib.com/blog/drill-beat); WavGrind, “How To Produce Drill Beats” (https://wavgrind.com/blogs/music-production/how-to-produce-drill-beats); PushMusic, “Как сделать дрилл-бит” (https://push-music.ru/blog/kak-sdelat-drill-bit); eMastered, “How to Make a Drill Beat” (https://emastered.com/blog/how-to-make-a-drill-beat).

Implementation boundary: code-level guard `validateDrillTemplate` rejects any Drill recipe that violates the tempo, meter, minor-mode, bass glide, drum-pocket, hat-grid, or arrangement contract. This is a deterministic genre-structure check, not an AI model trained on audio and not proof of subjective quality. Every exported track remains `pending_listening` until heard and accepted.


## Sexy Drill / R&B Drill doctrine (1.6.0) — separate subgenre, not a replacement for UK Drill

Reference added: Afroplug, “How to Make Sexy Drill Beats like Cash Cobain” (https://afroplug.com/blog/sexy-drill/). The article describes Sexy Drill as a smoother, intimate and flirtatious branch that keeps Drill's rhythmic identity while shifting the melodic palette and emotional tone toward R&B. This is a separate production target; it must not be collapsed into the existing Dark/UK Drill recipe.

### Core sound and writing rules
- Mood: sensual, confident, late-night, playful and warm; retain rhythmic bite without defaulting to ominous/horror textures or aggressive street-drill mood.
- Melody: deliberately minimal, usually one or two complementary sources. Prefer filtered soul/R&B material, soft electric piano/Rhodes/Wurlitzer, smooth or slightly detuned synths, airy pads, gentle guitar and short hypnotic motifs. Do not overcrowd the loop.
- Groove: swing and pocket are essential. Use swung hats, deliberate space, restrained kick density and expressive snare/rimshot/percussion placement. Percussion may replace a conventional snare in selected moments, but preserve a recognisable Drill bounce.
- Bass: warm, smooth 808 with controlled glide; it should speak clearly without excessive distortion or over-compression. Preserve space around kick transients.
- Arrangement: write around a potential rapper/singer. Leave vocal pockets; create movement by muting the melody, removing the kick for a few beats, or briefly thinning the drums/bass. Avoid filling every gap with risers or layers.
- Texture: subtle reversed vocal fragments, quiet whispers/ad-libs, low-level ambience/vinyl texture, soft reverb and delay can add intimacy. Such vocal content must be original, user-provided, or properly licensed; never fabricate a claim that a commercial vocal sample is cleared.
- Mix: warm/soft-edged but punchy; keep kick, snare and bass focused/centered, widen melodic ambience carefully, use saturation for tone rather than loudness, and avoid harsh highs or muddy low mids.
- Guiding test: if a part does not improve the bounce, mood, hook or vocal space, remove it.

### Relationship to the existing UK Drill generator
The current drill_beat_v1 remains a constrained Dark/UK Drill recipe at 142 BPM in F minor. Do not silently reinterpret its output as Sexy Drill and do not weaken its UK Drill validator to accommodate this doctrine. Sexy Drill requires its own registered recipe/validator and explicit mode selection before the engine may generate it. Until that separate implementation exists, Sexy Drill is a documented production target, not an enabled render mode. A future implementation may retain the Drill rhythmic foundation while replacing the dark melody palette with R&B/soul harmony, warmer 808 treatment, more sensual textures and additional vocal space.

Source: Afroplug, “How to Make Sexy Drill Beats like Cash Cobain” (https://afroplug.com/blog/sexy-drill/). Supporting cross-check: Splice, “REIMAGINED SEXY DRILL” (https://splice.com/sounds/packs/jazzfeezy/reimagined-sexy-drill-james-penley/story). These are summarized production principles, not copied presets, MIDI, samples or arrangements.


## Методика «Школа Битмейкинга» (1.7.0)

Добавлена отдельная рабочая база `knowledge/BEATMAKING_SCHOOL_METHOD.md` по публичным материалам Станислава Меляшова (garfprod). Она включает подтверждённую программу официального курса, доступные темы канала и разбор таймкодов видео SEXY DRILL. SoundForge обязан применять эти принципы при планировании мелодий, аккордов, арпеджио, баса, тембров и аранжировки.

Ключевой переносимый процесс: сначала жанровая задача и главная мелодическая идея; затем контрастные второстепенные партии/арпеджио; после этого бас и драм-партия; затем вокальные/текстурные акценты и переходы; в конце — структура, баланс и проверка относительно референса. Каждый слой обязан иметь отдельную музыкальную функцию. Вариации должны развивать узнаваемый мотив, а не заменять его случайными нотами.

Границы достоверности: VK-ролик SEXY DRILL доступен по описанию и таймкодам, но не был полностью прослушан/транскрибирован этим проходом. Официальная программа курса подтверждает тематику уроков, но не все конкретные настройки и решения. Не приписывать автору неподтверждённые ноты, MIDI, пресеты или числовые параметры. Индекс остальных видео — рабочая очередь, не заявление о полном просмотре 492 видео канала. Sexy Drill остаётся отдельным жанровым режимом и не смешивается с текущим UK Drill.


## Sexy Drill renderer 1.9.0 — dedicated mix and master chain

A dedicated enabled template `sexy_drill_beat_v1` and renderer `renderSexyDrillProject` are now implemented. It has its own validator; the existing `drill_beat_v1` UK Drill contract is unchanged and cannot pass the Sexy Drill validator.

Current deterministic recipe: 142 BPM, 4/4, F minor, 32 bars; Fm–Db–Ab–Eb chord progression; warm synthesized Rhodes chord bed; a repeating chord-specific lead phrase; sparse chord-tone arpeggio; soft electric-guitar answers; warm monophonic sliding 808; swung half-time Drill drums; selected string lifts; original synthesized vowel-like accents (not sampled human vocals); and a restrained Jersey Club rhythmic switch in the variation section. Arrangement sections: intro, verse, breakdown, hook, Jersey switch, outro.

The browser player now previews and exports this dedicated Sexy Drill mode. ZIP deliverables include a stereo PCM-24 master, six mono stems (drums, 808, Rhodes/strings, lead/guitar/arp, vocal texture, transitions), individual synthesized source WAVs, and project/task/report JSON. The CI suite validates genre separation, required arrangement and palette, Jersey switch, 808 constraints, stereo/duration/finite samples, master headroom, stems and unexplained silent gaps.

The vowel-like accent is an original procedural synth texture, not a human recording or cleared vocal sample. The renderer is technically implemented; perceptual acceptance remains `pending_listening` until the user listens. The recipe is an original interpretation of the documented Sexy Drill production workflow, not a copy of the creator's MIDI, presets, samples or arrangement.


### Sexy Drill mix revision 1.9.0

User listening feedback identified two production failures: instruments were masked and the 808 dominated the arrangement; peak normalization alone was not mastering. The renderer now uses instrument-forward gain staging, reduced 808 level, low-pass control on the mono bass, kick-triggered sidechain attenuation on bass and melodic buses, a gentle master-bus compressor, soft saturation and a final -1 dBFS peak ceiling. The master report includes objective bus RMS and bass-to-lead level metrics. Stems are exported as premaster bus stems with the revised balance. Subjective approval still requires user listening; do not label this as professionally mastered or final until reviewed.


## User feedback learning record — Sexy Drill iteration 1.10.0

User listening feedback (2026-12-09): the kick was too strong; 808 became more pleasant, but the arrangement was perceived as mostly hi-hats, percussion, vocal texture and a marimba-like part. Other instruments were effectively absent and the beat felt primitive, centered on one kick and one marimba-like timbre.

Root-cause review of the renderer: the chord bed was almost entirely short, bright Rhodes; guitar answers were sparse and low; strings were selective; no independent sustained synth-pad bus existed. The kick event levels were also high relative to the perceived melodic bed.

Mandatory learned corrections for subsequent Sexy Drill generations:
- Never rely on a single bright/percussive keyboard patch as the entire harmonic identity.
- A sustained warm pad must carry chord body independently from the Rhodes; export it as its own stem.
- A contrasting counter-line / guitar response must be audible and have a defined phrase role, not merely exist in code.
- Keep at least four audible musical roles across the arrangement: chord bed, sustained pad, lead/counter-line, bass, with strings/textures as selective additions.
- Reduce kick prominence when the user reports kick dominance; do not compensate by simply turning every melodic bus up and clipping the master.
- Measure kick-to-music, bass-to-lead, pad RMS and lead RMS; a technically present stem is not enough if it is effectively silent.
- Preserve the user's subjective correction as a regression requirement. Do not erase it when starting a new seed or track.
- This record captures a specific user-approved direction only after future listening confirms it; current technical render still requires the user's next listening review.


## User feedback learning record — Sexy Drill iteration 1.11.0 (2026-12-09)

New listening feedback: the 808 has no audible slides; the guitar timbre is wrong and the part is too sparse; Afro percussion is missing, although it is central to the user's desired identity; the track lacks atmosphere and emotional impact. Target mood: powerful, emotional night-time vibe. The track is too short and must run 2:30–3:00. The flow does not change enough. User confirms the previous iteration is substantially better overall, so preserve the earlier kick control, warmer bass balance, audible pad, and instrument-forward mix while extending the composition.

Research synthesis (public production references; transferable principles, not copied compositions or sounds):
- Drill 808: sustained root, deliberate empty space, then short, clearly audible glides to chord tones such as fifth/octave. Mono/cut-itself behavior, tuned pitch, short intentional slide phrases. Sources: Tracklib, "How to Make a Drill Beat From Scratch" (https://www.tracklib.com/blog/drill-beat); Songen, "How to make drill 808 slides" (https://songen.app/blog/drill-808-slides/); Avid, "How to Make 808s" (https://www.avid.com/pro-tools/learn/drum-programming/808s).
- Afro groove overlay: swung shaker pulse, shekere/rattle, conga and bongo interlocking around kick gaps; hand percussion answers the kick rather than doubling it. Keep the 142 BPM Sexy Drill foundation and use Afro percussion as a hybrid layer, not a tempo/genre replacement. Sources: ColabLoop, "How to make Afrobeats" (https://www.colabloop.com/guides/how-to-make-afrobeats); UpcomingSounds, "Afrobeats: Producing the Sounds Running Nigeria" (https://upcomingsounds.com/blog/en-ng/afrobeats-producing-the-sounds-running-nigeria-lagos).
- Night atmosphere: emotionally coherent minor/add9/sus harmony, dark sustained pad, one memorable motif, foreground/midground/background depth, slow modulation, delayed guitar and restrained textures. Source: Alec Forshag, "A Step-by-Step Guide to Building a Cinematic Track in Your DAW" (https://alecforshag.com/a-step-by-step-guide-to-building-a-cinematic-track-in-your-daw/).
- Flow: full-song development through section-specific density, melodic register/rhythm changes, fills, dropouts and returns; do not loop a 32-bar phrase unchanged. Sources: Tracklib above; ColabLoop arrangement section.

New mandatory Sexy Drill constraints:
- Full composition is 90–108 bars, and computed duration must be 150–180 seconds (2:30–3:00); current recipe target is 96 bars at 142 BPM (~2:42).
- Keep the existing controlled kick and warm instrument-forward mix. Do not restore kick dominance to create energy.
- 808 needs audible, counted slide events: at least two intentional slides per four bars, with sustained roots, space, and clear glides to chord tones/fifths/octaves. A validator flag alone is not enough; report slide count and test rendered audio metrics.
- Dedicated Afro-percussion bus and stem required: shaker, shekere, conga, bongo, woodblock. Their rhythms interlock, swing, and answer kick gaps. Keep them audible without masking the lead.
- Guitar is a named melodic/strummed role with a plucked string-like timbre, recurring chord strums and a counter-line; not a one-time accent.
- Night atmosphere is mandatory: extended minor/add9 harmony, sustained dark pad, strings and carefully placed depth/delay. Preserve a clear main hook.
- Flow variation must be structural: intro, verse, pre-hook, hook, second verse with changed phrase/rhythm, breakdown, short Jersey/Afro switch, final hook variation, outro.
- Preserve earlier accepted improvements: controlled kick, improved warm 808 tone, sustained pad, instrument-forward balance. Do not regress these while fixing new issues.
- Every future user listening note must be recorded, diagnosed, turned into a genre-scoped rule and automated test, then applied to the renderer. Technical checks do not prove emotional impact; keep listening status pending until the user accepts the sound.


## Sexy Drill / Night Afro hybrid renderer 2.0 — implementation and CI evidence

Implemented in the dedicated sexy_drill_beat_v1 renderer and catalog recipe:
- 96 bars at 142 BPM in F minor = 162.254 seconds (~2:42), with an enforced 150–180 second runtime window.
- Full structure: 8-bar intro, 16-bar verse, 8-bar pre-hook, 16-bar hook, 16-bar contrasting second verse, 8-bar breakdown, 4-bar Jersey/Afro switch, 12-bar final hook variation, 8-bar outro.
- Dedicated Afro-percussion bus/stem and individual synthesized sources: shaker, shekere, conga, bongo and woodblock. The rhythm uses swung eighth-note motion, offbeat rattle and hand-drum call/response around kick gaps.
- Reworked picked-string guitar synth with recurring chord strums and a delayed counter-line.
- Extended Fm9–Dbmaj7(add9)–Abmaj7–Ebadd9 colour, evolving dark pad, strings and phrase-level transition accents.
- Explicit monophonic 808 slide phrases to fifth/octave targets; 75 generated slide events in the deterministic CI seed.
- Optimized ZIP assembly to allocate the final archive once instead of copying the entire multistem PCM archive twice, reducing peak packaging memory for mobile browsers.

Latest deterministic CI mix metrics (2026-12-09): drums RMS 0.020221; Afro-percussion RMS 0.016810; bass RMS 0.052389; lead RMS 0.165774; pad RMS 0.029837; bass-to-lead -10.01 dB; kick-to-music -16.78 dB; master peak 0.891 (-1 dBFS); unexplained near-silent window ratio 0. These are technical render measurements, not proof of subjective emotion, guitar authenticity or final listening acceptance. Keep listening_status: pending_listening until the user reviews this version.

Build/test evidence: Sexy Drill-specific validation and render tests passed, including duration, 75 slide events, Afro percussion stem/source presence and energy, pad/lead audibility, bass-to-lead guardrail, stereo, finite samples, peak ceiling and silent-gap checks. GitHub Pages deployment is tracked by the current workflow run; do not claim deployed until its deploy job reports success.


## Sexy Drill listening rejection — 2026-12-09 (v8)

User feedback (preserve verbatim): “Один и тот же повторяющийся мотив, быстро наскучило, ничего не зацепило и сильный конфликт частот, перестало быть похоже на жил, не хватает роллов на хайхетах, нету слайдовых басовых переходов, атмосферы не стало больше”.

Diagnosis and mandatory reusable rules:
- A four-bar loop with only small note-order changes is not acceptable as a full Sexy Drill composition. Create multiple phrase contours and rhythmic placements across 8-bar blocks; second verse and final hook need genuinely contrasting phrasing while preserving a memorable hook identity.
- Hi-hat rolls must be audible and rhythmically varied: mix 1/16 and triplet-style bursts with velocity contours and section-aware placement. A static eighth-note pulse plus occasional three-hit fill is insufficient.
- 808 glide events must be long and exposed enough to hear as pitch transitions. A metadata slide counter does not prove audibility. Avoid overlap that contradicts monophonic bass; leave a gap after the root and complete each glide before the next root.
- Avoid spectral masking from stacking Rhodes, guitar and pad in similar upper-mid ranges. Give chord bed, lead/guitar and atmosphere distinct register/filter roles, and reduce redundant chord density rather than indiscriminately raising buses.
- Atmosphere must evolve in voicing, register, sustain and transitions across the song. A pad merely being present at a steady level does not satisfy the emotional-night brief.
- Keep the previously accepted controlled kick and warm low-end direction. Do not trade clarity for loudness.

## Sexy Drill v9 renderer changes — implementation pending listening

Implemented in the dedicated renderer and regression suite: alternating 8-bar lead phrase contours and rhythmic placements; additional passing-note answers; section-aware 1/16/triplet hat-roll patterns; longer exposed mono 808 glides with a gap after the root; alternate upper pad voicings; high/low-pass role separation for chord bed, lead and pad; updated mix gain staging. Catalog validator now requires phrase variation, hat-roll density and spectral role separation. Player cache and duration metadata were corrected to read the actual 96-bar render. Automated technical tests must pass before publication. This is not perceptual acceptance: user listening remains required.


### Sexy Drill v10/v11 atmosphere pass — implementation evidence pending

The renderer now includes a separately synthesized, slowly swelling high-frequency night-air bed with detuned harmonic shimmer, section-level long entrances, dedicated `night_atmosphere.wav` stem and `sounds/night_air.wav` source export. Its bus is filtered separately, lightly ducked by the kick, included in the master and measured as `night_atmosphere_rms`. The acceptance test requires audible energy and the dedicated stem. This is an additional evolving background layer, not a claim of subjective success. GitHub Actions and Pages deployment have not yet been verified for this revision; listening status remains pending.


### Sexy Drill v13 refinement

- Hi-hat rolls now use a dedicated 52 ms transient source, separate from the regular closed hat, and export `sounds/hat_roll.wav` so rapid 1/16/triplet bursts remain distinct instead of smearing with the longer closed-hat tail.
- 808 glide targets alternate upward and downward through F-minor chord/scale tones; each exposed slide is 0.50 s long with a 0.36 s pitch transition and a gap before the next bar root.
- The test contract expects at least 60 rendered glide events, 300 varied roll hits, 80 phrase-variation events, a dedicated night-atmosphere stem and audible atmosphere energy. These assertions are committed but have not yet been executed in a confirmed CI run.


## SoundForge production DNA expansion — Russian melodic rap / cinematic hip-hop (2026-12-09)

The user's requested listening lens is strictly instrumental: atmosphere, motifs, harmony, sound design, rhythm, bass, space and arrangement; lyrics and vocal tone are out of scope.

Research-derived production principles (not imitation of any exact recording):
- ANDRO, especially the Moon Flame / Jani Gipsy catalogue: eastern-colour ornamental melodic phrases, warm romantic minor-key harmony, rhythmic freedom and hand-percussion colour. The catalogue credits multiple producers including Ayshot; do not treat the artist's sound as one person's preset. Implement a plucked counter-melody with grace-note approaches and phrase variation.
- Баста: soulful piano/Rhodes-led motifs, nostalgic chord motion and warm string support; the melody itself must carry emotion without needing vocal performance.
- Palagin / Bugatti Music / Black Star: immediate hook identity, bold controlled low-end, clean transients and short high-impact accents. The BUGATTI single credits Palagin as producer/composer. Preserve headroom; impact must come from contrast and arrangement, not indiscriminate loudness.
- Slava Marlow: retro/analog synthesizer colours, detuned layers and psychedelic motion; integrate as a moving secondary voice rather than a static pad.
- HammAli & Navai: emotionally direct minor-key chord movement, guitar/piano motifs, syncopated groove and spacious delays; production interviews identify Valeriy Tekel as a key beatmaker on selected hits, not a universal author of their sound.
- Cakeboy / GONE.Fludd: colourful, unconventional timbres, layered/processed beats, psychedelic textures and playful phrase surprises. GONE.Fludd's FLUDDALITY coverage specifically notes layered eclectic beats and sound processing.

Implemented in renderer: new deterministic soul-pluck voice with short pitch/grace approach, a chord-tone counter-melody that changes note order and rests by section, a detuned analog synth with slow filter motion, and restrained cinematic chord stabs for hooks. Each is routed to its own bus, EQ lane, stem and individual source export. The production profile is stored in catalog `production_dna` and includes reference axes plus mix/arrangement rules. Regression tests assert the new stems and rendered bus energy. Listening approval remains pending; these are original synthesized timbres and motifs, not copied MIDI, samples, presets or exact arrangements.

Research references: Apple Music ANDRO artist page and official ANDRO site; Moon Flame / Jani Gipsy producer credits; ИМИ Palagin profile and BUGATTI credits; Studio 21 Slava Marlow interview; DJ DIMIXER studio episode on HammAli & Navai and Valeriy Tekel; Afisha Cakeboy profile; Zvuk FLUDDALITY review; Upsound Valeriy Tekel interview.


## 21. User listening correction — new motif, fixed flow, bass grace notes and relief (2026-12-09)

The previous Sexy Drill v17 was rejected. Do not patch its dominant motif or reuse its F-minor chord/melody identity. Compose a genuinely new melodic identity and progression. The rapper's flow must stay stable; the drum part must be one repeating groove throughout the track. Section changes may alter density by muting layers, not by changing the groove or switching genres. The arrangement must breathe: include a clearly lower-energy passage where drums and bass are removed or substantially reduced, then rebuild into the drop. Bass slides are ornaments, not a continuous bass technique: use ordinary sustained monophonic bass notes, with only short grace-note/mordent-like pitch pickups immediately before major drops. Require multiple distinct melodic motifs and audible counter-melodies so the track does not feel like one loop repeated. User listening is the final acceptance test; do not claim success based on metrics alone.


## 22. User correction — commercial night-city Sexy Drill sound (2026-12-09)

The user rejected v18: the perceived beat barely changed, the sound was soft/woolly rather than commercial, the atmosphere lacked a night-city character, and the intended feel is hard yet light/airy. Interpret missing qualities as requests to ADD them, not remove them. Build a clearly new musical identity with a memorable foreground hook and distinct answer motifs; do not rely on tiny parameter changes or relabeling the previous arrangement. Target: punchy kick/snare and defined 808, bright controlled hats, crisp transient separation, wide airy upper atmosphere / neon-night shimmer, clean low-end vs melody separation, and a musical relief passage that retains a melodic/atmospheric idea before rebuilding into the drop. Keep one stable rap flow and one fixed drill drum groove. Bass slides are rare short grace-note/mordent pickups before drops only. Avoid a muddy sustained pad blanket and overly wet room. User listening is final acceptance; no technical metrics can claim the beat sounds commercial.


## 23. User rejection — rebuild the musical foundation and restore vocal space (2026-12-09)

The user rejected Night City v21. The issue is compositional and perceptual, not a small mix adjustment. The track felt unpleasant and tiring: a repetitive keyboard mordent-like figure dominated the whole arrangement; a piercing metallic/high-frequency squeal or clang sat above it; the chord voicing sounded dissonant; bass notes felt out of key; the track seemed to contain competing tonal centers; drums used an unchanging groove despite the desired section contrast; hats/percussion felt like relentless sixteenths; bass repeated the same figure; the arrangement left effectively no usable space for a vocalist. Do not defend v21 or make another minor parameter-only revision.

New target: night-city confidence and energy, danceable and energetic, mysterious/cinematic color with beauty, light melancholy or nostalgia, and an immediate “wow, this sounds beautiful” response. Translate the named references (ANDRO, Palagin, Slava Marlow, HammAli & Navai, Cakeboy, GONE.Fludd, Баста, Bugatti Music / Black Star) into broad original production principles only; do not copy exact songs, melodies, MIDI, samples, presets, or arrangements.

Mandatory composition-first rebuild:
- Re-establish one explicit key and one coherent diatonic harmonic language. Chord voicings, lead notes, counter-lines, bass roots/passing notes and any melodic FX must be checked against the same scale/chord progression. Avoid accidental semitone clashes, chromatic ornaments and ambiguous simultaneous tonal centers unless deliberately composed and clearly resolved.
- Stop using the recurring keyboard mordent/ornamental figure as a full-track identity. No constant trill, mordent, arpeggio or high-register ostinato. Motifs must be memorable, singable, sparse and leave rests.
- Remove piercing metallic bell/neon harmonics and shrill upper layers from the foreground. Prefer warm, rounded, organic/analog timbres with controlled upper harmonics and no harsh metallic hat partials.
- Create genuine vocal space: verses should have sparse accompaniment, clear gaps for phrases, restrained midrange density and no continuous lead/counter-melody occupying the vocal register. Instrumental hooks may expand; verse arrangement must recede.
- Distinguish verse and drop/hook drum grooves as requested in the latest feedback. Do not preserve the earlier fixed-groove constraint when it conflicts with this newer instruction. Use intentional section-specific patterns, with controlled fills and no relentless sixteenth-note hat/shaker bed.
- Make the bass musical and chord-aware: varied rhythmic phrasing, rests, syncopation and tasteful transitions between chord tones; no one-bar root loop repeated unchanged, no out-of-key notes, no continuous glide.
- Arrange for contrast and emotional payoff: clear intro/verse/pre-hook/drop or hook/second verse/breakdown/final hook/outro; create lift by adding purposeful parts in the drop and opening space in verses/breakdown. Keep the rapper's flow natural and recordable.
- The goal is not maximum layer count or maximum brightness. Every part must serve one musical role; remove masking and competing motifs. A technically valid key label or RMS/FFT metric does not prove tonal coherence or vocal space.
- Keep user listening as final acceptance. The v21 rejection is a permanent regression constraint; do not revert to its arrangement identity in future seeds.


## 24. User approval — Night Drive Melodic Rap v1.1 bass refinement and synthesis rules (2026-12-09)

The user approved the Night Drive Melodic Rap v1 composition as an excellent result, then requested three narrow bass refinements: bass enters too far after the first beat, its attack feels too soft/slow, and its low-end pressure is too strong. Preserve the accepted v1 composition, melody, chord progression, drum patterns, arrangement, atmosphere and vocal space. Do not redesign the track or compensate by changing other parts.

Implementation requirements for this approved track:
- Move the first bass entry closer to the bar downbeat while retaining a slight intentional pocket; do not force every note exactly onto the kick.
- Shorten the bass amplitude attack to a defined but non-clicking transient.
- Reduce bass pressure modestly in the synthesis level and master balance; keep the bass clearly audible and harmonically supportive.
- Keep bass mono/centered, chord-aware, and separated from the kick; retain phrase rests and syncopation. No continuous glide.
- Report bass RMS and kick-to-bass balance as diagnostics, but do not treat numerical balance as perceptual acceptance.

Mandatory synthesis rules carried forward from the user's production method and named instrumental reference DNA:
- Compose first; one coherent key and diatonic harmonic language across chords, bass, lead and synth counter-lines.
- Give each synth a clear musical role and distinct register, envelope, articulation, harmonic density and stereo placement. Do not stack synths merely to make the arrangement busier.
- Use warm, rounded, controlled harmonics for this melodic-rap track; no piercing metallic bell partials, shrill upper layers, constant mordents/trills or relentless ostinatos.
- Preserve the approved vocal space: sparse verse midrange, phrase rests and hooks that expand only where the arrangement calls for them.
- Keep the artist references (ANDRO, Palagin, Slava Marlow, HammAli & Navai, Cakeboy, GONE.Fludd, Баста, Bugatti Music / Black Star) as broad original production principles only. Never copy exact melodies, MIDI, samples, presets or arrangements.

The v1 composition remains the accepted musical reference. v1.1 is a controlled bass-only refinement. Technical tests and deployment do not replace the user's listening review of the revised bass.

## Synthesizer runtime iteration 1.9.0 — live FM envelope correctness

Дата: 2026-12-10.

### Реализовано в браузерном движке
- Live FM note-off теперь вычисляет фактический уровень ADSR на момент отпускания клавиши: раннее отпускание во время Attack/Decay больше не начинает Release с ошибочного уровня Sustain.
- Release выполняется отдельным линейным спадом до практически нулевого уровня, после чего carrier, modulator и LFO останавливаются.
- Сохранены значения Attack, Decay, Sustain и Release из зарегистрированного пресета; новые неутверждённые параметры не добавлялись.
- Общий регулятор громкости теперь управляет FM, гитарным и флейтовым движками одинаково.

### Изменённые файлы
- app/engine.js
- app/app.js

### Статус проверки
- Кодовые изменения внесены в main.
- Требуется браузерная проверка на Android и desktop: короткое нажатие в каждой фазе ADSR, длинное удержание, полифония, повторное нажатие той же ноты, остановка и синхронная работа громкости всех семейств.
- Перцептивная оценка тембров остаётся pending_listening. Не считать этап акустически принятым только по факту изменения кода.

## Synth runtime iteration 2.0.0 — bounded polyphony and voice lifecycle

Дата: 2026-12-10.

### Реализовано
- Общий voice-pool для live FM, guitar и flute: максимум 16 голосов на каждое семейство.
- Повторный запуск той же MIDI-ноты корректно завершает предыдущий активный голос.
- При заполнении пула вытесняется самый старый голос, включая уже отпущенные хвосты, если они ещё не завершились.
- Note-off убирает ноту из активной карты сразу, но оставляет её в пуле до фактического завершения Release/источника.
- Обработчик ended очищает ресурсы и запись голоса; stopAll позволяет немедленно остановить все голоса семейства.
- Сохранены временные метки AudioContext для расчёта уровня FM-огибающей при note-off.
- Лимит действует отдельно для каждого семейства: FM 16, гитара 16, флейта 16.

### Изменённые файлы
- app/engine.js
- app/index.html

### Проверка и ограничения
- Изменения внесены в main.
- Автоматические браузерные тесты Web Audio API и стресс-тест 16/17 голосов в этом проходе не запускались; требуется проверка на Android и desktop.
- Акустическое качество и отсутствие щелчков при вытеснении требуют прослушивания.
- Полифония ограничена, но полноценный тест управления sustain pedal, MIDI-контроллерами и фоновой потерей фокуса остаётся отдельной задачей.


## Synth runtime iteration 3.0.0 — four-operator FM
- FM runtime now supports two-to-four catalogued operators, independent frequency ratios, oscillator waveforms, output levels and explicit directed modulation edges.
- The three existing FM presets were upgraded to four-operator graphs: layered pad, focused bass and inharmonic bell. Legacy two-operator presets remain supported when no operator graph is present.
- Live Web Audio and offline WAV rendering use the same operator graph definition; shared ADSR/LFO/filter and the bounded 16-voice pool remain active.
- Public UI remains preset-oriented; DSP internals stay in the versioned catalog. Perceptual quality remains pending actual listening review. Browser runtime verification was not available during this repository update.


## Synth runtime iteration 4.0.0 — AM, additive and operator envelopes
- FM instrument now supports three catalogued synthesis modes: frequency modulation (FM), amplitude modulation (AM) and additive summation.
- Routing edges explicitly declare FM or AM; additive patches use independent audible partials without modulation edges.
- Each operator may define its own ADSR envelope; absent operator envelopes retain a constant operator level and the shared global ADSR remains the master articulation.
- Added AM Glass Motion and Additive Warm Keys presets. Existing FM presets retain their FM routing and gain independent envelopes on selected operators.
- Live Web Audio schedules per-operator envelopes and release; offline WAV rendering evaluates the same catalog data. No new advanced controls are exposed in the public player.
- Technical/browser verification and listening remain pending; the code update is not acoustic acceptance.


## 25. Многодорожечный секвенсор — первая реализация (2026-12-10)

Реализован отдельный browser-only step sequencer: 8 независимых дорожек (kick, snare, closed hat, open hat, clap, percussion, 808, synth), 16 редактируемых шагов на такт, 1/2/4/8 тактов, BPM 60–200, отдельные mute и громкость каждой дорожки, детерминированный stereo renderer, прослушивание и экспорт PCM 24-bit WAV при 48 kHz. DSP генерируется локально; платные и серверные зависимости не добавлены.

Границы первой версии: пока нет piano-roll/длины нот, velocity-редактора на уровне каждого шага, автоматизации, сохранения/загрузки проектов, MIDI import/export, AudioWorklet и полноценного arrange timeline. Не считать секвенсор завершённым DAW. Требуются CI и браузерная проверка на Android, включая нагрузку 8 дорожек и длинные паттерны; акустическая оценка остаётся за пользователем.


## 26. Sequencer v2 — project workflow, MIDI, piano roll and arrangement (2026-12-10)

Implemented browser-side: project schema v2 with named sections, BPM, track mute/gain, hit velocity, note events/duration and automation points; localStorage recovery and JSON save/load; arrangement timeline with add/clone/select/delete; piano roll for 808 and Synth across MIDI 36–84; track volume automation with linear sample interpolation; Standard MIDI File import/export with tempo, note events and 1/16 quantization; eight individual PCM24 WAV stems in a ZIP plus master stereo WAV. Render capped at 16 total bars for mobile memory. MIDI import does not yet preserve arbitrary unquantized timing or SMPTE time division. Piano roll UI edits the first bar of each section; imported events retain bar offsets. CI and Android interaction/listening checks required; tests do not establish subjective sound quality.


## Adaptive Mastering — обязательный универсальный модуль

Версия: 1.0. Работает локально в браузере, без облачного AI и без отправки аудио.

### Принцип
- Не существует универсального фиксированного уровня для каждой частоты. Тональный баланс зависит от жанра, аранжировки, тембра и референса.
- Анализировать спектр по 15 логарифмически распределённым полосам от 31,5 Гц до 16 кГц; сравнивать относительный баланс, а не абсолютные dBFS отдельных полос.
- Если загружен референс, использовать его спектральный профиль как мягкую цель. Без референса выбирать профиль Hip-Hop/Drill, Balanced Streaming, Acoustic/Pop или Dynamic/Natural.
- Match EQ ограничивать примерно ±0,85 dB на полосу, с соседним сглаживанием и регулируемой силой коррекции. Не переносить кривую референса буквально.
- Цепочка: удаление DC/субсоники около 24 Гц → адаптивный тональный EQ → мягкая стерео-связанная bus-компрессия → gain trim по интегральной громкости → peak limiter.
- Для 48 кГц integrated loudness рассчитывается K-weighting и абсолютным/относительным gating в стиле ITU-R BS.1770. Показатель не заменяет сертифицированный внешний loudness meter.
- True-peak ceiling по умолчанию −1 dBTP; встроенный детектор использует oversampled linear estimate, поэтому перед профессиональной доставкой проверять итоговый WAV внешним true-peak meter.
- Профили по умолчанию: Hip-Hop/Drill −10 LUFS; Balanced Streaming −14 LUFS; Acoustic/Pop −14 LUFS; Dynamic/Natural −16 LUFS. Это стартовые цели, не обязательные стандарты для всех релизов.
- На экспорт мастера применяется мастеринг; stems остаются pre-master, чтобы пользователь мог независимо сводить дорожки.
- Универсальный UI принимает локальные аудиофайлы и опциональный референс. Ограничение браузерной мобильной обработки: 80 МБ и 180 секунд на файл.
- Не обещать «коммерческое качество автоматически»: алгоритм — адаптивный стартовый мастеринг, финальное решение требует A/B-прослушивания, проверки моносовместимости, транзиентов и перевода на разных системах.

### Регрессионная проверка
- `tools/test-mastering.mjs`: анализ спектра, LUFS, профили, ограничение EQ, limiter ceiling и безопасность тишины.
- Проверять также старые генераторы, секвенсор и экспорт отдельных stems; stems не должны получать мастеринг дважды.


## Слуховая обратная связь пользователя — 2026-12-10 (Night City)

**Отклонение результата:** пользователь сообщил: «бас перегруженный … кроме него не слышно просто он давит» и «пианино … как обычно»; общий вердикт — «просто набор звуков». Это полноценный отказ по музыкальному качеству, несмотря на успешные технические проверки и CI.

**Диагноз по исходному коду Night City 146 BPM:**
- 808 синтезировался с drive 2.15 и level 0.72, затем поднимался в общем low bus коэффициентом 0.74; это чрезмерная нелинейная плотность и слишком высокий приоритет баса.
- Rhodes-партия фактически использовала короткий синусоидально-гармонический makeDrillPiano с резкой атакой и быстрым спадом, а не отдельную электрическую Rhodes-модель.
- Mastering был нацелен на -10.5 LUFS с amount 0.62, что могло дополнительно уменьшать воспринимаемый динамический контраст.
- Наличие 8 stem-файлов и успешный CI не доказывают, что слушатель слышит музыкальную иерархию или может записывать вокал поверх аранжировки.

**Обязательные регрессионные правила для Night City и будущих вокальных битов:**
1. Бас не должен быть главным воспринимаемым элементом; оставить монозвучный саб, уменьшить drive/гармоники и освободить transient kick.
2. Основная гармония не должна звучать как дешёвое короткое MIDI-пианино. Для Night City использовать отдельный мягкий Rhodes-тембр с читаемой атакой, тёплым телом и умеренно затухающими tine-гармониками.
3. Мотив, гармония, контр-линия и перкуссия должны оставаться слышимыми на тихой громкости; вокальный диапазон должен иметь намеренные паузы.
4. Не компенсировать плохую аранжировку мастерингом и не поднимать громкость баса ради ощущения «мощи». Сравнивать с референсом при сопоставимой громкости.
5. Не маркировать трек как коммерчески готовый или perceptually accepted без фактического прослушивания на пользовательской стороне. Статус остаётся pending_listening до подтверждения пользователя.
6. Любое последующее изменение должно сохранять 146 BPM, B minor, Afro-перкуссию, длинную форму с развивающимися секциями, сдержанные слайды 808 перед дропами и самостоятельную гитарную мелодию.

**Изменение renderer 1.1.0:** отдельная модель makeNightRhodes; drive/level/гармоники 808 снижены; low-bus gain снижен до 0.34; мастеринг ослаблен до amount 0.42 и цели -11.5 LUFS. Это инженерная коррекция, а не подтверждение субъективного качества.
