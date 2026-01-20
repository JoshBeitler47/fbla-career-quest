/**
 * Main Application Entry Point
 * Initializes the game, sets up event listeners, and coordinates all systems
 */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeGame();
});

/**
 * Initialize the game
 */
function initializeGame() {
    console.log('Career Quest - Initializing...');

    // Apply saved settings
    applySettings();

    // Setup event listeners
    setupNavigationListeners();
    setupAccessibilityListeners();
    setupCareerListeners();
    setupResultsListeners();

    // Start with main menu
    stateManager.transitionTo('main-menu');

    console.log('Career Quest - Ready!');
}

/**
 * Apply saved settings from GameState
 */
function applySettings() {
    const settings = gameState.settings;

    // High contrast mode
    if (settings.highContrast) {
        document.body.classList.add('high-contrast');
    }

    // Reduced motion
    if (settings.reducedMotion) {
        document.body.classList.add('reduced-motion');
    }

    // Audio muted
    if (settings.audioMuted) {
        document.getElementById('audio-icon').textContent = '🔇';
    }
}

/**
 * Setup navigation event listeners
 */
function setupNavigationListeners() {
    // Main Menu - Start Game
    document.getElementById('btn-start-game').addEventListener('click', () => {
        audioManager.playSFX('buttonClick');
        stateManager.transitionTo('career-hub');
    });

    // Career Hub - Back to Menu
    document.getElementById('btn-hub-back').addEventListener('click', () => {
        audioManager.playSFX('buttonClick');
        stateManager.transitionTo('main-menu');
    });

    // Reset Progress Button
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
        audioManager.playSFX('buttonClick');
        if (confirm('Are you sure you want to reset all progress?\n\nThis cannot be undone!')) {
            gameState.resetAllCareers();
            stateManager.updateCareerHub();
            audioManager.playSFX('success');
            alert('Progress reset! All careers have been cleared.');
        }
    });

    // Career Cards - Play buttons (only primary buttons, not info)
    document.querySelectorAll('.career-card .btn-primary[data-career]').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const career = e.target.getAttribute('data-career');
            audioManager.playSFX('buttonClick');
            stateManager.transitionTo(career);
        });
    });

    // Career Info buttons
    document.querySelectorAll('.btn-info[data-career]').forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const career = e.target.getAttribute('data-career');
            audioManager.playSFX('buttonClick');
            showCareerInfo(career);
        });
    });

    // Close career info modal
    document.getElementById('close-career-info-modal').addEventListener('click', () => {
        closeCareerInfo();
    });

    // Start career from modal
    document.getElementById('start-career-from-modal').addEventListener('click', () => {
        const career = document.getElementById('career-info-modal').getAttribute('data-career');
        audioManager.playSFX('buttonClick');
        closeCareerInfo();
        stateManager.transitionTo(career);
    });

    // Close modal when clicking outside
    document.getElementById('career-info-modal').addEventListener('click', (e) => {
        if (e.target.id === 'career-info-modal') {
            closeCareerInfo();
        }
    });

    // Career Exit buttons
    document.querySelectorAll('.btn-exit[data-career]').forEach(button => {
        button.addEventListener('click', () => {
            audioManager.playSFX('buttonClick');
            if (confirm('Exit this career? Progress will not be saved.')) {
                // Stop any active career audio/simulations
                if (window.anesthesiologistCareer) window.anesthesiologistCareer.stop();
                if (window.civilEngineerCareer) window.civilEngineerCareer.stop();
                if (window.electricalEngineerCareer) window.electricalEngineerCareer.stop();
                if (window.financialAnalystCareer) window.financialAnalystCareer.stop();
                stateManager.transitionTo('career-hub');
            }
        });
    });

    // Help buttons
    document.querySelectorAll('.btn-help[data-career]').forEach(button => {
        button.addEventListener('click', (e) => {
            const career = e.target.getAttribute('data-career');
            stateManager.showHelp(career);
        });
    });

    // Close help modal
    document.getElementById('close-help-modal').addEventListener('click', () => {
        stateManager.hideHelp();
    });

    // Close modal when clicking outside
    document.getElementById('help-modal').addEventListener('click', (e) => {
        if (e.target.id === 'help-modal') {
            stateManager.hideHelp();
        }
    });
}

