/**
 * Pyrois — Full 4-Skill Client-Side NCLC Assessment Engine (EN default / FR toggle)
 * Zero server cost · 100% private in-browser execution · Offline-ready
 */

'use strict';

(() => {
    const HISTORY_KEY = 'pyrois_assessment_history';
    const CANDIDATE_KEY = 'pyrois_candidate_name';
    const PROGRESS_KEY = 'french_game_progress';
    const THEME_KEY = 'gs-theme';

    const state = {
        mode: 'exam', // 'exam' | 'practice'
        type: null,   // 'full' | 'reading' | 'listening' | 'writing' | 'speaking'
        steps: [],
        index: 0,
        answers: {},
        timerId: null,
        timeLeft: 0,
        speechRate: 0.85,
        playCounts: {},
        isSpeakingAudio: false,
        mediaRecorder: null,
        mediaStream: null,
        audioChunks: [],
        recTimerId: null,
        recStartTime: 0,
        speechRecognition: null,
        currentReport: null
    };

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));
    const tr = (k, v = {}) => (window.PyroisI18n ? window.PyroisI18n.t(k, v) : k);
    const isFr = () => (window.PyroisI18n ? window.PyroisI18n.getLang() === 'fr' : false);
    const dateLocale = () => (isFr() ? 'fr-CA' : 'en-CA');

    /* ======================================================================
       Utilities & NCLC Mapping
       ====================================================================== */

    function mapScoreToNCLC(pct) {
        const clamped = Math.max(0, Math.min(100, Math.round(pct)));
        for (const band of window.AssessmentData.nclcScale) {
            if (clamped >= band.min) return band;
        }
        return window.AssessmentData.nclcScale[window.AssessmentData.nclcScale.length - 1];
    }

    function getBandText(level) {
        return {
            badge: tr(`band.${level}.badge`),
            milestone: tr(`band.${level}.milestone`)
        };
    }

    function shuffleOptions(question) {
        const indexed = question.options.map((text, idx) => ({ text, isCorrect: idx === question.correct }));
        for (let i = indexed.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
        }
        return {
            ...question,
            options: indexed.map((o) => o.text),
            correct: indexed.findIndex((o) => o.isCorrect)
        };
    }

    function pickRandom(arr, count) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy.slice(0, count);
    }

    function formatMMSS(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const rem = s % 60;
        return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }

    function countWords(text) {
        if (!text || typeof text !== 'string') return 0;
        const cleaned = text.trim();
        if (!cleaned) return 0;
        return cleaned.split(/\s+/).filter(Boolean).length;
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /* ======================================================================
       Client-Side Linguistic Evaluators (Writing & Speaking)
       ====================================================================== */

    const FRENCH_CONNECTORS = [
        "d'abord", "ensuite", "puis", "enfin", "cependant", "toutefois",
        "parce que", "car", "donc", "ainsi", "de plus", "en outre",
        "par ailleurs", "en conclusion", "afin de", "pour que", "malgré",
        "bien que", "par contre", "en effet", "pourtant", "alors que",
        "premièrement", "deuxièmement", "finalement", "grâce à"
    ];

    function evaluateWriting(text, promptObj) {
        const raw = (text || '').trim();
        const lower = raw.toLowerCase();
        const words = countWords(raw);
        const target = promptObj.targetWords || 170;

        const lengthRatio = Math.min(words / target, 1);
        const lengthScore = Math.round(lengthRatio * 25);

        const sentences = raw.split(/[.!?]+/).filter((s) => s.trim().length > 4).length;
        const paragraphs = raw.split(/\n\s*\n/).filter((p) => p.trim().length > 10).length;
        let structureScore = 0;
        if (sentences >= 6) structureScore += 7;
        else if (sentences >= 3) structureScore += 4;
        else if (sentences >= 1) structureScore += 2;
        if (paragraphs >= 3) structureScore += 8;
        else if (paragraphs >= 2) structureScore += 5;
        else if (words >= 40) structureScore += 2;

        const foundConnectors = FRENCH_CONNECTORS.filter((c) => lower.includes(c));
        const connectorScore = Math.min(20, foundConnectors.length * 4);

        const tokens = (lower.match(/[a-zàâäéèêëïîôöùûüÿçœ'-]+/g) || []).filter((w) => w.length > 2);
        const uniqueTokens = new Set(tokens);
        const ttr = tokens.length > 0 ? uniqueTokens.size / tokens.length : 0;
        const hasAccents = /[àâäéèêëïîôöùûüÿçœ]/i.test(raw);
        let lexicalScore = 0;
        if (tokens.length >= 30) lexicalScore += Math.min(10, Math.round(ttr * 16));
        else if (tokens.length >= 10) lexicalScore += 4;
        if (hasAccents) lexicalScore += 5;

        const keywords = promptObj.keywords || [];
        const matchedKeywords = keywords.filter((kw) => lower.includes(kw.toLowerCase()));
        const relevanceScore = keywords.length > 0
            ? Math.min(15, Math.round((matchedKeywords.length / Math.min(keywords.length, 6)) * 15))
            : 10;

        const hasPast = /\b(ai|as|a|avons|avez|ont|suis|es|est|sommes|êtes|sont)\s+[a-zà-ÿ]+(é|i|u|is|it)\b|\b[a-zà-ÿ]+(ais|ait|ions|iez|aient)\b/i.test(raw);
        const hasFutureOrCond = /\b(vais|vas|va|allons|allez|vont)\s+[a-zà-ÿ]+(er|ir|re)\b|\b[a-zà-ÿ]+(erai|eras|era|erons|erez|eront|erais|erait|erions|eriez|eraient)\b|\b(aimerais|voudrais|pourrais|devrais)\b/i.test(raw);
        let tenseScore = words >= 25 ? 4 : 0;
        if (hasPast) tenseScore += 3;
        if (hasFutureOrCond) tenseScore += 3;

        const total = Math.min(100, lengthScore + structureScore + connectorScore + lexicalScore + relevanceScore + tenseScore);

        const tipKeys = [];
        if (words < target) tipKeys.push({ key: 'tip.write.length', vars: { target, words } });
        if (paragraphs < 2) tipKeys.push({ key: 'tip.write.paragraphs', vars: {} });
        if (foundConnectors.length < 3) tipKeys.push({ key: 'tip.write.connectors', vars: {} });
        if (!hasAccents) tipKeys.push({ key: 'tip.write.accents', vars: {} });
        if (!hasPast || !hasFutureOrCond) tipKeys.push({ key: 'tip.write.tenses', vars: {} });
        if (tipKeys.length === 0) tipKeys.push({ key: 'tip.write.great', vars: {} });

        return {
            score: total,
            words,
            target,
            sentences,
            paragraphs,
            connectorsCount: foundConnectors.length,
            matchedKeywordsCount: matchedKeywords.length,
            rubric: {
                length: { score: lengthScore, max: 25 },
                structure: { score: structureScore, max: 15 },
                connectors: { score: connectorScore, max: 20 },
                lexical: { score: lexicalScore, max: 15 },
                relevance: { score: relevanceScore, max: 15 },
                tenses: { score: tenseScore, max: 10 }
            },
            tipKeys,
            tips: tipKeys.map((item) => tr(item.key, item.vars))
        };
    }

    function evaluateSpeaking(speakingData, promptObj) {
        const target = promptObj.targetSeconds || 60;
        const duration = speakingData.duration || 0;
        const checks = speakingData.checks || {};
        const checkedCount = Object.values(checks).filter(Boolean).length;
        const transcriptWords = countWords(speakingData.transcript || '');

        let durationPts = Math.min(45, Math.round((duration / target) * 45));
        let rubricPts = Math.round((checkedCount / 4) * 45);
        let transcriptBonus = transcriptWords >= 35 ? 10 : Math.round((transcriptWords / 35) * 10);

        if (duration === 0 && checkedCount > 0) {
            durationPts = Math.round((checkedCount / 4) * 35);
        }

        const total = Math.min(100, durationPts + rubricPts + transcriptBonus);
        const tipKeys = [];
        if (duration < target) tipKeys.push({ key: 'tip.speak.duration', vars: { target, sec: Math.round(duration) } });
        if (checkedCount < 3) tipKeys.push({ key: 'tip.speak.rubric', vars: {} });
        if (tipKeys.length === 0) tipKeys.push({ key: 'tip.speak.great', vars: {} });

        return {
            score: total,
            duration: Math.round(duration),
            target,
            checkedCount,
            transcriptWords,
            tipKeys,
            tips: tipKeys.map((item) => tr(item.key, item.vars))
        };
    }

    /* ======================================================================
       Speech Synthesis Helper
       ====================================================================== */

    function getFrenchVoice() {
        if (!('speechSynthesis' in window)) return null;
        const voices = speechSynthesis.getVoices() || [];
        return (
            voices.find((v) => v.lang && v.lang.toLowerCase() === 'fr-ca') ||
            voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('fr')) ||
            null
        );
    }

    function stopSpeech() {
        if ('speechSynthesis' in window) {
            try { speechSynthesis.cancel(); } catch (_) {}
        }
        state.isSpeakingAudio = false;
    }

    /* ======================================================================
       Theme & History Persistence
       ====================================================================== */

    function initThemeToggle() {
        const root = document.documentElement;
        const btn = $('#theme-toggle');
        const getTheme = () => (root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

        const apply = (theme, persist = false) => {
            root.setAttribute('data-theme', theme);
            if (btn) {
                btn.setAttribute('aria-label', theme === 'dark' ? tr('nav.themeLight') : tr('nav.themeDark'));
                btn.setAttribute('aria-pressed', String(theme === 'dark'));
            }
            if (persist) {
                try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
            }
        };

        apply(getTheme(), false);
        if (btn) {
            btn.addEventListener('click', () => apply(getTheme() === 'dark' ? 'light' : 'dark', true));
        }

        if (window.PyroisI18n) {
            window.PyroisI18n.onChange(() => apply(getTheme(), false));
        }
    }

    function loadHistory() {
        try {
            const raw = localStorage.getItem(HISTORY_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (_) {
            return [];
        }
    }

    function saveAssessmentResult(report) {
        try {
            const history = loadHistory();
            history.unshift(report);
            localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 25)));
        } catch (_) {}

        try {
            const raw = localStorage.getItem(PROGRESS_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            const prog = parsed && parsed.data ? parsed.data : null;
            if (!prog) return;

            const now = new Date().toISOString();
            if (report.skills.reading) {
                prog.reading.comprehensionScore = Math.max(prog.reading.comprehensionScore || 0, report.skills.reading.score);
                prog.reading.textsRead = (prog.reading.textsRead || 0) + 1;
                prog.reading.lastActivity = now;
            }
            if (report.skills.listening) {
                prog.listening.comprehensionScore = Math.max(prog.listening.comprehensionScore || 0, report.skills.listening.score);
                prog.listening.exercisesCompleted = (prog.listening.exercisesCompleted || 0) + 1;
                prog.listening.lastActivity = now;
            }
            if (report.skills.writing) {
                prog.writing.maxWordCount = Math.max(prog.writing.maxWordCount || 0, report.skills.writing.words || 0);
                prog.writing.grammarScore = Math.max(prog.writing.grammarScore || 0, report.skills.writing.score);
                prog.writing.exercisesCompleted = (prog.writing.exercisesCompleted || 0) + 1;
                prog.writing.lastActivity = now;
            }
            if (report.skills.speaking) {
                prog.speaking.maxDuration = Math.max(prog.speaking.maxDuration || 0, report.skills.speaking.duration || 0);
                prog.speaking.pronunciationScore = Math.max(prog.speaking.pronunciationScore || 0, report.skills.speaking.score);
                prog.speaking.sessionsCompleted = (prog.speaking.sessionsCompleted || 0) + 1;
                prog.speaking.lastActivity = now;
            }

            const sPct = Math.min((prog.speaking.maxDuration || 0) / 60, 1) * 25;
            const wPct = Math.min((prog.writing.maxWordCount || 0) / 170, 1) * 25;
            const rPct = Math.min((prog.reading.comprehensionScore || 0) / 80, 1) * 25;
            const lPct = Math.min((prog.listening.comprehensionScore || 0) / 80, 1) * 25;
            prog.overall.nclc5Progress = Math.round(sPct + wPct + rPct + lPct);
            prog.overall.totalXP = (prog.overall.totalXP || 0) + 75;

            localStorage.setItem(PROGRESS_KEY, JSON.stringify({ data: prog, timestamp: now }));
        } catch (_) {}
    }

    function renderHistory() {
        const container = $('#history-section');
        const list = $('#history-list');
        if (!container || !list) return;

        const history = loadHistory();
        if (history.length === 0) {
            container.hidden = true;
            return;
        }

        container.hidden = false;
        list.innerHTML = history.slice(0, 6).map((item) => {
            const dateStr = new Date(item.date).toLocaleDateString(dateLocale(), {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });
            const title = item.type ? tr(`session.${item.type}`) : item.title;
            const modeLabel = item.mode === 'exam' ? tr('assess.modeExam') : tr('assess.modePractice');
            return `
                <div class="history-row">
                    <div>
                        <div class="history-title">${escapeHTML(title)} · ${escapeHTML(modeLabel)}</div>
                        <div class="history-date">${escapeHTML(dateStr)}</div>
                    </div>
                    <div class="history-score">${escapeHTML(item.nclcLabel)} (${item.overallScore}%)</div>
                </div>
            `;
        }).join('');
    }

    /* ======================================================================
       Session Lifecycle
       ====================================================================== */

    function stopTimersAndMedia() {
        if (state.timerId) {
            clearInterval(state.timerId);
            state.timerId = null;
        }
        if (state.recTimerId) {
            clearInterval(state.recTimerId);
            state.recTimerId = null;
        }
        stopSpeech();
        if (state.speechRecognition) {
            try { state.speechRecognition.stop(); } catch (_) {}
            state.speechRecognition = null;
        }
        if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
            try { state.mediaRecorder.stop(); } catch (_) {}
        }
        if (state.mediaStream) {
            state.mediaStream.getTracks().forEach((t) => t.stop());
            state.mediaStream = null;
        }
    }

    function buildSteps(type) {
        const data = window.AssessmentData;
        if (type === 'reading') return data.reading.map(shuffleOptions);
        if (type === 'listening') return data.listening.map(shuffleOptions);
        if (type === 'writing') return [{ type: 'writing', prompts: data.writingPrompts, selectedPromptIndex: 0 }];
        if (type === 'speaking') return [{ type: 'speaking', prompts: data.speakingPrompts, selectedPromptIndex: 0 }];
        const readingSteps = pickRandom(data.reading, 8).map(shuffleOptions);
        const listeningSteps = pickRandom(data.listening, 8).map(shuffleOptions);
        return [
            ...readingSteps,
            ...listeningSteps,
            { type: 'writing', prompts: data.writingPrompts, selectedPromptIndex: 0 },
            { type: 'speaking', prompts: data.speakingPrompts, selectedPromptIndex: 0 }
        ];
    }

    function startAssessment(type) {
        stopTimersAndMedia();
        state.type = type;
        state.steps = buildSteps(type);
        state.index = 0;
        state.answers = {};
        state.playCounts = {};

        const durations = { full: 40 * 60, reading: 18 * 60, listening: 18 * 60, writing: 25 * 60, speaking: 8 * 60 };
        state.timeLeft = durations[type] || 20 * 60;

        $('#hub-shell').hidden = true;
        $('#results-shell').hidden = true;
        $('#runner-shell').hidden = false;

        startSessionTimer();
        renderStep();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateTimerDisplay() {
        const timerEl = $('#runner-timer');
        if (!timerEl) return;
        if (state.mode === 'practice') {
            timerEl.textContent = tr('runner.practiceBadge');
            timerEl.classList.remove('is-urgent');
            return;
        }
        timerEl.textContent = tr('runner.timeLeft', { time: formatMMSS(state.timeLeft) });
        timerEl.classList.toggle('is-urgent', state.timeLeft <= 120);
    }

    function startSessionTimer() {
        updateTimerDisplay();
        if (state.mode === 'exam') {
            state.timerId = setInterval(() => {
                state.timeLeft--;
                updateTimerDisplay();
                if (state.timeLeft <= 0) {
                    finishAssessment();
                }
            }, 1000);
        }
    }

    /* ======================================================================
       Step Rendering (Reading, Listening, Writing, Speaking)
       ====================================================================== */

    function renderStep() {
        stopSpeech();
        if (state.recTimerId) {
            clearInterval(state.recTimerId);
            state.recTimerId = null;
        }

        const step = state.steps[state.index];
        const total = state.steps.length;
        const pct = Math.round(((state.index + 1) / total) * 100);

        $('#runner-step-badge').textContent = tr('runner.step', { cur: state.index + 1, total });
        $('#runner-skill-badge').textContent = tr(`skill.${step.type}`) + (step.level ? ` · ${step.level}` : '');
        $('#runner-progress-fill').style.width = `${pct}%`;
        updateTimerDisplay();

        const card = $('#runner-card');
        card.innerHTML = '';

        if (step.type === 'reading') renderReadingStep(card, step);
        else if (step.type === 'listening') renderListeningStep(card, step);
        else if (step.type === 'writing') renderWritingStep(card, step);
        else if (step.type === 'speaking') renderSpeakingStep(card, step);

        updateFooterControls();
    }

    function renderReadingStep(container, step) {
        container.innerHTML = `
            <p class="runner-context" lang="fr-CA">${escapeHTML(step.context)}</p>
            <div class="passage-box" lang="fr-CA">${escapeHTML(step.passage)}</div>
            <h2 class="runner-question" lang="fr-CA">${escapeHTML(step.question)}</h2>
            <div class="mcq-options" id="mcq-options"></div>
            <div id="practice-feedback-slot"></div>
        `;
        renderMCQOptions(step);
    }

    function renderListeningStep(container, step) {
        const hasTTS = 'speechSynthesis' in window;
        const plays = state.playCounts[state.index] || 0;
        const transcriptLabel = state.mode === 'practice' || !hasTTS
            ? tr('runner.transcriptShow')
            : tr('runner.transcriptAid');

        container.innerHTML = `
            <p class="runner-context" lang="fr-CA">${escapeHTML(step.context)}</p>
            <div class="audio-panel">
                <div class="audio-toolbar">
                    <button type="button" class="btn-action" id="listen-play-btn">${hasTTS ? tr('runner.playClip') : tr('runner.audioUnavailable')}</button>
                    <button type="button" class="btn-ghost" id="listen-speed-btn">${tr('runner.speed', { rate: state.speechRate === 0.85 ? '0.85×' : '1.0×' })}</button>
                    <button type="button" class="btn-ghost" id="listen-transcript-btn" aria-expanded="false">${escapeHTML(transcriptLabel)}</button>
                </div>
                <p class="audio-status" id="listen-status">
                    ${hasTTS ? tr('runner.audioStatus', { n: plays }) : tr('runner.noTTS')}
                </p>
                <div class="transcript-box" id="listen-transcript" lang="fr-CA" ${hasTTS ? 'hidden' : ''}>
                    ${escapeHTML(step.audio)}
                </div>
            </div>
            <h2 class="runner-question" lang="fr-CA">${escapeHTML(step.question)}</h2>
            <div class="mcq-options" id="mcq-options"></div>
            <div id="practice-feedback-slot"></div>
        `;

        const playBtn = $('#listen-play-btn');
        const speedBtn = $('#listen-speed-btn');
        const transcriptBtn = $('#listen-transcript-btn');
        const transcriptBox = $('#listen-transcript');
        const statusEl = $('#listen-status');

        if (!hasTTS) {
            playBtn.disabled = true;
        } else {
            playBtn.addEventListener('click', () => {
                if (state.isSpeakingAudio) {
                    stopSpeech();
                    playBtn.textContent = tr('runner.playClip');
                    return;
                }
                const utterance = new SpeechSynthesisUtterance(step.audio);
                const voice = getFrenchVoice();
                if (voice) utterance.voice = voice;
                utterance.lang = voice ? voice.lang : 'fr-CA';
                utterance.rate = state.speechRate;

                utterance.onstart = () => {
                    state.isSpeakingAudio = true;
                    state.playCounts[state.index] = (state.playCounts[state.index] || 0) + 1;
                    playBtn.textContent = tr('runner.stopClip');
                    statusEl.textContent = tr('runner.audioPlaying', { n: state.playCounts[state.index] });
                };
                utterance.onend = () => {
                    state.isSpeakingAudio = false;
                    playBtn.textContent = tr('runner.replayClip');
                    statusEl.textContent = tr('runner.audioPlayed', { n: state.playCounts[state.index], lang: utterance.lang });
                };
                utterance.onerror = () => {
                    state.isSpeakingAudio = false;
                    playBtn.textContent = tr('runner.playClip');
                    statusEl.textContent = tr('runner.audioError');
                };

                speechSynthesis.cancel();
                speechSynthesis.speak(utterance);
            });
        }

        speedBtn.addEventListener('click', () => {
            state.speechRate = state.speechRate === 0.85 ? 1.0 : 0.85;
            speedBtn.textContent = tr('runner.speed', { rate: state.speechRate === 0.85 ? '0.85×' : '1.0×' });
        });

        if (transcriptBtn) {
            transcriptBtn.addEventListener('click', () => {
                const willShow = transcriptBox.hidden;
                transcriptBox.hidden = !willShow;
                transcriptBtn.setAttribute('aria-expanded', String(willShow));
                transcriptBtn.textContent = willShow ? tr('runner.transcriptHide') : transcriptLabel;
            });
        }

        renderMCQOptions(step);
    }

    function renderMCQOptions(step) {
        const container = $('#mcq-options');
        const saved = state.answers[state.index];
        const chosen = saved && typeof saved.choice === 'number' ? saved.choice : null;
        const letters = ['A', 'B', 'C', 'D'];

        container.innerHTML = '';
        step.options.forEach((optText, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'mcq-option';
            btn.setAttribute('lang', 'fr-CA');
            if (chosen === idx) btn.classList.add('is-selected');

            if (state.mode === 'practice' && chosen !== null) {
                if (idx === step.correct) btn.classList.add('is-correct');
                else if (idx === chosen && idx !== step.correct) btn.classList.add('is-incorrect');
            }

            btn.innerHTML = `
                <span class="mcq-letter">${letters[idx]}</span>
                <span class="mcq-text">${escapeHTML(optText)}</span>
            `;

            btn.addEventListener('click', () => {
                state.answers[state.index] = { choice: idx };
                renderMCQOptions(step);
                updateFooterControls();
            });

            container.appendChild(btn);
        });

        const feedbackSlot = $('#practice-feedback-slot');
        if (state.mode === 'practice' && chosen !== null && feedbackSlot) {
            const isCorrect = chosen === step.correct;
            feedbackSlot.innerHTML = `
                <div class="practice-feedback ${isCorrect ? 'is-correct' : 'is-incorrect'}">
                    <strong>${escapeHTML(isCorrect ? tr('runner.correct') : tr('runner.incorrect'))}</strong>
                    <span lang="fr-CA">${escapeHTML(step.explanation)}</span>
                </div>
            `;
        } else if (feedbackSlot) {
            feedbackSlot.innerHTML = '';
        }
    }

    function renderWritingStep(container, step) {
        const saved = state.answers[state.index] || { promptIndex: step.selectedPromptIndex || 0, text: '' };
        const promptObj = step.prompts[saved.promptIndex || 0];
        const fr = isFr();
        const cat = fr ? promptObj.category : (promptObj.categoryEn || promptObj.category);
        const title = fr ? promptObj.title : (promptObj.titleEn || promptObj.title);
        const promptText = fr ? promptObj.prompt : (promptObj.promptEn || promptObj.prompt);
        const checklist = fr ? promptObj.checklist : (promptObj.checklistEn || promptObj.checklist);

        container.innerHTML = `
            <p class="runner-context">${escapeHTML(cat)}</p>
            <div class="prompt-picker" id="writing-prompt-picker" role="group" aria-label="Choose a writing prompt"></div>
            <h2 class="runner-question">${escapeHTML(title)}</h2>
            <div class="passage-box">${escapeHTML(promptText)}</div>
            <div class="checklist-box">
                <h4>${escapeHTML(tr('runner.writeCriteria'))}</h4>
                <ul>${checklist.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>
            </div>
            <div class="writing-area">
                <textarea id="assess-writing-text" class="writing-textarea" placeholder="${escapeHTML(tr('runner.writePlaceholder'))}" aria-label="Written expression text area"></textarea>
                <div class="writing-progress-track" aria-hidden="true">
                    <div class="writing-progress-fill" id="assess-writing-fill"></div>
                </div>
                <div class="writing-stats">
                    <span>${escapeHTML(tr('runner.writeWords'))} <strong id="assess-word-count">0</strong> / ${promptObj.targetWords}</span>
                    <span>${escapeHTML(tr('runner.writeParas'))} <strong id="assess-para-count">0</strong></span>
                    <span class="goal-indicator" id="assess-writing-status">${escapeHTML(tr('runner.writeMinHint', { words: 0 }))}</span>
                </div>
            </div>
        `;

        const picker = $('#writing-prompt-picker');
        step.prompts.forEach((_, idx) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'prompt-chip';
            chip.setAttribute('aria-pressed', String(idx === (saved.promptIndex || 0)));
            chip.textContent = tr('runner.promptChip', { n: idx + 1 });
            chip.addEventListener('click', () => {
                state.answers[state.index] = { ...saved, promptIndex: idx, text: $('#assess-writing-text').value };
                step.selectedPromptIndex = idx;
                renderWritingStep(container, step);
            });
            picker.appendChild(chip);
        });

        const textarea = $('#assess-writing-text');
        textarea.value = saved.text || '';

        const syncWriting = () => {
            const text = textarea.value;
            const words = countWords(text);
            const paras = text.trim() ? text.trim().split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
            const pct = Math.min(100, Math.round((words / promptObj.targetWords) * 100));

            $('#assess-word-count').textContent = String(words);
            $('#assess-para-count').textContent = String(paras);
            $('#assess-writing-fill').style.width = `${pct}%`;

            const statusEl = $('#assess-writing-status');
            if (words >= promptObj.targetWords) {
                statusEl.textContent = tr('runner.writeGoalMet', { words, target: promptObj.targetWords });
                statusEl.className = 'goal-indicator goal-reached';
            } else if (words >= 50) {
                statusEl.textContent = tr('runner.writeReady', { words, target: promptObj.targetWords });
                statusEl.className = 'goal-indicator goal-close';
            } else {
                statusEl.textContent = tr('runner.writeMinHint', { words });
                statusEl.className = 'goal-indicator';
            }

            state.answers[state.index] = {
                promptIndex: saved.promptIndex || 0,
                text,
                evaluation: evaluateWriting(text, promptObj)
            };
            updateFooterControls();
        };

        textarea.addEventListener('input', syncWriting);
        syncWriting();
    }

    function renderSpeakingStep(container, step) {
        const saved = state.answers[state.index] || {
            promptIndex: step.selectedPromptIndex || 0,
            duration: 0,
            audioUrl: null,
            transcript: '',
            checks: { fluency: false, pronunciation: false, vocabulary: false, structure: false }
        };
        const promptObj = step.prompts[saved.promptIndex || 0];
        const fr = isFr();
        const cat = fr ? promptObj.category : (promptObj.categoryEn || promptObj.category);
        const title = fr ? promptObj.title : (promptObj.titleEn || promptObj.title);
        const promptText = fr ? promptObj.prompt : (promptObj.promptEn || promptObj.prompt);
        const hints = fr ? promptObj.hints : (promptObj.hintsEn || promptObj.hints);

        container.innerHTML = `
            <p class="runner-context">${escapeHTML(cat)}</p>
            <div class="prompt-picker" id="speaking-prompt-picker" role="group" aria-label="Choose a speaking prompt"></div>
            <h2 class="runner-question">${escapeHTML(title)}</h2>
            <div class="passage-box">${escapeHTML(promptText)}</div>
            <div class="checklist-box">
                <h4>${escapeHTML(tr('runner.speakHints', { sec: promptObj.targetSeconds }))}</h4>
                <ul>${hints.map((h) => `<li>${escapeHTML(h)}</li>`).join('')}</ul>
            </div>

            <div class="speaking-controls" style="margin-bottom: var(--space-5);">
                <div class="speaking-timer">
                    <span class="timer-display" id="assess-rec-timer">${formatMMSS(saved.duration)}</span>
                    <div class="timer-goal">${escapeHTML(tr('runner.speakGoal', { time: formatMMSS(promptObj.targetSeconds) }))}</div>
                </div>
                <div class="recording-controls">
                    <button type="button" class="record-button" id="assess-rec-start">${escapeHTML(tr('runner.speakRecStart'))}</button>
                    <button type="button" class="stop-button" id="assess-rec-stop" disabled>${escapeHTML(tr('runner.speakRecStop'))}</button>
                    <button type="button" class="play-button" id="assess-rec-play" ${saved.audioUrl ? '' : 'disabled'}>${escapeHTML(tr('runner.speakRecPlay'))}</button>
                </div>
                <p class="audio-status" id="assess-rec-status" style="margin-top: 0;">
                    ${escapeHTML(tr('runner.speakLocalNote'))}
                </p>
            </div>

            <div class="live-transcript-box" id="assess-live-transcript">
                ${saved.transcript ? escapeHTML(saved.transcript) : escapeHTML(tr('runner.speakTranscriptPlaceholder'))}
            </div>

            <div class="rubric-self-grid" id="assess-speaking-rubric">
                <label class="rubric-check"><input type="checkbox" data-criterion="fluency" ${saved.checks.fluency ? 'checked' : ''}><span>${tr('runner.rubric.fluency')}</span></label>
                <label class="rubric-check"><input type="checkbox" data-criterion="pronunciation" ${saved.checks.pronunciation ? 'checked' : ''}><span>${tr('runner.rubric.pronunciation')}</span></label>
                <label class="rubric-check"><input type="checkbox" data-criterion="vocabulary" ${saved.checks.vocabulary ? 'checked' : ''}><span>${tr('runner.rubric.vocabulary')}</span></label>
                <label class="rubric-check"><input type="checkbox" data-criterion="structure" ${saved.checks.structure ? 'checked' : ''}><span>${tr('runner.rubric.structure')}</span></label>
            </div>
        `;

        const picker = $('#speaking-prompt-picker');
        step.prompts.forEach((_, idx) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'prompt-chip';
            chip.setAttribute('aria-pressed', String(idx === (saved.promptIndex || 0)));
            chip.textContent = tr('runner.promptChip', { n: idx + 1 });
            chip.addEventListener('click', () => {
                saved.promptIndex = idx;
                step.selectedPromptIndex = idx;
                state.answers[state.index] = saved;
                renderSpeakingStep(container, step);
            });
            picker.appendChild(chip);
        });

        const persistSpeaking = () => {
            saved.evaluation = evaluateSpeaking(saved, promptObj);
            state.answers[state.index] = saved;
            updateFooterControls();
        };

        $$('#assess-speaking-rubric input[type="checkbox"]').forEach((box) => {
            box.addEventListener('change', () => {
                saved.checks[box.dataset.criterion] = box.checked;
                persistSpeaking();
            });
        });

        const recStartBtn = $('#assess-rec-start');
        const recStopBtn = $('#assess-rec-stop');
        const recPlayBtn = $('#assess-rec-play');
        const recTimerEl = $('#assess-rec-timer');
        const recStatusEl = $('#assess-rec-status');
        const transcriptEl = $('#assess-live-transcript');

        recStartBtn.addEventListener('click', async () => {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                recStatusEl.textContent = tr('runner.speakNoMic');
                return;
            }
            try {
                state.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
                state.audioChunks = [];
                state.mediaRecorder = new MediaRecorder(state.mediaStream);
                state.mediaRecorder.ondataavailable = (e) => {
                    if (e.data && e.data.size > 0) state.audioChunks.push(e.data);
                };
                state.mediaRecorder.onstop = () => {
                    const blob = new Blob(state.audioChunks, { type: 'audio/webm' });
                    if (saved.audioUrl) URL.revokeObjectURL(saved.audioUrl);
                    saved.audioUrl = URL.createObjectURL(blob);
                    recPlayBtn.disabled = false;
                    if (state.mediaStream) {
                        state.mediaStream.getTracks().forEach((t) => t.stop());
                        state.mediaStream = null;
                    }
                    persistSpeaking();
                };

                state.mediaRecorder.start();
                state.recStartTime = Date.now();
                recStartBtn.disabled = true;
                recStopBtn.disabled = false;
                recStatusEl.textContent = tr('runner.speakRecording');

                const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (SpeechRec) {
                    try {
                        const rec = new SpeechRec();
                        rec.lang = 'fr-CA';
                        rec.continuous = true;
                        rec.interimResults = true;
                        let finalStr = '';
                        rec.onresult = (ev) => {
                            let interim = '';
                            for (let i = ev.resultIndex; i < ev.results.length; i++) {
                                if (ev.results[i].isFinal) finalStr += ev.results[i][0].transcript + ' ';
                                else interim += ev.results[i][0].transcript;
                            }
                            saved.transcript = (finalStr + interim).trim();
                            transcriptEl.textContent = saved.transcript || '...';
                        };
                        rec.start();
                        state.speechRecognition = rec;
                    } catch (_) {}
                }

                state.recTimerId = setInterval(() => {
                    const elapsed = (Date.now() - state.recStartTime) / 1000;
                    saved.duration = elapsed;
                    recTimerEl.textContent = formatMMSS(elapsed);
                    recTimerEl.classList.toggle('timer-goal-met', elapsed >= promptObj.targetSeconds);
                    recTimerEl.classList.toggle('timer-goal-near', elapsed >= promptObj.targetSeconds * 0.75 && elapsed < promptObj.targetSeconds);
                }, 150);
            } catch (_) {
                recStatusEl.textContent = tr('runner.speakMicDenied');
            }
        });

        recStopBtn.addEventListener('click', () => {
            if (state.recTimerId) {
                clearInterval(state.recTimerId);
                state.recTimerId = null;
            }
            if (state.speechRecognition) {
                try { state.speechRecognition.stop(); } catch (_) {}
                state.speechRecognition = null;
            }
            if (state.mediaRecorder && state.mediaRecorder.state === 'recording') {
                state.mediaRecorder.stop();
            }
            recStartBtn.disabled = false;
            recStopBtn.disabled = true;
            recStatusEl.textContent = tr('runner.speakSaved', { sec: Math.round(saved.duration) });
            persistSpeaking();
        });

        recPlayBtn.addEventListener('click', () => {
            if (!saved.audioUrl) return;
            const audio = new Audio(saved.audioUrl);
            audio.play().catch(() => {});
        });

        persistSpeaking();
    }

    function isStepAnswered(stepIdx) {
        const step = state.steps[stepIdx];
        const ans = state.answers[stepIdx];
        if (!step || !ans) return false;
        if (step.type === 'reading' || step.type === 'listening') return typeof ans.choice === 'number';
        if (step.type === 'writing') return countWords(ans.text) >= 20;
        if (step.type === 'speaking') {
            const checks = Object.values(ans.checks || {}).filter(Boolean).length;
            return (ans.duration || 0) >= 5 || checks >= 1;
        }
        return false;
    }

    function updateFooterControls() {
        const prevBtn = $('#runner-prev-btn');
        const nextBtn = $('#runner-next-btn');
        const finishBtn = $('#runner-finish-btn');
        const isLast = state.index === state.steps.length - 1;
        const answered = isStepAnswered(state.index);

        prevBtn.disabled = state.index === 0;
        nextBtn.hidden = isLast;
        finishBtn.hidden = !isLast;
        nextBtn.disabled = !answered;
        finishBtn.disabled = !answered;
    }

    /* ======================================================================
       Scoring & Full NCLC Report Rendering
       ====================================================================== */

    function finishAssessment() {
        stopTimersAndMedia();

        const skills = {};
        const reviewItems = [];

        const readingSteps = state.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.type === 'reading');
        if (readingSteps.length > 0) {
            let correct = 0;
            readingSteps.forEach(({ s, i }) => {
                const chosen = state.answers[i] ? state.answers[i].choice : null;
                const ok = chosen === s.correct;
                if (ok) correct++;
                reviewItems.push({
                    skillType: 'reading',
                    question: s.question,
                    correct: ok,
                    userAnswer: chosen !== null && s.options[chosen] ? s.options[chosen] : null,
                    correctAnswer: s.options[s.correct],
                    explanation: s.explanation
                });
            });
            const pct = Math.round((correct / readingSteps.length) * 100);
            skills.reading = { score: pct, correct, total: readingSteps.length, nclc: mapScoreToNCLC(pct) };
        }

        const listeningSteps = state.steps.map((s, i) => ({ s, i })).filter(({ s }) => s.type === 'listening');
        if (listeningSteps.length > 0) {
            let correct = 0;
            listeningSteps.forEach(({ s, i }) => {
                const chosen = state.answers[i] ? state.answers[i].choice : null;
                const ok = chosen === s.correct;
                if (ok) correct++;
                reviewItems.push({
                    skillType: 'listening',
                    question: s.question,
                    correct: ok,
                    userAnswer: chosen !== null && s.options[chosen] ? s.options[chosen] : null,
                    correctAnswer: s.options[s.correct],
                    explanation: s.explanation,
                    transcript: s.audio
                });
            });
            const pct = Math.round((correct / listeningSteps.length) * 100);
            skills.listening = { score: pct, correct, total: listeningSteps.length, nclc: mapScoreToNCLC(pct) };
        }

        const writingStep = state.steps.map((s, i) => ({ s, i })).find(({ s }) => s.type === 'writing');
        if (writingStep) {
            const ans = state.answers[writingStep.i] || { text: '', promptIndex: 0 };
            const promptObj = writingStep.s.prompts[ans.promptIndex || 0];
            const evalRes = evaluateWriting(ans.text, promptObj);
            skills.writing = { ...evalRes, nclc: mapScoreToNCLC(evalRes.score), promptTitle: promptObj.title };
        }

        const speakingStep = state.steps.map((s, i) => ({ s, i })).find(({ s }) => s.type === 'speaking');
        if (speakingStep) {
            const ans = state.answers[speakingStep.i] || { duration: 0, checks: {} };
            const promptObj = speakingStep.s.prompts[ans.promptIndex || 0];
            const evalRes = evaluateSpeaking(ans, promptObj);
            skills.speaking = { ...evalRes, nclc: mapScoreToNCLC(evalRes.score), promptTitle: promptObj.title };
        }

        const skillValues = Object.values(skills);
        const avgScore = skillValues.length > 0
            ? Math.round(skillValues.reduce((sum, item) => sum + item.score, 0) / skillValues.length)
            : 0;

        const minLevel = skillValues.length > 0
            ? Math.min(...skillValues.map((s) => s.nclc.level))
            : 1;
        const overallBand = window.AssessmentData.nclcScale.find((b) => b.level === minLevel) || mapScoreToNCLC(avgScore);

        const report = {
            id: `assess-${Date.now()}`,
            date: new Date().toISOString(),
            type: state.type,
            mode: state.mode,
            title: tr(`session.${state.type}`),
            overallScore: avgScore,
            nclcLevel: overallBand.level,
            nclcLabel: overallBand.label,
            cefr: overallBand.cefr,
            skills,
            reviewItems
        };

        state.currentReport = report;
        saveAssessmentResult(report);
        renderReport(report);
        renderHistory();
    }

    function renderReport(report) {
        $('#runner-shell').hidden = true;
        $('#results-shell').hidden = false;

        const savedName = (() => {
            try { return localStorage.getItem(CANDIDATE_KEY) || ''; } catch (_) { return ''; }
        })();

        const bandText = getBandText(report.nclcLevel);
        const formattedDate = new Date(report.date).toLocaleDateString(dateLocale(), {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        $('#report-level').textContent = report.nclcLabel;
        $('#report-badge').textContent = `${bandText.badge} · ${bandText.milestone}`;
        $('#report-pct').textContent = `${report.overallScore}%`;
        $('#report-cefr').textContent = tr('report.cefr', { cefr: report.cefr });
        $('#report-date').textContent = tr('report.date', { date: formattedDate });

        const nameInput = $('#candidate-name-input');
        const namePrint = $('#candidate-name-print');
        nameInput.value = savedName;
        namePrint.textContent = savedName ? tr('report.candidatePrefix', { name: savedName }) : '';

        const breakdownEl = $('#report-breakdown');
        const skillMeta = [
            { key: 'reading', link: './#reading' },
            { key: 'listening', link: './#listening' },
            { key: 'writing', link: './#writing' },
            { key: 'speaking', link: './#speaking' }
        ];

        breakdownEl.innerHTML = skillMeta
            .filter(({ key }) => Boolean(report.skills[key]))
            .map(({ key, link }) => {
                const s = report.skills[key];
                const firstTip = s.tipKeys && s.tipKeys[0]
                    ? tr(s.tipKeys[0].key, s.tipKeys[0].vars)
                    : (s.tips && s.tips[0] ? s.tips[0] : '');
                let detail = '';
                if (key === 'reading' || key === 'listening') {
                    detail = tr('report.correctCount', { correct: s.correct, total: s.total });
                } else if (key === 'writing') {
                    detail = tr('report.writingSummary', { words: s.words, connectors: s.connectorsCount, tip: firstTip });
                } else if (key === 'speaking') {
                    detail = tr('report.speakingSummary', { sec: s.duration, checks: s.checkedCount, tip: firstTip });
                }
                return `
                    <div class="breakdown-card">
                        <div class="breakdown-card-top">
                            <span class="breakdown-name">${escapeHTML(tr(`skill.${key}`))}</span>
                            <span class="breakdown-nclc">${escapeHTML(s.nclc.label)}</span>
                        </div>
                        <div class="breakdown-val">${s.score}%</div>
                        <p class="breakdown-detail">${escapeHTML(detail)}</p>
                        <div style="margin-top: 0.75rem;" class="no-print">
                            <a href="${link}" class="back-link" style="font-size: 0.78rem;">${escapeHTML(tr('report.practiceSkill'))}</a>
                        </div>
                    </div>
                `;
            }).join('');

        const lvl = report.nclcLevel;
        $('#report-benchmarks').innerHTML = `
            <div class="benchmark-item ${lvl >= 4 ? 'is-met' : ''}">
                <div class="benchmark-tag">NCLC 4 · ${escapeHTML(lvl >= 4 ? tr('report.met') : tr('report.inProgress'))}</div>
                <strong>${escapeHTML(tr('report.bench4.title'))}</strong>
                <span>${escapeHTML(tr('report.bench4.desc'))}</span>
            </div>
            <div class="benchmark-item ${lvl >= 5 ? 'is-met' : ''}">
                <div class="benchmark-tag">NCLC 5 · ${escapeHTML(lvl >= 5 ? tr('report.met') : tr('report.inProgress'))}</div>
                <strong>${escapeHTML(tr('report.bench5.title'))}</strong>
                <span>${escapeHTML(tr('report.bench5.desc'))}</span>
            </div>
            <div class="benchmark-item ${lvl >= 7 ? 'is-met' : ''}">
                <div class="benchmark-tag">NCLC 7 · ${escapeHTML(lvl >= 7 ? tr('report.met') : tr('report.advancedGoal'))}</div>
                <strong>${escapeHTML(tr('report.bench7.title'))}</strong>
                <span>${escapeHTML(tr('report.bench7.desc'))}</span>
            </div>
        `;

        const writingSection = $('#report-writing-section');
        if (report.skills.writing) {
            const w = report.skills.writing;
            const resolvedTips = w.tipKeys ? w.tipKeys.map((k) => tr(k.key, k.vars)) : (w.tips || []);
            writingSection.hidden = false;
            $('#report-writing-rubric').innerHTML = `
                <div class="meta-pills" style="margin-bottom: 1rem;">
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.length'))}: ${w.rubric.length.score}/${w.rubric.length.max}</span>
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.structure'))}: ${w.rubric.structure.score}/${w.rubric.structure.max}</span>
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.connectors'))}: ${w.rubric.connectors.score}/${w.rubric.connectors.max}</span>
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.lexical'))}: ${w.rubric.lexical.score}/${w.rubric.lexical.max}</span>
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.relevance'))}: ${w.rubric.relevance.score}/${w.rubric.relevance.max}</span>
                    <span class="meta-pill">${escapeHTML(tr('report.rubric.tenses'))}: ${w.rubric.tenses.score}/${w.rubric.tenses.max}</span>
                </div>
                <ul style="padding-left: 1.2rem; color: var(--ink-secondary); font-size: 0.92rem; display: grid; gap: 0.35rem;">
                    ${resolvedTips.map((t) => `<li>${escapeHTML(t)}</li>`).join('')}
                </ul>
            `;
        } else {
            writingSection.hidden = true;
        }

        const reviewSection = $('#report-review-section');
        if (report.reviewItems && report.reviewItems.length > 0) {
            reviewSection.hidden = false;
            $('#report-review-list').innerHTML = report.reviewItems.map((item, idx) => `
                <div class="review-item ${item.correct ? 'is-correct' : 'is-incorrect'}">
                    <div class="review-item-head">
                        <span>${idx + 1}. [${escapeHTML(tr(`skill.${item.skillType || 'reading'}`))}] <span lang="fr-CA">${escapeHTML(item.question)}</span></span>
                        <span class="review-status">${escapeHTML(item.correct ? tr('report.reviewCorrect') : tr('report.reviewIncorrect'))}</span>
                    </div>
                    <p class="review-meta">
                        <strong>${escapeHTML(tr('report.yourAnswer'))}</strong> <span lang="fr-CA">${escapeHTML(item.userAnswer || tr('report.noAnswer'))}</span><br>
                        ${!item.correct ? `<strong>${escapeHTML(tr('report.correctAnswer'))}</strong> <span lang="fr-CA">${escapeHTML(item.correctAnswer)}</span><br>` : ''}
                        <strong>${escapeHTML(tr('report.explanation'))}</strong> <span lang="fr-CA">${escapeHTML(item.explanation)}</span>
                        ${item.transcript ? `<br><em>${escapeHTML(tr('report.transcript'))} <span lang="fr-CA">« ${escapeHTML(item.transcript)} »</span></em>` : ''}
                    </p>
                </div>
            `).join('');
        } else {
            reviewSection.hidden = true;
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function returnToHub() {
        stopTimersAndMedia();
        $('#runner-shell').hidden = true;
        $('#results-shell').hidden = true;
        $('#hub-shell').hidden = false;
        renderHistory();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateModeHint() {
        const modeHint = $('#mode-hint');
        if (modeHint) {
            modeHint.textContent = state.mode === 'exam' ? tr('assess.hintExam') : tr('assess.hintPractice');
        }
    }

    /* ======================================================================
       Bootstrap & Event Bindings
       ====================================================================== */

    document.addEventListener('DOMContentLoaded', () => {
        initThemeToggle();
        renderHistory();
        updateModeHint();

        if (window.PyroisI18n) {
            document.title = tr('title.assessment');
            window.PyroisI18n.onChange(() => {
                document.title = tr('title.assessment');
                updateModeHint();
                renderHistory();
                if (!$('#runner-shell').hidden && state.steps.length > 0) {
                    renderStep();
                } else if (!$('#results-shell').hidden && state.currentReport) {
                    renderReport(state.currentReport);
                }
            });
        }

        const modeButtons = $$('.mode-btn[data-mode]');
        modeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                state.mode = btn.dataset.mode;
                modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
                updateModeHint();
            });
        });

        $$('[data-start-assessment]').forEach((btn) => {
            btn.addEventListener('click', () => startAssessment(btn.dataset.startAssessment));
        });

        $('#runner-exit-btn').addEventListener('click', returnToHub);
        $('#runner-prev-btn').addEventListener('click', () => {
            if (state.index > 0) {
                state.index--;
                renderStep();
            }
        });
        $('#runner-next-btn').addEventListener('click', () => {
            if (state.index < state.steps.length - 1) {
                state.index++;
                renderStep();
            }
        });
        $('#runner-finish-btn').addEventListener('click', finishAssessment);

        $('#candidate-name-input').addEventListener('input', (e) => {
            const val = e.target.value.trim();
            $('#candidate-name-print').textContent = val ? tr('report.candidatePrefix', { name: val }) : '';
            try { localStorage.setItem(CANDIDATE_KEY, val); } catch (_) {}
        });

        $('#report-print-btn').addEventListener('click', () => window.print());

        $('#report-export-btn').addEventListener('click', () => {
            if (!state.currentReport) return;
            const blob = new Blob([JSON.stringify(state.currentReport, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `pyrois-nclc-report-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        $('#report-retry-btn').addEventListener('click', () => startAssessment(state.type || 'full'));
        $('#report-hub-btn').addEventListener('click', returnToHub);

        if ('speechSynthesis' in window) {
            speechSynthesis.getVoices();
        }
    });
})();
