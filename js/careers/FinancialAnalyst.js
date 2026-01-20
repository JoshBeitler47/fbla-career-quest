/**
 * Financial Analyst Career Simulation
 * Portfolio management and market volatility
 */

class FinancialAnalystCareer {
    constructor() {
        this.maxTurns = 12;
        this.currentTurn = 0;
        this.initialPortfolio = 10000;
        this.portfolioValue = 10000;
        this.portfolioHistory = [10000];
        this.benchmarkValue = 10000;
        this.benchmarkHistory = [10000];
        this.isCompleted = false;
        
        // Allocation percentages (must sum to 100)
        this.allocation = {
            low: 30,      // Low-risk bonds/stable
            med: 50,      // Medium-risk balanced
            high: 20      // High-risk growth
        };

        // Base annual returns
        this.baseReturns = {
            low: 0.04,    // 4% annual, no volatility
            med: 0.06,    // 6% annual, ±3% volatility range
            high: 0.08    // 8% annual, ±6% volatility range
        };

        // Risk-specific volatility ranges (annual)
        this.riskVolatility = {
            low: 0,       // No volatility
            med: 0.03,    // ±3% range
            high: 0.06    // ±6% range
        };

        // Market volatility (Calm/Normal/Turbulent)
        this.volatilityState = 'normal';
        this.volatilityMultiplier = {
            calm: 1.0,
            normal: 2.0,
            turbulent: 3.0
        };

        this.volatilityPlan = [];
        this.marketEvents = [];
        this.lastMonthReturns = {
            low: 0,
            med: 0,
            high: 0
        };
        this.lastMonthGains = {
            low: 0,
            med: 0,
            high: 0
        };
    }

    init() {
        console.log('Financial Analyst career initialized');
        this.applyDifficultyModifiers();
        this.reset();
        this.generateMarketConditions();
        this.renderPortfolioDisplay();
    }

    applyDifficultyModifiers() {
        const difficulty = gameState.currentDifficulty;
        if (difficulty === 'easy') {
            this.volatilityMultiplier = { calm: 0.5, normal: 1.5, turbulent: 2.5 }; // Less extreme
            this.baseReturns.low = 0.05;
            this.baseReturns.med = 0.07;
            this.baseReturns.high = 0.10;
        } else if (difficulty === 'hard') {
            this.volatilityMultiplier = { calm: 1.0, normal: 2.5, turbulent: 4.0 }; // More extreme turbulence
            this.baseReturns.low = 0.03;
            this.baseReturns.med = 0.05;
            this.baseReturns.high = 0.07;
        }
    }

    stop() {
        // Stop any running simulations (not needed for financial analyst but here for compatibility)
    }

    reset() {
        this.currentTurn = 0;
        this.portfolioValue = this.initialPortfolio;
        this.benchmarkValue = this.initialPortfolio;
        this.portfolioHistory = [this.initialPortfolio];
        this.benchmarkHistory = [this.initialPortfolio];
        this.volatilityPlan = [];
        this.marketEvents = [];
        this.lastMonthReturns = { low: 0, med: 0, high: 0 };
        this.lastMonthGains = { low: 0, med: 0, high: 0 };
        this.volatilityState = 'normal';
        this.isCompleted = false;
        this.updateAllUI();
    }

    generateMarketConditions() {
        // Generate 12 months of market volatility states (returns calculated live)
        this.volatilityPlan = [];
        for (let month = 1; month <= this.maxTurns; month++) {
            // 50% chance to stay in current state, 50% chance to move to another state
            if (Math.random() < 0.5) {
                // Move to one of the other two states (25% each)
                const allStates = ['calm', 'normal', 'turbulent'];
                const otherStates = allStates.filter(s => s !== this.volatilityState);
                this.volatilityState = otherStates[Math.floor(Math.random() * otherStates.length)];
            }
            // else: stay in current state (50%)

            // Record planned volatility for this month
            this.volatilityPlan.push(this.volatilityState);

            // Generate market events
            if (Math.random() < 0.2) {
                const events = [
                    'Market crash (-5%)',
                    'Strong growth (+4%)',
                    'Fed rate hike (-2%)',
                    'Earnings beat (+3%)',
                    'Inflation spike (-3%)'
                ];
                const event = events[Math.floor(Math.random() * events.length)];
                this.marketEvents.push({ month, event, volatility: this.volatilityState });
            }
        }

        // Set the displayed volatility to the first month's plan
        this.volatilityState = this.volatilityPlan[0] || 'normal';
        this.updateVolatilityDisplay();
    }

