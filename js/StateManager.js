/**
 * StateManager - Handles screen transitions and navigation
 * Manages visibility of different game screens and coordinates state changes
 */
class StateManager {
    constructor() {
        if (StateManager.instance) {
            return StateManager.instance;
        }
        StateManager.instance = this;

        this.currentScreen = 'main-menu';
        this.screens = {
            'main-menu': document.getElementById('screen-main-menu'),
            'career-hub': document.getElementById('screen-career-hub'),
            'anesthesiologist': document.getElementById('screen-anesthesiologist'),
            'civil-engineer': document.getElementById('screen-civil-engineer'),
            'electrical-engineer': document.getElementById('screen-electrical-engineer'),
            'financial-analyst': document.getElementById('screen-financial-analyst'),
            'results': document.getElementById('screen-results')
        };

        this.transitionDuration = gameState.settings.reducedMotion ? 0 : 300;
    }

    /**
     * Transition to a new screen
     */
    transitionTo(screenName, data = null) {
        if (!this.screens[screenName]) {
            console.error(`Screen not found: ${screenName}`);
            return;
        }

        const currentScreenElement = this.screens[this.currentScreen];
        const nextScreenElement = this.screens[screenName];

        // Play transition sound
        audioManager.playSFX('transition');

        // Handle screen transition
        if (gameState.settings.reducedMotion) {
            // Instant transition
            currentScreenElement.classList.remove('active');
            nextScreenElement.classList.add('active');
            this.onScreenEnter(screenName, data);
        } else {
            // Animated transition
            currentScreenElement.classList.add('fade-out');
            
            setTimeout(() => {
                currentScreenElement.classList.remove('active', 'fade-out');
                nextScreenElement.classList.add('active', 'fade-in');
                
                setTimeout(() => {
                    nextScreenElement.classList.remove('fade-in');
                    this.onScreenEnter(screenName, data);
                }, this.transitionDuration);
            }, this.transitionDuration);
        }

        this.currentScreen = screenName;
    }

    /**
     * Called when entering a new screen
     */
    onScreenEnter(screenName, data) {
        // Update BGM based on screen
        switch (screenName) {
            case 'main-menu':
                // No music on main menu
                audioManager.stopBGM();
                // Play welcome narration on first interaction (browser autoplay restriction)
                this.scheduleWelcomeNarration();
                break;
            case 'career-hub':
                // Keep menu music playing in the career selection hub
                audioManager.playBGM('menu');
                this.updateDifficultyDisplay();
                this.updateCareerHub();
                break;
            case 'anesthesiologist':
                audioManager.playBGM('anesthesiologist');
                if (window.anesthesiologistCareer) {
                    window.anesthesiologistCareer.init();
                }
                break;
            case 'civil-engineer':
                audioManager.playBGM('civilEngineer');
                if (window.civilEngineerCareer) {
                    window.civilEngineerCareer.init();
                }
                break;
            case 'electrical-engineer':
                audioManager.playBGM('electricalEngineer');
                if (window.electricalEngineerCareer) {
                    window.electricalEngineerCareer.init();
                }
                break;
            case 'financial-analyst':
                audioManager.playBGM('financialAnalyst');
                if (window.financialAnalystCareer) {
                    window.financialAnalystCareer.init();
                }
                break;
            case 'results':
                audioManager.playBGM('results');
                if (data) {
                    this.updateResults(data);
                }
                break;
        }
    }

    /**
     * Schedule welcome narration to play on first user interaction
     */
    scheduleWelcomeNarration() {
        const playWelcome = () => {
            audioManager.playSFX('welcomeNarration');
            document.removeEventListener('click', playWelcome);
            document.removeEventListener('keydown', playWelcome);
        };
        document.addEventListener('click', playWelcome, { once: true });
        document.addEventListener('keydown', playWelcome, { once: true });
    }

