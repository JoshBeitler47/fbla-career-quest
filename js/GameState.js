/**
 * GameState - Singleton for managing global game state
 * Tracks career completion, scores, outcomes, and player progress
 */
class GameState {
    constructor() {
        if (GameState.instance) {
            return GameState.instance;
        }
        GameState.instance = this;

        this.careers = {
            anesthesiologist: {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            },
            'civil-engineer': {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            },
            'electrical-engineer': {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            },
            'financial-analyst': {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            }
        };

        this.currentCareer = null;
        this.currentDifficulty = 'normal'; // 'easy', 'normal', or 'hard'
        this.settings = {
            highContrast: false,
            reducedMotion: false,
            audioMuted: false
        };

        this.loadFromStorage();
    }

    /**
     * Mark a career as completed with outcome and score
     */
    completeCareer(careerName, outcome, score, skills) {
        if (this.careers[careerName]) {
            this.careers[careerName].completed = true;
            this.careers[careerName].outcome = outcome;
            this.careers[careerName].score = score;
            this.careers[careerName].skills = skills;
            this.saveToStorage();
        }
    }

    /**
     * Get career data
     */
    getCareer(careerName) {
        return this.careers[careerName] || null;
    }

    /**
     * Get number of completed careers
     */
    getCompletedCount() {
        return Object.values(this.careers).filter(career => career.completed).length;
    }

    /**
     * Get total score across all careers
     */
    getTotalScore() {
        return Object.values(this.careers).reduce((sum, career) => sum + career.score, 0);
    }

    /**
     * Reset all career progress
     */
    resetAllCareers() {
        Object.keys(this.careers).forEach(careerName => {
            this.careers[careerName] = {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            };
        });
        this.saveToStorage();
    }

    /**
     * Reset specific career
     */
    resetCareer(careerName) {
        if (this.careers[careerName]) {
            this.careers[careerName] = {
                completed: false,
                outcome: null,
                score: 0,
                skills: []
            };
            this.saveToStorage();
        }
    }

    /**
     * Update settings
     */
    updateSettings(settings) {
        this.settings = { ...this.settings, ...settings };
        this.saveToStorage();
    }

    /**
     * Save state to localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('careerQuestState', JSON.stringify({
                careers: this.careers,
                settings: this.settings
            }));
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }
    }

    /**
     * Load state from localStorage
     */
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('careerQuestState');
            if (saved) {
                const data = JSON.parse(saved);
                if (data.careers) {
                    this.careers = data.careers;
                }
                if (data.settings) {
                    this.settings = data.settings;
                }
            }
        } catch (e) {
            console.warn('Could not load from localStorage:', e);
        }
    }
}

// Create singleton instance
const gameState = new GameState();