    calculateMonthlyReturn() {
        const marketMultiplier = this.volatilityMultiplier[this.volatilityState] || 1.0;
        
        // Calculate total allocation and unallocated portion
        const totalAllocation = this.allocation.low + this.allocation.med + this.allocation.high;
        const unallocatedPercent = Math.max(0, 100 - totalAllocation) / 100;
        
        // Calculate individual returns for each asset class (for display)
        this.lastMonthReturns.low = this.baseReturns.low; // 4% annual
        
        const medModifier = (Math.random() * 0.06 - 0.04) * marketMultiplier;
        this.lastMonthReturns.med = this.baseReturns.med + medModifier;
        
        const highModifier = (Math.random() * 0.12 - 0.08) * marketMultiplier;
        this.lastMonthReturns.high = this.baseReturns.high + highModifier;
        
        // Calculate weighted return for allocated capital only
        let allocatedReturn = 0;
        
        if (totalAllocation > 0) {
            // Weight each asset within the allocated portion
            const lowWeight = this.allocation.low / totalAllocation;
            const medWeight = this.allocation.med / totalAllocation;
            const highWeight = this.allocation.high / totalAllocation;
            
            // Use already-calculated returns
            allocatedReturn += lowWeight * this.lastMonthReturns.low;
            allocatedReturn += medWeight * this.lastMonthReturns.med;
            allocatedReturn += highWeight * this.lastMonthReturns.high;
        }
        
        // Total return: allocated portion gets allocatedReturn, unallocated gets 0%
        const totalAnnualReturn = (totalAllocation / 100) * allocatedReturn + unallocatedPercent * 0;
        
        // Convert annual to monthly
        return totalAnnualReturn / 12;
    }

    updateAllocation(targetRisk, newValue) {
        // Clamp requested value; do not auto-rebalance other buckets
        const clamped = Math.max(0, Math.min(100, newValue));
        this.allocation[targetRisk] = clamped;

        this.updateAllocationDisplay();
        this.renderPortfolioDisplay();
    }

    advanceTurn() {
        // Set current month's volatility from the plan (if available)
        if (this.volatilityPlan[this.currentTurn]) {
            this.volatilityState = this.volatilityPlan[this.currentTurn];
        }

        const total = this.allocation.low + this.allocation.med + this.allocation.high;
        if (total > 100.0001) {
            alert('Total allocation exceeds 100%. Reduce allocations before advancing.');
            audioManager.playSFX('error');
            return;
        }

        if (this.currentTurn >= this.maxTurns) {
            this.complete();
            return;
        }

        // Store portfolio value at start of month
        const portfolioValueBefore = this.portfolioValue;
        
        // Calculate return based on CURRENT allocation
        const monthlyReturn = this.calculateMonthlyReturn();
        this.portfolioValue *= (1 + monthlyReturn);
        
        // Calculate dollar gains per asset class (monthly)
        if (total > 0) {
            const totalAllocation = this.allocation.low + this.allocation.med + this.allocation.high;
            const lowAmount = portfolioValueBefore * (this.allocation.low / 100);
            const medAmount = portfolioValueBefore * (this.allocation.med / 100);
            const highAmount = portfolioValueBefore * (this.allocation.high / 100);
            
            this.lastMonthGains.low = lowAmount * (this.lastMonthReturns.low / 12);
            this.lastMonthGains.med = medAmount * (this.lastMonthReturns.med / 12);
            this.lastMonthGains.high = highAmount * (this.lastMonthReturns.high / 12);
        }
        
        // Benchmark always gets 7% annual (~0.583% monthly)
        const benchmarkMonthly = 0.07 / 12;
        this.benchmarkValue *= (1 + benchmarkMonthly);

        this.portfolioHistory.push(this.portfolioValue);
        this.benchmarkHistory.push(this.benchmarkValue);

        this.currentTurn++;
        this.updateAllUI();
        this.renderPortfolioDisplay();
        this.updateLastMonthDisplay();
        
        audioManager.playSFX('money');

        // Auto-complete on last turn
        if (this.currentTurn >= this.maxTurns) {
            setTimeout(() => this.complete(), 1000);
        }
    }

