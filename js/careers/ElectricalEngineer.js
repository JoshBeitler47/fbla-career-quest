/**
 * Electrical Engineer Career Simulation
 * Circuit diagnostics and fault finding
 */

class ElectricalEngineerCareer {
    constructor() {
        this.maxTests = 6;
        this.testsUsed = 0;
        this.hintsUsed = 0;
        this.maxHints = 2;
        this.selectedComponent = null;
        this.circuitFixed = false;
        this.testMode = 'voltage'; // voltage, continuity, resistance, visual
        this.isCompleted = false;
        this.testedComponents = new Set();
        this.repairedComponents = []; // Changed to array to track multiple repairs
        this.faultModes = ['open', 'short', 'drift', 'intermittent', 'corroded'];
        
        // Circuit state
        this.components = [
            { id: 1, name: 'Power Supply', x: 1, y: 1, working: true, type: 'source' },
            { id: 2, name: 'Main Switch', x: 3, y: 1, working: true, type: 'switch' },
            { id: 3, name: 'Resistor 1', x: 5, y: 1, working: Math.random() > 0.5, type: 'resistor' },
            { id: 4, name: 'LED 1', x: 7, y: 1, working: Math.random() > 0.4, type: 'led' },
            { id: 5, name: 'Fuse 1', x: 1, y: 3, working: Math.random() > 0.3, type: 'fuse' },
            { id: 6, name: 'Resistor 2', x: 3, y: 3, working: Math.random() > 0.5, type: 'resistor' },
            { id: 7, name: 'LED 2', x: 5, y: 3, working: Math.random() > 0.4, type: 'led' },
            { id: 8, name: 'Switch 2', x: 7, y: 3, working: Math.random() > 0.6, type: 'switch' },
            { id: 9, name: 'Resistor 3', x: 2, y: 2, working: Math.random() > 0.5, type: 'resistor' },
            { id: 10, name: 'LED 3', x: 4, y: 2, working: Math.random() > 0.4, type: 'led' },
            { id: 11, name: 'Fuse 2', x: 6, y: 2, working: Math.random() > 0.3, type: 'fuse' },
            { id: 12, name: 'Switch 3', x: 8, y: 2, working: Math.random() > 0.6, type: 'switch' }
        ];

        // Connections (simple graph)
        this.connections = [
            [1, 2], [2, 3], [3, 4], [1, 5], [5, 6], [6, 7], [3, 8], [7, 8],
            [2, 9], [9, 10], [10, 11], [11, 12], [4, 12], [8, 12]
        ];

        this.testLog = [];
        this.faultyComponent = null;
    }

    init() {
        console.log('Electrical Engineer career initialized');
        this.applyDifficultyModifiers();
        this.reset();
        this.findFault();
        this.renderCircuit();
        this.updateSelectedDisplay();
        this.updateDiagnosticAdvisor();
    }

    applyDifficultyModifiers() {
        const difficulty = gameState.currentDifficulty;
        if (difficulty === 'easy') {
            this.maxTests = 7; // More test attempts
            this.maxHints = 3;
            this.numFaults = 1;
        } else if (difficulty === 'hard') {
            this.maxTests = 4; // Fewer test attempts
            this.maxHints = 2;
            this.numFaults = 3; // Multiple faults
        } else {
            this.maxTests = 6;
            this.maxHints = 2;
            this.numFaults = 2;
        }
    }

    stop() {
        // Stop any running simulations (not needed for electrical engineer but here for compatibility)
    }

    reset() {
        this.testsUsed = 0;
        this.hintsUsed = 0;
        this.circuitFixed = false;
        this.testLog = [];
        this.selectedComponent = null;
        this.repairedComponents = []; // Clear the array
        this.testedComponents.clear();
        this.isCompleted = false;
        
        // Randomly break components based on difficulty
        this.components.forEach(c => {
            c.working = true;
            c.faultMode = null;
        });
        
        const breakableComponents = this.components.filter(c => c.id !== 1 && c.id !== 2);
        const numToBreak = Math.min(this.numFaults || 1, breakableComponents.length);
        
        for (let i = 0; i < numToBreak; i++) {
            const randomIndex = Math.floor(Math.random() * breakableComponents.length);
            const target = breakableComponents[randomIndex];
            target.working = false;
            target.faultMode = this.faultModes[Math.floor(Math.random() * this.faultModes.length)];
            breakableComponents.splice(randomIndex, 1); // Don't break the same twice
        }
        
        this.updateTestDisplay();
        this.clearTestLog();
    }

