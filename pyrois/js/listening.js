/**
 * Listening Module for French Learning Game
 * Handles audio playback, listening comprehension, and audio exercises
 */

const Listening = {
    // State management
    currentExercise: null,
    currentQuestions: [],
    userAnswers: {},
    audioPlayer: null,
    startTime: null,
    listeningTime: 0,
    questionStartTime: null,
    playCount: 0,
    
    // DOM elements
    elements: {},
    
    // Listening exercises for NCLC 5 level
    exercises: [
        {
            id: 'weather_forecast',
            title: 'Bulletin météorologique',
            difficulty: 'intermediate',
            duration: 120, // seconds
            audioUrl: 'data:audio/wav;base64,', // Placeholder - would contain actual audio data
            transcript: `
                Bonjour et bienvenue au bulletin météorologique de Radio-Canada. Nous sommes le mardi 15 juin et voici les prévisions pour les prochains jours dans la région de Montréal.
                
                Aujourd'hui, nous aurons un temps ensoleillé avec quelques nuages en après-midi. Les températures atteindront un maximum de 24 degrés Celsius. Les vents seront faibles, de l'ouest à 15 kilomètres par heure.
                
                Demain mercredi, le temps sera plus nuageux avec des risques d'averses en soirée. Les températures seront légèrement plus fraîches, avec un maximum de 21 degrés. Prévoyez votre parapluie!
                
                Pour jeudi et vendredi, nous attendons un retour du beau temps avec du soleil et des températures agréables autour de 26 degrés. Parfait pour les activités extérieures du week-end.
                
                C'était votre bulletin météo. Bonne journée!
            `,
            synthesizeAudio: true, // Use text-to-speech for demo
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'Quelle sera la température maximale aujourd\'hui?',
                    options: ['21°C', '24°C', '26°C', '28°C'],
                    correct: 1,
                    explanation: 'Le bulletin indique que les températures atteindront un maximum de 24 degrés aujourd\'hui.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'Quel temps est prévu pour mercredi?',
                    options: [
                        'Ensoleillé toute la journée',
                        'Nuageux avec risques d\'averses en soirée',
                        'Pluie continue',
                        'Neige'
                    ],
                    correct: 1,
                    explanation: 'Le bulletin mentionne un temps nuageux avec des risques d\'averses en soirée pour mercredi.'
                },
                {
                    id: 3,
                    type: 'true_false',
                    question: 'Les vents aujourd\'hui viennent de l\'est.',
                    correct: false,
                    explanation: 'Le bulletin indique que les vents sont de l\'ouest à 15 km/h.'
                },
                {
                    id: 4,
                    type: 'multiple_choice',
                    question: 'Quelles sont les prévisions pour le week-end?',
                    options: [
                        'Pluvieux et frais',
                        'Nuageux et venteux',
                        'Beau temps avec 26 degrés',
                        'Temps variable'
                    ],
                    correct: 2,
                    explanation: 'Le bulletin annonce un retour du beau temps avec des températures agréables autour de 26 degrés.'
                }
            ]
        },
        {
            id: 'job_interview',
            title: 'Entrevue d\'emploi',
            difficulty: 'advanced',
            duration: 180,
            transcript: `
                Bonjour Madame Dubois, je suis Pierre Martineau, directeur des ressources humaines. Merci d'être venue aujourd'hui.
                
                Bonjour Monsieur Martineau, c'est moi qui vous remercie de m'accorder cette entrevue.
                
                Parfait. Alors, pouvez-vous nous parler de votre expérience professionnelle pertinente à ce poste?
                
                Bien sûr. J'ai travaillé pendant cinq ans comme coordonnatrice marketing dans une entreprise de technologie. J'étais responsable de la gestion des médias sociaux, de la création de contenu et de l'organisation d'événements promotionnels. Cette expérience m'a permis de développer mes compétences en communication et en gestion de projet.
                
                Très intéressant. Et qu'est-ce qui vous motive à postuler pour notre entreprise spécifiquement?
                
                Votre entreprise a une excellente réputation dans le domaine de l'innovation technologique. J'admire particulièrement votre engagement envers le développement durable et vos initiatives communautaires. Je crois que mes valeurs s'alignent bien avec celles de votre organisation.
                
                Excellent. Avez-vous des questions sur le poste ou sur notre entreprise?
                
                Oui, j'aimerais en savoir plus sur les opportunités de formation et de développement professionnel que vous offrez à vos employés.
                
                Nous investissons beaucoup dans la formation continue. Chaque employé a droit à au moins 40 heures de formation par année, et nous encourageons la participation à des conférences professionnelles.
            `,
            synthesizeAudio: true,
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'Combien d\'années d\'expérience Madame Dubois a-t-elle en marketing?',
                    options: ['3 ans', '4 ans', '5 ans', '6 ans'],
                    correct: 2,
                    explanation: 'Madame Dubois mentionne qu\'elle a travaillé pendant cinq ans comme coordonnatrice marketing.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'Qu\'est-ce qui motive Madame Dubois à postuler pour cette entreprise?',
                    options: [
                        'Le salaire offert',
                        'La proximité de son domicile',
                        'La réputation et l\'engagement de l\'entreprise',
                        'Les horaires flexibles'
                    ],
                    correct: 2,
                    explanation: 'Elle mentionne la réputation de l\'entreprise et son engagement envers le développement durable.'
                },
                {
                    id: 3,
                    type: 'multiple_choice',
                    question: 'Combien d\'heures de formation les employés reçoivent-ils par année?',
                    options: ['30 heures', '40 heures', '50 heures', '60 heures'],
                    correct: 1,
                    explanation: 'L\'employeur indique que chaque employé a droit à au moins 40 heures de formation par année.'
                },
                {
                    id: 4,
                    type: 'true_false',
                    question: 'Madame Dubois était responsable de la gestion des médias sociaux dans son ancien emploi.',
                    correct: true,
                    explanation: 'Elle mentionne explicitement qu\'elle était responsable de la gestion des médias sociaux.'
                }
            ]
        },
        {
            id: 'public_announcement',
            title: 'Annonce publique - Transport',
            difficulty: 'beginner',
            duration: 90,
            transcript: `
                Attention aux voyageurs du métro de Montréal. En raison de travaux de maintenance sur la ligne verte, des retards sont à prévoir entre les stations Berri-UQAM et Honoré-Beaugrand.
                
                Les trains circulent à intervalles réduits, soit toutes les 8 minutes au lieu des 4 minutes habituelles. Nous vous recommandons de prévoir 15 minutes supplémentaires pour vos déplacements.
                
                Un service d'autobus de remplacement est disponible pour les stations les plus affectées. Les autobus partent de la station Berri-UQAM toutes les 10 minutes.
                
                Ces travaux se poursuivront jusqu'à vendredi soir. Nous nous excusons pour les inconvénients causés et vous remercions de votre patience.
                
                Pour plus d'informations, consultez notre site web ou suivez-nous sur les réseaux sociaux. Merci et bon voyage.
            `,
            synthesizeAudio: true,
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'Sur quelle ligne y a-t-il des travaux?',
                    options: ['Ligne bleue', 'Ligne orange', 'Ligne verte', 'Ligne jaune'],
                    correct: 2,
                    explanation: 'L\'annonce mentionne des travaux sur la ligne verte.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'À quelle fréquence les trains circulent-ils pendant les travaux?',
                    options: ['Toutes les 4 minutes', 'Toutes les 6 minutes', 'Toutes les 8 minutes', 'Toutes les 10 minutes'],
                    correct: 2,
                    explanation: 'Les trains circulent toutes les 8 minutes au lieu des 4 minutes habituelles.'
                },
                {
                    id: 3,
                    type: 'multiple_choice',
                    question: 'Combien de temps supplémentaire faut-il prévoir?',
                    options: ['10 minutes', '15 minutes', '20 minutes', '25 minutes'],
                    correct: 1,
                    explanation: 'L\'annonce recommande de prévoir 15 minutes supplémentaires.'
                },
                {
                    id: 4,
                    type: 'true_false',
                    question: 'Les travaux se terminent vendredi soir.',
                    correct: true,
                    explanation: 'L\'annonce indique que les travaux se poursuivront jusqu\'à vendredi soir.'
                }
            ]
        }
    ],

    currentQuestionIndex: 0,
    completed: false,

    /**
     * Initialize listening module
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadNewExercise();
        this.checkAudioSupport();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            audioPlayer: Utils.$('#audio-player'),
            audioTitle: Utils.$('#audio-title'),
            audioDescription: Utils.$('#audio-description'),
            listeningQuiz: Utils.$('#listening-quiz')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Audio player events
        if (this.elements.audioPlayer) {
            Utils.addEvent(this.elements.audioPlayer, 'play', () => {
                this.onAudioPlay();
            });
            
            Utils.addEvent(this.elements.audioPlayer, 'pause', () => {
                this.onAudioPause();
            });
            
            Utils.addEvent(this.elements.audioPlayer, 'ended', () => {
                this.onAudioEnded();
            });
            
            Utils.addEvent(this.elements.audioPlayer, 'timeupdate', () => {
                this.onAudioTimeUpdate();
            });
        }

        // Listen for module activation
        document.addEventListener('moduleActivated', (e) => {
            if (e.detail.module === 'listening') {
                this.onModuleActivated();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (Navigation.currentModule === 'listening') {
                this.handleKeyboardShortcuts(e);
            }
        });
    },

    /**
     * Check audio support
     */
    checkAudioSupport() {
        if (!this.elements.audioPlayer) {
            Utils.showMessage('Lecteur audio non disponible', 'error');
            return false;
        }

        // Check for Web Audio API support
        const audioContext = window.AudioContext || window.webkitAudioContext;
        if (!audioContext) {
            console.warn('Web Audio API not supported');
        }

        return true;
    },

    /**
     * Load a new listening exercise
     */
    loadNewExercise() {
        this.currentExercise = Utils.getRandomItem(this.exercises);
        this.currentQuestions = [...this.currentExercise.questions];
        this.userAnswers = {};
        this.currentQuestionIndex = 0;
        this.completed = false;
        this.playCount = 0;
        this.startTime = Date.now();
        
        this.displayExercise();
        this.setupAudio();
        this.displayQuestions();
    },

    /**
     * Display exercise information
     */
    displayExercise() {
        if (!this.currentExercise) return;

        this.elements.audioTitle.textContent = this.currentExercise.title;
        this.elements.audioDescription.textContent = 
            `Difficulté: ${this.capitalize(this.currentExercise.difficulty)} | ` +
            `Durée: ${Math.floor(this.currentExercise.duration / 60)}:${(this.currentExercise.duration % 60).toString().padStart(2, '0')}`;
    },

    /**
     * Setup audio for the exercise
     */
    setupAudio() {
        if (!this.elements.audioPlayer || !this.currentExercise) return;

        if (this.currentExercise.synthesizeAudio) {
            // Use Text-to-Speech for demo purposes
            this.createSynthesizedAudio();
        } else if (this.currentExercise.audioUrl) {
            // Use provided audio file
            this.elements.audioPlayer.src = this.currentExercise.audioUrl;
        }
    },

    /**
     * Create synthesized audio from transcript
     */
    createSynthesizedAudio() {
        if (!('speechSynthesis' in window)) {
            Utils.showMessage('Synthèse vocale non supportée dans ce navigateur', 'warning');
            this.showTranscriptFallback();
            return;
        }

        // Clean up any previously injected synthesis controls or transcript fallbacks
        const audioContainer = this.elements.audioPlayer.parentNode;
        audioContainer.querySelectorAll('.audio-synthesis-controls, .audio-synthesis-btn, .transcript-fallback').forEach(el => el.remove());

        // Replace the default audio player with synthesis controls + optional transcript toggle
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
        const controlsWrapper = Utils.createElement('div', { className: 'audio-synthesis-controls' });
        const playButton = this.createSynthesisPlayButton();
        const transcriptToggle = Utils.createElement('button', {
            type: 'button',
            className: 'transcript-toggle-btn',
            'aria-expanded': 'false'
        }, tr('listen.showTranscript'));

        const transcriptDiv = Utils.createElement('div', {
            className: 'transcript-fallback',
            hidden: true
        }, `
            <h4>${tr('listen.transcriptHeading')}</h4>
            <p lang="fr-CA">${this.currentExercise.transcript.replace(/\n/g, '<br>')}</p>
        `);

        Utils.addEvent(transcriptToggle, 'click', () => {
            const willShow = transcriptDiv.hidden;
            transcriptDiv.hidden = !willShow;
            transcriptToggle.setAttribute('aria-expanded', String(willShow));
            transcriptToggle.textContent = willShow ? tr('listen.hideTranscript') : tr('listen.showTranscript');
        });

        controlsWrapper.appendChild(playButton);
        controlsWrapper.appendChild(transcriptToggle);
        audioContainer.insertBefore(controlsWrapper, this.elements.audioPlayer);
        audioContainer.insertBefore(transcriptDiv, this.elements.audioPlayer);
        this.elements.audioPlayer.style.display = 'none';
    },

    /**
     * Create play button for synthesized audio
     */
    createSynthesisPlayButton() {
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
        const playButton = Utils.createElement('button', {
            type: 'button',
            className: 'audio-synthesis-btn'
        }, tr('listen.playExercise'));

        let isPlaying = false;
        let currentUtterance = null;

        Utils.addEvent(playButton, 'click', () => {
            if (isPlaying) {
                speechSynthesis.cancel();
                playButton.textContent = tr('listen.playExercise');
                isPlaying = false;
                this.onAudioPause();
            } else {
                currentUtterance = new SpeechSynthesisUtterance(this.currentExercise.transcript);
                currentUtterance.lang = 'fr-CA';
                currentUtterance.rate = 0.85;
                currentUtterance.pitch = 1;
                
                currentUtterance.onstart = () => {
                    playButton.textContent = tr('listen.pause');
                    isPlaying = true;
                    this.onAudioPlay();
                };
                
                currentUtterance.onend = () => {
                    playButton.textContent = tr('listen.playExercise');
                    isPlaying = false;
                    this.onAudioEnded();
                };

                currentUtterance.onerror = () => {
                    playButton.textContent = tr('listen.playExercise');
                    isPlaying = false;
                };
                
                speechSynthesis.speak(currentUtterance);
            }
        });

        return playButton;
    },

    /**
     * Show transcript as fallback when audio isn't available
     */
    showTranscriptFallback() {
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
        const audioContainer = this.elements.audioPlayer.parentNode;
        audioContainer.querySelectorAll('.transcript-fallback').forEach(el => el.remove());

        const transcriptDiv = Utils.createElement('div', {
            className: 'transcript-fallback'
        }, `
            <h4>${tr('listen.transcriptHeading')}</h4>
            <p lang="fr-CA">${this.currentExercise.transcript.replace(/\n/g, '<br>')}</p>
        `);

        audioContainer.insertBefore(transcriptDiv, this.elements.audioPlayer);
        this.elements.audioPlayer.style.display = 'none';
    },

    /**
     * Handle audio play event
     */
    onAudioPlay() {
        if (!this.startTime) {
            this.startTime = Date.now();
        }
        this.playCount++;
    },

    /**
     * Handle audio pause event
     */
    onAudioPause() {
        // Track pause for analytics
    },

    /**
     * Handle audio ended event
     */
    onAudioEnded() {
        // Calculate listening time
        if (this.startTime) {
            this.listeningTime += (Date.now() - this.startTime) / 1000;
            this.startTime = null;
        }
    },

    /**
     * Handle audio time update
     */
    onAudioTimeUpdate() {
        // Could be used for progress tracking
    },

    /**
     * Display comprehension questions
     */
    displayQuestions() {
        if (!this.elements.listeningQuiz || !this.currentQuestions) return;

        this.questionStartTime = Date.now();

        const quizHTML = `
            <div class="quiz-progress">
                <span>Question ${this.currentQuestionIndex + 1} de ${this.currentQuestions.length}</span>
                <span class="quiz-score">Score: ${this.calculateCurrentScore()}%</span>
            </div>
            <div class="quiz-container">
                ${this.generateQuestionHTML(this.currentQuestions[this.currentQuestionIndex])}
            </div>
            <div class="quiz-navigation">
                <button class="quiz-button secondary" onclick="Listening.previousQuestion()" ${this.currentQuestionIndex === 0 ? 'disabled' : ''}>
                    ← Précédent
                </button>
                <button class="quiz-button" onclick="Listening.nextQuestion()">
                    ${this.currentQuestionIndex === this.currentQuestions.length - 1 ? 'Terminer' : 'Suivant →'}
                </button>
            </div>
        `;

        this.elements.listeningQuiz.innerHTML = quizHTML;
    },

    /**
     * Generate HTML for a specific question
     */
    generateQuestionHTML(question) {
        let questionHTML = `
            <div class="question-item">
                <div class="question-text">${question.question}</div>
        `;

        if (question.type === 'multiple_choice') {
            questionHTML += '<div class="question-options">';
            question.options.forEach((option, index) => {
                const isSelected = this.userAnswers[question.id] === index;
                questionHTML += `
                    <div class="option-item ${isSelected ? 'selected' : ''}">
                        <input type="radio" 
                               id="q${question.id}_${index}" 
                               name="q${question.id}" 
                               value="${index}"
                               ${isSelected ? 'checked' : ''}
                               onchange="Listening.selectAnswer(${question.id}, ${index})">
                        <label for="q${question.id}_${index}">${option}</label>
                    </div>
                `;
            });
            questionHTML += '</div>';
        } else if (question.type === 'true_false') {
            const selectedTrue = this.userAnswers[question.id] === true;
            const selectedFalse = this.userAnswers[question.id] === false;
            
            questionHTML += `
                <div class="question-options">
                    <div class="option-item ${selectedTrue ? 'selected' : ''}">
                        <input type="radio" 
                               id="q${question.id}_true" 
                               name="q${question.id}" 
                               value="true"
                               ${selectedTrue ? 'checked' : ''}
                               onchange="Listening.selectAnswer(${question.id}, true)">
                        <label for="q${question.id}_true">Vrai</label>
                    </div>
                    <div class="option-item ${selectedFalse ? 'selected' : ''}">
                        <input type="radio" 
                               id="q${question.id}_false" 
                               name="q${question.id}" 
                               value="false"
                               ${selectedFalse ? 'checked' : ''}
                               onchange="Listening.selectAnswer(${question.id}, false)">
                        <label for="q${question.id}_false">Faux</label>
                    </div>
                </div>
            `;
        }

        // Show explanation if question is answered and completed
        if (this.completed && this.userAnswers.hasOwnProperty(question.id)) {
            const isCorrect = this.isAnswerCorrect(question, this.userAnswers[question.id]);
            questionHTML += `
                <div class="result-explanation">
                    <div class="${isCorrect ? 'result-correct' : 'result-incorrect'}">
                        ${isCorrect ? '✅ Correct!' : '❌ Incorrect'}
                    </div>
                    <p>${question.explanation}</p>
                </div>
            `;
        }

        questionHTML += '</div>';
        return questionHTML;
    },

    /**
     * Handle answer selection
     */
    selectAnswer(questionId, answer) {
        this.userAnswers[questionId] = answer;
        
        // Update UI to show selection
        const options = Utils.$$(`input[name="q${questionId}"]`);
        options.forEach(option => {
            const container = option.closest('.option-item');
            container.classList.remove('selected');
        });
        
        const selectedOption = Utils.$(`input[name="q${questionId}"]:checked`);
        if (selectedOption) {
            selectedOption.closest('.option-item').classList.add('selected');
        }

        // Update progress display
        this.updateProgressDisplay();
    },

    /**
     * Move to next question
     */
    nextQuestion() {
        if (this.currentQuestionIndex < this.currentQuestions.length - 1) {
            this.currentQuestionIndex++;
            this.displayQuestions();
        } else {
            this.completeQuiz();
        }
    },

    /**
     * Move to previous question
     */
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            this.displayQuestions();
        }
    },

    /**
     * Complete the quiz and show results
     */
    completeQuiz() {
        this.completed = true;
        
        const score = this.calculateFinalScore();
        const focusScore = this.calculateFocusScore();
        const results = this.generateResults();
        
        // Record progress
        Progress.recordListeningProgress(score, this.listeningTime, focusScore);
        
        // Display results
        this.displayResults(results);
    },

    /**
     * Calculate current score percentage
     */
    calculateCurrentScore() {
        const answeredQuestions = Object.keys(this.userAnswers).length;
        if (answeredQuestions === 0) return 0;
        
        let correctAnswers = 0;
        this.currentQuestions.forEach(question => {
            if (this.userAnswers.hasOwnProperty(question.id)) {
                if (this.isAnswerCorrect(question, this.userAnswers[question.id])) {
                    correctAnswers++;
                }
            }
        });
        
        return Math.round((correctAnswers / this.currentQuestions.length) * 100);
    },

    /**
     * Calculate final score
     */
    calculateFinalScore() {
        return this.calculateCurrentScore();
    },

    /**
     * Calculate focus score based on play count and timing
     */
    calculateFocusScore() {
        // Lower play count = higher focus score
        let focusScore = 1.0;
        
        if (this.playCount > 3) {
            focusScore -= 0.2;
        } else if (this.playCount > 2) {
            focusScore -= 0.1;
        }
        
        return Math.max(0.3, focusScore);
    },

    /**
     * Check if an answer is correct
     */
    isAnswerCorrect(question, answer) {
        if (question.type === 'multiple_choice') {
            return answer === question.correct;
        } else if (question.type === 'true_false') {
            return answer === question.correct;
        }
        return false;
    },

    /**
     * Generate comprehensive results
     */
    generateResults() {
        let correctAnswers = 0;
        const detailedResults = [];
        
        this.currentQuestions.forEach((question, index) => {
            const userAnswer = this.userAnswers[question.id];
            const isCorrect = this.isAnswerCorrect(question, userAnswer);
            
            if (isCorrect) correctAnswers++;
            
            detailedResults.push({
                questionNumber: index + 1,
                question: question.question,
                userAnswer,
                correctAnswer: question.correct,
                isCorrect,
                explanation: question.explanation
            });
        });
        
        const score = (correctAnswers / this.currentQuestions.length) * 100;
        const focusScore = this.calculateFocusScore();
        
        return {
            score: Math.round(score),
            correctAnswers,
            totalQuestions: this.currentQuestions.length,
            listeningTime: this.listeningTime,
            playCount: this.playCount,
            focusScore: Math.round(focusScore * 100),
            level: this.getPerformanceLevel(score),
            detailedResults
        };
    },

    /**
     * Get performance level based on score
     */
    getPerformanceLevel(score) {
        if (score >= 90) return 'Excellent';
        if (score >= 80) return 'Très bien';
        if (score >= 70) return 'Bien';
        if (score >= 60) return 'Satisfaisant';
        return 'À améliorer';
    },

    /**
     * Display comprehensive results
     */
    displayResults(results) {
        const resultsHTML = `
            <div class="quiz-results">
                <div class="results-header">
                    <h3>Résultats d'écoute</h3>
                    <div class="overall-score ${results.score >= 70 ? 'success' : 'warning'}">
                        ${results.score}% (${results.correctAnswers}/${results.totalQuestions})
                    </div>
                    <div class="performance-level">${results.level}</div>
                </div>
                
                <div class="results-stats">
                    <div class="stat-item">
                        <span class="stat-label">Temps d'écoute:</span>
                        <span class="stat-value">${Utils.formatTime(results.listeningTime)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Écoutes:</span>
                        <span class="stat-value">${results.playCount} fois</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Concentration:</span>
                        <span class="stat-value">${results.focusScore}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Difficulté:</span>
                        <span class="stat-value">${this.capitalize(this.currentExercise.difficulty)}</span>
                    </div>
                </div>
                
                <div class="results-feedback">
                    ${this.generateFeedbackMessage(results)}
                </div>
                
                <div class="results-actions">
                    <button class="quiz-button" onclick="Listening.showDetailedResults()">
                        Voir les réponses détaillées
                    </button>
                    <button class="quiz-button secondary" onclick="Listening.loadNewExercise()">
                        Nouvel exercice
                    </button>
                </div>
            </div>
        `;

        this.elements.listeningQuiz.innerHTML = resultsHTML;
    },

    /**
     * Generate feedback message based on performance
     */
    generateFeedbackMessage(results) {
        let message = '';
        
        if (results.score >= 90) {
            message = 'Excellente compréhension orale! Vous maîtrisez bien l\'écoute en français au niveau NCLC 5.';
        } else if (results.score >= 80) {
            message = 'Très bonne performance! Votre compréhension orale est solide.';
        } else if (results.score >= 70) {
            message = 'Bonne compréhension générale. Continuez à pratiquer l\'écoute active.';
        } else if (results.score >= 60) {
            message = 'Compréhension satisfaisante. Essayez de vous concentrer davantage lors de l\'écoute.';
        } else {
            message = 'Continuez à pratiquer! N\'hésitez pas à réécouter plusieurs fois les enregistrements.';
        }
        
        // Add focus feedback
        if (results.focusScore >= 90) {
            message += ' Excellente concentration pendant l\'exercice!';
        } else if (results.playCount > 3) {
            message += ' Essayez d\'écouter plus attentivement dès la première fois.';
        }
        
        return `<p>${message}</p>`;
    },

    /**
     * Show detailed results for each question
     */
    showDetailedResults() {
        const results = this.generateResults();
        let detailsHTML = '<div class="detailed-results"><h4>Réponses détaillées</h4>';
        
        results.detailedResults.forEach(result => {
            const statusClass = result.isCorrect ? 'correct' : 'incorrect';
            detailsHTML += `
                <div class="question-result ${statusClass}">
                    <div class="question-number">Question ${result.questionNumber}</div>
                    <div class="question-text">${result.question}</div>
                    <div class="answer-status">
                        ${result.isCorrect ? '✅ Correct' : '❌ Incorrect'}
                    </div>
                    <div class="explanation">${result.explanation}</div>
                </div>
            `;
        });
        
        detailsHTML += `
            <button class="quiz-button" onclick="Listening.hideDetailedResults()">
                Fermer les détails
            </button>
        </div>`;
        
        this.elements.listeningQuiz.innerHTML = detailsHTML;
    },

    /**
     * Hide detailed results
     */
    hideDetailedResults() {
        const results = this.generateResults();
        this.displayResults(results);
    },

    /**
     * Update progress display
     */
    updateProgressDisplay() {
        const progressElement = Utils.$('.quiz-progress .quiz-score');
        if (progressElement) {
            progressElement.textContent = `Score: ${this.calculateCurrentScore()}%`;
        }
    },

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(e) {
        // Space bar to play/pause audio
        if (e.code === 'Space' && !e.target.matches('input, textarea, button')) {
            e.preventDefault();
            const audioBtn = Utils.$('.audio-synthesis-btn');
            if (audioBtn) {
                audioBtn.click();
            } else if (this.elements.audioPlayer) {
                if (this.elements.audioPlayer.paused) {
                    this.elements.audioPlayer.play();
                } else {
                    this.elements.audioPlayer.pause();
                }
            }
        }
        
        // Number keys for multiple choice answers
        if (e.key >= '1' && e.key <= '4') {
            const questionIndex = parseInt(e.key) - 1;
            const currentQuestion = this.currentQuestions[this.currentQuestionIndex];
            
            if (currentQuestion && currentQuestion.type === 'multiple_choice' && 
                questionIndex < currentQuestion.options.length) {
                this.selectAnswer(currentQuestion.id, questionIndex);
            }
        }
        
        // Arrow keys for navigation
        if (e.key === 'ArrowLeft' && this.currentQuestionIndex > 0) {
            this.previousQuestion();
        } else if (e.key === 'ArrowRight') {
            this.nextQuestion();
        }
        
        // Enter to continue/finish
        if (e.key === 'Enter') {
            this.nextQuestion();
        }
    },

    /**
     * Handle module activation
     */
    onModuleActivated() {
        // Focus on audio controls when module is activated
        if (this.elements.audioPlayer) {
            this.elements.audioPlayer.focus();
        }
    },

    /**
     * Capitalize first letter
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Get listening statistics
     */
    getStats() {
        return Progress.getSkillStatistics('listening');
    },

    /**
     * Get available exercises count
     */
    getAvailableExercisesCount() {
        return this.exercises.length;
    },

    /**
     * Get exercises by difficulty
     */
    getExercisesByDifficulty(difficulty) {
        return this.exercises.filter(exercise => exercise.difficulty === difficulty);
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Listening;
} else {
    window.Listening = Listening;
}