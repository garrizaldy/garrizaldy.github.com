/**
 * Local Storage Management for French Learning Game
 * Handles user progress, settings, and game state persistence
 */

const Storage = {
    // Storage keys
    KEYS: {
        USER_PROFILE: 'french_game_user_profile',
        PROGRESS: 'french_game_progress',
        ACHIEVEMENTS: 'french_game_achievements',
        SETTINGS: 'french_game_settings',
        SESSION_DATA: 'french_game_session',
        SPEAKING_RECORDS: 'french_game_speaking_records',
        WRITING_SUBMISSIONS: 'french_game_writing_submissions'
    },

    /**
     * Initialize storage with default values
     */
    init() {
        this.setDefaults();
        this.clearExpiredSessions();
    },

    /**
     * Set default values if they don't exist
     */
    setDefaults() {
        if (!this.get(this.KEYS.USER_PROFILE)) {
            this.set(this.KEYS.USER_PROFILE, {
                name: '',
                email: '',
                level: 'beginner',
                targetDate: null,
                createdAt: new Date().toISOString()
            });
        }

        if (!this.get(this.KEYS.PROGRESS)) {
            this.set(this.KEYS.PROGRESS, {
                speaking: {
                    currentLevel: 1,
                    maxDuration: 0, // seconds
                    sessionsCompleted: 0,
                    totalPracticeTime: 0,
                    pronunciationScore: 0,
                    lastActivity: null
                },
                writing: {
                    currentLevel: 1,
                    maxWordCount: 0,
                    exercisesCompleted: 0,
                    totalWordsWritten: 0,
                    grammarScore: 0,
                    lastActivity: null
                },
                reading: {
                    currentLevel: 1,
                    textsRead: 0,
                    comprehensionScore: 0,
                    averageReadingTime: 0,
                    lastActivity: null
                },
                listening: {
                    currentLevel: 1,
                    exercisesCompleted: 0,
                    comprehensionScore: 0,
                    totalListeningTime: 0,
                    lastActivity: null
                },
                overall: {
                    totalXP: 0,
                    currentStreak: 0,
                    longestStreak: 0,
                    lastLoginDate: null,
                    nclc5Progress: 0 // Percentage toward NCLC 5
                }
            });
        }

        if (!this.get(this.KEYS.ACHIEVEMENTS)) {
            this.set(this.KEYS.ACHIEVEMENTS, {
                earned: [],
                available: this.getAvailableAchievements()
            });
        }

        if (!this.get(this.KEYS.SETTINGS)) {
            this.set(this.KEYS.SETTINGS, {
                language: 'fr-CA',
                audioVolume: 0.8,
                speechRate: 0.8,
                notifications: true,
                autoAdvance: false,
                theme: 'light',
                accessibilityMode: false
            });
        }
    },

    /**
     * Generic storage methods
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify({
                data: value,
                timestamp: new Date().toISOString()
            }));
            return true;
        } catch (error) {
            console.error('Storage set error:', error);
            return false;
        }
    },

    get(key) {
        try {
            const item = localStorage.getItem(key);
            if (!item) return null;
            
            const parsed = JSON.parse(item);
            return parsed.data;
        } catch (error) {
            console.error('Storage get error:', error);
            return null;
        }
    },

    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    },

    clear() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Storage clear error:', error);
            return false;
        }
    },

    /**
     * User profile methods
     */
    getUserProfile() {
        return this.get(this.KEYS.USER_PROFILE);
    },

    updateUserProfile(updates) {
        const current = this.getUserProfile();
        const updated = { ...current, ...updates };
        return this.set(this.KEYS.USER_PROFILE, updated);
    },

    /**
     * Progress tracking methods
     */
    getProgress() {
        return this.get(this.KEYS.PROGRESS);
    },

    updateProgress(skill, updates) {
        const progress = this.getProgress();
        if (progress && progress[skill]) {
            progress[skill] = { ...progress[skill], ...updates };
            progress[skill].lastActivity = new Date().toISOString();
            
            // Update overall progress
            this.updateOverallProgress(progress);
            
            return this.set(this.KEYS.PROGRESS, progress);
        }
        return false;
    },

    updateOverallProgress(progress) {
        const now = new Date().toISOString();
        const today = new Date().toDateString();
        const lastLogin = progress.overall.lastLoginDate;
        
        // Update login streak
        if (lastLogin) {
            const lastLoginDate = new Date(lastLogin).toDateString();
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toDateString();
            
            if (lastLoginDate === today) {
                // Same day, don't change streak
            } else if (lastLoginDate === yesterdayStr) {
                // Consecutive day
                progress.overall.currentStreak += 1;
                progress.overall.longestStreak = Math.max(
                    progress.overall.longestStreak,
                    progress.overall.currentStreak
                );
            } else {
                // Streak broken
                progress.overall.currentStreak = 1;
            }
        } else {
            progress.overall.currentStreak = 1;
        }
        
        progress.overall.lastLoginDate = now;
        
        // Calculate NCLC 5 progress
        progress.overall.nclc5Progress = this.calculateNCLC5Progress(progress);
    },

    calculateNCLC5Progress(progress) {
        const speakingProgress = Math.min(progress.speaking.maxDuration / 60, 1) * 25; // 25% for 1-minute speaking
        const writingProgress = Math.min(progress.writing.maxWordCount / 170, 1) * 25; // 25% for 170 words
        const readingProgress = Math.min(progress.reading.comprehensionScore / 80, 1) * 25; // 25% for 80% comprehension
        const listeningProgress = Math.min(progress.listening.comprehensionScore / 80, 1) * 25; // 25% for 80% comprehension
        
        return Math.round(speakingProgress + writingProgress + readingProgress + listeningProgress);
    },

    /**
     * Achievement methods
     */
    getAchievements() {
        return this.get(this.KEYS.ACHIEVEMENTS);
    },

    earnAchievement(achievementId) {
        const achievements = this.getAchievements();
        if (achievements && !achievements.earned.includes(achievementId)) {
            achievements.earned.push(achievementId);
            return this.set(this.KEYS.ACHIEVEMENTS, achievements);
        }
        return false;
    },

    checkAchievements(progress) {
        const achievements = this.getAchievements();
        const newAchievements = [];
        
        achievements.available.forEach(achievement => {
            if (!achievements.earned.includes(achievement.id) && 
                this.meetsAchievementCriteria(achievement, progress)) {
                this.earnAchievement(achievement.id);
                newAchievements.push(achievement);
            }
        });
        
        return newAchievements;
    },

    meetsAchievementCriteria(achievement, progress) {
        switch (achievement.type) {
            case 'speaking_duration':
                return progress.speaking.maxDuration >= achievement.target;
            case 'writing_words':
                return progress.writing.maxWordCount >= achievement.target;
            case 'streak':
                return progress.overall.currentStreak >= achievement.target;
            case 'total_xp':
                return progress.overall.totalXP >= achievement.target;
            case 'sessions':
                return (progress.speaking.sessionsCompleted + 
                       progress.writing.exercisesCompleted + 
                       progress.reading.textsRead + 
                       progress.listening.exercisesCompleted) >= achievement.target;
            default:
                return false;
        }
    },

    getAvailableAchievements() {
        return [
            {
                id: 'first_words',
                title: 'Premiers Mots',
                description: 'Écrire votre premier texte',
                type: 'writing_words',
                target: 1,
                icon: '✍️',
                xp: 100
            },
            {
                id: 'first_speech',
                title: 'Première Parole',
                description: 'Enregistrer votre première minute de parole',
                type: 'speaking_duration',
                target: 15,
                icon: '🗣️',
                xp: 100
            },
            {
                id: 'week_streak',
                title: 'Une Semaine',
                description: 'Maintenir une séquence de 7 jours',
                type: 'streak',
                target: 7,
                icon: '🔥',
                xp: 500
            },
            {
                id: 'writing_goal',
                title: 'Objectif Écriture',
                description: 'Écrire 170 mots dans un exercice',
                type: 'writing_words',
                target: 170,
                icon: '🎯',
                xp: 1000
            },
            {
                id: 'speaking_goal',
                title: 'Objectif Parole',
                description: 'Parler pendant une minute complète',
                type: 'speaking_duration',
                target: 60,
                icon: '🎤',
                xp: 1000
            },
            {
                id: 'dedicated_learner',
                title: 'Apprenant Dévoué',
                description: 'Compléter 50 exercices',
                type: 'sessions',
                target: 50,
                icon: '📚',
                xp: 2000
            }
        ];
    },

    /**
     * Settings methods
     */
    getSettings() {
        return this.get(this.KEYS.SETTINGS);
    },

    updateSettings(updates) {
        const current = this.getSettings();
        const updated = { ...current, ...updates };
        return this.set(this.KEYS.SETTINGS, updated);
    },

    /**
     * Session data methods
     */
    setSessionData(data) {
        const sessionData = {
            ...data,
            timestamp: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        };
        return this.set(this.KEYS.SESSION_DATA, sessionData);
    },

    getSessionData() {
        return this.get(this.KEYS.SESSION_DATA);
    },

    clearExpiredSessions() {
        const sessionData = this.getSessionData();
        if (sessionData && sessionData.expiresAt) {
            const expirationDate = new Date(sessionData.expiresAt);
            if (new Date() > expirationDate) {
                this.remove(this.KEYS.SESSION_DATA);
            }
        }
    },

    /**
     * Speaking records methods
     */
    saveSpeakingRecord(record) {
        const records = this.get(this.KEYS.SPEAKING_RECORDS) || [];
        records.push({
            ...record,
            id: Utils.generateId('speech'),
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 100 records
        if (records.length > 100) {
            records.splice(0, records.length - 100);
        }
        
        return this.set(this.KEYS.SPEAKING_RECORDS, records);
    },

    getSpeakingRecords() {
        return this.get(this.KEYS.SPEAKING_RECORDS) || [];
    },

    /**
     * Writing submissions methods
     */
    saveWritingSubmission(submission) {
        const submissions = this.get(this.KEYS.WRITING_SUBMISSIONS) || [];
        submissions.push({
            ...submission,
            id: Utils.generateId('writing'),
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 100 submissions
        if (submissions.length > 100) {
            submissions.splice(0, submissions.length - 100);
        }
        
        return this.set(this.KEYS.WRITING_SUBMISSIONS, submissions);
    },

    getWritingSubmissions() {
        return this.get(this.KEYS.WRITING_SUBMISSIONS) || [];
    },

    /**
     * Export data for backup
     */
    exportData() {
        const data = {};
        Object.values(this.KEYS).forEach(key => {
            data[key] = this.get(key);
        });
        return data;
    },

    /**
     * Import data from backup
     */
    importData(data) {
        try {
            Object.keys(data).forEach(key => {
                if (Object.values(this.KEYS).includes(key)) {
                    this.set(key, data[key]);
                }
            });
            return true;
        } catch (error) {
            console.error('Import data error:', error);
            return false;
        }
    },

    /**
     * Get storage usage information
     */
    getStorageInfo() {
        try {
            let totalSize = 0;
            Object.values(this.KEYS).forEach(key => {
                const item = localStorage.getItem(key);
                if (item) {
                    totalSize += item.length;
                }
            });
            
            return {
                totalSize,
                itemCount: Object.keys(this.KEYS).length,
                maxSize: 5 * 1024 * 1024 // 5MB typical limit
            };
        } catch (error) {
            console.error('Storage info error:', error);
            return null;
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
} else {
    window.Storage = Storage;
}