    findFault() {
        // Find all broken components
        this.faultyComponents = this.components.filter(c => !c.working);
        this.faultyComponent = this.faultyComponents[0]; // Keep for compatibility
    }

    renderCircuit() {
        const circuitBoard = document.getElementById('circuit-board');
        circuitBoard.innerHTML = '';
        circuitBoard.style.position = 'relative';
        circuitBoard.style.display = 'grid';
        circuitBoard.style.gridTemplateColumns = 'repeat(8, 1fr)';
        circuitBoard.style.gap = '10px';
        circuitBoard.style.padding = '20px';
        circuitBoard.style.backgroundColor = 'var(--color-bg-dark)';
        circuitBoard.style.borderRadius = '8px';

        // Create canvas for wires
        const canvas = document.createElement('canvas');
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '0';
        circuitBoard.appendChild(canvas);

        // Render components - ALL LOOK THE SAME
        this.components.forEach(component => {
            const compElement = document.createElement('div');
            compElement.className = 'circuit-component';
            compElement.style.gridColumn = component.x;
            compElement.style.gridRow = component.y;
            compElement.style.padding = '8px';
            compElement.style.display = 'flex';
            compElement.style.flexDirection = 'column';
            compElement.style.alignItems = 'center';
            compElement.style.gap = '4px';
            
            // Base color - darker if tested, normal if untested
            const baseColor = this.testedComponents.has(component.id) ? '#556B2F' : 'var(--color-success)';
            compElement.style.backgroundColor = baseColor;
            
            // Show if repaired
            if (this.repairedComponents.some(r => r.id === component.id)) {
                compElement.style.backgroundColor = '#2196F3';
            }
            
            compElement.style.border = '2px solid var(--color-border)';
            compElement.style.cursor = 'pointer';
            compElement.style.borderRadius = '4px';
            compElement.style.userSelect = 'none';
            compElement.style.position = 'relative';
            compElement.style.zIndex = '1';
            compElement.dataset.componentId = component.id;

            // Create sprite image container
            const spriteDiv = document.createElement('div');
            spriteDiv.style.width = '48px';
            spriteDiv.style.height = '48px';
            spriteDiv.style.backgroundImage = `url('${this.getComponentSprite(component.type)}')`;
            spriteDiv.style.backgroundSize = 'contain';
            spriteDiv.style.backgroundPosition = 'center';
            spriteDiv.style.backgroundRepeat = 'no-repeat';
            spriteDiv.style.flexShrink = '0';

            // Create label
            const labelDiv = document.createElement('div');
            labelDiv.style.fontSize = '10px';
            labelDiv.style.textAlign = 'center';
            labelDiv.style.fontWeight = 'bold';
            labelDiv.textContent = component.name;

            compElement.appendChild(spriteDiv);
            compElement.appendChild(labelDiv);

            if (this.selectedComponent && this.selectedComponent.id === component.id) {
                compElement.style.borderColor = 'var(--color-text)';
                compElement.style.boxShadow = '0 0 10px var(--color-text)';
            }

            compElement.addEventListener('click', () => this.selectComponent(component));
            circuitBoard.appendChild(compElement);
        });

        // Draw wires after components are added
        this.drawWires();
    }

