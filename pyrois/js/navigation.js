/**
 * Navigation Management for French Learning Game
 * Handles module switching, mobile menu, and navigation state
 */

const Navigation = {
    currentModule: 'dashboard',
    
    /**
     * Initialize navigation system
     */
    init() {
        this.bindEvents();
        this.initializeModules();
        this.setActiveModule('dashboard');
    },

    /**
     * Bind navigation events
     */
    bindEvents() {
        // Mobile menu toggle
        const navToggle = Utils.$('.nav-toggle');
        const navList = Utils.$('.nav-list');
        
        if (navToggle && navList) {
            Utils.addEvent(navToggle, 'click', () => {
                const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isOpen);
                navList.classList.toggle('active');
            });
        }

        // Navigation links
        const navLinks = Utils.$$('.nav-link');
        navLinks.forEach(link => {
            Utils.addEvent(link, 'click', (e) => {
                e.preventDefault();
                const skill = link.getAttribute('data-skill');
                this.navigateTo(skill);
            });
        });

        // Skill card navigation
        const skillCards = Utils.$$('.skill-card');
        skillCards.forEach(card => {
            const button = card.querySelector('.skill-button');
            if (button) {
                Utils.addEvent(button, 'click', (e) => {
                    e.stopPropagation();
                    const skill = card.getAttribute('data-skill');
                    this.navigateTo(skill);
                });
            }

            // Make entire card clickable
            Utils.addEvent(card, 'click', () => {
                const skill = card.getAttribute('data-skill');
                this.navigateTo(skill);
            });

            // Keyboard navigation
            Utils.addEvent(card, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const skill = card.getAttribute('data-skill');
                    this.navigateTo(skill);
                }
            });
        });

        // Close mobile menu when clicking outside
        Utils.addEvent(document, 'click', (e) => {
            const navMenu = Utils.$('.nav-menu');
            const navToggle = Utils.$('.nav-toggle');
            const navList = Utils.$('.nav-list');
            
            if (navMenu && navToggle && navList && 
                !navMenu.contains(e.target) && 
                navList.classList.contains('active')) {
                navToggle.setAttribute('aria-expanded', 'false');
                navList.classList.remove('active');
            }
        });

        // Handle browser back/forward
        Utils.addEvent(window, 'popstate', (e) => {
            const state = e.state;
            if (state && state.module) {
                this.setActiveModule(state.module, false);
            }
        });

        // Keyboard navigation
        Utils.addEvent(document, 'keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });
    },

    /**
     * Initialize modules and check browser capabilities
     */
    initializeModules() {
        // Check browser capabilities
        const browserInfo = Utils.getBrowserInfo();
        const capabilities = {
            speechRecognition: Utils.supportsSpeechRecognition(),
            audioRecording: Utils.supportsAudioRecording(),
            textToSpeech: 'speechSynthesis' in window
        };

        // Show warnings for unsupported features
        if (!capabilities.speechRecognition) {
            console.warn('Speech recognition not supported in this browser');
        }
        
        if (!capabilities.audioRecording) {
            console.warn('Audio recording not supported in this browser');
        }

        // Store capabilities for modules to check
        this.capabilities = capabilities;
        this.browserInfo = browserInfo;
    },

    /**
     * Navigate to a specific module
     */
    navigateTo(moduleName) {
        if (this.currentModule === moduleName) return;

        // Validate module exists
        const targetModule = Utils.$(`#${moduleName}`);
        if (!targetModule) {
            console.error(`Module ${moduleName} not found`);
            return;
        }

        // Save current state if needed
        this.saveCurrentModuleState();

        // Update navigation state
        this.setActiveModule(moduleName);

        // Update URL without page reload
        this.updateURL(moduleName);

        // Track navigation for analytics
        this.trackNavigation(moduleName);
    },

    /**
     * Set active module and update UI
     */
    setActiveModule(moduleName, updateHistory = true) {
        // Hide all modules
        const modules = Utils.$$('.module');
        modules.forEach(module => {
            module.classList.remove('active');
        });

        // Show target module
        const targetModule = Utils.$(`#${moduleName}`);
        if (targetModule) {
            targetModule.classList.add('active');
            this.currentModule = moduleName;
        }

        // Update navigation highlighting
        this.updateNavHighlight(moduleName);

        // Initialize module if needed
        this.initializeModule(moduleName);

        // Update browser history
        if (updateHistory) {
            this.updateURL(moduleName);
        }

        // Update page title
        this.updatePageTitle(moduleName);

        // Announce navigation change for screen readers
        this.announceNavigationChange(moduleName);
    },

    /**
     * Update navigation highlighting
     */
    updateNavHighlight(moduleName) {
        // Remove active class from all nav links
        const navLinks = Utils.$$('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Add active class to current nav link
        const activeLink = Utils.$(`.nav-link[data-skill="${moduleName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Close mobile menu if open
        const navToggle = Utils.$('.nav-toggle');
        const navList = Utils.$('.nav-list');
        if (navToggle && navList && navList.classList.contains('active')) {
            navToggle.setAttribute('aria-expanded', 'false');
            navList.classList.remove('active');
        }
    },

    /**
     * Initialize specific module
     */
    initializeModule(moduleName) {
        switch (moduleName) {
            case 'dashboard':
                // Dashboard is always initialized
                break;
            case 'speaking':
                if (window.Speaking && typeof window.Speaking.init === 'function') {
                    window.Speaking.init();
                }
                break;
            case 'writing':
                if (window.Writing && typeof window.Writing.init === 'function') {
                    window.Writing.init();
                }
                break;
            case 'reading':
                if (window.Reading && typeof window.Reading.init === 'function') {
                    window.Reading.init();
                }
                break;
            case 'listening':
                if (window.Listening && typeof window.Listening.init === 'function') {
                    window.Listening.init();
                }
                break;
        }
    },

    /**
     * Save current module state before switching
     */
    saveCurrentModuleState() {
        const currentModule = this.currentModule;
        
        switch (currentModule) {
            case 'writing':
                // Save draft if writing module is active
                if (window.Writing && typeof window.Writing.saveDraft === 'function') {
                    window.Writing.saveDraft();
                }
                break;
            case 'speaking':
                // Stop recording if in progress
                if (window.Speaking && typeof window.Speaking.stopRecording === 'function') {
                    window.Speaking.stopRecording();
                }
                break;
        }
    },

    /**
     * Update URL for browser history (preserving subpath such as /pyrois/)
     */
    updateURL(moduleName) {
        const basePath = window.location.pathname || './';
        const url = moduleName === 'dashboard' ? basePath : `${basePath}#${moduleName}`;
        const state = { module: moduleName };
        
        try {
            history.replaceState(state, '', url);
        } catch (error) {
            console.warn('Unable to update URL:', error);
        }
    },

    /**
     * Update page title based on module
     */
    updatePageTitle(moduleName) {
        if (window.PyroisI18n) {
            document.title = window.PyroisI18n.t(`title.${moduleName}`);
            return;
        }
        const titles = {
            dashboard: 'Dashboard — Pyrois French NCLC 5',
            speaking: 'Speaking Module — Pyrois French NCLC 5',
            writing: 'Writing Module — Pyrois French NCLC 5',
            reading: 'Reading Module — Pyrois French NCLC 5',
            listening: 'Listening Module — Pyrois French NCLC 5'
        };
        document.title = titles[moduleName] || 'Pyrois French NCLC 5';
    },

    /**
     * Announce navigation change for accessibility
     */
    announceNavigationChange(moduleName) {
        const announcements = {
            dashboard: 'Navigation vers le tableau de bord',
            speaking: 'Navigation vers le module de parole',
            writing: 'Navigation vers le module d\'écriture',
            reading: 'Navigation vers le module de lecture',
            listening: 'Navigation vers le module d\'écoute'
        };

        const announcement = announcements[moduleName];
        if (announcement) {
            // Create or update live region for screen readers
            let liveRegion = Utils.$('#navigation-announcer');
            if (!liveRegion) {
                liveRegion = Utils.createElement('div', {
                    id: 'navigation-announcer',
                    'aria-live': 'polite',
                    'aria-atomic': 'true',
                    style: 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;'
                });
                document.body.appendChild(liveRegion);
            }
            
            liveRegion.textContent = announcement;
        }
    },

    /**
     * Handle keyboard navigation
     */
    handleKeyboardNavigation(e) {
        // Alt + number keys for quick navigation
        if (e.altKey && !e.ctrlKey && !e.shiftKey) {
            const keyMap = {
                '1': 'dashboard',
                '2': 'speaking',
                '3': 'writing',
                '4': 'reading',
                '5': 'listening'
            };

            const module = keyMap[e.key];
            if (module) {
                e.preventDefault();
                this.navigateTo(module);
            }
        }

        // Escape key to return to dashboard
        if (e.key === 'Escape' && this.currentModule !== 'dashboard') {
            this.navigateTo('dashboard');
        }
    },

    /**
     * Track navigation for analytics
     */
    trackNavigation(moduleName) {
        // Store navigation event in session storage for analytics
        const navigationEvent = {
            from: this.currentModule,
            to: moduleName,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };

        try {
            const existingEvents = JSON.parse(sessionStorage.getItem('navigation_events') || '[]');
            existingEvents.push(navigationEvent);
            
            // Keep only last 100 events
            if (existingEvents.length > 100) {
                existingEvents.splice(0, existingEvents.length - 100);
            }
            
            sessionStorage.setItem('navigation_events', JSON.stringify(existingEvents));
        } catch (error) {
            console.warn('Unable to track navigation:', error);
        }
    },

    /**
     * Get navigation statistics
     */
    getNavigationStats() {
        try {
            const events = JSON.parse(sessionStorage.getItem('navigation_events') || '[]');
            const stats = {
                totalNavigations: events.length,
                moduleVisits: {},
                averageSessionTime: 0
            };

            events.forEach(event => {
                stats.moduleVisits[event.to] = (stats.moduleVisits[event.to] || 0) + 1;
            });

            return stats;
        } catch (error) {
            console.warn('Unable to get navigation stats:', error);
            return null;
        }
    },

    /**
     * Initialize from URL hash on page load
     */
    initFromURL() {
        const hash = window.location.hash.slice(1); // Remove #
        const validModules = ['dashboard', 'speaking', 'writing', 'reading', 'listening'];
        
        if (hash && validModules.includes(hash)) {
            this.setActiveModule(hash, false);
        } else {
            this.setActiveModule('dashboard', false);
        }
    },

    /**
     * Check if browser supports all required features
     */
    checkBrowserCompatibility() {
        const issues = [];

        if (!this.capabilities.speechRecognition) {
            issues.push('La reconnaissance vocale n\'est pas supportée');
        }

        if (!this.capabilities.audioRecording) {
            issues.push('L\'enregistrement audio n\'est pas supporté');
        }

        if (!this.capabilities.textToSpeech) {
            issues.push('La synthèse vocale n\'est pas supportée');
        }

        if (issues.length > 0) {
            Utils.showMessage(
                `Attention: ${issues.join(', ')}. Certaines fonctionnalités peuvent être limitées.`,
                'warning'
            );
        }

        return issues.length === 0;
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Navigation;
} else {
    window.Navigation = Navigation;
}