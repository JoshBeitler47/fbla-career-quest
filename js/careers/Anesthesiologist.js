/**
 * Anesthesiologist Career Simulation
 * Real-time vital signs monitoring and management
 */

class AnesthesiologistCareer {
    constructor() {
        this.isRunning = false;
        this.isCompleted = false;
        this.timer = null;
        this.timeRemaining = 60;
        this.gameLoopInterval = null;

        // Vital signs (0-100 scale internally)
        this.vitals = {
            heartRate: 70,        // Target: 60-100 bpm
            bloodPressure: 65,    // Target: 50-80 (represents 120/80 mmHg)
            oxygen: 98,           // Target: 95-100%
            co2: 40              // Target: 35-45 mmHg (on 0-100 scale)
        };

        // Controls
        this.controls = {
            anesthesia: 55,      // 0-100 scale
            ventilation: 50      // 0-100 scale
        };

        // Events
        this.events = [];
        this.lastEventTime = 0;
        this.eventInterval = 20; // seconds between events (less frequent)

        // Stability tracking
        this.stabilityTime = 0;
        this.criticalTime = 0;
    }

    /**
     * Initialize the career simulation
     */
    init() {
        console.log('Anesthesiologist career initialized');
        this.reset();
        this.start();
    }

    /**
     * Reset all values
     */
    reset() {
        this.isRunning = false;
        this.isCompleted = false;
        this.timeRemaining = 60;
        
        // Apply difficulty modifier to change rates
        const difficulty = gameState.currentDifficulty;
        this.vitalChangeRate = difficulty === 'easy' ? 0.3 : (difficulty === 'hard' ? 0.6 : 0.45);
        
        // Apply difficulty modifier to safe zones (wider on easy, narrower on hard)
        this.updateSafeZonesForDifficulty();
        
        this.vitals = {
            heartRate: 70,
            bloodPressure: 65,
            oxygen: 98,
            co2: 55
        };
        this.controls = {
            anesthesia: 55,
            ventilation: 50
        };
        this.events = [];
        this.lastEventTime = 0;
        this.stabilityTime = 0;
        this.criticalTime = 0;

        this.updateUI();
        this.clearEventLog();
        this.addEvent(`Procedure started (${difficulty === 'easy' ? 'Easy' : difficulty === 'hard' ? 'Hard' : 'Normal'} mode)`);
    }

    /**
     * Adjust safe zones based on difficulty
     */
    updateSafeZonesForDifficulty() {
        const difficulty = gameState.currentDifficulty;
        let zoneMultiplier = 1.0; // Normal
        
        if (difficulty === 'easy') {
            zoneMultiplier = 1.5; // 50% wider zones
        } else if (difficulty === 'hard') {
            zoneMultiplier = 0.6; // 40% narrower zones
        }

        // Define the base safe zones (center and width on 0-100 scale)
        const zones = {
            'hr': { center: 80, baseWidth: 40 },      // 60-100
            'bp': { center: 65, baseWidth: 30 },      // 50-80
            'o2': { center: 97.5, baseWidth: 5 },     // 95-100
            'co2': { center: 40, baseWidth: 10 }      // 35-45
        };

        // Update each safe zone
        Object.entries(zones).forEach(([key, zone]) => {
            const newWidth = zone.baseWidth * zoneMultiplier;
            const left = zone.center - (newWidth / 2);
            
            // nth-child counts from 1, and there's an <h3> before the vital-rows, so add 1
            const zoneElement = document.querySelector(`.vital-row:nth-child(${key === 'hr' ? 2 : key === 'bp' ? 3 : key === 'o2' ? 4 : 5}) .vital-safe-zone`);
            if (zoneElement) {
                zoneElement.style.left = `${left}%`;
                zoneElement.style.width = `${newWidth}%`;
            }
        });
    }

    /**
     * Start the simulation
     */
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.lastEventTime = Date.now();

        // Play heartbeat SFX during procedure
        audioManager.playSFX('heartbeat');