    drawWires() {
        const circuitBoard = document.getElementById('circuit-board');
        const canvas = circuitBoard.querySelector('canvas');
        if (!canvas) return;

        // Set canvas size to match container
        const rect = circuitBoard.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Get component positions
        const componentPositions = new Map();
        this.components.forEach(comp => {
            const element = circuitBoard.querySelector(`[data-component-id="${comp.id}"]`);
            if (element) {
                const elemRect = element.getBoundingClientRect();
                const boardRect = circuitBoard.getBoundingClientRect();
                componentPositions.set(comp.id, {
                    x: elemRect.left - boardRect.left + elemRect.width / 2,
                    y: elemRect.top - boardRect.top + elemRect.height / 2
                });
            }
        });

        // Draw connections
        ctx.strokeStyle = '#4ECDC4'; // Teal color for wires
        ctx.lineWidth = 3;
        ctx.lineCap = 'square';

        this.connections.forEach(([id1, id2]) => {
            const pos1 = componentPositions.get(id1);
            const pos2 = componentPositions.get(id2);
            
            if (pos1 && pos2) {
                ctx.beginPath();
                ctx.moveTo(pos1.x, pos1.y);
                
                // Draw pixel-art style wires (right angles only)
                if (Math.abs(pos1.x - pos2.x) > Math.abs(pos1.y - pos2.y)) {
                    // Horizontal dominant - go horizontal first
                    const midX = (pos1.x + pos2.x) / 2;
                    ctx.lineTo(midX, pos1.y);
                    ctx.lineTo(midX, pos2.y);
                    ctx.lineTo(pos2.x, pos2.y);
                } else {
                    // Vertical dominant - go vertical first
                    const midY = (pos1.y + pos2.y) / 2;
                    ctx.lineTo(pos1.x, midY);
                    ctx.lineTo(pos2.x, midY);
                    ctx.lineTo(pos2.x, pos2.y);
                }
                
                ctx.stroke();
            }
        });
    }

    getComponentIcon(type) {
        const icons = {
            'source': '⚡',
            'switch': '◎',
            'resistor': '⬜',
            'led': '◉',
            'fuse': '🔌'
        };
        return icons[type] || '◯';
    }

    getComponentSprite(type) {
        const sprites = {
            'source': 'assets/images/PowerSupply.png',
            'switch': 'assets/images/Switch.png',
            'resistor': 'assets/images/Resistor.png',
            'led': 'assets/images/LED.png',
            'fuse': 'assets/images/Fuse.png'
        };
        return sprites[type] || '';
    }

    selectComponent(component) {
        this.selectedComponent = component;
        this.renderCircuit();
        this.updateSelectedDisplay();
        audioManager.playSFX('buttonClick');
    }

    updateSelectedDisplay() {
        const display = document.getElementById('selected-component-name');
        if (this.selectedComponent) {
            display.textContent = this.selectedComponent.name;
            display.style.color = 'var(--color-success)';
        } else {
            display.textContent = 'None';
            display.style.color = 'var(--color-text-secondary)';
        }
    }

    setTestMode(mode) {
        this.testMode = mode;
    }

    testCircuit() {
        if (!this.selectedComponent) {
            alert('Select a component first!');
            audioManager.playSFX('error');
            return;
        }

        if (this.testsUsed >= this.maxTests) {
            alert('Out of tests! Use a hint or repair a component.');
            audioManager.playSFX('error');
            return;
        }

        this.testsUsed++;
        this.testedComponents.add(this.selectedComponent.id);
        const component = this.selectedComponent;
        let result;

        switch(this.testMode) {
            case 'voltage':
                result = this.performVoltageTest(component);
                break;
            case 'continuity':
                result = this.performContinuityTest(component);
                break;
            case 'resistance':
                result = this.performResistanceTest(component);
                break;
            case 'visual':
                result = this.performVisualInspection(component);
                break;
        }

        this.addTestLog(`${component.name} [${this.testMode.toUpperCase()}]: ${result.reading} - ${result.message}`, result.suspicion);
        
        // Add fault type diagnosis if detected
        if (result.faultType) {
            this.addTestLog(`⚠️ DIAGNOSIS: ${result.faultType}`, 'diagnosis');
        }
        
        // Add strategic hint about circuit paths
        if (result.strategicHint) {
            this.addTestLog(`💡 ${result.strategicHint}`, 'info');
        }
        
        this.updateTestDisplay();
        this.updateDiagnosticAdvisor();
        this.renderCircuit(); // Re-render to show tested status
        audioManager.playSFX(result.suspicion === 'high' ? 'warning' : 'success');
    }