    /**
     * Update difficulty button display
     */
    updateDifficultyDisplay() {
        const currentDifficulty = gameState.currentDifficulty;
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-difficulty') === currentDifficulty) {
                btn.classList.add('active');
            }
        });
    }

    /**
     * Update Career Hub display
     */
    updateCareerHub() {
        // Update completion count
        const completedCount = gameState.getCompletedCount();
        document.getElementById('careers-completed-count').textContent = completedCount;
        
        // Update overall score
        const totalScore = gameState.getTotalScore();
        document.getElementById('overall-score').textContent = totalScore;

        // Update career card statuses
        Object.keys(gameState.careers).forEach(careerName => {
            const career = gameState.getCareer(careerName);
            const card = document.querySelector(`.career-card[data-career="${careerName}"]`);
            
            if (card && career) {
                const statusBadge = card.querySelector('.status-badge');
                
                if (career.completed) {
                    statusBadge.classList.remove('incomplete');
                    statusBadge.classList.add('complete');
                    statusBadge.textContent = `${career.outcome || 'Completed'} - ${career.score} pts`;
                } else {
                    statusBadge.classList.remove('complete');
                    statusBadge.classList.add('incomplete');
                    statusBadge.textContent = 'Not Started';
                }
            }
        });
    }

    /**
     * Update Results screen
     */
    updateResults(data) {
        const { career, outcome, score, skills, description, badgeIcon } = data;

        document.getElementById('results-career-title').textContent = this.getCareerDisplayName(career);
        document.getElementById('outcome-title').textContent = outcome;
        document.getElementById('outcome-description').textContent = description;
        document.getElementById('career-score').textContent = score;

        // Update badge
        const badgeElement = document.querySelector('#outcome-badge .badge-icon');
        badgeElement.textContent = badgeIcon || '⭐';

        // Update skills list
        const skillsList = document.getElementById('skills-list');
        skillsList.innerHTML = '';
        skills.forEach(skill => {
            const li = document.createElement('li');
            li.textContent = skill;
            skillsList.appendChild(li);
        });

        // Store current career for replay button
        this.lastCompletedCareer = career;
    }

    /**
     * Get display name for career
     */
    getCareerDisplayName(careerKey) {
        const names = {
            'anesthesiologist': 'Anesthesiologist',
            'civil-engineer': 'Civil Engineer',
            'electrical-engineer': 'Electrical Engineer',
            'financial-analyst': 'Financial Analyst'
        };
        return names[careerKey] || careerKey;
    }

    /**
     * Show help modal for a career
     */
    showHelp(careerName) {
        const modal = document.getElementById('help-modal');
        const titleElement = document.getElementById('help-modal-title');
        const bodyElement = document.getElementById('help-modal-body');

        titleElement.textContent = `${this.getCareerDisplayName(careerName)} - Help`;
        bodyElement.innerHTML = this.getHelpContent(careerName);

        modal.classList.add('active');
        audioManager.playSFX('buttonClick');
    }

    /**
     * Hide help modal
     */
    hideHelp() {
        const modal = document.getElementById('help-modal');
        modal.classList.remove('active');
        audioManager.playSFX('buttonClick');
    }

    /**
     * Get help content for a career
     */
    getHelpContent(careerName) {
        const helpContent = {
            'anesthesiologist': `
                <h3>Objective</h3>
                <p>Maintain stable vital signs throughout the 60-second surgical procedure.</p>
                
                <h3>Controls</h3>
                <ul>
                    <li><strong>Anesthesia Depth:</strong> Controls how deeply unconscious the patient is. Too low = patient wakes; too high = respiratory issues.</li>
                    <li><strong>Ventilation Rate:</strong> Controls breathing support. Affects CO₂ and O₂ levels.</li>
                </ul>
                
                <h3>Vital Signs</h3>
                <ul>
                    <li><strong>Heart Rate:</strong> Keep in green zone (60-100 bpm)</li>
                    <li><strong>Blood Pressure:</strong> Most critical - keep stable</li>
                    <li><strong>Oxygen:</strong> Must stay above 90%</li>
                    <li><strong>CO₂:</strong> Keep in normal range (35-45 mmHg)</li>
                </ul>
                
                <h3>Tips</h3>
                <ul>
                    <li>Deeper anesthesia requires more ventilation</li>
                    <li>React to events quickly but avoid overcorrecting</li>
                    <li>Watch for trends, not just current values</li>
                </ul>
            `,
            'civil-engineer': `
                <h3>Objective</h3>
                <p>Design a bridge that passes load testing within budget constraints.</p>
                
                <h3>Materials</h3>
                <ul>
                    <li><strong>Deck (50 credits):</strong> Road surface for vehicles</li>
                    <li><strong>Beam (100 credits):</strong> Basic structural support</li>
                    <li><strong>Truss (150 credits):</strong> Diagonal reinforcement</li>
                    <li><strong>Steel Base (200 credits):</strong> Strongest foundation support</li>
                </ul>
                
                <h3>How to Play</h3>
                <ol>
                    <li>Select a material from the palette</li>
                    <li>Click grid cells to place materials</li>
                    <li>Click "TEST LOAD" to see if bridge holds</li>
                    <li>Adjust design based on stress points</li>
                </ol>
                
                <h3>Tips</h3>
                <ul>
                    <li>Connect the entire span from anchor to anchor</li>
                    <li>Use trusses to distribute load efficiently</li>
                    <li>Watch your budget - efficiency matters</li>
                    <li>Red stress zones indicate failure points</li>
                </ul>
            `,
            'electrical-engineer': `
                <h3>Objective</h3>
                <p>Diagnose and repair the broken circuit using diagnostic tests before running out of attempts.</p>
                
                <h3>Test Modes</h3>
                <ul>
                    <li><strong>Voltage Test:</strong> Measures electrical potential (should be ~12V)</li>
                    <li><strong>Continuity Test:</strong> Checks if circuit is complete</li>
                    <li><strong>Resistance Test:</strong> Measures opposition to current</li>
                    <li><strong>Visual Inspection:</strong> Look for physical damage</li>
                </ul>
                
                <h3>How to Play</h3>
                <ol>
                    <li>Click a component to select it</li>
                    <li>Choose a test mode (voltage, continuity, resistance, visual)</li>
                    <li>Click "RUN TEST" to perform diagnostics</li>
                    <li>Read the test log for clues (suspicious readings = problems)</li>
                    <li>Use hints if stuck (limited per game)</li>
                    <li>When confident, click "REPAIR COMPONENT" to fix it</li>
                </ol>
                
                <h3>Tips</h3>
                <ul>
                    <li>Components look the same - must test to find the fault</li>
                    <li>Limited tests (4-8) and hints (1-3) based on difficulty</li>
                    <li>Different test modes reveal different problems</li>
                    <li>You only get ONE repair attempt - be sure!</li>
                    <li>Hard mode has multiple faults</li>
                </ul>
            `,
            'financial-analyst': `
                <h3>Objective</h3>
                <p>Grow your portfolio over 12 months while managing risk effectively.</p>
                
                <h3>Risk Categories</h3>
                <ul>
                    <li><strong>Low Risk:</strong> Stable, small consistent returns</li>
                    <li><strong>Medium Risk:</strong> Balanced growth and volatility</li>
                    <li><strong>High Risk:</strong> Big swings - high gains or losses</li>
                </ul>
                
                <h3>How to Play</h3>
                <ol>
                    <li>Check market volatility forecast</li>
                    <li>Adjust allocation sliders (must total 100%)</li>
                    <li>Click "ADVANCE TURN" to see monthly results</li>
                    <li>React to market events and rebalance</li>
                </ol>
                
                <h3>Tips</h3>
                <ul>
                    <li>Beat the benchmark - pure safety underperforms</li>
                    <li>Diversify across all three categories</li>
                    <li>High volatility periods = higher risk</li>
                    <li>Long-term thinking beats panic reactions</li>
                </ul>
            `
        };

        return helpContent[careerName] || '<p>Help content not available.</p>';
    }
}

// Create singleton instance
const stateManager = new StateManager();
