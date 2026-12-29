/**
 * Writing Module for French Learning Game
 * Handles text composition, grammar checking, and writing exercises
 */

const Writing = {
    // State management
    currentText: '',
    wordCount: 0,
    charCount: 0,
    startTime: null,
    typingTimer: null,
    
    // DOM elements
    elements: {},
    
    // Writing prompts for NCLC 5 level
    prompts: [
        {
            id: 'letter_friend',
            text: 'Écrivez une lettre à un ami décrivant vos projets pour les vacances d\'été. (Objectif: 170 mots)',
            type: 'informal_letter',
            targetWords: 170,
            keywords: ['cher/chère', 'vacances', 'projets', 'été', 'espère', 'amitiés'],
            difficulty: 'intermediate'
        },
        {
            id: 'job_application',
            text: 'Rédigez une lettre de motivation pour un emploi qui vous intéresse. (Objectif: 170 mots)',
            type: 'formal_letter',
            targetWords: 170,
            keywords: ['madame', 'monsieur', 'candidature', 'expérience', 'compétences', 'cordialement'],
            difficulty: 'advanced'
        },
        {
            id: 'opinion_article',
            text: 'Écrivez un court article d\'opinion sur l\'importance de l\'apprentissage des langues. (Objectif: 170 mots)',
            type: 'opinion',
            targetWords: 170,
            keywords: ['opinion', 'importance', 'apprentissage', 'langues', 'communication', 'culture'],
            difficulty: 'advanced'
        },
        {
            id: 'event_description',
            text: 'Décrivez un événement important de votre vie (mariage, diplôme, voyage, etc.). (Objectif: 170 mots)',
            type: 'narrative',
            targetWords: 170,
            keywords: ['événement', 'important', 'souvenir', 'émotion', 'expérience', 'moment'],
            difficulty: 'intermediate'
        },
        {
            id: 'daily_routine',
            text: 'Décrivez en détail votre routine quotidienne du matin au soir. (Objectif: 170 mots)',
            type: 'descriptive',
            targetWords: 170,
            keywords: ['routine', 'matin', 'journée', 'travail', 'soir', 'habitude'],
            difficulty: 'beginner'
        }
    ],

    currentPrompt: null,
    savedDrafts: [],

    /**
     * Initialize writing module
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadNewPrompt();
        this.loadSavedDrafts();
        this.setupAutoSave();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            writingText: Utils.$('#writing-text'),
            wordCount: Utils.$('#word-count'),
            charCount: Utils.$('#char-count'),
            writingQuestion: Utils.$('#writing-question'),
            writingFeedback: Utils.$('#writing-feedback'),
            submitBtn: Utils.$('#submit-writing'),
            goalIndicator: Utils.$('.goal-indicator')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        if (this.elements.writingText) {
            // Text input events
            Utils.addEvent(this.elements.writingText, 'input', 
                Utils.debounce(() => this.handleTextInput(), 300)
            );
            
            Utils.addEvent(this.elements.writingText, 'focus', () => {
                this.startWritingSession();
            });
            
            Utils.addEvent(this.elements.writingText, 'blur', () => {
                this.saveCurrentDraft();
            });

            // Paste event
            Utils.addEvent(this.elements.writingText, 'paste', (e) => {
                setTimeout(() => this.handleTextInput(), 100);
            });
        }

        if (this.elements.submitBtn) {
            Utils.addEvent(this.elements.submitBtn, 'click', () => {
                this.submitWriting();
            });
        }

        // Listen for module activation
        document.addEventListener('moduleActivated', (e) => {
            if (e.detail.module === 'writing') {
                this.onModuleActivated();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (Navigation.currentModule === 'writing') {
                this.handleKeyboardShortcuts(e);
            }
        });
    },

    /**
     * Handle text input and update counters
     */
    handleTextInput() {
        this.currentText = this.elements.writingText.value;
        this.wordCount = Utils.countWords(this.currentText);
        this.charCount = Utils.countCharacters(this.currentText);
        
        // Update counters
        this.updateCounters();
        
        // Update goal indicator
        this.updateGoalIndicator();
        
        // Enable/disable submit button
        this.updateSubmitButton();
        
        // Trigger real-time analysis
        this.analyzeText();
    },

    /**
     * Update word and character counters
     */
    updateCounters() {
        if (this.elements.wordCount) {
            this.elements.wordCount.textContent = this.wordCount;
        }
        
        if (this.elements.charCount) {
            this.elements.charCount.textContent = this.charCount;
        }
    },

    /**
     * Update goal indicator based on word count
     */
    updateGoalIndicator() {
        if (!this.elements.goalIndicator || !this.currentPrompt) return;
        
        const target = this.currentPrompt.targetWords;
        const percentage = Math.min((this.wordCount / target) * 100, 100);

        const progressFill = Utils.$('#writing-progress-fill');
        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        
        const tr = (k, v) => (window.PyroisI18n ? window.PyroisI18n.t(k, v) : k);

        if (this.wordCount >= target) {
            this.elements.goalIndicator.textContent = tr('write.goalReached', { words: this.wordCount, target });
            this.elements.goalIndicator.className = 'goal-indicator goal-reached';
        } else if (this.wordCount >= target * 0.8) {
            this.elements.goalIndicator.textContent = tr('write.goalClose', { words: this.wordCount, target });
            this.elements.goalIndicator.className = 'goal-indicator goal-close';
        } else {
            this.elements.goalIndicator.textContent = tr('write.goalProgress', { words: this.wordCount, target });
            this.elements.goalIndicator.className = 'goal-indicator';
        }
    },

    /**
     * Update submit button state
     */
    updateSubmitButton() {
        if (!this.elements.submitBtn) return;
        const tr = (k, v) => (window.PyroisI18n ? window.PyroisI18n.t(k, v) : k);
        
        const minWords = 50; // Minimum words to submit
        const canSubmit = this.wordCount >= minWords;
        
        this.elements.submitBtn.disabled = !canSubmit;
        this.elements.submitBtn.style.background = '';
        this.elements.submitBtn.textContent = canSubmit
            ? tr('write.submit')
            : tr('write.minWords', { min: minWords });
    },

    /**
     * Analyze text for grammar, structure, and content
     */
    analyzeText() {
        if (this.wordCount < 10) return; // Skip analysis for very short texts
        
        const analysis = {
            wordCount: this.wordCount,
            sentences: this.countSentences(this.currentText),
            paragraphs: this.countParagraphs(this.currentText),
            keywords: this.checkKeywords(this.currentText),
            grammar: this.checkBasicGrammar(this.currentText),
            structure: this.checkTextStructure(this.currentText),
            readability: this.calculateReadability(this.currentText)
        };
        
        // Store analysis for feedback
        this.currentAnalysis = analysis;
        
        // Show real-time hints (debounced)
        if (!this.hintTimer) {
            this.hintTimer = setTimeout(() => {
                this.showRealTimeHints(analysis);
                this.hintTimer = null;
            }, 2000);
        }
    },

    /**
     * Count sentences in text
     */
    countSentences(text) {
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        return sentences.length;
    },

    /**
     * Count paragraphs in text
     */
    countParagraphs(text) {
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        return Math.max(paragraphs.length, 1);
    },

    /**
     * Check for prompt keywords
     */
    checkKeywords(text) {
        if (!this.currentPrompt) return { found: [], missing: [] };
        
        const textLower = text.toLowerCase();
        const found = this.currentPrompt.keywords.filter(keyword => 
            textLower.includes(keyword.toLowerCase())
        );
        const missing = this.currentPrompt.keywords.filter(keyword => 
            !textLower.includes(keyword.toLowerCase())
        );
        
        return { found, missing };
    },

    /**
     * Basic grammar checking
     */
    checkBasicGrammar(text) {
        const issues = [];
        
        // Check for basic punctuation
        if (!/[.!?]$/.test(text.trim())) {
            issues.push('Le texte devrait se terminer par une ponctuation');
        }
        
        // Check for capitalization at sentence start
        const sentences = text.split(/[.!?]+/);
        sentences.forEach((sentence, index) => {
            const trimmed = sentence.trim();
            if (trimmed && index < sentences.length - 1) { // Skip last empty sentence
                if (!/^[A-ZÀÁÂÄÈÉÊËÌÍÎÏÒÓÔÖÙÚÛÜ]/.test(trimmed)) {
                    issues.push('Les phrases devraient commencer par une majuscule');
                }
            }
        });
        
        // Check for common French patterns
        if (!/\b(je|tu|il|elle|nous|vous|ils|elles)\b/i.test(text)) {
            issues.push('Essayez d\'utiliser des pronoms personnels');
        }
        
        return { issues, score: Math.max(0, 1 - (issues.length * 0.2)) };
    },

    /**
     * Check text structure
     */
    checkTextStructure(text) {
        const analysis = this.currentAnalysis || {};
        const feedback = [];
        
        // Check introduction (for longer texts)
        if (this.wordCount > 100) {
            const firstSentence = text.split(/[.!?]/)[0];
            if (firstSentence && firstSentence.length < 30) {
                feedback.push('Essayez d\'écrire une introduction plus détaillée');
            }
        }
        
        // Check paragraph structure
        if (this.wordCount > 150 && analysis.paragraphs === 1) {
            feedback.push('Considérez diviser votre texte en plusieurs paragraphes');
        }
        
        // Check sentence variety
        if (analysis.sentences > 0) {
            const avgWordsPerSentence = this.wordCount / analysis.sentences;
            if (avgWordsPerSentence < 8) {
                feedback.push('Essayez d\'écrire des phrases plus développées');
            } else if (avgWordsPerSentence > 25) {
                feedback.push('Essayez de varier la longueur de vos phrases');
            }
        }
        
        return { feedback, avgWordsPerSentence: analysis.sentences > 0 ? this.wordCount / analysis.sentences : 0 };
    },

    /**
     * Calculate readability score
     */
    calculateReadability(text) {
        // Simple readability based on word and sentence length
        const analysis = this.currentAnalysis || {};
        const avgWordsPerSentence = analysis.sentences > 0 ? this.wordCount / analysis.sentences : 0;
        const avgCharsPerWord = this.wordCount > 0 ? this.charCount / this.wordCount : 0;
        
        // Score from 0-1 (higher is more readable)
        let score = 1.0;
        
        if (avgWordsPerSentence > 20) score -= 0.2;
        if (avgCharsPerWord > 6) score -= 0.2;
        if (avgWordsPerSentence < 8) score -= 0.1;
        
        return Math.max(0, score);
    },

    /**
     * Show real-time hints to user
     */
    showRealTimeHints(analysis) {
        // Clear previous hints
        const existingHints = this.elements.writingFeedback.querySelector('.real-time-hints');
        if (existingHints) {
            existingHints.remove();
        }
        
        const hints = [];
        
        // Keyword hints
        if (analysis.keywords.missing.length > 0 && this.wordCount > 50) {
            hints.push(`💡 Mots-clés suggérés: ${analysis.keywords.missing.slice(0, 3).join(', ')}`);
        }
        
        // Structure hints
        if (analysis.structure.feedback.length > 0) {
            hints.push(`📝 ${analysis.structure.feedback[0]}`);
        }
        
        // Progress hint
        if (this.currentPrompt) {
            const progress = (this.wordCount / this.currentPrompt.targetWords) * 100;
            if (progress > 0 && progress < 100) {
                hints.push(`🎯 Progression: ${Math.round(progress)}% de l'objectif`);
            }
        }
        
        if (hints.length > 0) {
            const hintContainer = Utils.createElement('div', {
                className: 'real-time-hints',
                style: `
                    background: rgba(59, 130, 246, 0.1);
                    border-left: 4px solid #3b82f6;
                    padding: 12px;
                    margin: 16px 0;
                    border-radius: 4px;
                    font-size: 14px;
                `
            });
            
            hints.forEach(hint => {
                const hintElement = Utils.createElement('div', {
                    style: 'margin-bottom: 4px;'
                }, hint);
                hintContainer.appendChild(hintElement);
            });
            
            this.elements.writingFeedback.appendChild(hintContainer);
        }
    },

    /**
     * Submit writing for evaluation
     */
    submitWriting() {
        if (this.wordCount < 50) {
            Utils.showMessage('Veuillez écrire au moins 50 mots avant de soumettre.', 'warning');
            return;
        }
        
        // Calculate final scores
        const finalAnalysis = this.generateFinalAnalysis();
        
        // Record progress
        const grammarScore = finalAnalysis.grammar.score;
        Progress.recordWritingProgress(this.wordCount, grammarScore);
        
        // Display comprehensive feedback
        this.displayFinalFeedback(finalAnalysis);
        
        // Save submission
        this.saveSubmission(finalAnalysis);
        
        // Clear draft
        this.clearCurrentDraft();
    },

    /**
     * Generate final analysis for submission
     */
    generateFinalAnalysis() {
        const analysis = this.currentAnalysis || {};
        
        return {
            wordCount: this.wordCount,
            charCount: this.charCount,
            targetWords: this.currentPrompt ? this.currentPrompt.targetWords : 170,
            timeSpent: this.startTime ? (Date.now() - this.startTime) / 1000 : 0,
            grammar: analysis.grammar || { score: 0.7, issues: [] },
            structure: analysis.structure || { feedback: [] },
            keywords: analysis.keywords || { found: [], missing: [] },
            readability: analysis.readability || 0.7,
            sentences: analysis.sentences || 0,
            paragraphs: analysis.paragraphs || 1,
            prompt: this.currentPrompt
        };
    },

    /**
     * Display comprehensive feedback
     */
    displayFinalFeedback(analysis) {
        this.elements.writingFeedback.innerHTML = '';
        
        // Overall score
        const overallScore = this.calculateOverallScore(analysis);
        const scoreElement = Utils.createElement('div', {
            className: 'feedback-item feedback-success',
            style: 'text-align: center; font-size: 18px; font-weight: 600;'
        }, `Score global: ${Math.round(overallScore * 100)}%`);
        
        this.elements.writingFeedback.appendChild(scoreElement);
        
        // Word count feedback
        const wordFeedback = this.getWordCountFeedback(analysis);
        this.elements.writingFeedback.appendChild(wordFeedback);
        
        // Grammar feedback
        if (analysis.grammar.issues.length > 0) {
            const grammarFeedback = Utils.createElement('div', {
                className: 'feedback-item feedback-warning'
            }, `Grammaire: ${analysis.grammar.issues.join(', ')}`);
            this.elements.writingFeedback.appendChild(grammarFeedback);
        } else {
            const grammarFeedback = Utils.createElement('div', {
                className: 'feedback-item feedback-success'
            }, 'Excellente grammaire! Aucun problème majeur détecté.');
            this.elements.writingFeedback.appendChild(grammarFeedback);
        }
        
        // Keyword feedback
        const keywordFeedback = this.getKeywordFeedback(analysis);
        this.elements.writingFeedback.appendChild(keywordFeedback);
        
        // Structure feedback
        if (analysis.structure.feedback.length > 0) {
            const structureFeedback = Utils.createElement('div', {
                className: 'feedback-item feedback-info'
            }, `Structure: ${analysis.structure.feedback.join(' ')}`);
            this.elements.writingFeedback.appendChild(structureFeedback);
        }
        
        // Add new prompt button
        const newPromptBtn = Utils.createElement('button', {
            className: 'quiz-button',
            style: 'margin-top: 16px;'
        }, 'Nouveau Sujet');
        
        Utils.addEvent(newPromptBtn, 'click', () => {
            this.loadNewPrompt();
        });
        
        this.elements.writingFeedback.appendChild(newPromptBtn);
    },

    /**
     * Calculate overall score
     */
    calculateOverallScore(analysis) {
        let score = 0;
        
        // Word count score (40%)
        const wordScore = Math.min(analysis.wordCount / analysis.targetWords, 1.2) * 0.4;
        
        // Grammar score (30%)
        const grammarScore = analysis.grammar.score * 0.3;
        
        // Keyword usage score (20%)
        const keywordScore = (analysis.keywords.found.length / 
                             (analysis.keywords.found.length + analysis.keywords.missing.length)) * 0.2;
        
        // Readability score (10%)
        const readabilityScore = analysis.readability * 0.1;
        
        return Math.min(wordScore + grammarScore + keywordScore + readabilityScore, 1);
    },

    /**
     * Get word count feedback
     */
    getWordCountFeedback(analysis) {
        const percentage = (analysis.wordCount / analysis.targetWords) * 100;
        let message = '';
        let type = 'info';
        
        if (percentage >= 100) {
            message = `Excellent! Vous avez atteint l'objectif avec ${analysis.wordCount} mots.`;
            type = 'success';
        } else if (percentage >= 80) {
            message = `Très bien! Vous avez écrit ${analysis.wordCount} mots (${Math.round(percentage)}% de l'objectif).`;
            type = 'success';
        } else if (percentage >= 60) {
            message = `Bon effort! Essayez d'étoffer davantage votre texte (${analysis.wordCount}/${analysis.targetWords} mots).`;
            type = 'warning';
        } else {
            message = `Continuez à développer vos idées. Objectif: ${analysis.targetWords} mots, écrit: ${analysis.wordCount} mots.`;
            type = 'info';
        }
        
        return Utils.createElement('div', {
            className: `feedback-item feedback-${type}`
        }, message);
    },

    /**
     * Get keyword feedback
     */
    getKeywordFeedback(analysis) {
        let message = '';
        let type = 'info';
        
        if (analysis.keywords.found.length >= analysis.keywords.missing.length) {
            message = `Vocabulaire approprié! Vous avez utilisé ${analysis.keywords.found.length} mot(s) clé(s) pertinent(s).`;
            type = 'success';
        } else if (analysis.keywords.found.length > 0) {
            message = `Bien! Essayez d'utiliser plus de mots-clés du sujet: ${analysis.keywords.missing.slice(0, 3).join(', ')}.`;
            type = 'info';
        } else {
            message = `Essayez d'inclure des mots-clés liés au sujet: ${analysis.keywords.missing.slice(0, 4).join(', ')}.`;
            type = 'warning';
        }
        
        return Utils.createElement('div', {
            className: `feedback-item feedback-${type}`
        }, message);
    },

    /**
     * Load a new writing prompt
     */
    loadNewPrompt() {
        this.currentPrompt = Utils.getRandomItem(this.prompts);
        this.elements.writingQuestion.textContent = this.currentPrompt.text;
        
        // Clear text area and reset UI
        this.elements.writingText.value = '';
        this.currentText = '';
        this.wordCount = 0;
        this.charCount = 0;
        
        this.updateCounters();
        this.updateGoalIndicator();
        this.updateSubmitButton();
        
        // Clear feedback
        this.elements.writingFeedback.innerHTML = '';
        
        // Reset timer
        this.startTime = null;
        
        // Focus on text area
        this.elements.writingText.focus();
    },

    /**
     * Start writing session timer
     */
    startWritingSession() {
        if (!this.startTime) {
            this.startTime = Date.now();
        }
    },

    /**
     * Setup auto-save functionality
     */
    setupAutoSave() {
        setInterval(() => {
            this.saveCurrentDraft();
        }, 30000); // Auto-save every 30 seconds
    },

    /**
     * Save current draft
     */
    saveCurrentDraft() {
        if (this.currentText.trim().length > 10 && this.currentPrompt) {
            const draft = {
                id: this.currentPrompt.id,
                text: this.currentText,
                prompt: this.currentPrompt.text,
                timestamp: new Date().toISOString(),
                wordCount: this.wordCount
            };
            
            Storage.setSessionData({ currentDraft: draft });
        }
    },

    /**
     * Load saved drafts
     */
    loadSavedDrafts() {
        const sessionData = Storage.getSessionData();
        if (sessionData && sessionData.currentDraft) {
            const draft = sessionData.currentDraft;
            
            // Check if draft is recent (within 24 hours)
            const draftAge = Date.now() - new Date(draft.timestamp).getTime();
            if (draftAge < 24 * 60 * 60 * 1000) {
                this.showDraftRecoveryOption(draft);
            }
        }
    },

    /**
     * Show draft recovery option
     */
    showDraftRecoveryOption(draft) {
        const message = `Brouillon trouvé: "${draft.prompt.substring(0, 50)}..." (${draft.wordCount} mots). Voulez-vous le récupérer?`;
        
        if (confirm(message)) {
            this.currentPrompt = this.prompts.find(p => p.id === draft.id) || this.prompts[0];
            this.elements.writingQuestion.textContent = draft.prompt;
            this.elements.writingText.value = draft.text;
            this.handleTextInput();
        }
    },

    /**
     * Clear current draft
     */
    clearCurrentDraft() {
        const sessionData = Storage.getSessionData();
        if (sessionData) {
            delete sessionData.currentDraft;
            Storage.setSessionData(sessionData);
        }
    },

    /**
     * Save submission to storage
     */
    saveSubmission(analysis) {
        Storage.saveWritingSubmission({
            text: this.currentText,
            analysis: analysis,
            prompt: this.currentPrompt
        });
    },

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        // Ctrl+Enter to submit
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            if (!this.elements.submitBtn.disabled) {
                this.submitWriting();
            }
        }
        
        // Ctrl+N for new prompt
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            this.loadNewPrompt();
        }
        
        // Ctrl+S to save draft
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            this.saveCurrentDraft();
            Utils.showMessage('Brouillon sauvegardé', 'success');
        }
    },

    /**
     * Handle module activation
     */
    onModuleActivated() {
        // Focus on text area when module is activated
        if (this.elements.writingText) {
            this.elements.writingText.focus();
        }
    },

    /**
     * Get writing statistics
     */
    getStats() {
        return Progress.getSkillStatistics('writing');
    },

    /**
     * Save draft when leaving module
     */
    saveDraft() {
        this.saveCurrentDraft();
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Writing;
} else {
    window.Writing = Writing;
}