/**
 * Speaking Module for French Learning Game
 * Handles voice recording, speech recognition, and pronunciation practice
 */

const Speaking = {
    // State management
    isRecording: false,
    startTime: null,
    timer: null,
    mediaRecorder: null,
    audioChunks: [],
    recordedBlob: null,
    recognition: null,
    
    // DOM elements
    elements: {},
    
    // Speaking prompts for NCLC 5 level
    prompts: [
        {
            id: 'routine',
            text: 'Décrivez votre routine matinale en détail.',
            keywords: ['matin', 'réveil', 'café', 'travail', 'petit-déjeuner'],
            difficulty: 'beginner'
        },
        {
            id: 'weekend',
            text: 'Que faites-vous pendant vos week-ends?',
            keywords: ['samedi', 'dimanche', 'repos', 'famille', 'activités'],
            difficulty: 'beginner'
        },
        {
            id: 'vacation',
            text: 'Décrivez vos dernières vacances ou un voyage mémorable.',
            keywords: ['voyage', 'vacances', 'découverte', 'pays', 'expérience'],
            difficulty: 'intermediate'
        },
        {
            id: 'opinion',
            text: 'Quelle est votre opinion sur l\'importance de l\'apprentissage des langues?',
            keywords: ['opinion', 'importance', 'langue', 'communication', 'culture'],
            difficulty: 'intermediate'
        },
        {
            id: 'future',
            text: 'Décrivez vos projets et objectifs pour les cinq prochaines années.',
            keywords: ['projets', 'objectifs', 'futur', 'carrière', 'ambitions'],
            difficulty: 'advanced'
        }
    ],

    currentPrompt: null,

    /**
     * Initialize speaking module
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.initializeSpeechRecognition();
        this.loadNewPrompt();
        this.checkBrowserSupport();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            recordBtn: Utils.$('#record-btn'),
            stopBtn: Utils.$('#stop-btn'),
            playBtn: Utils.$('#play-btn'),
            timerDisplay: Utils.$('.timer-display'),
            speakingQuestion: Utils.$('#speaking-question'),
            speakingFeedback: Utils.$('#speaking-feedback')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        if (this.elements.recordBtn) {
            Utils.addEvent(this.elements.recordBtn, 'click', () => {
                this.startRecording();
            });
        }

        if (this.elements.stopBtn) {
            Utils.addEvent(this.elements.stopBtn, 'click', () => {
                this.stopRecording();
            });
        }

        if (this.elements.playBtn) {
            Utils.addEvent(this.elements.playBtn, 'click', () => {
                this.playRecording();
            });
        }

        // Listen for module activation
        document.addEventListener('moduleActivated', (e) => {
            if (e.detail.module === 'speaking') {
                this.onModuleActivated();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (Navigation.currentModule === 'speaking') {
                this.handleKeyboardShortcuts(e);
            }
        });
    },

    /**
     * Check browser support for audio features
     */
    checkBrowserSupport() {
        const support = {
            getUserMedia: Utils.supportsAudioRecording(),
            speechRecognition: Utils.supportsSpeechRecognition(),
            audioContext: 'AudioContext' in window || 'webkitAudioContext' in window
        };

        if (!support.getUserMedia) {
            this.showError('Votre navigateur ne supporte pas l\'enregistrement audio. Veuillez utiliser Chrome, Firefox, ou Safari récent.');
            this.disableRecording();
        }

        if (!support.speechRecognition) {
            console.warn('Speech recognition not available, pronunciation feedback will be limited');
        }

        return support;
    },

    /**
     * Initialize speech recognition
     */
    initializeSpeechRecognition() {
        if (!Utils.supportsSpeechRecognition()) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.lang = 'fr-CA';
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        
        this.recognition.onresult = (event) => {
            this.handleSpeechResult(event);
        };
        
        this.recognition.onerror = (event) => {
            console.warn('Speech recognition error:', event.error);
        };
    },

    /**
     * Start recording audio
     */
    async startRecording() {
        try {
            // Request microphone access
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    sampleRate: 44100,
                    channelCount: 1,
                    volume: 1.0
                }
            });

            // Initialize MediaRecorder
            this.mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'audio/webm;codecs=opus'
            });

            this.audioChunks = [];
            
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            this.mediaRecorder.onstop = () => {
                this.handleRecordingStop();
            };

            // Start recording
            this.mediaRecorder.start(100); // Collect data every 100ms
            this.isRecording = true;
            this.startTime = Date.now();
            
            // Update UI
            this.updateRecordingUI(true);
            
            // Start timer
            this.startTimer();
            
            // Start speech recognition if available
            if (this.recognition) {
                this.recognition.start();
            }

            // Add visual feedback
            this.startRecordingAnimation();

        } catch (error) {
            console.error('Error starting recording:', error);
            this.showError('Impossible d\'accéder au microphone. Vérifiez vos permissions.');
        }
    },

    /**
     * Stop recording audio
     */
    stopRecording() {
        if (!this.isRecording || !this.mediaRecorder) return;

        this.isRecording = false;
        this.mediaRecorder.stop();
        
        // Stop speech recognition
        if (this.recognition) {
            this.recognition.stop();
        }

        // Stop timer
        this.stopTimer();
        
        // Update UI
        this.updateRecordingUI(false);
        
        // Stop recording animation
        this.stopRecordingAnimation();

        // Stop all tracks to release microphone
        if (this.mediaRecorder.stream) {
            this.mediaRecorder.stream.getTracks().forEach(track => {
                track.stop();
            });
        }
    },

    /**
     * Handle recording stop
     */
    handleRecordingStop() {
        // Create audio blob
        this.recordedBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        
        // Calculate duration
        const duration = this.startTime ? (Date.now() - this.startTime) / 1000 : 0;
        
        // Enable playback
        this.elements.playBtn.disabled = false;
        
        // Analyze recording
        this.analyzeRecording(duration);
        
        // Record progress
        const quality = duration >= 45 ? 'excellent' : duration >= 30 ? 'good' : 'fair';
        Progress.recordSpeakingProgress(duration, quality);
    },

    /**
     * Play recorded audio
     */
    playRecording() {
        if (!this.recordedBlob) return;

        const audioUrl = URL.createObjectURL(this.recordedBlob);
        const audio = new Audio(audioUrl);
        
        // Update button state
        this.elements.playBtn.disabled = true;
        this.elements.playBtn.innerHTML = '<span class="play-icon">⏸️</span> En cours...';
        
        audio.onended = () => {
            this.elements.playBtn.disabled = false;
            this.elements.playBtn.innerHTML = '<span class="play-icon">▶️</span> Écouter';
            URL.revokeObjectURL(audioUrl);
        };
        
        audio.onerror = () => {
            this.showError('Erreur lors de la lecture de l\'enregistrement');
            this.elements.playBtn.disabled = false;
            this.elements.playBtn.innerHTML = '<span class="play-icon">▶️</span> Écouter';
        };
        
        audio.play();
    },

    /**
     * Update UI for recording state
     */
    updateRecordingUI(recording) {
        if (recording) {
            this.elements.recordBtn.disabled = true;
            this.elements.stopBtn.disabled = false;
            this.elements.playBtn.disabled = true;
            
            this.elements.recordBtn.classList.add('recording-active');
        } else {
            this.elements.recordBtn.disabled = false;
            this.elements.stopBtn.disabled = true;
            
            this.elements.recordBtn.classList.remove('recording-active');
        }
    },

    /**
     * Start timer display
     */
    startTimer() {
        this.timer = setInterval(() => {
            if (this.startTime) {
                const elapsed = (Date.now() - this.startTime) / 1000;
                this.elements.timerDisplay.textContent = Utils.formatTime(elapsed);
                
                // Change color based on progress toward 1-minute goal
                if (elapsed >= 60) {
                    this.elements.timerDisplay.style.color = '#10b981'; // Green
                } else if (elapsed >= 45) {
                    this.elements.timerDisplay.style.color = '#f59e0b'; // Orange
                } else {
                    this.elements.timerDisplay.style.color = '#1e40af'; // Blue
                }
            }
        }, 100);
    },

    /**
     * Stop timer display
     */
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    },

    /**
     * Start recording animation
     */
    startRecordingAnimation() {
        // Add pulsing effect to record button
        this.elements.recordBtn.style.animation = 'pulse 2s infinite';
        
        // Add recording indicator to question area
        const indicator = Utils.createElement('div', {
            className: 'recording-indicator',
            style: `
                display: inline-block;
                width: 12px;
                height: 12px;
                background: #ef4444;
                border-radius: 50%;
                margin-left: 10px;
                animation: blink 1s infinite;
            `
        });
        
        this.elements.speakingQuestion.appendChild(indicator);
    },

    /**
     * Stop recording animation
     */
    stopRecordingAnimation() {
        this.elements.recordBtn.style.animation = '';
        
        const indicator = this.elements.speakingQuestion.querySelector('.recording-indicator');
        if (indicator) {
            indicator.remove();
        }
    },

    /**
     * Handle speech recognition results
     */
    handleSpeechResult(event) {
        let transcript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                transcript += event.results[i][0].transcript;
            }
        }
        
        if (transcript.trim()) {
            this.analyzeSpeechContent(transcript);
        }
    },

    /**
     * Analyze speech content for keywords and structure
     */
    analyzeSpeechContent(transcript) {
        if (!this.currentPrompt) return;
        
        const analysis = {
            transcript: transcript.toLowerCase(),
            keywordMatches: 0,
            hasGreeting: Utils.French.startsWithGreeting(transcript),
            hasAccents: Utils.French.hasAccents(transcript),
            wordCount: Utils.countWords(transcript)
        };
        
        // Check for prompt keywords
        this.currentPrompt.keywords.forEach(keyword => {
            if (analysis.transcript.includes(keyword.toLowerCase())) {
                analysis.keywordMatches++;
            }
        });
        
        // Store analysis for feedback
        this.speechAnalysis = analysis;
    },

    /**
     * Analyze recording quality and provide feedback
     */
    analyzeRecording(duration) {
        const feedback = this.generateFeedback(duration);
        this.displayFeedback(feedback);
    },

    /**
     * Generate feedback based on performance
     */
    generateFeedback(duration) {
        const feedback = [];
        
        // Duration feedback
        if (duration >= 60) {
            feedback.push({
                type: 'success',
                message: 'Excellent! Vous avez atteint l\'objectif d\'une minute de parole.'
            });
        } else if (duration >= 45) {
            feedback.push({
                type: 'warning',
                message: `Bon effort! Vous avez parlé pendant ${Math.round(duration)} secondes. Essayez d\'atteindre une minute complète.`
            });
        } else if (duration >= 30) {
            feedback.push({
                type: 'info',
                message: `Vous avez parlé pendant ${Math.round(duration)} secondes. Continuez à pratiquer pour atteindre une minute.`
            });
        } else {
            feedback.push({
                type: 'warning',
                message: `Essayez de parler plus longtemps. Vous n\'avez parlé que ${Math.round(duration)} secondes.`
            });
        }
        
        // Speech content feedback
        if (this.speechAnalysis) {
            const analysis = this.speechAnalysis;
            
            if (analysis.hasGreeting) {
                feedback.push({
                    type: 'success',
                    message: 'Très bien! Vous avez commencé avec une salutation appropriée.'
                });
            }
            
            if (analysis.keywordMatches > 0) {
                feedback.push({
                    type: 'success',
                    message: `Excellent! Vous avez utilisé ${analysis.keywordMatches} mot(s) clé(s) pertinent(s).`
                });
            } else {
                feedback.push({
                    type: 'info',
                    message: 'Essayez d\'utiliser des mots-clés liés au sujet pour enrichir votre réponse.'
                });
            }
            
            if (analysis.wordCount > 100) {
                feedback.push({
                    type: 'success',
                    message: 'Vocabulaire riche! Vous avez utilisé beaucoup de mots différents.'
                });
            }
        }
        
        // General encouragement
        feedback.push({
            type: 'info',
            message: 'Continuez à pratiquer régulièrement pour améliorer votre fluidité en français!'
        });
        
        return feedback;
    },

    /**
     * Display feedback to user
     */
    displayFeedback(feedback) {
        this.elements.speakingFeedback.innerHTML = '';
        
        feedback.forEach(item => {
            const feedbackElement = Utils.createElement('div', {
                className: `feedback-item feedback-${item.type}`
            }, item.message);
            
            this.elements.speakingFeedback.appendChild(feedbackElement);
        });
        
        // Add new prompt button
        const newPromptBtn = Utils.createElement('button', {
            className: 'quiz-button',
            style: 'margin-top: 16px;'
        }, 'Nouveau Sujet');
        
        Utils.addEvent(newPromptBtn, 'click', () => {
            this.loadNewPrompt();
        });
        
        this.elements.speakingFeedback.appendChild(newPromptBtn);
    },

    /**
     * Load a new speaking prompt
     */
    loadNewPrompt() {
        this.currentPrompt = Utils.getRandomItem(this.prompts);
        this.elements.speakingQuestion.textContent = this.currentPrompt.text;
        
        // Clear previous feedback and reset UI
        this.elements.speakingFeedback.innerHTML = '';
        this.elements.playBtn.disabled = true;
        this.elements.timerDisplay.textContent = '00:00';
        this.elements.timerDisplay.style.color = '#1e40af';
        this.speechAnalysis = null;
        this.recordedBlob = null;
    },

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        // Space bar to start/stop recording
        if (e.code === 'Space' && !e.target.matches('input, textarea')) {
            e.preventDefault();
            if (this.isRecording) {
                this.stopRecording();
            } else {
                this.startRecording();
            }
        }
        
        // Enter to play recording
        if (e.code === 'Enter' && !this.isRecording && this.recordedBlob) {
            e.preventDefault();
            this.playRecording();
        }
        
        // 'N' for new prompt
        if (e.code === 'KeyN' && !this.isRecording) {
            e.preventDefault();
            this.loadNewPrompt();
        }
    },

    /**
     * Handle module activation
     */
    onModuleActivated() {
        // Check microphone permissions
        this.checkMicrophonePermissions();
    },

    /**
     * Check microphone permissions
     */
    async checkMicrophonePermissions() {
        try {
            const permissions = await navigator.permissions.query({ name: 'microphone' });
            
            if (permissions.state === 'denied') {
                this.showError('Accès au microphone refusé. Veuillez autoriser l\'accès dans les paramètres de votre navigateur.');
                this.disableRecording();
            } else if (permissions.state === 'prompt') {
                this.showInfo('Vous devrez autoriser l\'accès au microphone pour enregistrer votre voix.');
            }
        } catch (error) {
            console.warn('Unable to check microphone permissions:', error);
        }
    },

    /**
     * Disable recording functionality
     */
    disableRecording() {
        this.elements.recordBtn.disabled = true;
        this.elements.recordBtn.innerHTML = '<span class="record-icon">❌</span> Non disponible';
    },

    /**
     * Show error message
     */
    showError(message) {
        Utils.showMessage(message, 'error');
    },

    /**
     * Show info message
     */
    showInfo(message) {
        Utils.showMessage(message, 'info');
    },

    /**
     * Get speaking statistics
     */
    getStats() {
        return Progress.getSkillStatistics('speaking');
    },

    /**
     * Save current state (if recording, stop it)
     */
    saveDraft() {
        if (this.isRecording) {
            this.stopRecording();
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Speaking;
} else {
    window.Speaking = Speaking;
}