    performVoltageTest(component) {
        const fault = this.getFaultMode(component);
        if (!fault) {
            const variance = (Math.random() * 0.6 - 0.3).toFixed(1);
            const voltage = (12 + parseFloat(variance)).toFixed(1);
            
            // Give strategic hint about neighboring components
            const neighbors = this.getConnectedComponents(component.id);
            const faultyNeighbors = neighbors.filter(n => !n.working);
            
            let strategicHint = null;
            if (faultyNeighbors.length > 0) {
                strategicHint = 'Voltage normal here - fault is likely downstream or in another branch';
            }
            
            return { reading: `${voltage}V`, message: 'Voltage within normal range', suspicion: 'none', strategicHint };
        }

        const signatures = {
            open: { 
                reading: '0.0V', 
                message: 'No voltage detected', 
                suspicion: 'high',
                faultType: 'OPEN CIRCUIT',
                strategicHint: 'This component or something before it is blocking current'
            },
            short: { 
                reading: `${(Math.random() * 2).toFixed(1)}V (sag)`, 
                message: 'Voltage collapsed - possible short', 
                suspicion: 'high',
                faultType: 'SHORT CIRCUIT',
                strategicHint: 'Short circuit is draining voltage - check this component'
            },
            drift: { 
                reading: `${(Math.random() * 3 + 8).toFixed(1)}V`, 
                message: 'Lower than expected voltage', 
                suspicion: 'medium',
                faultType: 'PARAMETER DRIFT',
                strategicHint: 'Increased resistance somewhere - use resistance test'
            },
            intermittent: Math.random() > 0.5
                ? { reading: '0.0V (intermittent)', message: 'Voltage drops out intermittently', suspicion: 'medium', faultType: 'INTERMITTENT FAULT', strategicHint: 'Loose connection or failing component' }
                : { reading: '12.0V (intermittent)', message: 'Voltage sometimes normal, sometimes not', suspicion: 'medium', faultType: 'INTERMITTENT FAULT', strategicHint: 'Check for intermittent fault in this area' },
            corroded: { 
                reading: `${(Math.random() * 2 + 9).toFixed(1)}V`, 
                message: 'Voltage sag - possible corrosion', 
                suspicion: 'medium',
                faultType: 'CORROSION SUSPECTED',
                strategicHint: 'High resistance detected - try visual inspection'
            }
        };
        return signatures[fault] || signatures.drift;
    }

    performContinuityTest(component) {
        const fault = this.getFaultMode(component);
        if (!fault) {
            const normalRes = (Math.random() * 1.5 + 0.1).toFixed(2);
            return { reading: `${normalRes}Ω`, message: 'Good continuity', suspicion: 'none' };
        }

        const signatures = {
            open: { 
                reading: 'OL (open)', 
                message: 'No continuity - open circuit', 
                suspicion: 'high',
                strategicHint: 'Circuit is broken at this point - likely a blown fuse or broken connection'
            },
            short: { 
                reading: `${(Math.random() * 0.8 + 0.1).toFixed(2)}Ω`, 
                message: 'Very low resistance - possible short', 
                suspicion: 'high',
                strategicHint: 'Unintended path detected - check switches and connections'
            },
            drift: { 
                reading: `${(Math.random() * 5 + 2).toFixed(1)}Ω`, 
                message: 'Slightly elevated resistance', 
                suspicion: 'low',
                strategicHint: 'Resistance higher than expected but still conducting'
            },
            intermittent: Math.random() > 0.5
                ? { reading: 'Intermittent', message: 'Continuity fluctuating', suspicion: 'medium', strategicHint: 'Unstable connection - likely intermittent fault' }
                : { reading: 'OL (intermittent)', message: 'Opens under test', suspicion: 'medium', strategicHint: 'Connection fails intermittently' },
            corroded: { 
                reading: `${Math.floor(Math.random() * 400 + 80)}Ω`, 
                message: 'High resistance - likely corrosion', 
                suspicion: 'high',
                strategicHint: 'Severely degraded connection - check for corrosion with visual test'
            }
        };
        return signatures[fault] || signatures.drift;
    }

