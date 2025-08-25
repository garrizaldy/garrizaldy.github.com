/**
 * Utility functions for French Learning Game
 * Provides common functionality across all modules
 */

// DOM utility functions
const Utils = {
    /**
     * Safe query selector that returns null if element not found
     */
    $(selector) {
        return document.querySelector(selector);
    },

    /**
     * Query selector all with array return
     */
    $$(selector) {
        return Array.from(document.querySelectorAll(selector));
    },

    /**
     * Create element with attributes and content
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'dataset') {
                Object.keys(attributes[key]).forEach(dataKey => {
                    element.dataset[dataKey] = attributes[key][dataKey];
                });
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });
        
        if (content) {
            element.innerHTML = content;
        }
        
        return element;
    },

    /**
     * Add event listener with automatic cleanup
     */
    addEvent(element, event, handler, options = {}) {
        element.addEventListener(event, handler, options);
        return () => element.removeEventListener(event, handler, options);
    },

    /**
     * Debounce function to limit rapid function calls
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function to limit function execution frequency
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Format time in MM:SS format
     */
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    /**
     * Count words in a text string
     */
    countWords(text) {
        if (!text || typeof text !== 'string') return 0;
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    },

    /**
     * Count characters in a text string
     */
    countCharacters(text) {
        if (!text || typeof text !== 'string') return 0;
        return text.length;
    },

    /**
     * Generate unique ID for elements
     */
    generateId(prefix = 'id') {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Show loading state
     */
    showLoading() {
        const loading = this.$('#loading');
        if (loading) {
            loading.classList.add('active');
        }
    },

    /**
     * Hide loading state
     */
    hideLoading() {
        const loading = this.$('#loading');
        if (loading) {
            loading.classList.remove('active');
        }
    },

    /**
     * Show success message
     */
    showMessage(message, type = 'info') {
        const messageElement = this.createElement('div', {
            className: `${type}-message`,
            role: 'alert',
            'aria-live': 'polite'
        }, message);

        const container = this.$('.main');
        if (container) {
            container.insertBefore(messageElement, container.firstChild);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 5000);
        }
    },

    /**
     * Validate email address
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    /**
     * Sanitize HTML to prevent XSS
     */
    sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },

    /**
     * Calculate percentage
     */
    calculatePercentage(current, total) {
        if (total === 0) return 0;
        return Math.round((current / total) * 100);
    },

    /**
     * Animate element with CSS class
     */
    animateElement(element, animationClass, duration = 1000) {
        element.classList.add(animationClass);
        setTimeout(() => {
            element.classList.remove(animationClass);
        }, duration);
    },

    /**
     * Check if device supports Web Speech API
     */
    supportsSpeechRecognition() {
        return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    },

    /**
     * Check if device supports audio recording
     */
    supportsAudioRecording() {
        return 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices;
    },

    /**
     * Get browser information for compatibility
     */
    getBrowserInfo() {
        const userAgent = navigator.userAgent;
        let browser = 'Unknown';
        
        if (userAgent.includes('Chrome')) browser = 'Chrome';
        else if (userAgent.includes('Firefox')) browser = 'Firefox';
        else if (userAgent.includes('Safari')) browser = 'Safari';
        else if (userAgent.includes('Edge')) browser = 'Edge';
        
        return {
            browser,
            userAgent,
            isMobile: /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
        };
    },

    /**
     * Format number for display
     */
    formatNumber(num) {
        return new Intl.NumberFormat('fr-CA').format(num);
    },

    /**
     * Shuffle array using Fisher-Yates algorithm
     */
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    /**
     * Deep clone object
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * Check if object is empty
     */
    isEmpty(obj) {
        return Object.keys(obj).length === 0;
    },

    /**
     * Capitalize first letter of string
     */
    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Convert text to speech (French pronunciation)
     */
    textToSpeech(text, lang = 'fr-CA') {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.8; // Slightly slower for learning
            speechSynthesis.speak(utterance);
            return true;
        }
        return false;
    },

    /**
     * Get random item from array
     */
    getRandomItem(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Calculate reading time estimate
     */
    calculateReadingTime(text, wordsPerMinute = 200) {
        const wordCount = this.countWords(text);
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return minutes;
    },

    /**
     * French language specific utilities
     */
    French: {
        /**
         * Common French accented characters
         */
        accentMap: {
            'a': ['à', 'á', 'â', 'ä'],
            'e': ['è', 'é', 'ê', 'ë'],
            'i': ['ì', 'í', 'î', 'ï'],
            'o': ['ò', 'ó', 'ô', 'ö'],
            'u': ['ù', 'ú', 'û', 'ü'],
            'c': ['ç'],
            'n': ['ñ']
        },

        /**
         * Check if text contains French accents
         */
        hasAccents(text) {
            const accentRegex = /[àáâäèéêëìíîïòóôöùúûüçñ]/i;
            return accentRegex.test(text);
        },

        /**
         * Remove accents from text for comparison
         */
        removeAccents(text) {
            return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        },

        /**
         * Common French greeting patterns
         */
        greetings: [
            'Bonjour', 'Bonsoir', 'Salut', 'Bonjour tout le monde',
            'Bonne journée', 'Bonne soirée', 'À bientôt', 'Au revoir'
        ],

        /**
         * Check if text starts with French greeting
         */
        startsWithGreeting(text) {
            const normalized = text.trim().toLowerCase();
            return this.greetings.some(greeting => 
                normalized.startsWith(greeting.toLowerCase())
            );
        }
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
} else {
    window.Utils = Utils;
}