        // Timer countdown (every second)
        this.timer = setInterval(() => {
            this.timeRemaining--;
            document.getElementById('anesthesia-time-remaining').textContent = this.timeRemaining;

            if (this.timeRemaining <= 0) {
                this.complete();
            }
        }, 1000);

        // Game loop (every 500ms for smooth updates)
        this.gameLoopInterval = setInterval(() => {
            this.update();
        }, 500);
    }

    /**
     * Stop the simulation
     */
    stop() {
        this.isRunning = false;
        if (this.timer) clearInterval(this.timer);
        if (this.gameLoopInterval) clearInterval(this.gameLoopInterval);
        // Stop heartbeat sound
        if (audioManager.sfx.heartbeat) {
            audioManager.sfx.heartbeat.pause();
            audioManager.sfx.heartbeat.currentTime = 0;
        }
    }

    /**
     * Main update loop
     */
    update() {
        if (!this.isRunning) return;

        // Apply control effects
        this.applyControlEffects();

        // Natural vital drift
        this.applyVitalDrift();

        // Check for random events
        this.checkForEvents();

        // Update UI
        this.updateUI();

        // Track stability
        if (this.areVitalsStable()) {
            this.stabilityTime += 0.5;
        }
        if (this.areVitalsCritical()) {
            this.criticalTime += 0.5;
        }
    }

    /**
     * Apply effects of player controls on vitals
     */
    applyControlEffects() {
        const anesthesia = this.controls.anesthesia;
        const ventilation = this.controls.ventilation;

        // Anesthesia effects - much more dramatic
        if (anesthesia < 30) {
            // Way too low - patient in severe stress
            this.vitals.heartRate += 2.0 * this.vitalChangeRate;
            this.vitals.bloodPressure += 1.5 * this.vitalChangeRate;
        } else if (anesthesia < 40) {
            // Too low - patient stress
            this.vitals.heartRate += 1.2 * this.vitalChangeRate;
            this.vitals.bloodPressure += 0.8 * this.vitalChangeRate;
        } else if (anesthesia > 80) {
            // Way too high - severe respiratory depression
            this.vitals.bloodPressure -= 1.5 * this.vitalChangeRate;
            this.vitals.co2 += 1.5 * this.vitalChangeRate;
            this.vitals.oxygen -= 0.5 * this.vitalChangeRate;
        } else if (anesthesia > 70) {
            // Too high - respiratory depression
            this.vitals.bloodPressure -= 0.8 * this.vitalChangeRate;
            this.vitals.co2 += 0.8 * this.vitalChangeRate;
        }

        // Ventilation effects - much more dramatic
        if (ventilation < 30) {
            // Way too low - severe hypoxia
            this.vitals.co2 += 1.5 * this.vitalChangeRate;
            this.vitals.oxygen -= 1.0 * this.vitalChangeRate;
        } else if (ventilation < 40) {
            // Too low - poor gas exchange
            this.vitals.co2 += 1.0 * this.vitalChangeRate;
            this.vitals.oxygen -= 0.6 * this.vitalChangeRate;
        } else if (ventilation > 80) {
            // Way too high - severe hyperventilation
            this.vitals.co2 -= 1.2 * this.vitalChangeRate;
            this.vitals.bloodPressure -= 0.8 * this.vitalChangeRate;
            this.vitals.heartRate -= 0.5 * this.vitalChangeRate;
        } else if (ventilation > 70) {
            // Too high - hyperventilation
            this.vitals.co2 -= 0.8 * this.vitalChangeRate;
            this.vitals.bloodPressure -= 0.4 * this.vitalChangeRate;
        }

        // Optimal anesthesia range - reward for good control
        if (anesthesia >= 45 && anesthesia <= 65) {
            this.vitals.heartRate -= 0.3 * this.vitalChangeRate;
            this.vitals.bloodPressure += 0.2 * this.vitalChangeRate;
        }

        // Optimal ventilation range - reward for good control
        if (ventilation >= 45 && ventilation <= 65) {
            this.vitals.co2 -= 0.2 * this.vitalChangeRate;
            this.vitals.oxygen += 0.3 * this.vitalChangeRate;
        }


        // Clamp vitals to 0-100
        this.clampVitals();
    }

    /**
     * Apply natural drift to vitals
     */
    applyVitalDrift() {
        // Small random fluctuations
        this.vitals.heartRate += (Math.random() - 0.5) * 0.3;
        this.vitals.bloodPressure += (Math.random() - 0.5) * 0.2;
        this.vitals.oxygen += (Math.random() - 0.5) * 0.1;
        this.vitals.co2 += (Math.random() - 0.5) * 0.2;

        // Oxygen slowly recovers if above 90
        if (this.vitals.oxygen > 90) {
            this.vitals.oxygen += 0.05;
        }

        this.clampVitals();
    }

    /**
     * Clamp all vitals to valid ranges
     */
    clampVitals() {
        this.vitals.heartRate = Math.max(0, Math.min(120, this.vitals.heartRate));
        this.vitals.bloodPressure = Math.max(0, Math.min(100, this.vitals.bloodPressure));
        this.vitals.oxygen = Math.max(0, Math.min(100, this.vitals.oxygen));
        this.vitals.co2 = Math.max(0, Math.min(100, this.vitals.co2));
    }

    /**
     * Check and trigger random events
     */
    checkForEvents() {
        const now = Date.now();
        const timeSinceLastEvent = (now - this.lastEventTime) / 1000;

        if (timeSinceLastEvent >= this.eventInterval) {
            this.triggerRandomEvent();
            this.lastEventTime = now;
        }
    }

    /**
     * Trigger a random event
     */
    triggerRandomEvent() {
        const events = [
            { name: 'Surgical bleeding! BP and O2 dropping', effect: () => { this.vitals.bloodPressure -= 8; this.vitals.oxygen -= 5; } },
            { name: 'Pain response! HR and BP spiking', effect: () => { this.vitals.heartRate += 12; this.vitals.bloodPressure += 5; } },
            { name: 'Equipment malfunction! Anesthesia fluctuating', effect: () => { this.controls.anesthesia += (Math.random() - 0.5) * 10; } },
            { name: 'Patient stirring! HR rising, CO2 increasing', effect: () => { this.vitals.heartRate += 10; this.vitals.co2 += 5; } },
            { name: 'Airway obstruction! O2 dropping fast', effect: () => { this.vitals.oxygen -= 10; } }
        ];

        const event = events[Math.floor(Math.random() * events.length)];
        event.effect();
        this.addEvent(event.name);
        
        // Play warning sound
        audioManager.playSFX('warning');
    }

    /**
     * Check if vitals are stable (in safe zones)
     */
    areVitalsStable() {
        return (
            this.vitals.heartRate >= 60 && this.vitals.heartRate <= 100 &&
            this.vitals.bloodPressure >= 50 && this.vitals.bloodPressure <= 80 &&
            this.vitals.oxygen >= 95 &&
            this.vitals.co2 >= 35 && this.vitals.co2 <= 45
        );
    }

    /**
     * Check if any vital is critical
     */
    areVitalsCritical() {
        return (
            this.vitals.heartRate < 50 || this.vitals.heartRate > 120 ||
            this.vitals.bloodPressure < 40 || this.vitals.bloodPressure > 90 ||
            this.vitals.oxygen < 85 ||
            this.vitals.co2 < 25 || this.vitals.co2 > 55
        );
    }

    /**
     * Update UI elements
     */
    updateUI() {
        // Update vital values (internal 0-100 scale displayed as real-world values)
        document.getElementById('hr-value').textContent = Math.round(this.vitals.heartRate);
        // BP: Show as systolic (multiply by 2 + 60 for 110-260 range)
        const systolic = Math.round(this.vitals.bloodPressure * 2 + 60);
        const diastolic = Math.round(systolic * 0.6); // Roughly 60% of systolic
        document.getElementById('bp-value').textContent = `${systolic}/${diastolic}`;
        document.getElementById('o2-value').textContent = Math.round(this.vitals.oxygen);
        document.getElementById('co2-value').textContent = Math.round(this.vitals.co2);

        // Update vital bars
        document.querySelector('.vital-bar.heart-rate').style.width = `${this.vitals.heartRate}%`;
        document.querySelector('.vital-bar.blood-pressure').style.width = `${this.vitals.bloodPressure}%`;
        document.querySelector('.vital-bar.oxygen').style.width = `${this.vitals.oxygen}%`;
        document.querySelector('.vital-bar.co2').style.width = `${this.vitals.co2}%`;

        // Update vital bar colors based on safety
        this.updateVitalColor('.vital-bar.heart-rate', this.vitals.heartRate, 60, 100);
        this.updateVitalColor('.vital-bar.blood-pressure', this.vitals.bloodPressure, 50, 80);
        this.updateVitalColor('.vital-bar.oxygen', this.vitals.oxygen, 95, 100);
        this.updateVitalColor('.vital-bar.co2', this.vitals.co2, 35, 45);

        // Update patient status
        this.updatePatientStatus();

        // Update control displays
        document.getElementById('anesthesia-value').textContent = Math.round(this.controls.anesthesia);
        document.getElementById('ventilation-value').textContent = Math.round(this.controls.ventilation * 0.2 + 4); // Scale to ~12
    }

    /**
     * Update vital bar color based on safety range
     */
    updateVitalColor(selector, value, min, max) {
        const bar = document.querySelector(selector);
        bar.classList.remove('safe', 'warning', 'danger');

        if (value >= min && value <= max) {
            bar.classList.add('safe');
        } else if (value >= min - 10 && value <= max + 10) {
            bar.classList.add('warning');
        } else {
            bar.classList.add('danger');
            // Alert on critical vital
            audioManager.playSFX('error');
        }
    }

    /**
     * Update patient status display
     */
    updatePatientStatus() {
        const statusElement = document.getElementById('patient-status-indicator');
        const descElement = document.getElementById('status-description');

        if (this.areVitalsCritical()) {
            statusElement.querySelector('.status-text').textContent = 'CRITICAL';
            statusElement.classList.remove('stable', 'unstable');
            statusElement.classList.add('critical');
            descElement.textContent = 'Immediate intervention required!';
            // Play alert sound
            audioManager.playSFX('error');
        } else if (!this.areVitalsStable()) {
            statusElement.querySelector('.status-text').textContent = 'UNSTABLE';
            statusElement.classList.remove('stable', 'critical');
            statusElement.classList.add('unstable');
            descElement.textContent = 'Vitals need adjustment';
        } else {
            statusElement.querySelector('.status-text').textContent = 'STABLE';
            statusElement.classList.remove('unstable', 'critical');
            statusElement.classList.add('stable');
            descElement.textContent = 'All systems nominal';
        }
    }

    /**
     * Add event to event log
     */
    addEvent(eventText) {
        this.events.push(eventText);
        const eventList = document.getElementById('event-list');
        const li = document.createElement('li');
        li.textContent = eventText;
        eventList.appendChild(li);

        // Keep only last 5 events visible
        while (eventList.children.length > 5) {
            eventList.removeChild(eventList.firstChild);
        }
    }

    /**
     * Clear event log
     */
    clearEventLog() {
        document.getElementById('event-list').innerHTML = '<li>Procedure started</li>';
    }

    /**
     * Adjust control via buttons
     */
    adjustControl(control, direction) {
        const step = 2;
        if (direction === 'increase') {
            this.controls[control] = Math.min(100, this.controls[control] + step);
        } else {
            this.controls[control] = Math.max(0, this.controls[control] - step);
        }

        // Update slider position
        if (control === 'anesthesia') {
            document.getElementById('anesthesia-slider').value = this.controls.anesthesia;
        } else if (control === 'ventilation') {
            document.getElementById('ventilation-slider').value = this.controls.ventilation;
        }
    }

    /**
     * Update anesthesia from slider
     */
    updateAnesthesia(value) {
        const oldValue = this.controls.anesthesia;
        this.controls.anesthesia = value;
        
        // Apply immediate reaction to slider change
        const change = Math.abs(value - oldValue);
        if (change > 0) {
            // Immediate vital response to control adjustment
            if (value < 40) {
                // Sudden reduction in anesthesia causes patient stress
                this.vitals.heartRate += change * 0.15 * this.vitalChangeRate;
                this.vitals.bloodPressure += change * 0.08 * this.vitalChangeRate;
            } else if (value > 70) {
                // Sudden increase in anesthesia causes breathing issues
                this.vitals.oxygen -= change * 0.08 * this.vitalChangeRate;
                this.vitals.co2 += change * 0.1 * this.vitalChangeRate;
            } else if (value >= 45 && value <= 65) {
                // Good adjustment stabilizes patient
                this.vitals.heartRate -= change * 0.05 * this.vitalChangeRate;
            }
        }
        
        this.updateUI();
    }

    /**
     * Update ventilation from slider
     */
    updateVentilation(value) {
        const oldValue = this.controls.ventilation;
        this.controls.ventilation = value;
        
        // Apply immediate reaction to slider change
        const change = Math.abs(value - oldValue);
        if (change > 0) {
            // Immediate vital response to ventilation adjustment
            if (value < 40) {
                // Reduced ventilation causes oxygen drop and CO2 rise
                this.vitals.oxygen -= change * 0.1 * this.vitalChangeRate;
                this.vitals.co2 += change * 0.12 * this.vitalChangeRate;
            } else if (value > 70) {
                // Excessive ventilation causes hyperventilation
                this.vitals.co2 -= change * 0.1 * this.vitalChangeRate;
                this.vitals.bloodPressure -= change * 0.05 * this.vitalChangeRate;
            } else if (value >= 45 && value <= 65) {
                // Good adjustment helps patient
                this.vitals.oxygen += change * 0.08 * this.vitalChangeRate;
                this.vitals.co2 -= change * 0.06 * this.vitalChangeRate;
            }
        }
        
        this.updateUI();
    }

    /**
     * Complete the career and calculate outcome
     */
    complete() {
        if (this.isCompleted) return; // Prevent multiple completions
        this.isCompleted = true;
        this.stop();

        const stabilityPercentage = (this.stabilityTime / 60) * 100;
        const criticalPercentage = (this.criticalTime / 60) * 100;

        let outcome, score, skills, description, badgeIcon;

        if (stabilityPercentage >= 90 && criticalPercentage === 0) {
            outcome = 'Excellent Recovery';
            score = 950;
            skills = ['Precision', 'Attention to Detail', 'Preventive Thinking'];
            description = 'Patient woke up smoothly. Surgery was textbook perfect.';
            badgeIcon = '🌟';
        } else if (stabilityPercentage >= 70 && criticalPercentage < 5) {
            outcome = 'Stable Surgery';
            score = 800;
            skills = ['Adaptability', 'Problem-Solving Under Pressure'];
            description = 'Patient stable. Good work managing unexpected complications.';
            badgeIcon = '⭐';
        } else if (stabilityPercentage >= 50 && criticalPercentage < 15) {
            outcome = 'Rough but Alive';
            score = 650;
            skills = ['Resilience', 'Decision-Making'];
            description = 'Patient made it, but recovery will take longer. Be more proactive next time.';
            badgeIcon = '✓';
        } else if (criticalPercentage >= 15) {
            outcome = 'Patient Complications';
            score = 400;
            skills = ['Consequence Awareness'];
            description = 'Post-op complications developed. Patient survival uncertain.';
            badgeIcon = '⚠';
        } else {
            outcome = 'Critical Failure';
            score = 200;
            skills = ['Learning Experience'];
            description = 'Patient coded. Emergency team was called.';
            badgeIcon = '✕';
        }

        // Complete the career
        window.completeCareer('anesthesiologist', {
            outcome,
            score,
            skills,
            description,
            badgeIcon
        });
    }
}

// Create global instance
window.anesthesiologistCareer = new AnesthesiologistCareer();
