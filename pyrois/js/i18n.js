/**
 * Pyrois — Shared UI Internationalization (EN default / FR toggle)
 * Persists user preference in localStorage under 'pyrois_ui_lang'.
 * French reading passages, listening audio, and exam questions stay authentic in French.
 */

'use strict';

(() => {
    const LANG_KEY = 'pyrois_ui_lang';
    const listeners = [];

    const dict = {
        en: {
            // Skip & Global Nav
            'skip.main': 'Skip to main content',
            'nav.portfolio': 'Portfolio',
            'nav.pyrois': 'Pyrois',
            'nav.dashboard': 'Dashboard',
            'nav.speaking': 'Speaking',
            'nav.writing': 'Writing',
            'nav.reading': 'Reading',
            'nav.listening': 'Listening',
            'nav.assessment': 'Assessment ↗',
            'nav.training': 'Training Modules',
            'nav.openMenu': 'Open menu',
            'nav.themeLight': 'Switch to light theme',
            'nav.themeDark': 'Switch to dark theme',
            'nav.backPortfolio': 'Back to portfolio',
            'nav.backPyrois': 'Back to Pyrois dashboard',

            // Page Titles
            'title.dashboard': 'Dashboard — Pyrois French NCLC 5',
            'title.speaking': 'Speaking Module — Pyrois French NCLC 5',
            'title.writing': 'Writing Module — Pyrois French NCLC 5',
            'title.reading': 'Reading Module — Pyrois French NCLC 5',
            'title.listening': 'Listening Module — Pyrois French NCLC 5',
            'title.assessment': 'NCLC Assessment — Pyrois French',

            // Dashboard & Global Progress
            'progress.kicker': 'Canadian French · Intermediate Benchmark',
            'progress.label': 'NCLC 5 Progress: {pct}%',
            'dash.kicker': '00 / Overview',
            'dash.title': 'Dashboard',
            'dash.subtitle': 'Four core skills to reach NCLC 5 fluency.',
            'dash.start': 'Start',
            'dash.speaking.title': 'Speaking',
            'dash.speaking.desc': 'Goal: Speak continuously in French for 1 minute',
            'dash.writing.title': 'Writing',
            'dash.writing.desc': 'Goal: Write a structured 170-word French text',
            'dash.reading.title': 'Reading',
            'dash.reading.desc': 'Canadian French NCLC 5 text comprehension',
            'dash.listening.title': 'Listening',
            'dash.listening.desc': 'Canadian French audio & dialogue comprehension',
            'dash.assess.kicker': 'Diagnostic Test · 4 Skills',
            'dash.assess.title': 'Full NCLC Assessment (1 to 7+)',
            'dash.assess.desc': 'Estimate your Canadian French level in Reading, fr-CA Listening, Writing, and Speaking with a printable PDF report — 100% free and serverless.',
            'dash.assess.cta': 'Start Assessment ↗',
            'dash.assess.latest': 'Latest report: {level} ({score}%) · {date}',

            // Achievements & Welcome
            'ach.heading': 'Achievements',
            'ach.cat.milestones': 'Milestones',
            'ach.cat.consistency': 'Consistency',
            'ach.cat.mastery': 'Mastery',
            'ach.cat.exploration': 'Exploration',
            'ach.stats.title': 'Achievement Statistics',
            'ach.stats.unlocked': 'Unlocked',
            'ach.stats.progress': 'Progress',
            'ach.stats.xp': 'XP Earned',
            'ach.stats.remaining': 'Remaining',
            'ach.status.earned': 'Achievement unlocked',
            'ach.status.progress': 'Progress: {pct}%',
            'ach.status.locked': 'Locked',
            'ach.reward': 'Reward: {xp} XP',
            'ach.item.first_words.title': 'First Words',
            'ach.item.first_words.desc': 'Write your first 50 words in French',
            'ach.item.first_speech.title': 'First Speech',
            'ach.item.first_speech.desc': 'Speak in French for 30 seconds',
            'ach.item.week_streak.title': 'One Week Streak',
            'ach.item.week_streak.desc': 'Practice 7 days in a row',
            'ach.item.writing_goal.title': 'Writing Goal',
            'ach.item.writing_goal.desc': 'Write 170 words in a single session',
            'ach.item.speaking_goal.title': 'Speaking Goal',
            'ach.item.speaking_goal.desc': 'Speak continuously for 1 minute',
            'ach.item.dedicated_learner.title': 'Dedicated Learner',
            'ach.item.dedicated_learner.desc': 'Complete 20 practice sessions',
            'btn.close': 'Close',
            'welcome.kicker': 'Welcome · Pyrois NCLC 5',
            'welcome.title': 'Start your Canadian French learning journey',
            'welcome.body': 'Build all four core skills required for NCLC 5 right inside your browser with automatic local progress tracking — completely free with no account required.',
            'welcome.pill.speak': 'Speaking · 1 min',
            'welcome.pill.write': 'Writing · 170 words',
            'welcome.pill.read': 'Reading · NCLC 5 Texts',
            'welcome.pill.listen': 'Listening · fr-CA Audio',
            'welcome.cta': 'Start learning',

            // Local Data Toolbar
            'data.strong': '100% free, offline, and private.',
            'data.copy': 'Your progress and NCLC reports stay stored locally in your browser — no account or server required.',
            'data.export': 'Export backup',
            'data.import': 'Import',
            'data.reset': 'Reset',
            'data.resetConfirm': 'Reset all local progress and assessment history?',
            'data.exportSuccess': 'Backup exported successfully',
            'data.importSuccess': 'Backup imported successfully. Reloading page...',
            'data.importError': 'Error importing backup data',
            'data.importInvalid': 'Invalid backup file',
            'loading.text': 'Loading...',

            // Speaking Module
            'speak.kicker': '01 / Oral Expression',
            'speak.title': 'Speaking Module',
            'speak.subtitle': 'Aim for 60 seconds of steady spoken French.',
            'speak.goal': 'Goal: 01:00',
            'speak.record': 'Record',
            'speak.stop': 'Stop',
            'speak.play': 'Listen',
            'speak.promptHeading': 'Speaking Exercise (French Prompt)',

            // Writing Module
            'write.kicker': '02 / Written Expression',
            'write.title': 'Writing Module',
            'write.subtitle': 'Write a clear, structured French response of at least 170 words.',
            'write.promptHeading': 'Writing Exercise (French Prompt)',
            'write.placeholder': 'Start writing in French here...',
            'write.words': 'Words:',
            'write.chars': 'Characters:',
            'write.goalDefault': 'Goal: 170 words',
            'write.goalReached': 'Goal reached ({words}/{target} words)',
            'write.goalClose': 'Almost there ({words}/{target} words)',
            'write.goalProgress': 'Goal: {target} words ({words} so far)',
            'write.submit': 'Submit',
            'write.minWords': 'Minimum {min} words required',

            // Reading Module
            'read.kicker': '03 / Reading Comprehension',
            'read.title': 'Reading Module',
            'read.subtitle': 'Read the French passage carefully, then answer the comprehension questions.',
            'read.passageHeading': 'French Passage',
            'read.quizHeading': 'Comprehension Questions',

            // Listening Module
            'listen.kicker': '04 / Listening Comprehension',
            'listen.title': 'Listening Module',
            'listen.subtitle': 'Listen to the Canadian French clip, then check your comprehension.',
            'listen.quizHeading': 'Comprehension Questions',
            'listen.playExercise': '▶ Play exercise',
            'listen.pause': '⏸ Pause',
            'listen.showTranscript': 'Show transcript',
            'listen.hideTranscript': 'Hide transcript',
            'listen.transcriptHeading': 'Listening Transcript (French)',

            // Assessment Hub
            'assess.logo': 'Assessment',
            'assess.kicker': '100% Free · No Account · Offline',
            'assess.heroTitle': 'NCLC Diagnostic Assessment',
            'assess.heroLead': 'Estimate your Canadian French proficiency (NCLC 1 to 7+ / CEFR A1–B2) across all four official skills — 100% in your browser with zero server cost.',
            'assess.modeExam': 'Exam Mode',
            'assess.modePractice': 'Practice Mode',
            'assess.hintExam': 'Timed · Transcripts hidden · Full report at the end',
            'assess.hintPractice': 'Untimed · Instant explanations · Transcript accessible',
            'assess.full.kicker': 'Recommended · Complete Diagnostic',
            'assess.full.title': 'Full NCLC Assessment (All 4 Skills)',
            'assess.full.desc': 'Complete Reading (8 questions), fr-CA Audio Listening (8 questions), locally graded Writing (1 task), and guided Speaking (1 task) to receive your estimated NCLC level and printable PDF report.',
            'assess.full.pill1': '18 steps',
            'assess.full.pill2': '~35–40 min',
            'assess.full.pill3': 'Printable PDF report',
            'assess.full.pill4': 'Dashboard sync',
            'assess.full.cta': 'Start full diagnostic →',
            'assess.card.read.kicker': '01 / READING',
            'assess.card.read.title': 'Reading Comprehension',
            'assess.card.read.desc': 'Municipal notices, workplace emails, Quebec leases, Express Entry info, and Canadian opinion passages.',
            'assess.card.read.meta': '12 questions · ~18 min',
            'assess.card.listen.kicker': '02 / LISTENING',
            'assess.card.listen.title': 'Listening Comprehension',
            'assess.card.listen.desc': 'Canadian French (fr-CA) speech synthesis with speed control: weather, transit, work calls, and interviews.',
            'assess.card.listen.meta': '12 audio clips · ~18 min',
            'assess.card.write.kicker': '03 / WRITING',
            'assess.card.write.badge': 'Local Rubric',
            'assess.card.write.title': 'Written Expression',
            'assess.card.write.desc': 'Write a workplace email, personal letter, or opinion (170+ words) evaluated instantly on 6 NCLC criteria.',
            'assess.card.write.meta': '3 prompts · ~25 min',
            'assess.card.speak.kicker': '04 / SPEAKING',
            'assess.card.speak.badge': 'Local Audio',
            'assess.card.speak.title': 'Oral Expression',
            'assess.card.speak.desc': 'Record yourself locally in the browser (never uploaded), play back, and score your NCLC fluency.',
            'assess.card.speak.meta': '3 prompts · 60–90 s',
            'assess.history.kicker': 'Local History',
            'assess.history.title': 'Your Recent Assessments',

            // Assessment Runner
            'runner.step': 'Step {cur} / {total}',
            'runner.timeLeft': 'Time remaining · {time}',
            'runner.practiceBadge': 'Practice Mode',
            'runner.exit': '← Exit',
            'runner.prev': 'Previous',
            'runner.next': 'Next →',
            'runner.finish': 'Finish & View Report',
            'runner.playClip': '▶ Play audio clip',
            'runner.replayClip': '▶ Replay clip',
            'runner.stopClip': '⏹ Stop',
            'runner.audioUnavailable': 'Audio unavailable',
            'runner.speed': 'Speed: {rate}',
            'runner.transcriptShow': 'Show transcript',
            'runner.transcriptHide': 'Hide transcript',
            'runner.transcriptAid': 'Transcript aid',
            'runner.audioStatus': 'Plays: {n} · fr-CA / fr voice selected automatically.',
            'runner.audioPlaying': 'Playing… · Plays: {n}',
            'runner.audioPlayed': 'Plays: {n} · Voice {lang}.',
            'runner.audioError': 'Unable to play audio — open the transcript to continue.',
            'runner.noTTS': 'Speech synthesis is not supported in this browser — use the transcript below.',
            'runner.correct': 'Correct answer.',
            'runner.incorrect': 'Incorrect answer.',
            'runner.promptChip': 'Prompt {n}',
            'runner.writeCriteria': 'Evaluated Criteria (NCLC Rubric)',
            'runner.writePlaceholder': 'Write your full response in French here...',
            'runner.writeWords': 'Words:',
            'runner.writeParas': 'Paragraphs:',
            'runner.writeMinHint': 'Write at least 50 words ({words}/50)',
            'runner.writeReady': 'Ready to score ({words}/{target} words)',
            'runner.writeGoalMet': 'NCLC goal reached ({words}/{target} words)',
            'runner.speakHints': 'Tips to succeed (goal: {sec} s)',
            'runner.speakGoal': 'NCLC Goal: {time}',
            'runner.speakRecStart': '● Record',
            'runner.speakRecStop': '■ Stop',
            'runner.speakRecPlay': '▶ Play back',
            'runner.speakLocalNote': 'Your recording stays 100% local in your browser. No microphone? Use the guided self-assessment rubric below.',
            'runner.speakNoMic': 'Microphone unavailable in this browser — check the self-assessment criteria below to continue.',
            'runner.speakMicDenied': 'Microphone permission denied — you can still finish using the rubric below.',
            'runner.speakRecording': 'Recording in progress… speak naturally in French.',
            'runner.speakSaved': 'Recording saved locally ({sec} s). Listen back, then check the rubric.',
            'runner.speakTranscriptPlaceholder': 'Live speech-to-text transcript (if supported by your browser)...',
            'runner.rubric.fluency': '<strong>Fluency:</strong> I spoke without long blocking pauses or switching back to English.',
            'runner.rubric.pronunciation': '<strong>Pronunciation:</strong> My speech is clear and easy to understand on playback.',
            'runner.rubric.vocabulary': '<strong>Vocabulary:</strong> I used topic-appropriate French vocabulary with concrete examples.',
            'runner.rubric.structure': '<strong>Coherence:</strong> I structured my ideas with connectors (d\'abord, ensuite, cependant…).',

            // Assessment Report
            'report.date': 'Assessment completed on {date}',
            'report.candidateLabel': 'Name on PDF report:',
            'report.candidatePlaceholder': 'Optional (stored locally only)',
            'report.candidatePrefix': 'Candidate: {name}',
            'report.cefr': 'CEFR Equivalent: {cefr}',
            'report.practiceSkill': 'Practice this module →',
            'report.benchmarksTitle': 'Canadian Benchmarks (IRCC / TEF / TCF)',
            'report.met': 'MET',
            'report.inProgress': 'IN PROGRESS',
            'report.advancedGoal': 'ADVANCED GOAL',
            'report.bench4.title': 'Canadian Citizenship',
            'report.bench4.desc': 'Minimum French benchmark required for Canadian citizenship (speaking & listening).',
            'report.bench5.title': 'Francophone Mobility',
            'report.bench5.desc': 'Functional intermediate French for working outside Quebec and progressing toward B2.',
            'report.bench7.title': 'Express Entry (Bonus Points)',
            'report.bench7.desc': 'Required across all 4 skills (TEF/TCF Canada) for additional Francophone Express Entry points.',
            'report.writingTitle': 'Detailed Analysis — Written Expression',
            'report.rubric.length': 'Length',
            'report.rubric.structure': 'Structure',
            'report.rubric.connectors': 'Connectors',
            'report.rubric.lexical': 'Vocabulary & accents',
            'report.rubric.relevance': 'Relevance',
            'report.rubric.tenses': 'Verb tenses',
            'report.reviewTitle': 'Question-by-Question Review',
            'report.reviewCorrect': '✓ Correct',
            'report.reviewIncorrect': '✕ Review',
            'report.yourAnswer': 'Your answer:',
            'report.correctAnswer': 'Correct answer:',
            'report.explanation': 'Explanation:',
            'report.transcript': 'Transcript:',
            'report.noAnswer': 'No answer selected',
            'report.print': 'Print / Save as PDF',
            'report.exportJson': 'Export JSON',
            'report.retry': 'Retake this test',
            'report.hub': 'Choose another assessment',
            'report.backDash': 'Back to Dashboard',
            'report.correctCount': '{correct} / {total} correct answers.',
            'report.writingSummary': '{words} words · {connectors} connectors · {tip}',
            'report.speakingSummary': '{sec} s recorded · {checks}/4 criteria checked · {tip}',

            // Session titles & skill labels
            'session.full': 'Full NCLC Assessment (4 Skills)',
            'session.reading': 'Reading Comprehension (NCLC 4–7)',
            'session.listening': 'Listening Comprehension (NCLC 4–7)',
            'session.writing': 'Written Expression (NCLC Rubric)',
            'session.speaking': 'Oral Expression (NCLC Rubric)',
            'skill.reading': 'Reading Comprehension',
            'skill.listening': 'Listening Comprehension',
            'skill.writing': 'Written Expression',
            'skill.speaking': 'Oral Expression',

            // NCLC Band Descriptions (EN)
            'band.7.badge': 'Advanced Independent',
            'band.7.milestone': 'Eligible for Francophone Express Entry bonus points',
            'band.6.badge': 'Upper Intermediate',
            'band.6.milestone': 'Comfortably exceeds the NCLC 5 target',
            'band.5.badge': 'Functional Intermediate',
            'band.5.milestone': 'NCLC 5 target reached (Francophone Mobility)',
            'band.4.badge': 'Pre-Intermediate',
            'band.4.milestone': 'Meets minimum benchmark for Canadian citizenship',
            'band.3.badge': 'Elementary',
            'band.3.milestone': 'Building everyday French independence',
            'band.2.badge': 'High Beginner',
            'band.2.milestone': 'Foundations in place — regular practice recommended',
            'band.1.badge': 'Beginner',
            'band.1.milestone': 'Great starting point with Pyrois guided modules',

            // Writing & Speaking Evaluator Tips (EN)
            'tip.write.length': 'Expand your response toward {target} words (currently {words} words).',
            'tip.write.paragraphs': 'Organize your text into at least 2–3 clear paragraphs (introduction, body, conclusion).',
            'tip.write.connectors': 'Add more French discourse connectors (e.g., d\'abord, ensuite, cependant, parce que, en conclusion).',
            'tip.write.accents': 'Include French accents (é, è, ê, à, ç) for accurate spelling.',
            'tip.write.tenses': 'Vary your verb tenses (passé composé/imparfait plus future or conditional) for NCLC 5–6.',
            'tip.write.great': 'Strong writing control: clear structure, varied vocabulary, and NCLC-level length.',
            'tip.speak.duration': 'Aim for at least {target} seconds of continuous French speech (recorded: {sec} s).',
            'tip.speak.rubric': 'Listen back to your recording and focus on fluidity, clear pronunciation, and connectors.',
            'tip.speak.great': 'Strong spoken fluency and solid pacing toward the NCLC duration target.'
        },

        fr: {
            'skip.main': 'Aller au contenu principal',
            'nav.portfolio': 'Portfolio',
            'nav.pyrois': 'Pyrois',
            'nav.dashboard': 'Tableau de Bord',
            'nav.speaking': 'Parler',
            'nav.writing': 'Écrire',
            'nav.reading': 'Lire',
            'nav.listening': 'Écouter',
            'nav.assessment': 'Évaluation ↗',
            'nav.training': 'Modules d\'entraînement',
            'nav.openMenu': 'Ouvrir le menu',
            'nav.themeLight': 'Passer au thème clair',
            'nav.themeDark': 'Passer au thème sombre',
            'nav.backPortfolio': 'Retour au portfolio',
            'nav.backPyrois': 'Retour au tableau de bord Pyrois',

            'title.dashboard': 'Tableau de Bord — Pyrois Français NCLC 5',
            'title.speaking': 'Module Parler — Pyrois Français NCLC 5',
            'title.writing': 'Module Écrire — Pyrois Français NCLC 5',
            'title.reading': 'Module Lire — Pyrois Français NCLC 5',
            'title.listening': 'Module Écouter — Pyrois Français NCLC 5',
            'title.assessment': 'Évaluation NCLC — Pyrois Français',

            'progress.kicker': 'Français Canadien · Niveau Intermédiaire',
            'progress.label': 'Progression NCLC 5 : {pct}%',
            'dash.kicker': '00 / Vue d\'ensemble',
            'dash.title': 'Tableau de Bord',
            'dash.subtitle': 'Quatre compétences pour atteindre la maîtrise NCLC 5.',
            'dash.start': 'Commencer',
            'dash.speaking.title': 'Parler',
            'dash.speaking.desc': 'Objectif : Parler en continu pendant 1 minute',
            'dash.writing.title': 'Écrire',
            'dash.writing.desc': 'Objectif : Rédiger un texte structuré de 170 mots',
            'dash.reading.title': 'Lire',
            'dash.reading.desc': 'Compréhension de textes canadiens NCLC 5',
            'dash.listening.title': 'Écouter',
            'dash.listening.desc': 'Compréhension orale et dialogues NCLC 5',
            'dash.assess.kicker': 'Test Diagnostique · 4 Compétences',
            'dash.assess.title': 'Évaluation complète NCLC (1 à 7+)',
            'dash.assess.desc': 'Mesurez votre niveau actuel en lecture, écoute audio fr-CA, expression écrite et orale avec bilan PDF imprimable — 100 % gratuit et sans serveur.',
            'dash.assess.cta': 'Lancer l\'évaluation ↗',
            'dash.assess.latest': 'Dernier bilan : {level} ({score}%) · {date}',

            'ach.heading': 'Réalisations',
            'ach.cat.milestones': 'Étapes importantes',
            'ach.cat.consistency': 'Régularité',
            'ach.cat.mastery': 'Maîtrise',
            'ach.cat.exploration': 'Exploration',
            'ach.stats.title': 'Statistiques des réalisations',
            'ach.stats.unlocked': 'Débloquées',
            'ach.stats.progress': 'Progression',
            'ach.stats.xp': 'XP gagnés',
            'ach.stats.remaining': 'Restantes',
            'ach.status.earned': 'Réalisation débloquée',
            'ach.status.progress': 'Progression : {pct}%',
            'ach.status.locked': 'Non débloquée',
            'ach.reward': 'Récompense : {xp} XP',
            'btn.close': 'Fermer',
            'welcome.kicker': 'Bienvenue · Pyrois NCLC 5',
            'welcome.title': 'Commencez votre parcours en français canadien',
            'welcome.body': 'Développez vos quatre compétences essentielles pour atteindre le niveau NCLC 5, directement dans votre navigateur avec suivi automatique de votre progression.',
            'welcome.pill.speak': 'Parler · 1 min',
            'welcome.pill.write': 'Écrire · 170 mots',
            'welcome.pill.read': 'Lire · Textes NCLC 5',
            'welcome.pill.listen': 'Écouter · Audio fr-CA',
            'welcome.cta': 'Commencer l\'aventure',

            'data.strong': '100 % gratuit, hors ligne et privé.',
            'data.copy': 'Vos progrès et bilans NCLC restent stockés localement dans votre navigateur — aucun compte ni serveur requis.',
            'data.export': 'Exporter sauvegarde',
            'data.import': 'Importer',
            'data.reset': 'Réinitialiser',
            'data.resetConfirm': 'Réinitialiser tous vos progrès locaux et votre historique d\'évaluation?',
            'data.exportSuccess': 'Sauvegarde exportée avec succès',
            'data.importSuccess': 'Données importées avec succès. Rechargement de la page...',
            'data.importError': 'Erreur lors de l\'importation des données',
            'data.importInvalid': 'Fichier de sauvegarde invalide',
            'loading.text': 'Chargement...',

            'speak.kicker': '01 / Expression Orale',
            'speak.title': 'Module Parler',
            'speak.subtitle': 'Visez 60 secondes d\'expression fluide en français.',
            'speak.goal': 'Objectif : 01:00',
            'speak.record': 'Enregistrer',
            'speak.stop': 'Arrêter',
            'speak.play': 'Écouter',
            'speak.promptHeading': 'Exercice de Parole',

            'write.kicker': '02 / Expression Écrite',
            'write.title': 'Module Écrire',
            'write.subtitle': 'Rédigez un texte clair et structuré d\'au moins 170 mots.',
            'write.promptHeading': 'Exercice d\'Écriture',
            'write.placeholder': 'Commencez à écrire ici...',
            'write.words': 'Mots :',
            'write.chars': 'Caractères :',
            'write.goalDefault': 'Objectif : 170 mots',
            'write.goalReached': 'Objectif atteint ({words}/{target} mots)',
            'write.goalClose': 'Presque ({words}/{target} mots)',
            'write.goalProgress': 'Objectif : {target} mots ({words} actuellement)',
            'write.submit': 'Soumettre',
            'write.minWords': 'Minimum {min} mots requis',

            'read.kicker': '03 / Compréhension Écrite',
            'read.title': 'Module Lire',
            'read.subtitle': 'Lisez le passage puis répondez aux questions de compréhension.',
            'read.passageHeading': 'Texte à Lire',
            'read.quizHeading': 'Questions de Compréhension',

            'listen.kicker': '04 / Compréhension Orale',
            'listen.title': 'Module Écouter',
            'listen.subtitle': 'Écoutez l\'exercice en français canadien puis testez votre compréhension.',
            'listen.quizHeading': 'Questions de Compréhension',
            'listen.playExercise': '▶ Écouter l\'exercice',
            'listen.pause': '⏸ Pause',
            'listen.showTranscript': 'Afficher la transcription',
            'listen.hideTranscript': 'Masquer la transcription',
            'listen.transcriptHeading': 'Transcription de l\'exercice d\'écoute',

            'assess.logo': 'Évaluation',
            'assess.kicker': '100 % Gratuit · Sans compte · Hors ligne',
            'assess.heroTitle': 'Évaluation diagnostique NCLC',
            'assess.heroLead': 'Estimez votre niveau de français canadien (NCLC 1 à 7+ / CECR A1–B2) sur les quatre compétences officielles — entièrement dans votre navigateur, sans serveur ni frais.',
            'assess.modeExam': 'Mode Examen',
            'assess.modePractice': 'Mode Pratique',
            'assess.hintExam': 'Chronométré · Transcriptions masquées · Bilan détaillé à la fin',
            'assess.hintPractice': 'Sans chrono · Explications immédiates · Transcription accessible',
            'assess.full.kicker': 'Recommandé · Diagnostic complet',
            'assess.full.title': 'Évaluation complète NCLC (4 compétences)',
            'assess.full.desc': 'Enchaînez lecture (8 questions), écoute audio fr-CA (8 questions), rédaction évaluée localement (1 tâche) et expression orale guidée (1 tâche) pour obtenir votre niveau NCLC estimé et un bilan imprimable en PDF.',
            'assess.full.pill1': '18 étapes',
            'assess.full.pill2': '~35–40 min',
            'assess.full.pill3': 'Bilan PDF imprimable',
            'assess.full.pill4': 'Sync Tableau de Bord',
            'assess.full.cta': 'Lancer le diagnostic complet →',
            'assess.card.read.kicker': '01 / LIRE',
            'assess.card.read.title': 'Compréhension écrite',
            'assess.card.read.desc': 'Avis municipaux, courriels professionnels, bail québécois, Entrée express et textes d\'opinion canadiens.',
            'assess.card.read.meta': '12 questions · ~18 min',
            'assess.card.listen.kicker': '02 / ÉCOUTER',
            'assess.card.listen.title': 'Compréhension orale',
            'assess.card.listen.desc': 'Synthèse vocale canadienne (fr-CA) avec contrôle de vitesse : météo, transport, appels professionnels et entrevues.',
            'assess.card.listen.meta': '12 extraits · ~18 min',
            'assess.card.write.kicker': '03 / ÉCRIRE',
            'assess.card.write.badge': 'Rubrique locale',
            'assess.card.write.title': 'Expression écrite',
            'assess.card.write.desc': 'Rédigez un courriel, une lettre ou une opinion (170+ mots) analysé instantanément sur 6 critères NCLC.',
            'assess.card.write.meta': '3 sujets · ~25 min',
            'assess.card.speak.kicker': '04 / PARLER',
            'assess.card.speak.badge': 'Audio local',
            'assess.card.speak.title': 'Expression orale',
            'assess.card.speak.desc': 'Enregistrez-vous dans le navigateur (sans envoi serveur), réécoutez-vous et évaluez votre aisance NCLC.',
            'assess.card.speak.meta': '3 sujets · 60–90 s',
            'assess.history.kicker': 'Historique local',
            'assess.history.title': 'Vos évaluations récentes',

            'runner.step': 'Étape {cur} / {total}',
            'runner.timeLeft': 'Temps restant · {time}',
            'runner.practiceBadge': 'Mode Pratique',
            'runner.exit': '← Quitter',
            'runner.prev': 'Précédent',
            'runner.next': 'Suivant →',
            'runner.finish': 'Terminer et voir le bilan',
            'runner.playClip': '▶ Écouter l\'extrait',
            'runner.replayClip': '▶ Réécouter l\'extrait',
            'runner.stopClip': '⏹ Arrêter',
            'runner.audioUnavailable': 'Audio indisponible',
            'runner.speed': 'Vitesse : {rate}',
            'runner.transcriptShow': 'Afficher la transcription',
            'runner.transcriptHide': 'Masquer la transcription',
            'runner.transcriptAid': 'Aide transcription',
            'runner.audioStatus': 'Écoutes : {n} · Voix fr-CA / fr sélectionnée automatiquement.',
            'runner.audioPlaying': 'Lecture en cours… · Écoutes : {n}',
            'runner.audioPlayed': 'Écoutes : {n} · Voix {lang}.',
            'runner.audioError': 'Impossible de lire l\'audio — ouvrez la transcription pour continuer.',
            'runner.noTTS': 'Synthèse vocale indisponible dans ce navigateur — utilisez la transcription ci-dessous.',
            'runner.correct': 'Bonne réponse.',
            'runner.incorrect': 'Réponse incorrecte.',
            'runner.promptChip': 'Sujet {n}',
            'runner.writeCriteria': 'Critères évalués (rubrique NCLC)',
            'runner.writePlaceholder': 'Rédigez votre réponse complète en français ici...',
            'runner.writeWords': 'Mots :',
            'runner.writeParas': 'Paragraphes :',
            'runner.writeMinHint': 'Écrivez au moins 50 mots ({words}/50)',
            'runner.writeReady': 'Évaluable ({words}/{target} mots)',
            'runner.writeGoalMet': 'Objectif NCLC atteint ({words}/{target} mots)',
            'runner.speakHints': 'Conseils pour réussir (objectif : {sec} s)',
            'runner.speakGoal': 'Objectif NCLC : {time}',
            'runner.speakRecStart': '● Enregistrer',
            'runner.speakRecStop': '■ Arrêter',
            'runner.speakRecPlay': '▶ Réécouter',
            'runner.speakLocalNote': 'L\'enregistrement reste 100 % local dans votre navigateur. Pas de micro? Utilisez l\'auto-évaluation guidée ci-dessous.',
            'runner.speakNoMic': 'Micro non disponible dans ce navigateur — cochez les critères d\'auto-évaluation ci-dessous pour continuer.',
            'runner.speakMicDenied': 'Accès au micro refusé — vous pouvez quand même compléter l\'évaluation avec la grille ci-dessous.',
            'runner.speakRecording': 'Enregistrement en cours… parlez naturellement en français.',
            'runner.speakSaved': 'Enregistrement sauvegardé localement ({sec} s). Réécoutez-vous puis cochez la grille.',
            'runner.speakTranscriptPlaceholder': 'Transcription automatique (si supportée par le navigateur)...',
            'runner.rubric.fluency': '<strong>Fluidité :</strong> J\'ai parlé sans longues pauses bloquantes ni retour à l\'anglais.',
            'runner.rubric.pronunciation': '<strong>Prononciation :</strong> Mon discours est clair et compréhensible à la réécoute.',
            'runner.rubric.vocabulary': '<strong>Vocabulaire :</strong> J\'ai utilisé un vocabulaire adapté au sujet avec des exemples précis.',
            'runner.rubric.structure': '<strong>Cohérence :</strong> J\'ai structuré mes idées avec des connecteurs (d\'abord, ensuite, cependant…).',

            'report.date': 'Évaluation du {date}',
            'report.candidateLabel': 'Nom sur le bilan PDF :',
            'report.candidatePlaceholder': 'Optionnel (stocké localement)',
            'report.candidatePrefix': 'Candidat(e) : {name}',
            'report.cefr': 'Équivalence CECR : {cefr}',
            'report.practiceSkill': 'Pratiquer ce module →',
            'report.benchmarksTitle': 'Repères canadiens (IRCC / TEF / TCF)',
            'report.met': 'ATTEINT',
            'report.inProgress': 'EN COURS',
            'report.advancedGoal': 'OBJECTIF AVANCÉ',
            'report.bench4.title': 'Citoyenneté canadienne',
            'report.bench4.desc': 'Seuil linguistique requis pour la demande de citoyenneté (compréhension et expression orale).',
            'report.bench5.title': 'Mobilité francophone',
            'report.bench5.desc': 'Niveau intermédiaire fonctionnel pour travailler en français hors Québec et progresser vers le B2.',
            'report.bench7.title': 'Entrée express (Points bonis)',
            'report.bench7.desc': 'Requis dans les 4 compétences (TEF/TCF Canada) pour obtenir les points supplémentaires francophones.',
            'report.writingTitle': 'Analyse détaillée — Expression écrite',
            'report.rubric.length': 'Longueur',
            'report.rubric.structure': 'Structure',
            'report.rubric.connectors': 'Connecteurs',
            'report.rubric.lexical': 'Vocabulaire & accents',
            'report.rubric.relevance': 'Pertinence',
            'report.rubric.tenses': 'Temps verbaux',
            'report.reviewTitle': 'Révision question par question',
            'report.reviewCorrect': '✓ Correct',
            'report.reviewIncorrect': '✕ À revoir',
            'report.yourAnswer': 'Votre réponse :',
            'report.correctAnswer': 'Bonne réponse :',
            'report.explanation': 'Explication :',
            'report.transcript': 'Transcription :',
            'report.noAnswer': 'Aucune réponse',
            'report.print': 'Imprimer / Enregistrer en PDF',
            'report.exportJson': 'Exporter JSON',
            'report.retry': 'Refaire ce test',
            'report.hub': 'Choisir une autre évaluation',
            'report.backDash': 'Retour au Tableau de Bord',
            'report.correctCount': '{correct} / {total} bonnes réponses.',
            'report.writingSummary': '{words} mots · {connectors} connecteurs · {tip}',
            'report.speakingSummary': '{sec} s enregistrées · {checks}/4 critères validés · {tip}',

            'session.full': 'Évaluation complète NCLC (4 compétences)',
            'session.reading': 'Compréhension écrite (NCLC 4–7)',
            'session.listening': 'Compréhension orale (NCLC 4–7)',
            'session.writing': 'Expression écrite (Rubrique NCLC)',
            'session.speaking': 'Expression orale (Rubrique NCLC)',
            'skill.reading': 'Compréhension écrite',
            'skill.listening': 'Compréhension orale',
            'skill.writing': 'Expression écrite',
            'skill.speaking': 'Expression orale',

            'band.7.badge': 'Autonome avancé',
            'band.7.milestone': 'Éligible aux points bonis francophones (Entrée express)',
            'band.6.badge': 'Intermédiaire supérieur',
            'band.6.milestone': 'Dépasse largement l\'objectif NCLC 5',
            'band.5.badge': 'Intermédiaire fonctionnel',
            'band.5.milestone': 'Objectif NCLC 5 atteint (Mobilité francophone)',
            'band.4.badge': 'Pré-intermédiaire',
            'band.4.milestone': 'Seuil minimal pour la citoyenneté canadienne',
            'band.3.badge': 'Élémentaire',
            'band.3.milestone': 'En progression vers l\'autonomie quotidienne',
            'band.2.badge': 'Débutant avancé',
            'band.2.milestone': 'Bases établies — pratique régulière recommandée',
            'band.1.badge': 'Débutant',
            'band.1.milestone': 'Point de départ idéal avec les modules guidés',

            'tip.write.length': 'Développez votre texte jusqu\'à {target} mots (actuellement {words} mots).',
            'tip.write.paragraphs': 'Organisez votre texte en au moins 2 ou 3 paragraphes distincts (introduction, développement, conclusion).',
            'tip.write.connectors': 'Ajoutez davantage de connecteurs logiques (ex. d\'abord, ensuite, cependant, parce que, en conclusion).',
            'tip.write.accents': 'Pensez à utiliser les accents français (é, è, ê, à, ç) pour une orthographe soignée.',
            'tip.write.tenses': 'Variez les temps verbaux (passé composé/imparfait et futur ou conditionnel) pour atteindre NCLC 5–6.',
            'tip.write.great': 'Très bonne maîtrise rédactionnelle : structure claire, vocabulaire varié et longueur conforme aux attentes NCLC.',
            'tip.speak.duration': 'Visez une prise de parole continue d\'au moins {target} secondes (enregistré : {sec} s).',
            'tip.speak.rubric': 'Réécoutez votre enregistrement en travaillant la fluidité, l\'articulation et les connecteurs.',
            'tip.speak.great': 'Excellente aisance orale et bon respect de la durée cible NCLC.'
        }
    };

    function getLang() {
        try {
            const saved = localStorage.getItem(LANG_KEY);
            if (saved === 'fr' || saved === 'en') return saved;
        } catch (_) {}
        return 'en'; // English default
    }

    function t(key, vars = {}) {
        const lang = getLang();
        let str = (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || key;
        Object.keys(vars).forEach((k) => {
            str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
        });
        return str;
    }

    function applyTranslations() {
        const lang = getLang();
        document.documentElement.setAttribute('lang', lang === 'fr' ? 'fr-CA' : 'en-CA');
        document.documentElement.setAttribute('data-lang', lang);

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            el.textContent = t(el.getAttribute('data-i18n'));
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
        });
        document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
            el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
        });
        document.querySelectorAll('[data-i18n-title]').forEach((el) => {
            el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
        });

        // Update EN | FR switcher buttons
        document.querySelectorAll('.lang-btn[data-lang-choice]').forEach((btn) => {
            btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-choice') === lang));
        });
    }

    function setLang(lang) {
        if (lang !== 'en' && lang !== 'fr') return;
        try {
            localStorage.setItem(LANG_KEY, lang);
        } catch (_) {}
        applyTranslations();
        listeners.forEach((cb) => {
            try { cb(lang); } catch (_) {}
        });
    }

    function onChange(cb) {
        if (typeof cb === 'function') listeners.push(cb);
    }

    function initSwitcher() {
        document.querySelectorAll('.lang-btn[data-lang-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const next = btn.getAttribute('data-lang-choice');
                if (next && next !== getLang()) {
                    setLang(next);
                }
            });
        });
        applyTranslations();
    }

    window.PyroisI18n = { getLang, setLang, t, applyTranslations, onChange, initSwitcher };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSwitcher);
    } else {
        initSwitcher();
    }
})();