/**
 * Setup accessibility control listeners
 */
function setupAccessibilityListeners() {
    // High Contrast Toggle
    document.getElementById('toggle-high-contrast').addEventListener('click', () => {
        const isActive = document.body.classList.toggle('high-contrast');
        gameState.updateSettings({ highContrast: isActive });
        audioManager.playSFX('buttonClick');
    });

    // Reduced Motion Toggle
    document.getElementById('toggle-reduced-motion').addEventListener('click', () => {
        const isActive = document.body.classList.toggle('reduced-motion');
        gameState.updateSettings({ reducedMotion: isActive });
        stateManager.transitionDuration = isActive ? 0 : 300;
        audioManager.playSFX('buttonClick');
    });

    // Audio Toggle
    document.getElementById('toggle-audio').addEventListener('click', () => {
        const muted = audioManager.toggleMute();
        document.getElementById('audio-icon').textContent = muted ? '🔇' : '🔊';
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        // ESC key - close modals or pause
        if (e.key === 'Escape') {
            const helpModal = document.getElementById('help-modal');
            if (helpModal.classList.contains('active')) {
                stateManager.hideHelp();
            }
        }
    });
}

/**
 * Setup career-specific listeners
 */
function setupCareerListeners() {
    // Difficulty selector buttons
    document.querySelectorAll('.difficulty-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const difficulty = e.currentTarget.getAttribute('data-difficulty');
            
            // Update active state
            document.querySelectorAll('.difficulty-btn').forEach(btn => btn.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            // Set difficulty in game state
            gameState.currentDifficulty = difficulty;
            audioManager.playSFX('buttonClick');
        });
    });

    // Anesthesiologist slider buttons
    document.querySelectorAll('#screen-anesthesiologist .slider-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const control = e.currentTarget.getAttribute('data-control');
            const direction = e.currentTarget.getAttribute('data-direction');
            
            if (window.anesthesiologistCareer) {
                window.anesthesiologistCareer.adjustControl(control, direction);
            }
            audioManager.playSFX('buttonClick');
        });
    });

    // Anesthesiologist sliders
    document.getElementById('anesthesia-slider').addEventListener('input', (e) => {
        if (window.anesthesiologistCareer) {
            window.anesthesiologistCareer.updateAnesthesia(parseInt(e.target.value));
        }
    });

    document.getElementById('ventilation-slider').addEventListener('input', (e) => {
        if (window.anesthesiologistCareer) {
            window.anesthesiologistCareer.updateVentilation(parseInt(e.target.value));
        }
    });

    // Civil Engineer buttons
    document.querySelectorAll('.material-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const material = e.currentTarget.getAttribute('data-material');
            
            // Update active state
            document.querySelectorAll('.material-btn').forEach(btn => btn.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            if (window.civilEngineerCareer) {
                window.civilEngineerCareer.selectMaterial(material);
            }
            audioManager.playSFX('buttonClick');
        });
    });

    // Place/Remove toggle for Civil Engineer
    const placeRemoveToggle = document.getElementById('place-remove-toggle');
    if (placeRemoveToggle) {
        placeRemoveToggle.addEventListener('change', () => {
            if (window.civilEngineerCareer) {
                const mode = placeRemoveToggle.checked ? 'remove' : 'place';
                window.civilEngineerCareer.selectMaterial(mode);
            }
        });
    }

    document.getElementById('btn-test-load').addEventListener('click', () => {
        if (window.civilEngineerCareer) {
            window.civilEngineerCareer.testLoad();
        }
        audioManager.playSFX('buttonClick');
    });

    document.getElementById('btn-test-bridge').addEventListener('click', () => {
        if (window.civilEngineerCareer) {
            window.civilEngineerCareer.testBridge();
        }
        audioManager.playSFX('buttonClick');
    });

    document.getElementById('btn-clear-bridge').addEventListener('click', () => {
        if (confirm('Clear entire bridge design?')) {
            if (window.civilEngineerCareer) {
                window.civilEngineerCareer.clearBridge();
            }
            audioManager.playSFX('buttonClick');
        }
    });

    // Electrical Engineer test mode buttons
    document.querySelectorAll('.test-mode-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const mode = e.currentTarget.getAttribute('data-mode');
            
            // Update active state
            document.querySelectorAll('.test-mode-btn').forEach(btn => btn.classList.remove('active'));
            e.currentTarget.classList.add('active');
            
            if (window.electricalEngineerCareer) {
                window.electricalEngineerCareer.setTestMode(mode);
            }
            audioManager.playSFX('buttonClick');
        });
    });

    // Electrical Engineer circuit grid click handler
    document.addEventListener('click', (e) => {
        if (e.target.closest('#circuit-board .circuit-component')) {
            // Component clicked - handled by renderCircuit event listener
        }
    });

    document.getElementById('btn-test-circuit').addEventListener('click', () => {
        if (window.electricalEngineerCareer) {
            window.electricalEngineerCareer.testCircuit();
        }
        audioManager.playSFX('buttonClick');
    });

    document.getElementById('btn-use-hint').addEventListener('click', () => {
        if (window.electricalEngineerCareer) {
            window.electricalEngineerCareer.useHint();
        }
    });

    document.getElementById('btn-repair-component').addEventListener('click', () => {
        if (window.electricalEngineerCareer) {
            window.electricalEngineerCareer.repairComponent();
        }
    });

    // Financial Analyst controls
    document.querySelectorAll('#screen-financial-analyst .slider-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const risk = e.currentTarget.getAttribute('data-risk');
            const direction = e.currentTarget.getAttribute('data-direction');
            const slider = document.getElementById(`${risk}-risk-slider`);
            const step = 2; // arrows move by 2%
            const current = slider ? parseInt(slider.value, 10) : Math.round(window.financialAnalystCareer?.allocation[risk] ?? 0);
            const delta = direction === 'increase' ? step : -step;
            const nextValue = Math.max(0, Math.min(100, current + delta));
            if (window.financialAnalystCareer) {
                window.financialAnalystCareer.updateAllocation(risk, nextValue);
            }
            audioManager.playSFX('buttonClick');
        });
    });

    ['low', 'med', 'high'].forEach(risk => {
        const slider = document.getElementById(`${risk}-risk-slider`);
        if (slider) {
            slider.addEventListener('input', (e) => {
                if (window.financialAnalystCareer) {
                    const raw = parseInt(e.target.value, 10);
                    // Snap to 2% increments
                    const snapped = Math.round(raw / 2) * 2;
                    slider.value = snapped;
                    window.financialAnalystCareer.updateAllocation(risk, snapped);
                }
            });
        }
    });

    document.getElementById('btn-advance-turn').addEventListener('click', () => {
        if (window.financialAnalystCareer) {
            window.financialAnalystCareer.advanceTurn();
        }
        audioManager.playSFX('buttonClick');
    });
}