    renderPortfolioDisplay() {
        // Render simple portfolio chart
        const chartContainer = document.getElementById('portfolio-chart');
        if (!chartContainer) return;

        chartContainer.innerHTML = '';
        chartContainer.style.height = '200px';
        chartContainer.style.backgroundColor = 'var(--color-bg-dark)';
        chartContainer.style.borderRadius = '8px';
        chartContainer.style.padding = '10px';
        chartContainer.style.display = 'flex';
        chartContainer.style.alignItems = 'flex-end';
        chartContainer.style.gap = '2px';

        // Find min/max for scaling
        const allValues = [...this.portfolioHistory, ...this.benchmarkHistory];
        const minValue = Math.min(...allValues);
        const maxValue = Math.max(...allValues);
        const range = maxValue - minValue || 1;

        // Draw bars
        this.portfolioHistory.forEach((value, index) => {
            const bar = document.createElement('div');
            const height = ((value - minValue) / range) * 150 + 30;
            bar.style.flex = '1';
            bar.style.height = height + 'px';
            
            // Calculate monthly growth percentage
            let monthlyGrowthPercent = 0;
            if (index > 0) {
                const prevPortfolioValue = this.portfolioHistory[index - 1];
                monthlyGrowthPercent = ((value - prevPortfolioValue) / prevPortfolioValue) * 100;
            }
            
            const benchmarkMonthlyPercent = 8 / 12; // 8% annual = ~0.67% monthly
            
            // Color coding: green if above benchmark, orange if within 0.2% of benchmark, red if below
            if (monthlyGrowthPercent >= benchmarkMonthlyPercent) {
                bar.style.backgroundColor = 'var(--color-success)'; // Green
            } else if (monthlyGrowthPercent >= benchmarkMonthlyPercent - 0.2) {
                bar.style.backgroundColor = 'var(--color-warning)'; // Orange
            } else {
                bar.style.backgroundColor = 'var(--color-danger)'; // Red
            }
            
            bar.style.borderRadius = '2px';
            bar.style.cursor = 'pointer';
            bar.title = `Month ${index}: +${monthlyGrowthPercent.toFixed(2)}% (Benchmark: +${benchmarkMonthlyPercent.toFixed(2)}%)`;
            chartContainer.appendChild(bar);
        });
    }

    complete() {
        if (this.isCompleted) return;
        this.isCompleted = true;

        const finalReturn = ((this.portfolioValue - this.initialPortfolio) / this.initialPortfolio) * 100;
        const benchmarkReturn = ((this.benchmarkValue - this.initialPortfolio) / this.initialPortfolio) * 100;
        const outperformance = finalReturn - benchmarkReturn;

        let outcome, score, skills, description, badgeIcon;

        if (outperformance > 15) {
            outcome = 'Exceptional Growth';
            score = 950;
            skills = ['Strategic Thinking', 'Risk Assessment', 'Market Analysis'];
            description = `Outstanding performance! +${finalReturn.toFixed(1)}% vs benchmark +${benchmarkReturn.toFixed(1)}%. You beat the market.`;
            badgeIcon = '📈🚀';
        } else if (outperformance > 5) {
            outcome = 'Strong Returns';
            score = 850;
            skills = ['Financial Acumen', 'Decision Making'];
            description = `Great work! +${finalReturn.toFixed(1)}% return, outperforming benchmark by ${outperformance.toFixed(1)}%.`;
            badgeIcon = '📈';
        } else if (outperformance > 0) {
            outcome = 'Beat Benchmark';
            score = 750;
            skills = ['Analysis', 'Patience'];
            description = `Solid performance. You matched market expectations with +${finalReturn.toFixed(1)}% return.`;
            badgeIcon = '✓';
        } else if (finalReturn > 0) {
            outcome = 'Conservative Success';
            score = 600;
            skills = ['Risk Management', 'Discipline'];
            description = `Positive returns of +${finalReturn.toFixed(1)}%, but underperformed benchmark. Play again to optimize allocation.`;
            badgeIcon = '✓';
        } else if (finalReturn > -10) {
            outcome = 'Recovery from Loss';
            score = 450;
            skills = ['Resilience', 'Learning'];
            description = `Minor loss of ${finalReturn.toFixed(1)}%. Market volatility got the best of you. Diversify better next time.`;
            badgeIcon = '📉';
        } else {
            outcome = 'Significant Loss';
            score = 250;
            skills = ['Learning Opportunity'];
            description = `Portfolio down ${Math.abs(finalReturn).toFixed(1)}%. Your allocation was too aggressive for the market conditions.`;
            badgeIcon = '📉💔';
        }

        window.completeCareer('financial-analyst', {
            outcome,
            score,
            skills,
            description,
            badgeIcon
        });
    }

