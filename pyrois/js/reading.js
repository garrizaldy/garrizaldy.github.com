/**
 * Reading Module for French Learning Game
 * Handles text comprehension, reading exercises, and comprehension assessment
 */

const Reading = {
    // State management
    currentPassage: null,
    currentQuestions: [],
    userAnswers: {},
    startTime: null,
    readingTime: 0,
    questionStartTime: null,
    
    // DOM elements
    elements: {},
    
    // Reading passages for NCLC 5 level
    passages: [
        {
            id: 'immigration_canada',
            title: 'Immigration au Canada',
            difficulty: 'intermediate',
            estimatedTime: 5,
            text: `
                L'immigration au Canada est un processus complexe mais gratifiant pour ceux qui cherchent de nouvelles opportunités. Le Canada accueille plus de 400 000 nouveaux résidents permanents chaque année grâce à divers programmes d'immigration.
                
                Le système d'Entrée express est l'un des moyens les plus populaires d'immigrer au Canada. Ce système gère les demandes pour trois programmes fédéraux principaux : le Programme des travailleurs qualifiés (fédéral), le Programme des métiers spécialisés (fédéral) et la Catégorie de l'expérience canadienne.
                
                Pour être admissible, les candidats doivent répondre aux exigences minimales en matière de langue, d'éducation, d'expérience de travail et d'autres facteurs. La maîtrise du français et de l'anglais peut considérablement améliorer les chances d'un candidat d'être sélectionné.
                
                Les nouveaux immigrants font face à plusieurs défis lors de leur installation. La reconnaissance des diplômes étrangers, la recherche d'emploi dans leur domaine et l'adaptation culturelle sont parmi les obstacles les plus communs. Cependant, le Canada offre de nombreux services d'aide à l'installation pour faciliter cette transition.
                
                L'économie canadienne bénéficie grandement de l'immigration. Les immigrants contribuent à combler les pénuries de main-d'œuvre, stimulent l'innovation et apportent une diversité culturelle enrichissante. Selon Statistique Canada, les immigrants représentent environ 23% de la population active du pays.
            `,
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'Combien de nouveaux résidents permanents le Canada accueille-t-il chaque année?',
                    options: [
                        'Environ 200 000',
                        'Plus de 400 000',
                        'Moins de 300 000',
                        'Exactement 500 000'
                    ],
                    correct: 1,
                    explanation: 'Le texte indique que le Canada accueille plus de 400 000 nouveaux résidents permanents chaque année.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'Quel est l\'un des moyens les plus populaires d\'immigrer au Canada?',
                    options: [
                        'Le programme des investisseurs',
                        'Le système d\'Entrée express',
                        'Le parrainage familial',
                        'Le programme des entrepreneurs'
                    ],
                    correct: 1,
                    explanation: 'Le texte mentionne que le système d\'Entrée express est l\'un des moyens les plus populaires.'
                },
                {
                    id: 3,
                    type: 'true_false',
                    question: 'La maîtrise du français et de l\'anglais peut améliorer les chances d\'être sélectionné.',
                    correct: true,
                    explanation: 'Le texte confirme que la maîtrise des deux langues officielles peut considérablement améliorer les chances.'
                },
                {
                    id: 4,
                    type: 'multiple_choice',
                    question: 'Selon le texte, quel pourcentage de la population active les immigrants représentent-ils?',
                    options: [
                        'Environ 15%',
                        'Environ 20%',
                        'Environ 23%',
                        'Environ 30%'
                    ],
                    correct: 2,
                    explanation: 'Le texte cite Statistique Canada en mentionnant que les immigrants représentent environ 23% de la population active.'
                }
            ]
        },
        {
            id: 'environnement_quebec',
            title: 'Protection de l\'environnement au Québec',
            difficulty: 'intermediate',
            estimatedTime: 6,
            text: `
                Le Québec est reconnu mondialement pour ses efforts en matière de protection environnementale. La province possède une des législations les plus strictes au monde concernant la qualité de l'air et de l'eau, ainsi que la gestion des déchets.
                
                La Loi sur la qualité de l'environnement, adoptée en 1972, établit le cadre juridique pour la protection de l'environnement québécois. Cette loi a été modifiée plusieurs fois pour s'adapter aux nouveaux défis environnementaux, notamment les changements climatiques.
                
                Le Québec a mis en place plusieurs programmes innovants. Le système de consigne sur les bouteilles et canettes existe depuis plus de 40 ans et affiche un taux de récupération de plus de 80%. Le programme de collecte sélective des matières recyclables couvre maintenant toutes les municipalités de la province.
                
                En matière d'énergie, le Québec produit plus de 95% de son électricité à partir de sources renouvelables, principalement l'hydroélectricité. Cette situation privilégiée permet à la province d'avoir l'une des empreintes carbone les plus faibles en Amérique du Nord.
                
                Les défis restent nombreux. La gestion des matières organiques, la réduction des gaz à effet de serre dans le secteur des transports et la protection de la biodiversité nécessitent des efforts continus. Le gouvernement québécois s'est fixé des objectifs ambitieux pour 2030, incluant une réduction de 37,5% des émissions de GES par rapport à 1990.
            `,
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'En quelle année la Loi sur la qualité de l\'environnement a-t-elle été adoptée?',
                    options: ['1970', '1972', '1975', '1980'],
                    correct: 1,
                    explanation: 'Le texte indique clairement que la loi a été adoptée en 1972.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'Quel est le taux de récupération du système de consigne?',
                    options: ['Plus de 70%', 'Plus de 80%', 'Plus de 90%', '100%'],
                    correct: 1,
                    explanation: 'Le texte mentionne un taux de récupération de plus de 80%.'
                },
                {
                    id: 3,
                    type: 'multiple_choice',
                    question: 'Quel pourcentage de l\'électricité québécoise provient de sources renouvelables?',
                    options: ['Plus de 85%', 'Plus de 90%', 'Plus de 95%', '100%'],
                    correct: 2,
                    explanation: 'Le texte indique que le Québec produit plus de 95% de son électricité à partir de sources renouvelables.'
                },
                {
                    id: 4,
                    type: 'true_false',
                    question: 'Le gouvernement québécois vise une réduction de 37,5% des émissions de GES d\'ici 2030.',
                    correct: true,
                    explanation: 'Le texte confirme cet objectif de réduction par rapport à 1990.'
                }
            ]
        },
        {
            id: 'culture_francophone',
            title: 'La culture francophone au Canada',
            difficulty: 'advanced',
            estimatedTime: 7,
            text: `
                La francophonie canadienne représente un patrimoine culturel riche et diversifié qui s'étend bien au-delà des frontières du Québec. Environ 7,3 millions de Canadiens parlent français comme langue maternelle, et plusieurs millions d'autres l'utilisent comme langue seconde.
                
                L'histoire de la présence française en Amérique du Nord remonte au début du XVIIe siècle avec l'établissement de la Nouvelle-France. Samuel de Champlain fonda Québec en 1608, marquant le début d'une présence française permanente sur le continent. Cette histoire façonne encore aujourd'hui l'identité culturelle des communautés francophones.
                
                Chaque province canadienne compte des communautés francophones dynamiques. L'Acadie, dans les provinces maritimes, possède une culture distincte avec ses traditions musicales, culinaires et linguistiques uniques. L'Ontario franco-ontarien représente la plus importante communauté francophone minoritaire au pays, tandis que l'Ouest canadien abrite des communautés franco-albertaines, franco-manitobaines et franco-colombiennes.
                
                Les institutions culturelles francophones jouent un rôle crucial dans la préservation et la promotion de cette culture. Radio-Canada, l'Office national du film, les théâtres francophones et les festivals comme le Festival international de jazz de Montréal contribuent au rayonnement de la culture française en Amérique.
                
                Les défis de la francophonie canadienne incluent la préservation de la langue dans un contexte majoritairement anglophone, l'assimilation graduelle dans certaines régions et l'adaptation aux réalités contemporaines tout en maintenant les traditions. Les gouvernements fédéral et provinciaux ont mis en place diverses mesures pour soutenir ces communautés, notamment la Loi sur les langues officielles.
            `,
            questions: [
                {
                    id: 1,
                    type: 'multiple_choice',
                    question: 'Combien de Canadiens parlent français comme langue maternelle?',
                    options: [
                        'Environ 5,5 millions',
                        'Environ 6,8 millions',
                        'Environ 7,3 millions',
                        'Environ 8,1 millions'
                    ],
                    correct: 2,
                    explanation: 'Le texte indique qu\'environ 7,3 millions de Canadiens parlent français comme langue maternelle.'
                },
                {
                    id: 2,
                    type: 'multiple_choice',
                    question: 'En quelle année Samuel de Champlain a-t-il fondé Québec?',
                    options: ['1605', '1608', '1610', '1615'],
                    correct: 1,
                    explanation: 'Le texte mentionne que Samuel de Champlain fonda Québec en 1608.'
                },
                {
                    id: 3,
                    type: 'multiple_choice',
                    question: 'Quelle est la plus importante communauté francophone minoritaire au Canada?',
                    options: [
                        'L\'Acadie',
                        'Les Franco-Albertains',
                        'Les Franco-Ontariens',
                        'Les Franco-Manitobains'
                    ],
                    correct: 2,
                    explanation: 'Le texte indique que l\'Ontario franco-ontarien représente la plus importante communauté francophone minoritaire.'
                },
                {
                    id: 4,
                    type: 'true_false',
                    question: 'La culture francophone au Canada se limite principalement au Québec.',
                    correct: false,
                    explanation: 'Le texte souligne que la francophonie canadienne s\'étend bien au-delà des frontières du Québec.'
                }
            ]
        }
    ],

    currentQuestionIndex: 0,
    completed: false,

    /**
     * Initialize reading module
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadNewPassage();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            readingPassage: Utils.$('#reading-passage'),
            readingQuiz: Utils.$('#reading-quiz')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Listen for module activation
        document.addEventListener('moduleActivated', (e) => {
            if (e.detail.module === 'reading') {
                this.onModuleActivated();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (Navigation.currentModule === 'reading') {
                this.handleKeyboardShortcuts(e);
            }
        });
    },

    /**
     * Load a new reading passage
     */
    loadNewPassage() {
        this.currentPassage = Utils.getRandomItem(this.passages);
        this.currentQuestions = [...this.currentPassage.questions];
        this.userAnswers = {};
        this.currentQuestionIndex = 0;
        this.completed = false;
        this.startTime = Date.now();
        
        this.displayPassage();
        this.displayQuestions();
    },

    /**
     * Display the reading passage
     */
    displayPassage() {
        if (!this.elements.readingPassage || !this.currentPassage) return;

        const passageHTML = `
            <h3>${this.currentPassage.title}</h3>
            <div class="passage-info">
                <span class="difficulty">Difficulté: ${this.capitalize(this.currentPassage.difficulty)}</span>
                <span class="estimated-time">Temps estimé: ${this.currentPassage.estimatedTime} minutes</span>
            </div>
            <div class="passage-content">
                ${this.formatPassageText(this.currentPassage.text)}
            </div>
        `;

        this.elements.readingPassage.innerHTML = passageHTML;
    },

    /**
     * Format passage text into paragraphs
     */
    formatPassageText(text) {
        return text
            .trim()
            .split('\n\n')
            .filter(paragraph => paragraph.trim())
            .map(paragraph => `<p>${paragraph.trim()}</p>`)
            .join('');
    },

    /**
     * Display comprehension questions
     */
    displayQuestions() {
        if (!this.elements.readingQuiz || !this.currentQuestions) return;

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
                <button class="quiz-button secondary" onclick="Reading.previousQuestion()" ${this.currentQuestionIndex === 0 ? 'disabled' : ''}>
                    ← Précédent
                </button>
                <button class="quiz-button" onclick="Reading.nextQuestion()">
                    ${this.currentQuestionIndex === this.currentQuestions.length - 1 ? 'Terminer' : 'Suivant →'}
                </button>
            </div>
        `;

        this.elements.readingQuiz.innerHTML = quizHTML;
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
                               onchange="Reading.selectAnswer(${question.id}, ${index})">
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
                               onchange="Reading.selectAnswer(${question.id}, true)">
                        <label for="q${question.id}_true">Vrai</label>
                    </div>
                    <div class="option-item ${selectedFalse ? 'selected' : ''}">
                        <input type="radio" 
                               id="q${question.id}_false" 
                               name="q${question.id}" 
                               value="false"
                               ${selectedFalse ? 'checked' : ''}
                               onchange="Reading.selectAnswer(${question.id}, false)">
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
        this.readingTime = (Date.now() - this.startTime) / 1000;
        
        const score = this.calculateFinalScore();
        const results = this.generateResults();
        
        // Record progress
        Progress.recordReadingProgress(score, this.readingTime);
        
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
        const readingSpeed = this.calculateReadingSpeed();
        
        return {
            score: Math.round(score),
            correctAnswers,
            totalQuestions: this.currentQuestions.length,
            readingTime: this.readingTime,
            readingSpeed,
            level: this.getPerformanceLevel(score),
            detailedResults
        };
    },

    /**
     * Calculate reading speed (words per minute)
     */
    calculateReadingSpeed() {
        if (!this.currentPassage || this.readingTime === 0) return 0;
        
        const wordCount = Utils.countWords(this.currentPassage.text);
        const minutes = this.readingTime / 60;
        return Math.round(wordCount / minutes);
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
                    <h3>Résultats de lecture</h3>
                    <div class="overall-score ${results.score >= 70 ? 'success' : 'warning'}">
                        ${results.score}% (${results.correctAnswers}/${results.totalQuestions})
                    </div>
                    <div class="performance-level">${results.level}</div>
                </div>
                
                <div class="results-stats">
                    <div class="stat-item">
                        <span class="stat-label">Temps de lecture:</span>
                        <span class="stat-value">${Utils.formatTime(results.readingTime)}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Vitesse de lecture:</span>
                        <span class="stat-value">${results.readingSpeed} mots/min</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Difficulté:</span>
                        <span class="stat-value">${this.capitalize(this.currentPassage.difficulty)}</span>
                    </div>
                </div>
                
                <div class="results-feedback">
                    ${this.generateFeedbackMessage(results)}
                </div>
                
                <div class="results-actions">
                    <button class="quiz-button" onclick="Reading.showDetailedResults()">
                        Voir les réponses détaillées
                    </button>
                    <button class="quiz-button secondary" onclick="Reading.loadNewPassage()">
                        Nouveau texte
                    </button>
                </div>
            </div>
        `;

        this.elements.readingQuiz.innerHTML = resultsHTML;
    },

    /**
     * Generate feedback message based on performance
     */
    generateFeedbackMessage(results) {
        let message = '';
        
        if (results.score >= 90) {
            message = 'Excellente compréhension! Vous maîtrisez bien la lecture en français au niveau NCLC 5.';
        } else if (results.score >= 80) {
            message = 'Très bonne performance! Votre compréhension de lecture est solide.';
        } else if (results.score >= 70) {
            message = 'Bonne compréhension générale. Continuez à pratiquer pour améliorer vos résultats.';
        } else if (results.score >= 60) {
            message = 'Compréhension satisfaisante, mais il y a encore place à l\'amélioration. Relisez attentivement les textes.';
        } else {
            message = 'Continuez à pratiquer! Prenez plus de temps pour lire et réfléchir aux questions.';
        }
        
        // Add reading speed feedback
        if (results.readingSpeed > 250) {
            message += ' Votre vitesse de lecture est excellente.';
        } else if (results.readingSpeed < 150) {
            message += ' Essayez d\'augmenter graduellement votre vitesse de lecture.';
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
            <button class="quiz-button" onclick="Reading.hideDetailedResults()">
                Fermer les détails
            </button>
        </div>`;
        
        this.elements.readingQuiz.innerHTML = detailsHTML;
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
        
        // 'N' for new passage
        if (e.key.toLowerCase() === 'n' && this.completed) {
            this.loadNewPassage();
        }
    },

    /**
     * Handle module activation
     */
    onModuleActivated() {
        // Start reading timer if not already started
        if (!this.startTime) {
            this.startTime = Date.now();
        }
    },

    /**
     * Capitalize first letter
     */
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Get reading statistics
     */
    getStats() {
        return Progress.getSkillStatistics('reading');
    },

    /**
     * Get available passages count
     */
    getAvailablePassagesCount() {
        return this.passages.length;
    },

    /**
     * Get passage by difficulty
     */
    getPassagesByDifficulty(difficulty) {
        return this.passages.filter(passage => passage.difficulty === difficulty);
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Reading;
} else {
    window.Reading = Reading;
}