/**
 * Setup results screen listeners
 */
function setupResultsListeners() {
    // Replay career button
    document.getElementById('btn-replay-career').addEventListener('click', () => {
        audioManager.playSFX('buttonClick');
        if (stateManager.lastCompletedCareer) {
            // Reset the career
            gameState.resetCareer(stateManager.lastCompletedCareer);
            // Go back to that career
            stateManager.transitionTo(stateManager.lastCompletedCareer);
        }
    });

    // Back to hub button
    document.getElementById('btn-back-to-hub').addEventListener('click', () => {
        audioManager.playSFX('buttonClick');
        stateManager.transitionTo('career-hub');
    });
}

/**
 * Utility function to complete a career and show results
 */
function completeCareer(careerKey, outcomeData) {
    const { outcome, score, skills, description, badgeIcon } = outcomeData;

    // Save to game state
    gameState.completeCareer(careerKey, outcome, score, skills);

    // Play success sound
    audioManager.playSFX('success');

    // Transition to results screen
    stateManager.transitionTo('results', {
        career: careerKey,
        outcome,
        score,
        skills,
        description,
        badgeIcon
    });
}

// Export for use in career modules
window.completeCareer = completeCareer;

/**
 * Show career information modal
 */
function showCareerInfo(careerKey) {
    const modal = document.getElementById('career-info-modal');
    const titleElement = document.getElementById('career-info-title');
    const bodyElement = document.getElementById('career-info-body');

    modal.setAttribute('data-career', careerKey);
    titleElement.textContent = stateManager.getCareerDisplayName(careerKey);
    bodyElement.innerHTML = getCareerInfoContent(careerKey);

    modal.classList.add('active');
}

