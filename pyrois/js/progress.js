/**
 * Progress Management for French Learning Game
 * Handles progress tracking, XP calculation, and level advancement
 */

const Progress = {
    // XP values for different activities
    XP_VALUES: {
        speaking: {
            complete_exercise: 50,
            duration_bonus: 10, // per 10 seconds
            pronunciation_bonus: 25,
            first_minute: 200
        },
        writing: {
            complete_exercise: 50,
            word_bonus: 2, // per word over 50
            grammar_bonus: 30,
            reach_170_words: 200
        },
        reading: {
            complete_text: 75,
            comprehension_bonus: 20, // per correct answer
            speed_bonus: 15
        },
        listening: {
            complete_exercise: 75,
            comprehension_bonus: 20,
            focus_bonus: 25
        },
        achievements: {
            first_activity: 100,
            streak_bonus: 50,
            milestone: 500
        }
    },

    /**
     * Initialize progress tracking
     */
    init() {
        this.updateProgressDisplay();
        this.bindEvents();
    },

    /**
     * Bind progress-related events
     */
    bindEvents() {
        // Listen for progress updates
        document.addEventListener('progressUpdated', (event) => {
            this.handleProgressUpdate(event.detail);
        });

        // Listen for achievement earned
        document.addEventListener('achievementEarned', (event) => {
            this.showAchievementNotification(event.detail);
        });
    },

    /**
     * Update main progress display
     */
    updateProgressDisplay() {
        const progress = Storage.getProgress();
        if (!progress) return;

        // Update main progress bar
        const progressBar = Utils.$('.progress-fill');
        const progressText = Utils.$('.progress-text');
        
        if (progressBar && progressText) {
            const percentage = progress.overall.nclc5Progress;
            progressBar.style.width = `${percentage}%`;
            progressText.textContent = window.PyroisI18n
                ? window.PyroisI18n.t('progress.label', { pct: percentage })
                : `NCLC 5 Progress: ${percentage}%`;
        }

        // Update skill progress cards
        this.updateSkillProgress('speaking', progress.speaking);
        this.updateSkillProgress('writing', progress.writing);
        this.updateSkillProgress('reading', progress.reading);
        this.updateSkillProgress('listening', progress.listening);
    },

    /**
     * Update individual skill progress
     */
    updateSkillProgress(skill, skillProgress) {
        const card = Utils.$(`.skill-card[data-skill="${skill}"]`);
        if (!card) return;

        const progressFill = card.querySelector('.progress-fill-small');
        const progressValue = card.querySelector('.progress-value');

        if (progressFill && progressValue) {
            let percentage = 0;
            
            switch (skill) {
                case 'speaking':
                    percentage = Math.min((skillProgress.maxDuration / 60) * 100, 100);
                    break;
                case 'writing':
                    percentage = Math.min((skillProgress.maxWordCount / 170) * 100, 100);
                    break;
                case 'reading':
                case 'listening':
                    percentage = Math.min(skillProgress.comprehensionScore, 100);
                    break;
            }

            progressFill.style.width = `${percentage}%`;
            progressValue.textContent = `${Math.round(percentage)}%`;
        }
    },

    /**
     * Record speaking progress
     */
    recordSpeakingProgress(duration, quality = 'good') {
        const currentProgress = Storage.getProgress();
        const speakingProgress = currentProgress.speaking;

        // Calculate XP earned
        let xpEarned = this.XP_VALUES.speaking.complete_exercise;
        xpEarned += Math.floor(duration / 10) * this.XP_VALUES.speaking.duration_bonus;
        
        if (quality === 'excellent') {
            xpEarned += this.XP_VALUES.speaking.pronunciation_bonus;
        }

        // Bonus for reaching 1 minute
        if (duration >= 60 && speakingProgress.maxDuration < 60) {
            xpEarned += this.XP_VALUES.speaking.first_minute;
        }

        // Update progress
        const updates = {
            maxDuration: Math.max(speakingProgress.maxDuration, duration),
            sessionsCompleted: speakingProgress.sessionsCompleted + 1,
            totalPracticeTime: speakingProgress.totalPracticeTime + duration
        };

        this.updateSkillProgress('speaking', updates, xpEarned);

        // Save speaking record
        Storage.saveSpeakingRecord({
            duration,
            quality,
            xpEarned
        });

        return { xpEarned, updates };
    },

    /**
     * Record writing progress
     */
    recordWritingProgress(wordCount, grammarScore = 0) {
        const currentProgress = Storage.getProgress();
        const writingProgress = currentProgress.writing;

        // Calculate XP earned
        let xpEarned = this.XP_VALUES.writing.complete_exercise;
        
        if (wordCount > 50) {
            xpEarned += (wordCount - 50) * this.XP_VALUES.writing.word_bonus;
        }
        
        if (grammarScore > 0.8) {
            xpEarned += this.XP_VALUES.writing.grammar_bonus;
        }

        // Bonus for reaching 170 words
        if (wordCount >= 170 && writingProgress.maxWordCount < 170) {
            xpEarned += this.XP_VALUES.writing.reach_170_words;
        }

        // Update progress
        const updates = {
            maxWordCount: Math.max(writingProgress.maxWordCount, wordCount),
            exercisesCompleted: writingProgress.exercisesCompleted + 1,
            totalWordsWritten: writingProgress.totalWordsWritten + wordCount,
            grammarScore: Math.max(writingProgress.grammarScore, grammarScore * 100)
        };

        this.updateSkillProgress('writing', updates, xpEarned);

        // Save writing submission
        Storage.saveWritingSubmission({
            wordCount,
            grammarScore,
            xpEarned
        });

        return { xpEarned, updates };
    },

    /**
     * Record reading progress
     */
    recordReadingProgress(comprehensionScore, readingTime) {
        const currentProgress = Storage.getProgress();
        const readingProgress = currentProgress.reading;

        // Calculate XP earned
        let xpEarned = this.XP_VALUES.reading.complete_text;
        xpEarned += comprehensionScore * this.XP_VALUES.reading.comprehension_bonus;
        
        // Speed bonus for reading under average time
        if (readingTime < readingProgress.averageReadingTime && readingProgress.averageReadingTime > 0) {
            xpEarned += this.XP_VALUES.reading.speed_bonus;
        }

        // Update progress
        const newAverage = readingProgress.textsRead === 0 
            ? readingTime 
            : (readingProgress.averageReadingTime * readingProgress.textsRead + readingTime) / (readingProgress.textsRead + 1);

        const updates = {
            textsRead: readingProgress.textsRead + 1,
            comprehensionScore: Math.max(readingProgress.comprehensionScore, comprehensionScore),
            averageReadingTime: newAverage
        };

        this.updateSkillProgress('reading', updates, xpEarned);

        return { xpEarned, updates };
    },

    /**
     * Record listening progress
     */
    recordListeningProgress(comprehensionScore, listeningTime, focusScore = 1) {
        const currentProgress = Storage.getProgress();
        const listeningProgress = currentProgress.listening;

        // Calculate XP earned
        let xpEarned = this.XP_VALUES.listening.complete_exercise;
        xpEarned += comprehensionScore * this.XP_VALUES.listening.comprehension_bonus;
        
        if (focusScore > 0.8) {
            xpEarned += this.XP_VALUES.listening.focus_bonus;
        }

        // Update progress
        const updates = {
            exercisesCompleted: listeningProgress.exercisesCompleted + 1,
            comprehensionScore: Math.max(listeningProgress.comprehensionScore, comprehensionScore),
            totalListeningTime: listeningProgress.totalListeningTime + listeningTime
        };

        this.updateSkillProgress('listening', updates, xpEarned);

        return { xpEarned, updates };
    },

    /**
     * Update skill progress in storage
     */
    updateSkillProgress(skill, updates, xpEarned) {
        Storage.updateProgress(skill, updates);
        
        // Update total XP
        const currentProgress = Storage.getProgress();
        currentProgress.overall.totalXP += xpEarned;
        Storage.set(Storage.KEYS.PROGRESS, currentProgress);

        // Check for achievements
        const newAchievements = Storage.checkAchievements(currentProgress);
        
        // Trigger events
        this.triggerProgressUpdate(skill, updates, xpEarned);
        
        if (newAchievements.length > 0) {
            newAchievements.forEach(achievement => {
                this.triggerAchievementEarned(achievement);
            });
        }

        // Update display (but avoid infinite recursion)
        // this.updateProgressDisplay(); // Removed to prevent infinite loop
    },

    /**
     * Calculate level based on XP
     */
    calculateLevel(xp) {
        // Level calculation: Each level requires more XP
        // Level 1: 0-500 XP
        // Level 2: 500-1500 XP
        // Level 3: 1500-3000 XP
        // etc.
        
        let level = 1;
        let requiredXP = 500;
        let totalXP = 0;
        
        while (xp >= totalXP + requiredXP) {
            totalXP += requiredXP;
            level++;
            requiredXP += 500; // Each level requires 500 more XP than the previous
        }
        
        return {
            level,
            currentXP: xp - totalXP,
            requiredXP,
            progressToNext: ((xp - totalXP) / requiredXP) * 100
        };
    },

    /**
     * Get current level information
     */
    getCurrentLevel() {
        const progress = Storage.getProgress();
        return this.calculateLevel(progress.overall.totalXP);
    },

    /**
     * Get skill-specific statistics
     */
    getSkillStatistics(skill) {
        const progress = Storage.getProgress();
        const skillProgress = progress[skill];
        
        const stats = {
            level: skillProgress.currentLevel,
            lastActivity: skillProgress.lastActivity,
            totalTime: 0,
            totalSessions: 0,
            averageScore: 0
        };

        switch (skill) {
            case 'speaking':
                stats.totalTime = skillProgress.totalPracticeTime;
                stats.totalSessions = skillProgress.sessionsCompleted;
                stats.maxDuration = skillProgress.maxDuration;
                stats.averageScore = skillProgress.pronunciationScore;
                break;
            case 'writing':
                stats.totalSessions = skillProgress.exercisesCompleted;
                stats.totalWords = skillProgress.totalWordsWritten;
                stats.maxWordCount = skillProgress.maxWordCount;
                stats.averageScore = skillProgress.grammarScore;
                break;
            case 'reading':
                stats.totalSessions = skillProgress.textsRead;
                stats.averageTime = skillProgress.averageReadingTime;
                stats.averageScore = skillProgress.comprehensionScore;
                break;
            case 'listening':
                stats.totalTime = skillProgress.totalListeningTime;
                stats.totalSessions = skillProgress.exercisesCompleted;
                stats.averageScore = skillProgress.comprehensionScore;
                break;
        }

        return stats;
    },

    /**
     * Get NCLC 5 readiness assessment
     */
    getNCLC5Readiness() {
        const progress = Storage.getProgress();
        
        const criteria = {
            speaking: {
                target: 60, // 1 minute
                current: progress.speaking.maxDuration,
                met: progress.speaking.maxDuration >= 60
            },
            writing: {
                target: 170, // 170 words
                current: progress.writing.maxWordCount,
                met: progress.writing.maxWordCount >= 170
            },
            reading: {
                target: 80, // 80% comprehension
                current: progress.reading.comprehensionScore,
                met: progress.reading.comprehensionScore >= 80
            },
            listening: {
                target: 80, // 80% comprehension
                current: progress.listening.comprehensionScore,
                met: progress.listening.comprehensionScore >= 80
            }
        };

        const metCriteria = Object.values(criteria).filter(c => c.met).length;
        const totalCriteria = Object.keys(criteria).length;
        const readinessPercentage = (metCriteria / totalCriteria) * 100;

        return {
            criteria,
            readinessPercentage,
            isReady: metCriteria === totalCriteria
        };
    },

    /**
     * Trigger progress update event
     */
    triggerProgressUpdate(skill, updates, xpEarned) {
        const event = new CustomEvent('progressUpdated', {
            detail: {
                skill,
                updates,
                xpEarned,
                timestamp: new Date().toISOString()
            }
        });
        document.dispatchEvent(event);
    },

    /**
     * Trigger achievement earned event
     */
    triggerAchievementEarned(achievement) {
        const event = new CustomEvent('achievementEarned', {
            detail: achievement
        });
        document.dispatchEvent(event);
    },

    /**
     * Handle progress update event
     */
    handleProgressUpdate(detail) {
        // Show XP gained notification
        this.showXPNotification(detail.xpEarned);
        
        // Update level if changed
        const currentLevel = this.getCurrentLevel();
        const previousLevel = this.calculateLevel(
            Storage.getProgress().overall.totalXP - detail.xpEarned
        );
        
        if (currentLevel.level > previousLevel.level) {
            this.showLevelUpNotification(currentLevel.level);
        }
    },

    /**
     * Show XP gained notification
     */
    showXPNotification(xpGained) {
        const notification = Utils.createElement('div', {
            className: 'xp-notification',
            style: `
                position: fixed;
                top: 100px;
                right: 20px;
                background: linear-gradient(135deg, #10b981, #f59e0b);
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                font-weight: 600;
                z-index: 1000;
                animation: slideInRight 0.3s ease-out;
            `
        }, `+${xpGained} XP`);

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    },

    /**
     * Show level up notification
     */
    showLevelUpNotification(newLevel) {
        Utils.showMessage(`Félicitations! Vous avez atteint le niveau ${newLevel}!`, 'success');
    },

    /**
     * Show achievement notification
     */
    showAchievementNotification(achievement) {
        const notification = Utils.createElement('div', {
            className: 'achievement-notification',
            style: `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 30px;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                text-align: center;
                z-index: 1001;
                max-width: 400px;
                animation: bounceIn 0.5s ease-out;
            `
        }, `
            <div style="font-size: 3rem; margin-bottom: 16px;">${achievement.icon}</div>
            <h3 style="color: #1e40af; margin-bottom: 8px;">Réalisation Débloquée!</h3>
            <h4 style="margin-bottom: 8px;">${achievement.title}</h4>
            <p style="color: #6b7280; margin-bottom: 16px;">${achievement.description}</p>
            <div style="background: #f3f4f6; padding: 8px 16px; border-radius: 6px; display: inline-block;">
                +${achievement.xp} XP
            </div>
        `);

        // Create overlay
        const overlay = Utils.createElement('div', {
            className: 'achievement-overlay',
            style: `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                z-index: 1000;
            `
        });

        document.body.appendChild(overlay);
        document.body.appendChild(notification);

        // Close on click
        const closeNotification = () => {
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            if (notification.parentNode) notification.parentNode.removeChild(notification);
        };

        overlay.addEventListener('click', closeNotification);
        setTimeout(closeNotification, 5000);
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Progress;
} else {
    window.Progress = Progress;
}