    performResistanceTest(component) {
        const expectedRes = component.type === 'resistor' ? 100 : 10;
        const fault = this.getFaultMode(component);
        if (!fault) {
            const variance = Math.random() * expectedRes * 0.15 - expectedRes * 0.07;
            const resistance = Math.max(1, Math.floor(expectedRes + variance));
            return { reading: `${resistance}Ω`, message: `Within tolerance of ${expectedRes}Ω`, suspicion: 'none' };
        }

        const signatures = {
            open: { 
                reading: 'OL (overload)', 
                message: 'Infinite resistance - open circuit', 
                suspicion: 'high',
                strategicHint: `${component.type === 'fuse' ? 'Fuse has blown' : component.type === 'led' ? 'LED is damaged' : 'Component has failed open'}` 
            },
            short: { 
                reading: `${(Math.random() * 1.5 + 0.1).toFixed(2)}Ω`, 
                message: 'Near zero resistance - short', 
                suspicion: 'high',
                strategicHint: `${component.type === 'switch' ? 'Switch may be stuck closed' : 'Internal short circuit detected'}` 
            },
            drift: { 
                reading: `${Math.floor(expectedRes * (Math.random() * 0.9 + 1.5))}Ω`, 
                message: `Out of tolerance vs ${expectedRes}Ω`, 
                suspicion: 'high',
                strategicHint: `${component.type === 'resistor' ? 'Resistor value has drifted significantly' : 'Component degraded - resistance out of spec'}` 
            },
            intermittent: Math.random() > 0.5
                ? { reading: `${Math.floor(expectedRes * 3)}Ω`, message: 'Resistance spikes intermittently', suspicion: 'medium', strategicHint: 'Loose internal connection causing variable resistance' }
                : { reading: `${(Math.random() * 2 + 0.5).toFixed(2)}Ω`, message: 'Occasional near-short readings', suspicion: 'medium', strategicHint: 'Intermittent short - component failing' },
            corroded: { 
                reading: `${Math.floor(expectedRes + Math.random() * 400 + 50)}Ω`, 
                message: 'High resistance - likely corrosion', 
                suspicion: 'high',
                strategicHint: 'Oxidation on terminals - visual inspection will confirm' 
            }
        };
        return signatures[fault] || signatures.drift;
    }

    performVisualInspection(component) {
        const fault = this.getFaultMode(component);
        if (!fault) {
            const normalObs = [
                { reading: 'Clean', message: 'Component appears in good condition', suspicion: 'none' },
                { reading: 'Normal wear', message: 'Expected wear and tear', suspicion: 'none' },
            ];
            return normalObs[Math.floor(Math.random() * normalObs.length)];
        }

        const signatures = {
            open: { 
                reading: 'Looks clean', 
                message: 'No visible damage (electrical open)', 
                suspicion: 'low',
                strategicHint: 'Internal failure - use continuity or resistance test to confirm'
            },
            short: { 
                reading: 'Slight discoloration', 
                message: 'Possible heat from short', 
                suspicion: 'medium',
                faultType: 'SHORT CIRCUIT',
                strategicHint: 'Heat damage visible - likely electrical short'
            },
            drift: { 
                reading: 'Looks normal', 
                message: 'No visible issue (electrical drift)', 
                suspicion: 'low',
                strategicHint: 'Parameter drift invisible - use resistance test to detect'
            },
            intermittent: { 
                reading: 'Looks normal', 
                message: 'No obvious damage (intermittent)', 
                suspicion: 'low',
                strategicHint: 'Intermittent faults hard to see - may need multiple electrical tests'
            },
            corroded: { 
                reading: 'Corrosion visible', 
                message: 'Green/white residue on terminals', 
                suspicion: 'high',
                faultType: 'CORROSION CONFIRMED',
                strategicHint: 'Clear corrosion visible - this component needs replacement' 
            }
        };
        return signatures[fault] || signatures.open;
    }