/**
 * Close career information modal
 */
function closeCareerInfo() {
    const modal = document.getElementById('career-info-modal');
    modal.classList.remove('active');
}

/**
 * Get detailed information content for each career
 */
function getCareerInfoContent(careerKey) {
    const careerInfo = {
        'anesthesiologist': `
            <h3>Role Overview</h3>
            <p>The anesthesiologist is responsible for keeping the patient unconscious, pain-free, and physiologically stable throughout surgery. This is a <strong>real-time monitoring and control challenge</strong>, where success depends on maintaining balance and anticipating problems before they escalate.</p>
            
            <h3>Player Objectives</h3>
            <ul>
                <li>Maintain stable vital signs throughout the 60-second procedure</li>
                <li>Balance anesthesia depth and ventilation under surgical stress</li>
                <li>Prevent cascading failures caused by overcorrection</li>
                <li>Anticipate instability before it becomes critical</li>
            </ul>
            
            <h3>Monitored Vital Signs</h3>
            <ul>
                <li><strong>Heart Rate:</strong> Keep in green zone (60-100 bpm)</li>
                <li><strong>Blood Pressure:</strong> Most critical - maintain stability</li>
                <li><strong>Oxygen Saturation:</strong> Must stay above 90%</li>
                <li><strong>Carbon Dioxide:</strong> Keep in normal range</li>
            </ul>
            
            <h3>Your Controls</h3>
            <ul>
                <li><strong>Anesthesia Depth:</strong> Controls how deeply unconscious the patient is</li>
                <li><strong>Ventilation Rate:</strong> Controls breathing support</li>
            </ul>
            
            <h3>Key Challenges</h3>
            <ul>
                <li><strong>Random Medical Events:</strong> Expect emergencies like bleeding, pain responses, and equipment issues every ~20 seconds</li>
                <li>Controls have delayed effects (like real medicine)</li>
                <li>Changing one vital affects others - must think systematically</li>
                <li>Overcorrecting one problem can cause new problems</li>
            </ul>
            
            <h3>Possible Outcomes</h3>
            <ul>
                <li>⭐ <strong>Excellent Recovery:</strong> Perfect stability - textbook surgery</li>
                <li>⭐ <strong>Stable Surgery:</strong> Good work managing complications</li>
                <li>✓ <strong>Rough but Alive:</strong> Patient survives but rough recovery</li>
                <li>⚠ <strong>Complications:</strong> Post-op issues develop</li>
                <li>✕ <strong>Critical Failure:</strong> Patient code called</li>
            </ul>
            
            <h3>Tips for Success</h3>
            <ul>
                <li>Make small, deliberate adjustments - don't overcorrect</li>
                <li>Watch for warning signs before they become critical</li>
                <li>Remember: deeper anesthesia needs more ventilation</li>
                <li>Stay calm and think systematically about cause and effect</li>
            </ul>
        `,
        'civil-engineer': `
            <h3>Role Overview</h3>
            <p>The civil engineer is responsible for designing safe, efficient structures under real-world constraints. In this simulation, you design a <strong>2D bridge on a grid</strong> that must support increasing loads while staying within budget and design limits.</p>
            
            <h3>Player Objectives</h3>
            <ul>
                <li>Build a bridge between two anchor points</li>
                <li>Stay within budget constraints</li>
                <li>Ensure bridge survives load testing</li>
                <li>Balance cost-effectiveness with structural integrity</li>
            </ul>
            
            <h3>Available Materials</h3>
            <ul>
                <li><strong>Road Deck (50 credits):</strong> Required for vehicles to cross</li>
                <li><strong>Beam (100 credits):</strong> Basic structural support</li>
                <li><strong>Truss (150 credits):</strong> Diagonal reinforcement for efficiency</li>
                <li><strong>Steel Base (200 credits):</strong> Strongest foundation support</li>
            </ul>
            
            <h3>Design Process</h3>
            <ol>
                <li>Select material from palette</li>
                <li>Click grid cells to place materials</li>
                <li>Click "TEST LOAD" to visualize stress distribution (color-coded by intensity)</li>
                <li>Use color feedback to identify weak points</li>
                <li>Add support materials (beams/trusses/steel bases) under stressed areas</li>
                <li>Click "TEST BRIDGE" to send car across - watch it navigate your bridge</li>
                <li>Repeat until car successfully crosses</li>
            </ol>
            
            <h3>Stress Visualization</h3>
            <ul>
                <li><strong>Green (0-50%):</strong> Safe zone - no issues</li>
                <li><strong>Yellow (50-80%):</strong> Caution zone - materials are working hard but okay</li>
                <li><strong>Red (80%+):</strong> Danger zone - will fail under load</li>
            </ul>
            
            <h3>Car Testing Rules</h3>
            <ul>
                <li>Car appears on row 2 (easy), row 3 (normal), or row 4 (hard) - indicated by arrows</li>
                <li>Car needs a continuous road deck in the row below where it travels</li>
                <li>All road pieces below the car must be in yellow or green (not red)</li>
                <li>If car crashes, check for gaps or overstressed roads and rebuild</li>
            </ul>
            
            <h3>Possible Outcomes</h3>
            <ul>
                <li>🌟 <strong>Elegant Design:</strong> Used only 25% of budget - textbook engineering</li>
                <li>⭐ <strong>Solid Bridge:</strong> Used 25-50% of budget - great efficiency</li>
                <li>✓ <strong>Functional Design:</strong> Used 50-75% of budget - works but wasteful</li>
                <li>⚠ <strong>Barely Budget:</strong> Used 75-100% of budget - just squeezed it in</li>
                <li>✕ <strong>Under-spec:</strong> Car crashed - need better materials or different design</li>
            </ul>
            
            <h3>Tips for Success</h3>
            <ul>
                <li>Use trusses strategically - they're expensive but very strong and cost-efficient</li>
                <li>Place supports directly below areas where the car travels</li>
                <li>Focus materials on the middle of the bridge - it bears the most stress</li>
                <li>Test frequently to catch problems early</li>
                <li>Remember: you need support UNDER the car's row, not in the same row</li>
                <li>On harder difficulties, the car appears higher and travels less stable roads - use stronger materials</li>
            </ul>
        `,
        'electrical-engineer': `
            <h3>Role Overview</h3>
            <p>The electrical engineer diagnoses and repairs faulty circuits using systematic testing. In this simulation, you'll use <strong>diagnostic tools</strong> and <strong>strategic deduction</strong> to identify ALL broken components in a 12-component circuit with limited test attempts.</p>
            
            <h3>Player Objectives</h3>
            <ul>
                <li>Identify ALL faulty component(s) using diagnostic tests</li>
                <li>Use multiple test modes strategically - each reveals different information</li>
                <li>Repair ALL faulty components to fix the circuit</li>
                <li>Use strategic hints from tests to narrow down suspects</li>
                <li>Minimize tests used for higher scores</li>
            </ul>
            
            <h3>Test Modes - Choose Strategically!</h3>
            <ul>
                <li><strong>Voltage Test:</strong> Best for finding opens/shorts. Shows if current is flowing and reveals circuit branch problems. Hints: upstream vs downstream faults.</li>
                <li><strong>Continuity Test:</strong> Best for finding blown fuses and broken connections. Detects open circuits and severe corrosion. Hints: connection status.</li>
                <li><strong>Resistance Test:</strong> Best for detecting drifted resistors and component degradation. Measures exact values vs expected. Hints: component-specific (blown fuse, stuck switch, etc).</li>
                <li><strong>Visual Inspection:</strong> Only way to definitively spot corrosion. Can't see internal electrical faults. Hints: what other tests to use.</li>
            </ul>
            
            <h3>Fault Modes You'll Encounter</h3>
            <ul>
                <li><strong>Open Circuit:</strong> Component broken/disconnected. Voltage: 0V. Continuity: OL. Resistance: infinite.</li>
                <li><strong>Short Circuit:</strong> Unintended current path. Voltage: sag. Continuity/Resistance: near zero.</li>
                <li><strong>Drift:</strong> Component value changed. Voltage: low. Resistance: out of tolerance.</li>
                <li><strong>Intermittent:</strong> Unstable connection. All tests show fluctuating readings.</li>
                <li><strong>Corroded:</strong> Oxidized terminals. High resistance. VISIBLE on visual inspection.</li>
            </ul>
            
            <h3>Gameplay Loop</h3>
            <ol>
                <li><strong>Study the Circuit:</strong> 12 components connected by wires (Power Supply and Main Switch always work)</li>
                <li><strong>Select Component:</strong> Click on a component in the circuit board</li>
                <li><strong>Choose Test Mode:</strong> Pick the test that will give you the most useful information</li>
                <li><strong>Run Test:</strong> Click "RUN TEST" to perform diagnostics</li>
                <li><strong>Read Strategic Hints:</strong> Blue italic text tells you what to do next or which test to try</li>
                <li><strong>Analyze Log:</strong> Color coding: Red (high suspicion), Orange (medium), Green (normal), Blue (hints)</li>
                <li><strong>Use Hints (Optional):</strong> Get clues if you're stuck (limited hints available)</li>
                <li><strong>Repair Components:</strong> Select each faulty component and click "REPAIR COMPONENT" (can repair multiple times)</li>
                <li><strong>Complete Mission:</strong> Game only ends when ALL faults are repaired or you run out of tests</li>
            </ol>
            
            <h3>Strategy Tips</h3>
            <ul>
                <li><strong>Components look identical</strong> - use deduction, not guessing!</li>
                <li><strong>Follow the hints:</strong> Each test gives strategic advice on what to do next</li>
                <li><strong>Different tests for different faults:</strong> Voltage for opens/shorts, Resistance for drift, Visual for corrosion</li>
                <li><strong>Eliminate systematically:</strong> Testing working components tells you the fault is elsewhere</li>
                <li><strong>Check connected components:</strong> Wires show circuit paths - faults affect downstream components</li>
                <li><strong>Multiple faults on hard:</strong> You must find and repair ALL of them</li>
                <li><strong>Tested components turn darker</strong> to help you track what you've checked</li>
                <li><strong>Repaired components turn blue</strong> to show they've been replaced</li>
            </ul>
            
            <h3>Difficulty Differences</h3>
            <ul>
                <li><strong>Easy:</strong> 7 tests, 3 hints, 1 fault</li>
                <li><strong>Normal:</strong> 6 tests, 2 hints, 2 faults (must find and repair both)</li>
                <li><strong>Hard:</strong> 4 tests, 2 hints, 3 faults (must find and repair all three!)</li>
            </ul>
            
            <h3>Possible Outcomes</h3>
            <ul>
                <li>⚡ <strong>Master Diagnostician:</strong> Found ALL faults efficiently with no hints and no wrong repairs (1000+ pts)</li>
                <li>🔧 <strong>Successful Repair:</strong> Correctly identified and fixed ALL faults (850 pts)</li>
                <li>✓ <strong>Repair Completed:</strong> Fixed everything but used all resources (700 pts)</li>
                <li>🔧 <strong>Successful but Wasteful:</strong> Fixed all faults but also replaced working components (600 pts)</li>
                <li>✕ <strong>Incomplete Repair:</strong> Fixed some but not all faults (400+ pts)</li>
                <li>? <strong>Incomplete Diagnosis:</strong> Ran out of tests without attempting repairs (300 pts)</li>
            </ul>
        `,
        'financial-analyst': `
            <h3>Role Overview</h3>
            <p>The financial analyst manages risk and return under uncertain market conditions. In this simulation, you allocate capital across different risk levels and are evaluated on <strong>performance relative to market benchmarks</strong> — not just avoiding losses, but beating the market.</p>
            
            <h3>Player Objectives</h3>
            <ul>
                <li>Allocate 100% of capital across three risk categories</li>
                <li>Beat the market benchmark over 12 months</li>
                <li>Balance safety and growth</li>
                <li>Respond strategically to market volatility events</li>
            </ul>
            
            <h3>Risk Categories (Always Total 100%)</h3>
            <ul>
                <li><strong>Low Risk:</strong> Stable, small consistent returns (bonds, savings)</li>
                <li><strong>Medium Risk:</strong> Balanced growth and volatility (index funds)</li>
                <li><strong>High Risk:</strong> Large swings - big gains in good markets, big losses in bad ones (stocks)</li>
            </ul>
            
            <h3>The Core Challenge</h3>
            <p><strong>Safety ALONE is not enough to win.</strong> Playing 100% low-risk will protect capital but UNDERPERFORM the market benchmark. You must take calculated risks to beat the benchmark.</p>
            
            <h3>Gameplay Loop</h3>
            <ol>
                <li>See the current market volatility forecast (Calm/Normal/Turbulent)</li>
                <li>Adjust your allocation across risk categories</li>
                <li>Click "ADVANCE TURN" to process one month of market changes</li>
                <li>Observe your portfolio performance vs. the benchmark</li>
                <li>Repeat for 12 months total</li>
            </ol>
            
            <h3>Market Events</h3>
            <ul>
                <li>Each turn brings market changes based on volatility</li>
                <li>Calm markets: stable returns across all assets</li>
                <li>Normal markets: typical volatility</li>
                <li>Turbulent markets: large swings - high risk assets may crash</li>
            </ul>
            
            <h3>Possible Outcomes</h3>
            <ul>
                <li>🌟 <strong>Exceptional Growth:</strong> Beat benchmark by 10%+ with stable returns</li>
                <li>⭐ <strong>Strong Returns:</strong> Consistently beat benchmark</li>
                <li>✓ <strong>Break Even:</strong> Modest gains, weathered volatility</li>
                <li>✓ <strong>Conservative Success:</strong> Safe but steady</li>
                <li>⚠ <strong>Recovery from Loss:</strong> Dropped but recovered</li>
                <li>✕ <strong>Catastrophic Loss:</strong> Aggressive allocation during bad market</li>
            </ul>
            
            <h3>Tips for Success</h3>
            <ul>
                <li><strong>Diversify:</strong> Don't put everything in one risk category</li>
                <li><strong>Know the benchmark:</strong> You must beat moderate returns (8% annual)</li>
                <li><strong>React to volatility:</strong> High volatility = reduce high-risk exposure</li>
                <li><strong>Think long-term:</strong> Short-term losses can recover - don't panic</li>
                <li><strong>Balance:</strong> Pure safety underperforms; some risk is necessary</li>
            </ul>
        `
    };

    return careerInfo[careerKey] || '<p>Career information not available.</p>';
}
