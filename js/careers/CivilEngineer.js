/**
 * Civil Engineer Career Simulation
 * Bridge design and load testing
 */

class CivilEngineerCareer {
    constructor() {
        this.budget = 2500;
        this.budgetSpent = 0;
        this.selectedMaterial = 'road';
        this.gridWidth = 10;
        this.gridHeight = 6;
        this.bridgeGrid = [];
        this.tested = false;
        this.testCount = 0;
        this.maxTestCount = 1;
        this.stressMap = [];
        this.maxStress = 0;
        this.isCompleted = false;
        
        // Material costs - adjust based on difficulty
        this.materialCosts = {
            'road': 60,
            'beam': 100,
            'truss': 150,
            'steel-base': 200
        };
    }

    init() {
        console.log('Civil Engineer career initialized');
        this.applyDifficultyModifiers();
        this.reset();
        this.renderGrid();
    }

    applyDifficultyModifiers() {
        const difficulty = gameState.currentDifficulty;
        if (difficulty === 'easy') {
            this.budget = 3500; // More budget
            this.stressThreshold = 0.8; // More forgiving stress limit
        } else if (difficulty === 'hard') {
            this.budget = 1500; // Less budget
            this.stressThreshold = 0.5; // Stricter stress limit
        } else {
            this.budget = 2500;
            this.stressThreshold = 0.65;
        }
    }

    reset() {
        // Initialize empty grid
        this.bridgeGrid = [];
        for (let y = 0; y < this.gridHeight; y++) {
            const row = [];
            for (let x = 0; x < this.gridWidth; x++) {
                row.push(null);
            }
            this.bridgeGrid.push(row);
        }

        // Calculate car row based on difficulty
        let carRowOffset = 4; // Easy: row 2 (gridHeight - 4)
        const difficulty = gameState.currentDifficulty;
        if (difficulty === 'normal') carRowOffset = 5; // Normal: one row higher
        else if (difficulty === 'hard') carRowOffset = 6; // Hard: two rows higher
        this.carRow = this.gridHeight - carRowOffset;

        // Reset state
        this.budgetSpent = 0;
        this.tested = false;
        this.testCount = 0;
        this.maxStress = 0;
        this.isCompleted = false;

        // Update UI panels
        this.updateBudgetDisplay();
        const testItem = document.querySelector('.constraint-item:nth-child(3)');
        if (testItem) {
            testItem.classList.add('pending');
            testItem.classList.remove('ok');
            const loadCheck = document.getElementById('load-check');
            if (loadCheck) loadCheck.textContent = 'Not tested';
        }

        this.updateConstraints();
    }