    getFaultMode(component) {
        if (!component || component.working) return null;
        return component.faultMode || 'open';
    }

    getConnectedComponents(componentId) {
        const connected = [];
        this.connections.forEach(([id1, id2]) => {
            if (id1 === componentId) {
                const comp = this.components.find(c => c.id === id2);
                if (comp) connected.push(comp);
            } else if (id2 === componentId) {
                const comp = this.components.find(c => c.id === id1);
                if (comp) connected.push(comp);
            }
        });
        return connected;
    }

    addTestLog(entry, suspicion = 'low') {
        this.testLog.push(`Test ${this.testsUsed}: ${entry}`);
        const logElement = document.getElementById('test-log');
        const logEntry = document.createElement('div');
        logEntry.style.padding = '8px';
        logEntry.style.marginBottom = '4px';
        logEntry.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
        logEntry.style.borderLeft = '3px solid';
        logEntry.style.fontSize = '9px';
        logEntry.style.lineHeight = '1.4';
        
        // Color code by suspicion level
        if (suspicion === 'high') {
            logEntry.style.borderLeftColor = '#E74C3C';
            logEntry.style.color = '#FF9999';
        } else if (suspicion === 'medium') {
            logEntry.style.borderLeftColor = '#F39C12';
            logEntry.style.color = '#FFD699';
        } else if (suspicion === 'diagnosis') {
            logEntry.style.borderLeftColor = '#FF6B9D';
            logEntry.style.color = '#FFB3D1';
            logEntry.style.fontWeight = 'bold';
            logEntry.style.fontSize = '10px';
        } else if (suspicion === 'info') {
            logEntry.style.borderLeftColor = '#45B7D1';
            logEntry.style.color = '#A8E6FF';
            logEntry.style.fontStyle = 'italic';
        } else {
            logEntry.style.borderLeftColor = '#2ECC71';
            logEntry.style.color = '#99EE99';
        }
        
        logEntry.textContent = entry;
        logElement.appendChild(logEntry);
        logElement.scrollTop = logElement.scrollHeight;
    }

    updateTestDisplay() {
        document.getElementById('tests-remaining').textContent = this.maxTests - this.testsUsed;
        document.getElementById('hints-remaining').textContent = this.maxHints - this.hintsUsed;
    }

    updateDiagnosticAdvisor() {
        // Update tested count
        document.getElementById('tested-count').textContent = this.testedComponents.size;
        
        // Update faults found
        const confirmedFaults = this.components.filter(c => 
            this.testedComponents.has(c.id) && !c.working
        );
        document.getElementById('faults-found').textContent = confirmedFaults.length;
        document.getElementById('total-faults').textContent = this.numFaults;
        
        // Update working components list - show count instead of names
        const workingList = document.getElementById('working-components');
        const workingComps = this.components.filter(c => 
            this.testedComponents.has(c.id) && c.working
        );
        if (workingComps.length > 0) {
            workingList.innerHTML = `<div style="color: #99EE99; font-size: 9px;">✓ ${workingComps.length} component${workingComps.length > 1 ? 's' : ''} confirmed working</div>`;
        } else {
            workingList.innerHTML = '<div style="color: #666; font-size: 9px;">Test components to confirm working status</div>';
        }
        
        // Update problem descriptions instead of listing components
        const suspiciousList = document.getElementById('faulty-components');
        const problems = [];
        
        this.components.filter(c => !c.working).forEach(c => {
            const fault = c.faultMode || 'open';
            switch(fault) {
                case 'open':
                    problems.push('🔌 One component has an open circuit (no continuity)');
                    break;
                case 'short':
                    problems.push('⚡ One component is creating a short circuit');
                    break;
                case 'drift':
                    problems.push('📊 One component shows out-of-tolerance resistance');
                    break;
                case 'intermittent':
                    problems.push('🔄 One component appears to have intermittent failures');
                    break;
                case 'corroded':
                    problems.push('🧪 One component shows signs of corrosion or oxidation');
                    break;
            }
        });
        
        if (problems.length > 0) {
            // Remove duplicates and show unique problems
            const uniqueProblems = [...new Set(problems)];
            suspiciousList.innerHTML = uniqueProblems.map((p, i) => 
                `<div style="padding: 4px; color: #FF9999; font-size: 9px;">${p}</div>`
            ).join('');
        } else {
            suspiciousList.innerHTML = '<div style="color: #666; font-size: 9px;">No problems detected yet</div>';
        }
        
        // Suggest next test
        const suggestionEl = document.getElementById('test-suggestion');
        const untestedFaulty = this.components.filter(c => !c.working && !this.testedComponents.has(c.id));
        
        if (untestedFaulty.length > 0) {
            suggestionEl.innerHTML = `You've identified problems but haven't fully tested them. Try different test modes on suspected components to pinpoint the exact faults.`;
        } else if (confirmedFaults.length < this.numFaults) {
            const untestedGood = this.components.filter(c => c.working && !this.testedComponents.has(c.id));
            if (untestedGood.length > 0) {
                suggestionEl.innerHTML = `Continue testing more components to confirm which ones are working and narrow down the fault location.`;
            } else {
                suggestionEl.innerHTML = `All components have been tested! You've found ${confirmedFaults.length} problem${confirmedFaults.length > 1 ? 's' : ''}. Ready to make repairs!`;
            }
        } else {
            suggestionEl.innerHTML = `All ${confirmedFaults.length} fault${confirmedFaults.length > 1 ? 's' : ''} have been confirmed! Now repair the faulty components.`;
        }
    }

