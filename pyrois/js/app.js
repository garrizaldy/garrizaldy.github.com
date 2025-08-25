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
     * Show welcome message for new users
     */
    showWelcomeMessage() {
        if (this.isFirstTimeUser) {
            const welcomeHTML = `
                <div style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 20px;
                    border-radius: 12px;
                    margin: 20px 0;
                    text-align: center;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                ">
                    <h2 style="margin-bottom: 16px;">🇫🇷 Bienvenue dans votre parcours d'apprentissage!</h2>
                    <p style="margin-bottom: 16px; opacity: 0.9;">
                        Vous êtes sur le point de commencer votre apprentissage du français niveau NCLC 5. 
                        Cette application vous aidera à développer vos compétences en parole, écriture, lecture et écoute.
                    </p>
                    <div style="
                        background: rgba(255,255,255,0.2);
                        padding: 12px;
                        border-radius: 8px;
                        margin: 16px 0;
                    ">
                        <strong>Objectifs NCLC 5 :</strong><br>
                        🗣️ Parler pendant 1 minute | ✍️ Écrire 170 mots | 📖 Comprendre des textes complexes | 👂 Suivre des conversations
                    </div>
                    <button onclick="App.closeWelcome()" style="
                        background: white;
                        color: #667eea;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 6px;
                        font-weight: 600;
                        cursor: pointer;
                    ">Commencer l'aventure!</button>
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
            <div class="modal-overlay" style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                z-index: 1000;
                display: flex;
                justify-content: center;
                align-items: center;
            ">
                <div style="
                    background: white;
                    padding: 24px;
                    border-radius: 12px;
                    max-width: 80%;
                    max-height: 80%;
                    overflow-y: auto;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                ">
                    <h2 style="margin-bottom: 16px;">${title}</h2>
                    <div>${content}</div>
                    <button onclick="App.closeModal()" style="
                        background: #1e40af;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        border-radius: 6px;
                        margin-top: 16px;
                        cursor: pointer;
                    ">Fermer</button>
                </div>
            </div>
        `;
        
        const modalDiv = Utils.createElement('div');
        modalDiv.innerHTML = modalHTML;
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
     * Export user data for backup
     */
    exportUserData() {
        const data = Storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `french-learning-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
        Utils.showMessage('Données exportées avec succès', 'success');
    },

    /**
     * Import user data from backup
     */
    importUserData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const success = Storage.importData(data);
                
                if (success) {
                    Utils.showMessage('Données importées avec succès. Rechargement de la page...', 'success');
                    setTimeout(() => window.location.reload(), 2000);
                } else {
                    Utils.showMessage('Erreur lors de l\'importation des données', 'error');
                }
            } catch (error) {
                Utils.showMessage('Fichier de sauvegarde invalide', 'error');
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