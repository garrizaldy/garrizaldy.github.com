/**
 * Achievements Module for French Learning Game
 * Handles achievement display, notifications, and badge management
 */

const Achievements = {
    // DOM elements
    elements: {},
    
    // Achievement categories for organization
    categories: {
        milestones: 'Étapes importantes',
        consistency: 'Régularité',
        mastery: 'Maîtrise',
        exploration: 'Exploration'
    },

    /**
     * Initialize achievements module
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.displayAchievements();
        this.checkForNewAchievements();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            achievementsContainer: Utils.$('#achievements-container')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Listen for achievement earned events
        document.addEventListener('achievementEarned', (e) => {
            this.handleAchievementEarned(e.detail);
        });

        // Listen for progress updates to check achievements
        document.addEventListener('progressUpdated', (e) => {
            this.checkAchievementsAfterProgress();
        });
    },

    /**
     * Display all achievements in the dashboard
     */
    displayAchievements() {
        if (!this.elements.achievementsContainer) return;

        const achievementsData = Storage.getAchievements();
        if (!achievementsData) return;

        const { earned, available } = achievementsData;
        
        // Clear container
        this.elements.achievementsContainer.innerHTML = '';

        // Group achievements by category
        const groupedAchievements = this.groupAchievementsByCategory(available);

        // Display each category
        Object.keys(groupedAchievements).forEach(category => {
            const categorySection = this.createCategorySection(
                category, 
                groupedAchievements[category], 
                earned
            );
            this.elements.achievementsContainer.appendChild(categorySection);
        });

        // Add achievement stats
        this.addAchievementStats(earned, available);
    },

    /**
     * Group achievements by category
     */
    groupAchievementsByCategory(achievements) {
        const grouped = {
            milestones: [],
            consistency: [],
            mastery: [],
            exploration: []
        };

        achievements.forEach(achievement => {
            const category = this.categorizeAchievement(achievement);
            if (grouped[category]) {
                grouped[category].push(achievement);
            }
        });

        return grouped;
    },

    /**
     * Categorize achievement based on its properties
     */
    categorizeAchievement(achievement) {
        if (achievement.type === 'streak') {
            return 'consistency';
        } else if (achievement.type === 'speaking_duration' && achievement.target >= 60) {
            return 'mastery';
        } else if (achievement.type === 'writing_words' && achievement.target >= 170) {
            return 'mastery';
        } else if (achievement.type === 'sessions' && achievement.target >= 20) {
            return 'exploration';
        } else {
            return 'milestones';
        }
    },

    /**
     * Create category section HTML
     */
    createCategorySection(categoryKey, achievements, earnedIds) {
        const categoryTitle = this.categories[categoryKey];
        
        const section = Utils.createElement('div', {
            className: 'achievement-category'
        });

        const title = Utils.createElement('h4', {
            className: 'category-title',
            style: 'margin-bottom: 12px; color: #1e40af; font-size: 16px;'
        }, categoryTitle);

        const grid = Utils.createElement('div', {
            className: 'category-achievements',
            style: 'display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 24px;'
        });

        achievements.forEach(achievement => {
            const isEarned = earnedIds.includes(achievement.id);
            const badge = this.createAchievementBadge(achievement, isEarned);
            grid.appendChild(badge);
        });

        section.appendChild(title);
        section.appendChild(grid);

        return section;
    },

    /**
     * Create individual achievement badge
     */
    createAchievementBadge(achievement, isEarned) {
        const badge = Utils.createElement('div', {
            className: `achievement-badge ${isEarned ? 'earned' : ''}`,
            'data-achievement-id': achievement.id,
            title: achievement.description
        });

        const icon = Utils.createElement('div', {
            className: 'achievement-icon'
        }, achievement.icon);

        const title = Utils.createElement('div', {
            className: 'achievement-title'
        }, achievement.title);

        const description = Utils.createElement('div', {
            className: 'achievement-description'
        }, achievement.description);

        const xpBadge = Utils.createElement('div', {
            className: 'achievement-xp',
            style: `
                background: ${isEarned ? '#10b981' : '#6b7280'};
                color: white;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 600;
                margin-top: 8px;
                text-align: center;
            `
        }, `${achievement.xp} XP`);

        // Add progress indicator for unearned achievements
        if (!isEarned) {
            const progress = this.calculateAchievementProgress(achievement);
            if (progress > 0) {
                const progressBar = this.createProgressBar(progress);
                badge.appendChild(progressBar);
            }
        }

        badge.appendChild(icon);
        badge.appendChild(title);
        badge.appendChild(description);
        badge.appendChild(xpBadge);

        // Add click handler for more details
        Utils.addEvent(badge, 'click', () => {
            this.showAchievementDetails(achievement, isEarned);
        });

        return badge;
    },

    /**
     * Calculate progress toward unearned achievement
     */
    calculateAchievementProgress(achievement) {
        const progress = Storage.getProgress();
        if (!progress) return 0;

        switch (achievement.type) {
            case 'speaking_duration':
                return Math.min((progress.speaking.maxDuration / achievement.target) * 100, 100);
            case 'writing_words':
                return Math.min((progress.writing.maxWordCount / achievement.target) * 100, 100);
            case 'streak':
                return Math.min((progress.overall.currentStreak / achievement.target) * 100, 100);
            case 'total_xp':
                return Math.min((progress.overall.totalXP / achievement.target) * 100, 100);
            case 'sessions':
                const totalSessions = progress.speaking.sessionsCompleted + 
                                    progress.writing.exercisesCompleted + 
                                    progress.reading.textsRead + 
                                    progress.listening.exercisesCompleted;
                return Math.min((totalSessions / achievement.target) * 100, 100);
            default:
                return 0;
        }
    },

    /**
     * Create progress bar for achievement
     */
    createProgressBar(percentage) {
        const progressContainer = Utils.createElement('div', {
            className: 'achievement-progress',
            style: `
                width: 100%;
                height: 4px;
                background: #e5e7eb;
                border-radius: 2px;
                margin-top: 8px;
                overflow: hidden;
            `
        });

        const progressFill = Utils.createElement('div', {
            className: 'achievement-progress-fill',
            style: `
                width: ${percentage}%;
                height: 100%;
                background: linear-gradient(90deg, #3b82f6, #10b981);
                transition: width 0.3s ease;
            `
        });

        progressContainer.appendChild(progressFill);
        return progressContainer;
    },

    /**
     * Show detailed achievement information
     */
    showAchievementDetails(achievement, isEarned) {
        const progress = this.calculateAchievementProgress(achievement);
        
        let statusMessage = '';
        if (isEarned) {
            statusMessage = '🎉 Réalisation débloquée!';
        } else if (progress > 0) {
            statusMessage = `📈 Progression: ${Math.round(progress)}%`;
        } else {
            statusMessage = '🔒 Non débloquée';
        }

        const detailsHTML = `
            <div class="achievement-details-modal" style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 24px;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                z-index: 1001;
                max-width: 400px;
                width: 90%;
            ">
                <div style="text-align: center;">
                    <div style="font-size: 3rem; margin-bottom: 16px;">${achievement.icon}</div>
                    <h3 style="color: #1e40af; margin-bottom: 8px;">${achievement.title}</h3>
                    <p style="color: #6b7280; margin-bottom: 16px;">${achievement.description}</p>
                    <div style="font-weight: 600; margin-bottom: 16px; color: ${isEarned ? '#10b981' : '#f59e0b'};">
                        ${statusMessage}
                    </div>
                    <div style="background: #f3f4f6; padding: 8px 16px; border-radius: 6px; display: inline-block; margin-bottom: 16px;">
                        Récompense: ${achievement.xp} XP
                    </div>
                    ${!isEarned && progress > 0 ? `
                        <div style="margin-bottom: 16px;">
                            <div style="background: #e5e7eb; height: 8px; border-radius: 4px; overflow: hidden;">
                                <div style="width: ${progress}%; height: 100%; background: linear-gradient(90deg, #3b82f6, #10b981);"></div>
                            </div>
                        </div>
                    ` : ''}
                    <button onclick="Achievements.closeDetails()" style="
                        background: #1e40af;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 6px;
                        cursor: pointer;
                    ">Fermer</button>
                </div>
            </div>
        `;

        // Create overlay
        const overlay = Utils.createElement('div', {
            className: 'achievement-details-overlay',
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

        overlay.innerHTML = detailsHTML;
        document.body.appendChild(overlay);

        // Close on overlay click
        Utils.addEvent(overlay, 'click', (e) => {
            if (e.target === overlay) {
                this.closeDetails();
            }
        });
    },

    /**
     * Close achievement details modal
     */
    closeDetails() {
        const overlay = Utils.$('.achievement-details-overlay');
        if (overlay) {
            overlay.remove();
        }
    },

    /**
     * Add achievement statistics
     */
    addAchievementStats(earned, available) {
        const statsContainer = Utils.createElement('div', {
            className: 'achievement-stats',
            style: `
                margin-top: 24px;
                padding: 16px;
                background: #f8fafc;
                border-radius: 8px;
                border: 1px solid #e2e8f0;
            `
        });

        const totalEarned = earned.length;
        const totalAvailable = available.length;
        const percentage = totalAvailable > 0 ? Math.round((totalEarned / totalAvailable) * 100) : 0;

        const totalXPEarned = earned.reduce((total, achievementId) => {
            const achievement = available.find(a => a.id === achievementId);
            return total + (achievement ? achievement.xp : 0);
        }, 0);

        statsContainer.innerHTML = `
            <h4 style="margin-bottom: 12px; color: #1e40af;">Statistiques des réalisations</h4>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px;">
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: #10b981;">${totalEarned}</div>
                    <div style="font-size: 12px; color: #6b7280;">Débloquées</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: #3b82f6;">${percentage}%</div>
                    <div style="font-size: 12px; color: #6b7280;">Progression</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: #f59e0b;">${Utils.formatNumber(totalXPEarned)}</div>
                    <div style="font-size: 12px; color: #6b7280;">XP gagnés</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 24px; font-weight: 700; color: #6b7280;">${totalAvailable - totalEarned}</div>
                    <div style="font-size: 12px; color: #6b7280;">Restantes</div>
                </div>
            </div>
        `;

        this.elements.achievementsContainer.appendChild(statsContainer);
    },

    /**
     * Handle achievement earned event
     */
    handleAchievementEarned(achievement) {
        // Update display immediately
        this.displayAchievements();
        
        // Show celebration animation
        this.celebrateAchievement(achievement);
        
        // Update badge in real-time if visible
        this.updateAchievementBadge(achievement.id, true);
    },

    /**
     * Update specific achievement badge
     */
    updateAchievementBadge(achievementId, isEarned) {
        const badge = Utils.$(`[data-achievement-id="${achievementId}"]`);
        if (badge) {
            if (isEarned) {
                badge.classList.add('earned');
                
                // Remove progress bar if exists
                const progressBar = badge.querySelector('.achievement-progress');
                if (progressBar) {
                    progressBar.remove();
                }
                
                // Update XP badge color
                const xpBadge = badge.querySelector('.achievement-xp');
                if (xpBadge) {
                    xpBadge.style.background = '#10b981';
                }
                
                // Add celebration effect
                Utils.animateElement(badge, 'earned-animation', 2000);
            }
        }
    },

    /**
     * Celebrate achievement with animation
     */
    celebrateAchievement(achievement) {
        // Create celebration overlay
        const celebration = Utils.createElement('div', {
            className: 'achievement-celebration',
            style: `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: 9999;
            `
        });

        // Add confetti effect
        for (let i = 0; i < 50; i++) {
            const confetti = Utils.createElement('div', {
                className: 'confetti',
                style: `
                    position: absolute;
                    width: 10px;
                    height: 10px;
                    background: ${this.getRandomColor()};
                    top: -10px;
                    left: ${Math.random() * 100}%;
                    animation: confetti-fall ${2 + Math.random() * 3}s linear;
                `
            });
            celebration.appendChild(confetti);
        }

        document.body.appendChild(celebration);

        // Remove after animation
        setTimeout(() => {
            if (celebration.parentNode) {
                celebration.parentNode.removeChild(celebration);
            }
        }, 5000);
    },

    /**
     * Get random confetti color
     */
    getRandomColor() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6c5ce7'];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    /**
     * Check for new achievements after progress update
     */
    checkAchievementsAfterProgress() {
        setTimeout(() => {
            this.checkForNewAchievements();
        }, 1000); // Delay to ensure progress is fully updated
    },

    /**
     * Check for new achievements
     */
    checkForNewAchievements() {
        const progress = Storage.getProgress();
        if (!progress) return;

        const newAchievements = Storage.checkAchievements(progress);
        
        if (newAchievements.length > 0) {
            // Update display for each new achievement
            newAchievements.forEach(achievement => {
                this.handleAchievementEarned(achievement);
            });
        }
    },

    /**
     * Get achievement completion percentage
     */
    getCompletionPercentage() {
        const achievementsData = Storage.getAchievements();
        if (!achievementsData) return 0;

        const { earned, available } = achievementsData;
        return available.length > 0 ? Math.round((earned.length / available.length) * 100) : 0;
    },

    /**
     * Get achievements by category
     */
    getAchievementsByCategory(category) {
        const achievementsData = Storage.getAchievements();
        if (!achievementsData) return [];

        return achievementsData.available.filter(achievement => 
            this.categorizeAchievement(achievement) === category
        );
    },

    /**
     * Get recently earned achievements
     */
    getRecentlyEarned(days = 7) {
        // This would require storing timestamp when achievements were earned
        // For now, return the last few earned achievements
        const achievementsData = Storage.getAchievements();
        if (!achievementsData) return [];

        return achievementsData.earned.slice(-5); // Last 5 earned
    }
};

// Add CSS for animations
const achievementStyles = `
    @keyframes earned-animation {
        0% { transform: scale(1); }
        25% { transform: scale(1.1) rotate(5deg); }
        50% { transform: scale(1.05) rotate(-5deg); }
        75% { transform: scale(1.1) rotate(3deg); }
        100% { transform: scale(1) rotate(0deg); }
    }

    @keyframes confetti-fall {
        0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
        }
        100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }

    .achievement-badge {
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .achievement-badge:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .achievement-badge.earned {
        position: relative;
        overflow: hidden;
    }

    .achievement-badge.earned::before {
        content: '';
        position: absolute;
        top: -2px;
        left: -2px;
        right: -2px;
        bottom: -2px;
        background: linear-gradient(45deg, #10b981, #3b82f6, #f59e0b, #ef4444);
        border-radius: inherit;
        z-index: -1;
        animation: rainbow-border 3s linear infinite;
    }

    @keyframes rainbow-border {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;

// Inject styles
const styleSheet = document.createElement('style');
styleSheet.textContent = achievementStyles;
document.head.appendChild(styleSheet);

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Achievements;
} else {
    window.Achievements = Achievements;
}