    useHint() {
        if (this.hintsUsed >= this.maxHints) {
            alert('No hints remaining!');
            audioManager.playSFX('error');
            return;
        }

        this.hintsUsed++;
        this.updateTestDisplay();

        // Provide different types of hints
        const hintTypes = [
            () => {
                // Eliminate one good component
                const workingComps = this.components.filter(c => c.working && c.id !== 1 && c.id !== 2);
                if (workingComps.length > 0) {
                    const hint = workingComps[Math.floor(Math.random() * workingComps.length)];
                    this.addTestLog(`HINT: ${hint.name} is functioning normally`, 'none');
                }
            },
            () => {
                // Narrow down region
                const faultyRegion = this.faultyComponents[0].x <= 4 ? 'left half' : 'right half';
                this.addTestLog(`HINT: The fault is in the ${faultyRegion} of the circuit`, 'none');
            },
            () => {
                // Type hint
                const faultyType = this.faultyComponents[0].type;
                const typeNames = { 'resistor': 'resistors', 'led': 'LEDs', 'fuse': 'fuses', 'switch': 'switches' };
                this.addTestLog(`HINT: Check the ${typeNames[faultyType] || 'components'}`, 'none');
            }
        ];

        const hint = hintTypes[Math.floor(Math.random() * hintTypes.length)];
        hint();
        audioManager.playSFX('buttonClick');
    }

    repairComponent() {
        if (!this.selectedComponent) {
            alert('Select a component to repair first!');
            audioManager.playSFX('error');
            return;
        }

        // Check if already repaired
        if (this.repairedComponents.some(r => r.id === this.selectedComponent.id)) {
            alert('You have already repaired this component!');
            audioManager.playSFX('error');
            return;
        }

        this.repairedComponents.push(this.selectedComponent);
        this.renderCircuit();
        this.addTestLog(`REPAIR ATTEMPT: Replaced ${this.selectedComponent.name}`, 'none');
        
        // Check if all faults are fixed
        const allFaultsRepaired = this.faultyComponents.every(fault => 
            this.repairedComponents.some(r => r.id === fault.id)
        );
        
        if (allFaultsRepaired) {
            setTimeout(() => {
                this.complete();
            }, 500);
            audioManager.playSFX('success');
        } else {
            const remainingFaults = this.faultyComponents.length - this.repairedComponents.filter(r => 
                this.faultyComponents.some(f => f.id === r.id)
            ).length;
            this.addTestLog(`${remainingFaults} fault${remainingFaults > 1 ? 's' : ''} remaining...`, 'none');
            audioManager.playSFX('buttonClick');
        }
        
        document.getElementById('hints-remaining').textContent = this.maxHints - this.hintsUsed;
    }

