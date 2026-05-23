// Constants
const PRICES = {
    RICE_PER_KG: 10000,
    CHICKEN_PER_PIECE: 7000,
    MASALA_TOTAL: 40000,
    DRINK_PER_PERSON: 500,
    OTHERS_TOTAL: 30000,
    EXTRA_TOTAL: 50000,
    CHAIR_PER_PIECE: 1000
};

// State
let contributions = [];

// DOM Elements
const form = document.getElementById('contribution-form');
const listEl = document.getElementById('contributions-list');
const resetBtn = document.getElementById('reset-btn');

// Display Elements
const totalPeopleDisplay = document.getElementById('total-people-display');
const totalCollectedDisplay = document.getElementById('total-collected-display');
const totalCostDisplay = document.getElementById('total-cost-display');
const remainingBudgetDisplay = document.getElementById('remaining-budget-display');

// Ingredient Elements
const riceAmt = document.getElementById('rice-amount');
const riceCost = document.getElementById('rice-cost');
const chickenAmt = document.getElementById('chicken-amount');
const chickenCost = document.getElementById('chicken-cost');
const drinksAmt = document.getElementById('drinks-amount');
const drinksCost = document.getElementById('drinks-cost');
const chairsAmt = document.getElementById('chairs-amount');
const chairsCost = document.getElementById('chairs-cost');
// Fixed costs displays are already in HTML, but we could update them if needed.

// Initialize
function init() {
    const saved = localStorage.getItem('budgetContributions');
    if (saved) {
        contributions = JSON.parse(saved);
    }
    renderList();
    calculateAndRender();
}

// Save to LocalStorage
function save() {
    localStorage.setItem('budgetContributions', JSON.stringify(contributions));
}

// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const people = parseInt(document.getElementById('person-count').value);
    const money = parseInt(document.getElementById('money-amount').value);
    
    if (people > 0 && money >= 0) {
        contributions.push({
            id: Date.now().toString(),
            people,
            money
        });
        
        save();
        renderList();
        calculateAndRender();
        form.reset();
    }
});

resetBtn.addEventListener('click', () => {
    if(confirm('Are you sure you want to delete all data?')) {
        contributions = [];
        save();
        renderList();
        calculateAndRender();
    }
});

// Delete Contribution
function deleteContribution(id) {
    contributions = contributions.filter(c => c.id !== id);
    save();
    renderList();
    calculateAndRender();
}

// Format Currency
function formatMoney(amount) {
    return amount.toLocaleString('en-US');
}

// Render List
function renderList() {
    listEl.innerHTML = '';
    if (contributions.length === 0) {
        listEl.innerHTML = '<li style="justify-content: center; color: var(--text-muted);">No contributions yet.</li>';
        return;
    }
    
    contributions.forEach((c, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div>
                <strong>Entry #${index + 1}</strong>: ${c.people} People
            </div>
            <div>
                <span style="font-weight: 600; color: var(--success-color); margin-right: 1rem;">${formatMoney(c.money)} W</span>
                <button class="delete-btn" onclick="deleteContribution('${c.id}')" title="Delete">×</button>
            </div>
        `;
        listEl.appendChild(li);
    });
}

// Calculate logic
function calculateAndRender() {
    let totalPeople = 0;
    let totalMoney = 0;
    
    contributions.forEach(c => {
        totalPeople += c.people;
        totalMoney += c.money;
    });

    // Formulas
    const riceKg = Math.ceil(totalPeople / 6);
    const riceTotalCost = riceKg * PRICES.RICE_PER_KG;

    const chickenPcs = Math.ceil(totalPeople / 4);
    const chickenTotalCost = chickenPcs * PRICES.CHICKEN_PER_PIECE;

    const drinksTotalCost = totalPeople * PRICES.DRINK_PER_PERSON;

    const chairsPcs = Math.ceil(totalPeople / 2);
    const chairsTotalCost = chairsPcs * PRICES.CHAIR_PER_PIECE;

    const fixedCosts = PRICES.MASALA_TOTAL + PRICES.OTHERS_TOTAL + PRICES.EXTRA_TOTAL;

    // Total Estimated Cost if totalPeople > 0
    let estimatedCost = 0;
    if (totalPeople > 0) {
        estimatedCost = riceTotalCost + chickenTotalCost + drinksTotalCost + chairsTotalCost + fixedCosts;
    }

    const remainingBudget = totalMoney - estimatedCost;

    // Render Summaries
    totalPeopleDisplay.textContent = totalPeople;
    totalCollectedDisplay.textContent = formatMoney(totalMoney) + ' W';
    totalCostDisplay.textContent = formatMoney(estimatedCost) + ' W';
    
    remainingBudgetDisplay.textContent = formatMoney(remainingBudget) + ' W';
    if (remainingBudget < 0 && totalPeople > 0) {
        document.querySelector('.summary-item.highlight').style.background = 'linear-gradient(135deg, #EF4444, #B91C1C)';
    } else {
        document.querySelector('.summary-item.highlight').style.background = 'linear-gradient(135deg, var(--primary-color), #8B5CF6)';
    }

    // Render Ingredients
    riceAmt.textContent = riceKg;
    riceCost.textContent = formatMoney(riceTotalCost);
    
    chickenAmt.textContent = chickenPcs;
    chickenCost.textContent = formatMoney(chickenTotalCost);
    
    drinksAmt.textContent = totalPeople;
    drinksCost.textContent = formatMoney(drinksTotalCost);
    
    chairsAmt.textContent = chairsPcs;
    chairsCost.textContent = formatMoney(chairsTotalCost);

    // Update fixed costs UI just in case (optional, since they are static)
    document.getElementById('masala-cost').textContent = formatMoney(totalPeople > 0 ? PRICES.MASALA_TOTAL : 0);
    document.getElementById('others-cost').textContent = formatMoney(totalPeople > 0 ? PRICES.OTHERS_TOTAL : 0);
    document.getElementById('extra-cost').textContent = formatMoney(totalPeople > 0 ? PRICES.EXTRA_TOTAL : 0);
    
    if(totalPeople === 0) {
        // If no people, reset fixed costs display to 0 for a cleaner look
        document.getElementById('masala-amount').textContent = '0';
    } else {
        document.getElementById('masala-amount').textContent = '10';
    }
}

// Start
init();
