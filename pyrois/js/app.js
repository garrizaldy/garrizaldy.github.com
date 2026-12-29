/**
 * Main Application Controller for French Learning Game
 * Initializes and coordinates all modules
 */

const App = {
    // Application state
    initialized: false,
    modules: {},
    
    /**
     * Initialize the entire application
     */
    async init() {
        try {
            Utils.showLoading();
            
            // Initialize storage first
            await this.initializeStorage();
            
            // Initialize core modules
            await this.initializeModules();
            
            // Setup application-wide event listeners
            this.bindGlobalEvents();
            
            // Initialize theme toggle synced with main portfolio
            this.initThemeToggle();

            // Initialize local data backup/restore controls and latest assessment summary
            this.initDashboardExtras();

            // Register offline PWA service worker (zero-server caching)
            this.registerServiceWorker();
            
            // Initialize navigation from URL
            Navigation.initFromURL();
            
            // Check browser compatibility
            this.checkCompatibility();
            
            // Mark as initialized
            this.initialized = true;
            
            // Hide loading screen
            Utils.hideLoading();
            
            // Show welcome message for new users
            this.showWelcomeMessage();
            
            console.log('🎉 French Learning Game initialized successfully!');
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            Utils.hideLoading();
            Utils.showMessage('Erreur lors de l\'initialisation de l\'application. Veuillez recharger la page.', 'error');
        }
    },

    /**
     * Initialize storage and check for existing data
     */
    async initializeStorage() {
        Storage.init();
        
        // Check if this is a first-time user
        const userProfile = Storage.getUserProfile();
        if (!userProfile || !userProfile.createdAt) {
            this.isFirstTimeUser = true;
        }
    },

    /**
     * Initialize all game modules
     */
    async initializeModules() {
        const moduleInitPromises = [];
        
        // Initialize Progress module first (other modules depend on it)
        Progress.init();
        this.modules.progress = Progress;
        
        // Initialize Navigation
        Navigation.init();
        this.modules.navigation = Navigation;
        
        // Initialize game modules
        const gameModules = [
            { name: 'speaking', module: Speaking },
            { name: 'writing', module: Writing },
            { name: 'reading', module: Reading },
            { name: 'listening', module: Listening }
        ];
        
        gameModules.forEach(({ name, module }) => {
            moduleInitPromises.push(
                this.initializeGameModule(name, module)
            );
        });
        
        // Wait for all game modules to initialize
        await Promise.all(moduleInitPromises);
        
        // Initialize Achievements last (depends on other modules)
        Achievements.init();
        this.modules.achievements = Achievements;
    },

    /**
     * Initialize individual game module with error handling
     */
    async initializeGameModule(name, module) {
        try {
            if (module && typeof module.init === 'function') {
                await module.init();
                this.modules[name] = module;
                console.log(`✅ ${name} module initialized`);
            }
        } catch (error) {
            console.error(`❌ Failed to initialize ${name} module:`, error);
            Utils.showMessage(`Le module ${name} n'a pas pu être initialisé.`, 'warning');
        }
    },

    /**
     * Bind global application events
     */
    bindGlobalEvents() {
        // Handle window resize
        Utils.addEvent(window, 'resize', 
            Utils.throttle(() => this.handleResize(), 250)
        );
        
        // Handle visibility change (user switches tabs)
        Utils.addEvent(document, 'visibilitychange', () => {
            this.handleVisibilityChange();
        });
        
        // Handle before unload (save data before leaving)
        Utils.addEvent(window, 'beforeunload', () => {
            this.handleBeforeUnload();
        });
        
        // Handle online/offline status
        Utils.addEvent(window, 'online', () => {
            Utils.showMessage('Connexion rétablie', 'success');
        });
        
        Utils.addEvent(window, 'offline', () => {
            Utils.showMessage('Pas de connexion internet', 'warning');
        });
        
        // Global keyboard shortcuts
        Utils.addEvent(document, 'keydown', (e) => {
            this.handleGlobalKeyboard(e);
        });
        
        // Handle progress updates
        Utils.addEvent(document, 'progressUpdated', (e) => {
            this.handleProgressUpdate(e.detail);
        });
        
        // Handle achievement earned
        Utils.addEvent(document, 'achievementEarned', (e) => {
            this.handleAchievementEarned(e.detail);
        });
    },

    /**
     * Check browser compatibility and show warnings
     */
    checkCompatibility() {
        const compatibility = Navigation.checkBrowserCompatibility();
        const browserInfo = Utils.getBrowserInfo();
        
        // Log browser information for debugging
        console.log('Browser info:', browserInfo);
        
        // Check for required features
        const requiredFeatures = {
            localStorage: 'localStorage' in window,
            audioContext: 'AudioContext' in window || 'webkitAudioContext' in window,
            mediaDevices: 'mediaDevices' in navigator,
            speechSynthesis: 'speechSynthesis' in window
        };
        
        const missingFeatures = Object.keys(requiredFeatures)
            .filter(feature => !requiredFeatures[feature]);
        
        if (missingFeatures.length > 0) {
            console.warn('Missing browser features:', missingFeatures);
        }
        
        // Show mobile-specific tips
        if (browserInfo.isMobile) {
            this.showMobileTips();
        }
    },

    /**
     * Initialize light/dark theme toggle synced with garrizaldy.github.io
     */
    initThemeToggle() {
        const THEME_KEY = 'gs-theme';
        const root = document.documentElement;
        const toggle = Utils.$('#theme-toggle');
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);

        const getTheme = () => (root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
        const applyTheme = (theme, persist = false) => {
            root.setAttribute('data-theme', theme);
            if (toggle) {
                const nextLabel = theme === 'dark' ? tr('nav.themeLight') : tr('nav.themeDark');
                toggle.setAttribute('aria-label', nextLabel);
                toggle.setAttribute('aria-pressed', String(theme === 'dark'));
            }
            if (persist) {
                try {
                    localStorage.setItem(THEME_KEY, theme);
                } catch (_) {}
            }
        };

        applyTheme(getTheme(), false);

        if (toggle) {
            Utils.addEvent(toggle, 'click', () => {
                applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
            });
        }

        // Re-render dynamic dashboard elements when EN/FR language switches
        if (window.PyroisI18n) {
            window.PyroisI18n.onChange(() => {
                applyTheme(getTheme(), false);
                if (window.Progress && typeof window.Progress.updateProgressDisplay === 'function') {
                    window.Progress.updateProgressDisplay();
                }
                if (window.Navigation && typeof window.Navigation.updatePageTitle === 'function') {
                    window.Navigation.updatePageTitle(window.Navigation.currentModule || 'dashboard');
                }
                if (window.Achievements && typeof window.Achievements.displayAchievements === 'function') {
                    window.Achievements.displayAchievements();
                }
                if (window.Writing && typeof window.Writing.updateGoalIndicator === 'function') {
                    window.Writing.updateGoalIndicator();
                    window.Writing.updateSubmitButton();
                }
                this.renderLatestAssessmentBadge();
            });
        }
    },

    /**
     * Show welcome message for new users
     */
    showWelcomeMessage() {
        if (this.isFirstTimeUser) {
            const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
            const welcomeHTML = `
                <div class="welcome-banner">
                    <p class="welcome-banner-kicker" data-i18n="welcome.kicker">${tr('welcome.kicker')}</p>
                    <h2 data-i18n="welcome.title">${tr('welcome.title')}</h2>
                    <p data-i18n="welcome.body">${tr('welcome.body')}</p>
                    <div class="welcome-goals">
                        <span class="welcome-goal-pill" data-i18n="welcome.pill.speak">${tr('welcome.pill.speak')}</span>
                        <span class="welcome-goal-pill" data-i18n="welcome.pill.write">${tr('welcome.pill.write')}</span>
                        <span class="welcome-goal-pill" data-i18n="welcome.pill.read">${tr('welcome.pill.read')}</span>
                        <span class="welcome-goal-pill" data-i18n="welcome.pill.listen">${tr('welcome.pill.listen')}</span>
                    </div>
                    <button type="button" class="btn-action" data-i18n="welcome.cta" onclick="App.closeWelcome()">${tr('welcome.cta')}</button>
                </div>
            `;
            
            const main = Utils.$('.main');
            if (main) {
                const welcomeDiv = Utils.createElement('div', {
                    id: 'welcome-message',
                    className: 'welcome-message'
                });
                welcomeDiv.innerHTML = welcomeHTML;
                main.insertBefore(welcomeDiv, main.firstChild);
            }
        }
    },

    /**
     * Close welcome message
     */
    closeWelcome() {
        const welcome = Utils.$('#welcome-message');
        if (welcome) {
            welcome.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (welcome.parentNode) {
                    welcome.parentNode.removeChild(welcome);
                }
            }, 300);
        }
        
        // Mark user as no longer first-time
        Storage.updateUserProfile({ hasSeenWelcome: true });
    },

    /**
     * Show mobile-specific tips
     */
    showMobileTips() {
        setTimeout(() => {
            Utils.showMessage(
                'Conseil mobile: Utilisez des écouteurs pour une meilleure expérience audio.', 
                'info'
            );
        }, 2000);
    },

    /**
     * Handle window resize
     */
    handleResize() {
        // Update any size-dependent layouts
        const browserInfo = Utils.getBrowserInfo();
        
        // Handle mobile orientation changes
        if (browserInfo.isMobile) {
            // Small delay to handle orientation change
            setTimeout(() => {
                this.adjustMobileLayout();
            }, 100);
        }
    },

    /**
     * Adjust layout for mobile devices
     */
    adjustMobileLayout() {
        const viewport = {
            width: window.innerWidth,
            height: window.innerHeight
        };
        
        // Adjust audio controls for landscape mode on mobile
        if (viewport.width > viewport.height && viewport.height < 500) {
            document.body.classList.add('landscape-mobile');
        } else {
            document.body.classList.remove('landscape-mobile');
        }
    },

    /**
     * Handle visibility change (tab switching)
     */
    handleVisibilityChange() {
        if (document.hidden) {
            // Page is hidden - pause audio, save progress
            this.handlePageHidden();
        } else {
            // Page is visible - resume if needed
            this.handlePageVisible();
        }
    },

    /**
     * Handle page being hidden
     */
    handlePageHidden() {
        // Pause any playing audio
        const audioElements = Utils.$$('audio');
        audioElements.forEach(audio => {
            if (!audio.paused) {
                audio.pause();
                audio.dataset.wasPaused = 'false';
            }
        });
        
        // Stop speech synthesis
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
        }
        
        // Save current state
        this.saveCurrentState();
    },

    /**
     * Handle page becoming visible
     */
    handlePageVisible() {
        // Resume audio if it was playing
        const audioElements = Utils.$$('audio');
        audioElements.forEach(audio => {
            if (audio.dataset.wasPaused === 'false') {
                audio.play().catch(error => {
                    console.log('Could not resume audio:', error);
                });
            }
        });
    },

    /**
     * Handle before page unload
     */
    handleBeforeUnload() {
        this.saveCurrentState();
    },

    /**
     * Save current application state
     */
    saveCurrentState() {
        // Save drafts and current module state
        Object.keys(this.modules).forEach(moduleName => {
            const module = this.modules[moduleName];
            if (module && typeof module.saveDraft === 'function') {
                try {
                    module.saveDraft();
                } catch (error) {
                    console.warn(`Could not save ${moduleName} draft:`, error);
                }
            }
        });
        
        // Save session data
        Storage.setSessionData({
            lastActive: new Date().toISOString(),
            currentModule: Navigation.currentModule,
            sessionDuration: Date.now() - this.sessionStartTime
        });
    },

    /**
     * Handle global keyboard shortcuts
     */
    handleGlobalKeyboard(e) {
        // F1 - Help
        if (e.key === 'F1') {
            e.preventDefault();
            this.showHelp();
        }
        
        // Ctrl+Shift+D - Toggle debug mode
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            this.toggleDebugMode();
        }
        
        // Ctrl+S - Save all progress
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            this.saveCurrentState();
            Utils.showMessage('Progression sauvegardée', 'success');
        }
    },

    /**
     * Handle progress updates
     */
    handleProgressUpdate(detail) {
        // Update main progress bar if needed
        if (this.modules.progress) {
            this.modules.progress.updateProgressDisplay();
        }
        
        // Log significant progress events
        if (detail.xpEarned >= 100) {
            console.log(`🎯 Significant progress: ${detail.xpEarned} XP earned in ${detail.skill}`);
        }
    },

    /**
     * Handle achievement earned
     */
    handleAchievementEarned(achievement) {
        console.log(`🏆 Achievement earned: ${achievement.title}`);
        
        // Play achievement sound if available
        this.playAchievementSound();
    },

    /**
     * Play achievement sound
     */
    playAchievementSound() {
        try {
            // Create audio context for achievement sound
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.warn('Could not play achievement sound:', error);
        }
    },

    /**
     * Show help dialog
     */
    showHelp() {
        const helpHTML = `
            <div style="max-width: 600px;">
                <h3 style="color: #1e40af; margin-bottom: 16px;">Guide d'utilisation</h3>
                
                <div style="margin-bottom: 16px;">
                    <h4>🗣️ Module Parler</h4>
                    <p>• Cliquez sur "Enregistrer" ou appuyez sur Espace pour commencer</p>
                    <p>• Objectif: Parler pendant 1 minute complète</p>
                    <p>• Utilisez un microphone de qualité pour de meilleurs résultats</p>
                </div>
                
                <div style="margin-bottom: 16px;">
                    <h4>✍️ Module Écrire</h4>
                    <p>• Objectif: Écrire 170 mots cohérents</p>
                    <p>• Ctrl+Enter pour soumettre</p>
                    <p>• Ctrl+S pour sauvegarder un brouillon</p>
                </div>
                
                <div style="margin-bottom: 16px;">
                    <h4>📖 Module Lire</h4>
                    <p>• Lisez attentivement le texte avant de répondre</p>
                    <p>• Utilisez les touches 1-4 pour les réponses à choix multiples</p>
                    <p>• Flèches gauche/droite pour naviguer</p>
                </div>
                
                <div style="margin-bottom: 16px;">
                    <h4>👂 Module Écouter</h4>
                    <p>• Utilisez des écouteurs pour une meilleure qualité</p>
                    <p>• Vous pouvez réécouter l'audio plusieurs fois</p>
                    <p>• Espace pour lire/pause</p>
                </div>
                
                <div style="margin-bottom: 16px;">
                    <h4>⌨️ Raccourcis clavier</h4>
                    <p>• Alt+1-5: Navigation rapide entre modules</p>
                    <p>• F1: Aide</p>
                    <p>• Ctrl+S: Sauvegarder</p>
                    <p>• Échap: Retour au tableau de bord</p>
                </div>
            </div>
        `;
        
        this.showModal('Guide d\'utilisation', helpHTML);
    },

    /**
     * Show modal dialog
     */
    showModal(title, content) {
        const modalHTML = `
            <div class="modal-overlay" role="dialog" aria-modal="true">
                <div class="modal-card">
                    <h2>${title}</h2>
                    <div>${content}</div>
                    <button type="button" class="btn-action" style="margin-top: 16px;" onclick="App.closeModal()">Fermer</button>
                </div>
            </div>
        `;
        
        const modalDiv = Utils.createElement('div');
        modalDiv.innerHTML = modalHTML;
        const overlay = modalDiv.querySelector('.modal-overlay');
        if (overlay) {
            Utils.addEvent(overlay, 'click', (e) => {
                if (e.target === overlay) this.closeModal();
            });
        }
        document.body.appendChild(modalDiv);
    },

    /**
     * Close modal dialog
     */
    closeModal() {
        const modal = Utils.$('.modal-overlay');
        if (modal) {
            modal.parentNode.removeChild(modal);
        }
    },

    /**
     * Toggle debug mode
     */
    toggleDebugMode() {
        document.body.classList.toggle('debug-mode');
        const isDebug = document.body.classList.contains('debug-mode');
        
        if (isDebug) {
            this.enableDebugMode();
        } else {
            this.disableDebugMode();
        }
        
        Utils.showMessage(`Mode debug ${isDebug ? 'activé' : 'désactivé'}`, 'info');
    },

    /**
     * Enable debug mode
     */
    enableDebugMode() {
        // Add debug panel
        const debugPanel = Utils.createElement('div', {
            id: 'debug-panel',
            style: `
                position: fixed;
                top: 80px;
                right: 10px;
                background: rgba(0,0,0,0.8);
                color: white;
                padding: 12px;
                border-radius: 6px;
                font-family: monospace;
                font-size: 12px;
                z-index: 999;
                min-width: 200px;
            `
        });
        
        this.updateDebugPanel(debugPanel);
        document.body.appendChild(debugPanel);
        
        // Update debug panel every 2 seconds
        this.debugInterval = setInterval(() => {
            this.updateDebugPanel(debugPanel);
        }, 2000);
    },

    /**
     * Update debug panel content
     */
    updateDebugPanel(panel) {
        const progress = Storage.getProgress();
        const browserInfo = Utils.getBrowserInfo();
        
        panel.innerHTML = `
            <strong>DEBUG PANEL</strong><br>
            Module: ${Navigation.currentModule}<br>
            XP Total: ${progress ? progress.overall.totalXP : 0}<br>
            NCLC 5: ${progress ? progress.overall.nclc5Progress : 0}%<br>
            Navigateur: ${browserInfo.browser}<br>
            Mobile: ${browserInfo.isMobile ? 'Oui' : 'Non'}<br>
            Storage: ${this.getStorageUsage()}KB
        `;
    },

    /**
     * Get storage usage
     */
    getStorageUsage() {
        try {
            const storageInfo = Storage.getStorageInfo();
            return storageInfo ? Math.round(storageInfo.totalSize / 1024) : 0;
        } catch (error) {
            return '?';
        }
    },

    /**
     * Disable debug mode
     */
    disableDebugMode() {
        const debugPanel = Utils.$('#debug-panel');
        if (debugPanel) {
            debugPanel.remove();
        }
        
        if (this.debugInterval) {
            clearInterval(this.debugInterval);
        }
    },

    /**
     * Get application statistics
     */
    getStats() {
        return {
            modules: Object.keys(this.modules),
            initialized: this.initialized,
            currentModule: Navigation.currentModule,
            browserInfo: Utils.getBrowserInfo(),
            storageInfo: Storage.getStorageInfo(),
            navigationStats: Navigation.getNavigationStats()
        };
    },

    /**
     * Render latest NCLC assessment badge on Dashboard (localized EN/FR)
     */
    renderLatestAssessmentBadge() {
        const badge = Utils.$('#latest-assessment-summary');
        if (!badge) return;
        const tr = (k, v) => (window.PyroisI18n ? window.PyroisI18n.t(k, v) : k);
        const locale = window.PyroisI18n && window.PyroisI18n.getLang() === 'fr' ? 'fr-CA' : 'en-CA';
        try {
            const raw = localStorage.getItem('pyrois_assessment_history');
            const history = raw ? JSON.parse(raw) : [];
            if (Array.isArray(history) && history.length > 0) {
                const latest = history[0];
                const dateStr = new Date(latest.date).toLocaleDateString(locale, {
                    year: 'numeric', month: 'short', day: 'numeric'
                });
                badge.textContent = tr('dash.assess.latest', {
                    level: latest.nclcLabel,
                    score: latest.overallScore,
                    date: dateStr
                });
                badge.hidden = false;
            }
        } catch (_) {}
    },

    /**
     * Initialize latest assessment badge and local backup/import/reset toolbar
     */
    initDashboardExtras() {
        this.renderLatestAssessmentBadge();

        // Export JSON backup
        const exportBtn = Utils.$('#btn-export-data');
        if (exportBtn) {
            Utils.addEvent(exportBtn, 'click', () => this.exportUserData());
        }

        // Import JSON backup
        const importBtn = Utils.$('#btn-import-data');
        const importInput = Utils.$('#import-data-file');
        if (importBtn && importInput) {
            Utils.addEvent(importBtn, 'click', () => importInput.click());
            Utils.addEvent(importInput, 'change', (e) => {
                const file = e.target.files && e.target.files[0];
                if (file) {
                    this.importUserData(file);
                }
                importInput.value = '';
            });
        }

        // Confirmed reset
        const resetBtn = Utils.$('#btn-reset-data');
        if (resetBtn) {
            Utils.addEvent(resetBtn, 'click', () => {
                const msg = window.PyroisI18n ? window.PyroisI18n.t('data.resetConfirm') : 'Reset all local progress?';
                if (window.confirm(msg)) {
                    try {
                        Object.values(Storage.KEYS).forEach((k) => localStorage.removeItem(k));
                        localStorage.removeItem('pyrois_assessment_history');
                    } catch (_) {}
                    window.location.reload();
                }
            });
        }
    },

    /**
     * Register lightweight Service Worker for zero-server offline support
     */
    registerServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        const isSecure = window.location.protocol === 'https:' ||
            window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1';
        if (!isSecure) return;

        navigator.serviceWorker.register('./sw.js').catch(() => {
            // Silent no-op if SW registration is unavailable
        });
    },

    /**
     * Export user data for backup (including NCLC assessment history)
     */
    exportUserData() {
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
        const data = Storage.exportData();
        try {
            const rawHistory = localStorage.getItem('pyrois_assessment_history');
            data.assessmentHistory = rawHistory ? JSON.parse(rawHistory) : [];
        } catch (_) {
            data.assessmentHistory = [];
        }

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `pyrois-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        Utils.showMessage(tr('data.exportSuccess'), 'success');
    },

    /**
     * Import user data from backup (including NCLC assessment history)
     */
    importUserData(file) {
        const tr = (k) => (window.PyroisI18n ? window.PyroisI18n.t(k) : k);
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const success = Storage.importData(data);

                if (Array.isArray(data.assessmentHistory)) {
                    try {
                        localStorage.setItem('pyrois_assessment_history', JSON.stringify(data.assessmentHistory.slice(0, 25)));
                    } catch (_) {}
                }
                
                if (success) {
                    Utils.showMessage(tr('data.importSuccess'), 'success');
                    setTimeout(() => window.location.reload(), 1200);
                } else {
                    Utils.showMessage(tr('data.importError'), 'error');
                }
            } catch (error) {
                Utils.showMessage(tr('data.importInvalid'), 'error');
            }
        };
        reader.readAsText(file);
    }
};

// Initialize application when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Expose App globally for debugging
window.App = App;

// Add CSS for debug mode and mobile landscape
const appStyles = `
    @keyframes fadeOut {
        from { opacity: 1; transform: translateY(0); }
        to { opacity: 0; transform: translateY(-10px); }
    }

    .debug-mode {
        outline: 2px dashed #ff6b6b;
    }

    .debug-mode * {
        outline: 1px dotted rgba(255, 107, 107, 0.3);
    }

    @media (max-height: 500px) and (orientation: landscape) {
        .landscape-mobile .nav-container {
            height: 48px;
        }
        
        .landscape-mobile .main {
            padding: 8px;
        }
        
        .landscape-mobile .module-title {
            font-size: 1.5rem;
            margin-bottom: 16px;
        }
    }
`;

const appStyleSheet = document.createElement('style');
appStyleSheet.textContent = appStyles;
document.head.appendChild(appStyleSheet);