    clearTestLog() {
        document.getElementById('test-log').innerHTML = '';
        this.testLog = [];
    }

    complete() {
        if (this.isCompleted) return;
        this.isCompleted = true;

        let outcome, score, skills, description, badgeIcon;

        // Check if all faults were successfully repaired
        let allFixed = false;
        if (this.repairedComponents.length > 0) {
            // Check if ALL faulty components were repaired
            allFixed = this.faultyComponents.every(fault => 
                this.repairedComponents.some(r => r.id === fault.id)
            );
        }

        const efficiency = this.maxTests - this.testsUsed;
        const hintsUsed = this.hintsUsed;
        const wrongRepairs = this.repairedComponents.filter(r => 
            !this.faultyComponents.some(f => f.id === r.id)
        ).length;

        if (allFixed) {
            if (efficiency >= 3 && hintsUsed === 0 && wrongRepairs === 0) {
                outcome = 'Master Diagnostician';
                score = 1000;
                skills = ['Advanced Testing', 'Critical Thinking', 'Efficiency', 'Perfect Diagnosis'];
                description = `Exceptional! You found and repaired all ${this.numFaults} fault${this.numFaults > 1 ? 's' : ''} with minimal testing and no hints.`;
                badgeIcon = '⚡';
            } else if (efficiency >= 1 && wrongRepairs === 0) {
                outcome = 'Successful Repair';
                score = 850;
                skills = ['Technical Diagnosis', 'Problem Solving', 'Component Testing'];
                description = `Good work! You successfully identified and repaired all ${this.numFaults} faulty component${this.numFaults > 1 ? 's' : ''}.${hintsUsed > 0 ? ` (Used ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''})` : ''}`;
                badgeIcon = '🔧';
            } else if (wrongRepairs === 0) {
                outcome = 'Repair Completed';
                score = 700;
                skills = ['Persistence', 'Basic Diagnosis'];
                description = `You fixed the circuit, but used all available resources.${hintsUsed > 0 ? ` (${hintsUsed} hint${hintsUsed > 1 ? 's' : ''} used)` : ''}`;
                badgeIcon = '✓';
            } else {
                outcome = 'Successful but Wasteful';
                score = 600 - (wrongRepairs * 50);
                skills = ['Determination', 'Trial and Error'];
                description = `You fixed all faults, but also replaced ${wrongRepairs} working component${wrongRepairs > 1 ? 's' : ''}.`;
                badgeIcon = '🔧';
            }
        } else if (this.repairedComponents.length > 0) {
            // Repaired some but not all components
            const correctRepairs = this.repairedComponents.filter(r => 
                this.faultyComponents.some(f => f.id === r.id)
            ).length;
            outcome = 'Incomplete Repair';
            score = 400 + (correctRepairs * 100);
            skills = ['Learning Experience', 'Partial Success'];
            const faultyNames = this.faultyComponents.map(f => f.name).join(', ');
            description = `You repaired ${correctRepairs} of ${this.numFaults} faults. All faulty components were: ${faultyNames}.`;
            badgeIcon = '✕';
        } else {
            // Ran out of tests without repair
            outcome = 'Incomplete Diagnosis';
            score = 300;
            skills = ['Needs More Practice'];
            const faultyNames = this.faultyComponents.map(f => f.name).join(', ');
            description = `You ran out of tests without attempting any repairs. The faults were in: ${faultyNames}.`;
            badgeIcon = '?';
        }

        // Bonus for multiple faults (hard mode)
        if (this.numFaults > 1 && allFixed && wrongRepairs === 0) {
            score += 200;
            skills.push('Multiple Fault Detection');
        }

        window.completeCareer('electrical-engineer', {
            outcome,
            score,
            skills,
            description,
            badgeIcon
        });
    }
}

window.electricalEngineerCareer = new ElectricalEngineerCareer();