    renderGrid() {
        const gridContainer = document.getElementById('bridge-grid');
        gridContainer.innerHTML = '';
        gridContainer.style.display = 'grid';
        gridContainer.style.gridTemplateColumns = `repeat(${this.gridWidth}, 1fr)`;
        gridContainer.style.gap = '2px';
        gridContainer.style.padding = '10px';
        gridContainer.style.backgroundColor = 'var(--color-bg-dark)';
        gridContainer.style.position = 'relative';
        gridContainer.style.pointerEvents = 'auto'; // Ensure grid is clickable
        
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = document.createElement('div');
                cell.className = 'bridge-cell';
                cell.style.width = '40px';
                cell.style.height = '40px';
                cell.style.backgroundColor = 'var(--color-bg-dark)';
                cell.style.border = '2px solid var(--color-border)';
                cell.style.cursor = 'pointer';
                cell.style.display = 'flex';
                cell.style.alignItems = 'center';
                cell.style.justifyContent = 'center';
                cell.style.pointerEvents = 'auto'; // Ensure cell is clickable
                cell.dataset.x = x;
                cell.dataset.y = y;
                
                // Display material if present; otherwise ensure a clean empty cell
                const material = this.bridgeGrid[y][x];
                if (material) {
                    const sprite = this.getMaterialSprite(material);
                    cell.style.borderColor = 'var(--color-text)';
                    
                    // If tested, show stress outlines while keeping the material visible
                    const stress = (this.stressMap[y] && this.stressMap[y][x] !== undefined) ? this.stressMap[y][x] : 0;
                    const hasStressData = this.tested && this.maxStress > 0;
                    if (hasStressData) {
                        const intensity = Math.min(stress / this.maxStress, 1);
                        // Keep the sprite visible; use border to show stress severity
                        if (sprite) {
                            cell.textContent = '';
                            cell.style.backgroundImage = `url('${sprite}')`;
                            cell.style.backgroundSize = 'cover';
                            cell.style.backgroundPosition = 'center';
                            cell.style.backgroundRepeat = 'no-repeat';
                            cell.style.backgroundColor = 'var(--color-bg-dark)';
                        } else {
                            cell.textContent = this.getMaterialSymbol(material);
                            cell.style.backgroundImage = 'none';
                            cell.style.backgroundColor = this.getMaterialColor(material);
                        }

                        cell.style.opacity = '1';
                        if (intensity > 0.8) {
                            cell.style.borderColor = 'var(--color-danger)';
                            cell.style.boxShadow = '0 0 0 2px var(--color-danger)';
                        } else if (intensity > 0.5) {
                            cell.style.borderColor = 'var(--color-warning)';
                            cell.style.boxShadow = '0 0 0 2px var(--color-warning)';
                        } else {
                            cell.style.borderColor = 'var(--color-success)';
                            cell.style.boxShadow = '0 0 0 2px var(--color-success)';
                        }
                    } else {
                        cell.style.opacity = '1';
                        cell.style.boxShadow = 'none';
                        cell.style.borderColor = 'var(--color-text)';
                        if (sprite) {
                            cell.textContent = '';
                            cell.style.backgroundImage = `url('${sprite}')`;
                            cell.style.backgroundSize = 'cover';
                            cell.style.backgroundPosition = 'center';
                            cell.style.backgroundRepeat = 'no-repeat';
                            cell.style.backgroundColor = 'var(--color-bg-dark)';
                        } else {
                            cell.textContent = this.getMaterialSymbol(material);
                            cell.style.backgroundImage = 'none';
                            cell.style.backgroundColor = this.getMaterialColor(material);
                        }
                    }
                } else {
                    cell.textContent = '';
                    cell.style.backgroundImage = 'none';
                    cell.style.backgroundColor = 'var(--color-bg-dark)';
                    cell.style.borderColor = 'var(--color-border)';
                    cell.style.boxShadow = 'none';
                    cell.style.opacity = '1';
                }
                
                // Add arrow indicators to first and last cells of car row
                if (y === this.carRow) {
                    if (x === 0) {
                        // Left arrow (points right)
                        const arrow = document.createElement('div');
                        arrow.textContent = '▶';
                        arrow.style.position = 'absolute';
                        arrow.style.fontSize = '24px';
                        arrow.style.color = 'var(--color-warning)';
                        arrow.style.textShadow = '0 0 4px rgba(0,0,0,0.8)';
                        arrow.style.pointerEvents = 'none';
                        arrow.style.zIndex = '10';
                        cell.style.position = 'relative';
                        cell.appendChild(arrow);
                    } else if (x === this.gridWidth - 1) {
                        // Right arrow (points left)
                        const arrow = document.createElement('div');
                        arrow.textContent = '◀';
                        arrow.style.position = 'absolute';
                        arrow.style.fontSize = '24px';
                        arrow.style.color = 'var(--color-warning)';
                        arrow.style.textShadow = '0 0 4px rgba(0,0,0,0.8)';
                        arrow.style.pointerEvents = 'none';
                        arrow.style.zIndex = '10';
                        cell.style.position = 'relative';
                        cell.appendChild(arrow);
                    }
                }
                
                cell.addEventListener('click', () => this.cellClicked(x, y));
                gridContainer.appendChild(cell);
            }
        }
    }

    getMaterialSymbol(material) {
        const symbols = {
            'road': '━',
            'beam': '═',
            'truss': '╱',
            'steel-base': '~'
        };
        return symbols[material] || '·';
    }

    getMaterialSprite(material) {
        const sprites = {
            'road': 'assets/images/Road.png',
            'beam': 'assets/images/Beam.png',
            'truss': 'assets/images/Truss.png',
            'steel-base': 'assets/images/Steel Base.png'
        };
        return sprites[material] || null;
    }

    getMaterialColor(material) {
        const colors = {
            'road': '#8B4513',
            'beam': '#A0522D',
            'truss': '#CD853F',
            'steel-base': '#FFB6C1'
        };
        return colors[material] || 'var(--color-bg-dark)';
    }

    cellClicked(x, y) {
        if (this.selectedMaterial === 'remove') {
            // Remove material
            if (this.bridgeGrid[y][x]) {
                const cost = this.materialCosts[this.bridgeGrid[y][x]];
                this.budgetSpent -= cost * 0.8; // 80% refund
                this.budgetSpent = Math.max(0, this.budgetSpent);
                this.bridgeGrid[y][x] = null;
                audioManager.playSFX('materialRemove');
            }
        } else {
            // Place material only if cell is empty (allow negative budget)
            if (!this.bridgeGrid[y][x]) {
                const cost = this.materialCosts[this.selectedMaterial];
                this.bridgeGrid[y][x] = this.selectedMaterial;
                this.budgetSpent += cost;
                audioManager.playSFX('materialPlace');
            }
        }
        
        // Any change invalidates the previous test; reset tested state so blocks stay visible
        if (this.tested) {
            this.tested = false;
            this.maxStress = 0;
            this.stressMap = [];
        }
        
        this.updateBudgetDisplay();
        this.updateConstraints();
        this.renderGrid();
    }

    selectMaterial(material) {
        this.selectedMaterial = material;
    }

    testLoad() {
        // Check if bridge can be tested
        if (!this.bridgeGrid.some(row => row.some(cell => cell))) {
            alert('Bridge must have at least one piece!');
            audioManager.playSFX('error');
            return;
        }

        this.tested = true;
        this.calculateStress();
        this.renderGrid();
        audioManager.playSFX('stressTest');
    }

    testBridge() {
        // First must run load test to calculate stress
        if (!this.tested) {
            alert('Must run TEST LOAD first!');
            audioManager.playSFX('error');
            console.log('TEST BRIDGE clicked but TEST LOAD not run yet');
            return;
        }

        console.log('TEST BRIDGE started - testing car path...');
        // carRow is already set in reset() based on difficulty
        const carRow = this.carRow;
        const roadRow = carRow + 1;
        console.log(`Starting car test at row ${carRow} (gridHeight: ${this.gridHeight})`);
        console.log(`Car will appear at row ${carRow}, checking road at row ${roadRow}`);
        console.log(`Grid contents at car row ${carRow}:`, this.bridgeGrid[carRow]);
        console.log(`Grid contents at road row ${roadRow}:`, this.bridgeGrid[roadRow]);
        let carPassed = true;
        
        // Check if car can traverse the bridge (needs road below at all positions)
        for (let x = 0; x < this.gridWidth; x++) {
            // Check if there's a road at roadRow (one below the car)
            if (this.bridgeGrid[roadRow][x] !== 'road') {
                console.log(`No road at [${x}, ${roadRow}]`);
                carPassed = false;
                break;
            }
            
            // Check if that road is in good condition (not red from stress)
            const roadStress = this.stressMap[roadRow][x];
            const stressThreshold = this.stressThreshold * 100;
            console.log(`Road at [${x}, ${roadRow}] stress: ${roadStress.toFixed(1)}, threshold: ${stressThreshold}`);
            if (roadStress >= stressThreshold) {
                console.log(`Road at [${x}, ${roadRow}] is too stressed!`);
                carPassed = false;
                break;
            }
        }
        
        console.log(`Car test result: ${carPassed ? 'PASS' : 'FAIL'}`);
        
        // Always animate the car, let the animation determine pass/fail
        console.log('Starting car animation...');
        this.animateCarAcross(carRow);
    }

    animateCarAcross(row) {
        console.log('=== ANIMATECARACROSS CALLED ===');
        const gridContainer = document.getElementById('bridge-grid');
        console.log('gridContainer found:', gridContainer);
        console.log('gridContainer is in DOM:', document.body.contains(gridContainer));
        
        // Get grid position relative to viewport
        const gridRect = gridContainer.getBoundingClientRect();
        console.log(`Grid rect: top=${gridRect.top}, left=${gridRect.left}, width=${gridRect.width}, height=${gridRect.height}`);
        
        // Remove existing overlay
        let carOverlay = document.getElementById('car-animation-overlay');
        if (carOverlay) {
            console.log('Removing existing overlay');
            carOverlay.remove();
        }
        
        // Create overlay container
        carOverlay = document.createElement('div');
        carOverlay.id = 'car-animation-overlay';
        carOverlay.style.position = 'fixed';
        carOverlay.style.top = gridRect.top + 'px';
        carOverlay.style.left = gridRect.left + 'px';
        carOverlay.style.width = gridRect.width + 'px';
        carOverlay.style.height = gridRect.height + 'px';
        carOverlay.style.pointerEvents = 'none';
        carOverlay.style.zIndex = '10000';
        carOverlay.style.overflow = 'visible';
        
        console.log('About to append overlay to body');
        console.log('document.body exists:', !!document.body);
        document.body.appendChild(carOverlay);
        console.log('Overlay appended to body');
        console.log('Overlay is in DOM:', document.body.contains(carOverlay));
        
        // Verify overlay exists
        const checkOverlay = document.getElementById('car-animation-overlay');
        console.log('Overlay found in DOM after append:', !!checkOverlay);
        console.log('Overlay computed style:', window.getComputedStyle(carOverlay).position);
        console.log('Overlay computed z-index:', window.getComputedStyle(carOverlay).zIndex);
        
        // Create car element
        const carElement = document.createElement('div');
        carElement.id = 'car-emoji';
        carElement.style.position = 'absolute';
        carElement.style.width = '60px';
        carElement.style.height = '60px';
        carElement.style.display = 'flex';
        carElement.style.alignItems = 'center';
        carElement.style.justifyContent = 'center';
        carElement.style.pointerEvents = 'none';
        carElement.style.transform = 'scaleX(-1)'; // Mirror horizontally
        carElement.style.backgroundImage = 'url(assets/images/Car.png)';
        carElement.style.backgroundSize = 'contain';
        carElement.style.backgroundPosition = 'center';
        carElement.style.backgroundRepeat = 'no-repeat';
        carElement.style.border = 'none';
        
        carOverlay.appendChild(carElement);
        console.log('Car element appended to overlay');
        console.log('Car found in overlay:', carOverlay.contains(carElement));
        
        let carX = 0;
        const animationSpeed = 300;
        let isFirstMove = true;
        
        const moveCarFrame = () => {
            console.log(`moveCarFrame called: carX=${carX}, gridWidth=${this.gridWidth}`);
            
            // Play car start sound on first movement
            if (isFirstMove) {
                audioManager.playSFX('carStart');
                isFirstMove = false;
            }

            if (carX >= this.gridWidth) {
                // Car made it across!
                console.log('Car reached end, removing overlay');
                carOverlay.remove();
                this.addEvent('Car successfully crossed!');
                audioManager.playSFX('buttonClick');
                console.log('Car made it! Removing overlay.');
                setTimeout(() => {
                    this.complete(true);
                }, 1500);
                return;
            }

            // First, position the car on the current cell so movement is visible
            const cell = gridContainer.querySelector(`.bridge-cell[data-x="${carX}"][data-y="${row}"]`);
            if (cell) {
                const cellRect = cell.getBoundingClientRect();
                const posX = cellRect.left - gridRect.left + (cellRect.width - 60) / 2;
                const posY = cellRect.top - gridRect.top + (cellRect.height - 60) / 2;
                carElement.style.left = posX + 'px';
                carElement.style.top = posY + 'px';
                console.log(`Car positioned at x=${carX}, row=${row}, pos=(${posX}, ${posY})`);
            } else {
                console.warn('Target cell not found for car position', { carX, row });
            }

            // Now check if car can continue (road exists below and isn't too stressed)
            const roadRow = row + 1;
            const hasRoad = this.bridgeGrid[roadRow][carX] === 'road';
            const roadStress = this.stressMap[roadRow] ? this.stressMap[roadRow][carX] : 0;
            const stressThreshold = this.stressThreshold * 100;

            if (!hasRoad || roadStress >= stressThreshold) {
                // Car crashes and stays at current cell for a moment
                console.log(`Car crashed at x=${carX}: hasRoad=${hasRoad}, stress=${roadStress}, threshold=${stressThreshold}`);
                this.addEvent(`Car crashed at position ${carX + 1}!`);
                audioManager.playSFX('carCrash');
                setTimeout(() => {
                    carOverlay.remove();
                    this.complete(false);
                }, 3500); // Show crash for 3.5 seconds
                return;
            }

            carX++;
            setTimeout(moveCarFrame, animationSpeed);
        };
        
        console.log('Starting moveCarFrame');
        moveCarFrame();
    }

    calculateStress(multiplier = 1) {
        // Initialize stress map
        this.stressMap = [];
        for (let y = 0; y < this.gridHeight; y++) {
            this.stressMap[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.stressMap[y][x] = 0;
            }
        }

        // Calculate stress deterministically based on structure
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const material = this.bridgeGrid[y][x];
                if (!material) continue;

                // Base stress depends on position (higher = more stress)
                // BUT if this block has nothing below it, it's sitting on the ground (no stress)
                let baseStress;
                const isOnGround = (y === this.gridHeight - 1);
                
                if (isOnGround) {
                    // Foundation blocks have minimal base stress
                    baseStress = 5;
                } else {
                    baseStress = (this.gridHeight - y) * 10; // Top has more stress
                    
                    // Add stress based on horizontal position (middle has more stress)
                    // BUT only if this block is supporting something above AND has no direct support below
                    let hasSomethingAbove = false;
                    if (y > 0) {
                        // Check if there's any material in the three cells above
                        if (this.bridgeGrid[y - 1][x]) hasSomethingAbove = true;
                        if (x > 0 && this.bridgeGrid[y - 1][x - 1]) hasSomethingAbove = true;
                        if (x < this.gridWidth - 1 && this.bridgeGrid[y - 1][x + 1]) hasSomethingAbove = true;
                    }
                    
                    // Check if this block has direct support below (before calculating support strength)
                    let hasDirectSupportBelow = false;
                    if (y < this.gridHeight - 1 && this.bridgeGrid[y + 1][x]) {
                        hasDirectSupportBelow = true;
                    }
                    
                    // Only add distance-from-center stress if supporting something AND no support below
                    if (hasSomethingAbove && !hasDirectSupportBelow) {
                        const distanceFromCenter = Math.abs(x - this.gridWidth / 2);
                        baseStress += (this.gridWidth / 2 - distanceFromCenter) * 5;
                    }
                }
                
                // Count supporting neighbors (below and diagonal-below)
                let supportCount = 0;
                let supportStrength = 0;
                if (y < this.gridHeight - 1) {
                    // Check directly below
                    const below = this.bridgeGrid[y + 1][x];
                    if (below) {
                        supportCount++;
                        // Stronger materials provide better support
                        if (below === 'steel-base') supportStrength += 4;
                        else if (below === 'truss') supportStrength += 3;
                        else if (below === 'beam') supportStrength += 2;
                        else if (below === 'road') supportStrength += 1;
                    }
                    // Check diagonal supports
                    if (x > 0 && this.bridgeGrid[y + 1][x - 1]) {
                        supportCount++;
                        const diagLeft = this.bridgeGrid[y + 1][x - 1];
                        if (diagLeft === 'steel-base') supportStrength += 2;
                        else if (diagLeft === 'truss') supportStrength += 1.5;
                        else if (diagLeft === 'beam') supportStrength += 1;
                    }
                    if (x < this.gridWidth - 1 && this.bridgeGrid[y + 1][x + 1]) {
                        supportCount++;
                        const diagRight = this.bridgeGrid[y + 1][x + 1];
                        if (diagRight === 'steel-base') supportStrength += 2;
                        else if (diagRight === 'truss') supportStrength += 1.5;
                        else if (diagRight === 'beam') supportStrength += 1;
                    }
                }
                
                // Support reduces stress significantly
                const supportReduction = Math.min(0.9, supportStrength * 0.15); // Max 90% reduction
                baseStress *= (1 - supportReduction);
                
                // Less support = more stress
                // BUT: foundation blocks and blocks with good support don't need multiplier
                let supportMultiplier = 1.0;
                if (!isOnGround && supportCount === 0) {
                    supportMultiplier = 2.5; // No support = much more stress
                } else if (!isOnGround && supportCount === 1) {
                    supportMultiplier = 1.5; // One support = slight increase
                }
                baseStress *= supportMultiplier;
                
                // Apply test difficulty multiplier
                baseStress *= multiplier;
                
                // Apply material resistance
                switch(material) {
                    case 'road':
                        this.stressMap[y][x] = baseStress * 1.5; // Weak
                        break;
                    case 'beam':
                        this.stressMap[y][x] = baseStress * 1.0; // Medium
                        break;
                    case 'truss':
                        this.stressMap[y][x] = baseStress * 0.7; // Strong
                        break;
                    case 'steel-base':
                        this.stressMap[y][x] = baseStress * 0.5; // Very strong
                        break;
                }
            }
        }

        // Find max stress
        this.maxStress = 0;
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                this.maxStress = Math.max(this.maxStress, this.stressMap[y][x]);
            }
        }
    }

    clearBridge() {
        this.reset();
        this.renderGrid();
    }

    stop() {
        // Clean up overlays when exiting the career
        const carOverlay = document.getElementById('car-animation-overlay');
        if (carOverlay) carOverlay.remove();
    }

    updateBudgetDisplay() {
        document.getElementById('budget-remaining').textContent = this.budget - this.budgetSpent;
        
        const budgetCheck = document.querySelector('.constraint-item:nth-child(1)');
        if (this.budgetSpent <= this.budget) {
            budgetCheck.classList.remove('error');
            budgetCheck.classList.add('ok');
        } else {
            budgetCheck.classList.remove('ok');
            budgetCheck.classList.add('error');
        }
    }

    updateConstraints() {
        // Budget check
        const budgetOk = this.budgetSpent <= this.budget;
        const budgetItem = document.querySelector('.constraint-item:nth-child(1)');
        const budgetIcon = budgetItem.querySelector('.constraint-icon');
        budgetItem.classList.toggle('error', !budgetOk);
        budgetItem.classList.toggle('ok', budgetOk);
        budgetIcon.textContent = budgetOk ? '✓' : '✗';
        document.getElementById('budget-check').textContent = budgetOk ? 'OK' : 'Over budget';

        // Check if span is connected from left to right (deck must connect left edge to right edge)
        const spanOk = this.isSpanConnected();
        const spanItem = document.querySelector('.constraint-item:nth-child(2)');
        const spanIcon = spanItem.querySelector('.constraint-icon');
        spanItem.classList.toggle('error', !spanOk);
        spanItem.classList.toggle('ok', spanOk);
        spanIcon.textContent = spanOk ? '✓' : '✗';
        document.getElementById('span-check').textContent = spanOk ? 'Connected' : 'Not connected';

        // Load test status
        const testItem = document.querySelector('.constraint-item:nth-child(3)');
        if (testItem) {
            if (this.tested) {
                testItem.classList.remove('pending');
                testItem.classList.add('ok');
                testItem.querySelector('span:last-child').textContent = 
                    this.maxStress < 80 ? 'Passed ✓' : 'Failed ✗';
            } else {
                testItem.classList.add('pending');
                testItem.classList.remove('ok');
                testItem.querySelector('span:last-child').textContent = 'Not tested';
            }
        }
    }

    isSpanConnected() {
        // Check if there's a path of deck/beam/truss/steel-base from left edge to right edge
        // Use BFS (breadth-first search) to find connectivity
        
        // Find all cells on left edge with materials
        const visited = new Set();
        const queue = [];
        
        for (let y = 0; y < this.gridHeight; y++) {
            if (this.bridgeGrid[y][0]) {
                queue.push([0, y]);
                visited.add(`0,${y}`);
            }
        }
        
        console.log('Starting BFS from left edge. Initial queue:', queue);
        
        // BFS to see if we can reach right edge
        while (queue.length > 0) {
            const [x, y] = queue.shift();
            console.log(`Processing cell [${x}, ${y}], gridWidth: ${this.gridWidth}, checking if x === ${this.gridWidth - 1}`);
            
            // If we reached the right edge, span is connected
            if (x === this.gridWidth - 1) {
                console.log('Reached right edge! Span is connected.');
                return true;
            }
            
            // Check all 4 neighbors
            const neighbors = [[0,1], [1,0], [0,-1], [-1,0]];
            for (const [dx, dy] of neighbors) {
                const nx = x + dx;
                const ny = y + dy;
                const key = `${nx},${ny}`;
                
                if (nx >= 0 && nx < this.gridWidth && ny >= 0 && ny < this.gridHeight && 
                    !visited.has(key) && this.bridgeGrid[ny][nx]) {
                    visited.add(key);
                    queue.push([nx, ny]);
                }
            }
        }
        
        console.log('BFS complete. Span is NOT connected.');
        return false;
    }

    countMaterial(material) {
        let count = 0;
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                if (this.bridgeGrid[y][x] === material) count++;
            }
        }
        return count;
    }

    complete(passed) {
        if (this.isCompleted) return;
        this.isCompleted = true;

        // Clean up any lingering overlays
        const carOverlay = document.getElementById('car-animation-overlay');
        if (carOverlay) carOverlay.remove();

        let outcome, score, skills, description, badgeIcon;

        const percentSpent = (this.budgetSpent / this.budget) * 100;
        const percentRemaining = 100 - percentSpent;

        if (passed) {
            if (percentRemaining >= 75) {
                outcome = 'Elegant Design';
                score = 950;
                skills = ['Optimization', 'Elegant Problem-Solving'];
                description = 'Beautiful engineering. Used only 25% of budget while passing 3 stress tests. This bridge will last centuries.';
                badgeIcon = '🌟';
            } else if (percentRemaining >= 50) {
                outcome = 'Solid Bridge';
                score = 850;
                skills = ['Pragmatism', 'Meeting Requirements'];
                description = 'Well-designed and efficient. Passed all tests with good budget control.';
                badgeIcon = '⭐';
            } else if (percentRemaining >= 25) {
                outcome = 'Functional Design';
                score = 750;
                skills = ['Precision Engineering', 'Resource Management'];
                description = 'Your bridge works and passes all stress tests, but you spent most of your budget.';
                badgeIcon = '✓';
            } else if (percentRemaining > 0) {
                outcome = 'Barely Budget';
                score = 650;
                skills = ['Precision Engineering'];
                description = 'Just squeezed it under budget! It works, but there is almost no safety margin.';
                badgeIcon = '✓';
            } else {
                outcome = 'Over Budget';
                score = 500;
                skills = ['Learning Efficiency'];
                description = 'Bridge passed all tests, but you exceeded budget. Inefficient resource use.';
                badgeIcon = '⚠';
            }
        } else {
            outcome = 'Under-spec';
            score = 350;
            skills = ['Learning from Failure'];
            description = 'Your bridge failed the stress tests. You need better materials or different design.';
            badgeIcon = '✕';
        }

        window.completeCareer('civil-engineer', {
            outcome,
            score,
            skills,
            description,
            badgeIcon
        });
    }

    addEvent(eventText) {
        const eventList = document.getElementById('event-list');
        if (!eventList) return; // Exit if event list doesn't exist
        
        const li = document.createElement('li');
        li.textContent = eventText;
        eventList.appendChild(li);

        // Keep only last 5 events visible
        while (eventList.children.length > 5) {
            eventList.removeChild(eventList.firstChild);
        }
    }
}

window.civilEngineerCareer = new CivilEngineerCareer();