    updateAllUI() {
        if (document.getElementById('current-month')) {
            document.getElementById('current-month').textContent = this.currentTurn;
        }

        // Update ALL portfolio-value elements
        document.querySelectorAll('#portfolio-value').forEach(el => {
            el.textContent = Math.round(this.portfolioValue);
        });

        // Update ALL benchmark-value elements
        document.querySelectorAll('#benchmark-value').forEach(el => {
            el.textContent = Math.round(this.benchmarkValue);
        });

        // Calculate outperformance
        const outperformance = this.portfolioValue - this.benchmarkValue;
        const benchmarkDiffEl = document.getElementById('benchmark-diff');
        if (benchmarkDiffEl) {
            benchmarkDiffEl.textContent = 
                (outperformance > 0 ? '+' : '') + Math.round(outperformance);
            benchmarkDiffEl.style.color = 
                outperformance > 0 ? 'var(--color-success)' : 'var(--color-danger)';
        }

        this.updateAllocationDisplay();
        this.updateVolatilityDisplay();
    }

    updateAllocationDisplay() {
        ['low', 'med', 'high'].forEach(risk => {
            const value = Math.round(this.allocation[risk]);
            const allocEl = document.getElementById(`${risk}-allocation`);
            const sliderEl = document.getElementById(`${risk}-risk-slider`);
            const displayEl = document.getElementById(`${risk}-risk-display`);
            if (allocEl) allocEl.textContent = value + '%';
            if (sliderEl) sliderEl.value = value;
            if (displayEl) displayEl.textContent = value;
        });

        const total = Math.round(this.allocation.low + this.allocation.med + this.allocation.high);
        const totalEl = document.getElementById('allocation-total');
        if (totalEl) totalEl.textContent = total;
    }

    updateVolatilityDisplay() {
        const forecastEl = document.getElementById('volatility-forecast');
        if (!forecastEl) return;
        const state = this.volatilityState || 'normal';
        const factor = this.volatilityMultiplier?.[state] ?? 1;
        const label = state.charAt(0).toUpperCase() + state.slice(1);
        const descriptions = {
            calm: 'Low swings',
            normal: 'Typical swings',
            turbulent: 'High swings'
        };
        const desc = descriptions[state] || 'Typical swings';
        forecastEl.textContent = `${label} • ${desc} • x${factor.toFixed(1)} volatility`;
    }

    updateLastMonthDisplay() {
        // Show last month's returns as percentages (annualized) and dollar amounts
        ['low', 'med', 'high'].forEach(risk => {
            const displayEl = document.getElementById(`last-month-${risk}`);
            if (displayEl) {
                const percent = (this.lastMonthReturns[risk] * 100).toFixed(1);
                const dollars = this.lastMonthGains[risk].toFixed(2);
                displayEl.textContent = `${percent}% ($${dollars})`;
                // Color code: green if positive, red if negative
                displayEl.style.color = this.lastMonthReturns[risk] >= 0 ? 'var(--color-success)' : 'var(--color-danger)';
            }
        });
    }
}

window.financialAnalystCareer = new FinancialAnalystCareer();
