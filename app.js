import { defaultSettings } from './config.js';
import { Chart } from 'https://cdn.jsdelivr.net/npm/chart.js@4.4.0/+esm';

// State management
const state = {
    currentDate: new Date(),
    expenses: [],
    income: [],
    settings: { ...defaultSettings },
    charts: {
        expenseChart: null,
        trendChart: null
    },
    activeExpenseId: null,
    activeIncomeId: null
};

// Load saved data from localStorage
function loadData() {
    const savedData = localStorage.getItem('financeData');
    
    if (savedData) {
        const parsedData = JSON.parse(savedData);
        state.expenses = parsedData.expenses || [];
        state.income = parsedData.income || [];
        state.settings = { ...defaultSettings, ...parsedData.settings };
    }
    
    // Initialize current date
    updateCurrentMonthDisplay();
}

// Save data to localStorage
function saveData() {
    const data = {
        expenses: state.expenses,
        income: state.income,
        settings: state.settings
    };
    
    localStorage.setItem('financeData', JSON.stringify(data));
}

// DOM Elements
const elements = {
    currentMonth: document.getElementById('currentMonth'),
    prevMonth: document.getElementById('prevMonth'),
    nextMonth: document.getElementById('nextMonth'),
    totalIncome: document.getElementById('totalIncome'),
    totalExpenses: document.getElementById('totalExpenses'),
    balance: document.getElementById('balance'),
    expensesBody: document.getElementById('expensesBody'),
    incomeBody: document.getElementById('incomeBody'),
    
    // Expense modal elements
    expenseModal: document.getElementById('expenseModal'),
    expenseForm: document.getElementById('expenseForm'),
    expenseId: document.getElementById('expenseId'),
    expenseDate: document.getElementById('expenseDate'),
    expenseCategory: document.getElementById('expenseCategory'),
    expenseDescription: document.getElementById('expenseDescription'),
    expenseAmount: document.getElementById('expenseAmount'),
    expenseModalTitle: document.getElementById('expenseModalTitle'),
    
    // Income modal elements
    incomeModal: document.getElementById('incomeModal'),
    incomeForm: document.getElementById('incomeForm'),
    incomeId: document.getElementById('incomeId'),
    incomeDate: document.getElementById('incomeDate'),
    incomeSource: document.getElementById('incomeSource'),
    incomeAmount: document.getElementById('incomeAmount'),
    incomeModalTitle: document.getElementById('incomeModalTitle'),
    
    // Settings modal elements
    settingsModal: document.getElementById('settingsModal'),
    settingsForm: document.getElementById('settingsForm'),
    paydayFrequency: document.getElementById('paydayFrequency'),
    paydayStartDate: document.getElementById('paydayStartDate'),
    monthlyPayday: document.getElementById('monthlyPayday'),
    weeklyPayday: document.getElementById('weeklyPayday'),
    expectedPay: document.getElementById('expectedPay'),
    
    // Buttons
    addExpenseBtn: document.getElementById('addExpenseBtn'),
    addIncomeBtn: document.getElementById('addIncomeBtn'),
    settingsBtn: document.getElementById('settingsBtn'),
    exportData: document.getElementById('exportData'),
    importData: document.getElementById('importData'),
    importFile: document.getElementById('importFile'),
    
    // Charts
    expenseChart: document.getElementById('expenseChart'),
    trendChart: document.getElementById('trendChart'),
    
    // Settings sections
    biweeklySettings: document.getElementById('biweeklySettings'),
    monthlySettings: document.getElementById('monthlySettings'),
    weeklySettings: document.getElementById('weeklySettings'),
    
    // All close buttons
    closeButtons: document.querySelectorAll('.close')
};

// Event Listeners
function setupEventListeners() {
    // Month navigation
    elements.prevMonth.addEventListener('click', () => changeMonth(-1));
    elements.nextMonth.addEventListener('click', () => changeMonth(1));
    
    // Add buttons
    elements.addExpenseBtn.addEventListener('click', () => openExpenseModal());
    elements.addIncomeBtn.addEventListener('click', () => openIncomeModal());
    elements.settingsBtn.addEventListener('click', openSettingsModal);
    
    // Form submissions
    elements.expenseForm.addEventListener('submit', handleExpenseFormSubmit);
    elements.incomeForm.addEventListener('submit', handleIncomeFormSubmit);
    elements.settingsForm.addEventListener('submit', handleSettingsFormSubmit);
    
    // Close modal buttons
    elements.closeButtons.forEach(button => {
        button.addEventListener('click', closeAllModals);
    });
    
    // Close modals when clicking outside content
    window.addEventListener('click', (e) => {
        if (e.target === elements.expenseModal) closeAllModals();
        if (e.target === elements.incomeModal) closeAllModals();
        if (e.target === elements.settingsModal) closeAllModals();
    });
    
    // Settings-specific event listeners
    elements.paydayFrequency.addEventListener('change', updatePaydaySettings);
    elements.exportData.addEventListener('click', exportDataToFile);
    elements.importData.addEventListener('click', () => elements.importFile.click());
    elements.importFile.addEventListener('change', importDataFromFile);
}

// Display current month
function updateCurrentMonthDisplay() {
    const month = state.currentDate.toLocaleString('default', { month: 'long' });
    const year = state.currentDate.getFullYear();
    elements.currentMonth.textContent = `${month} ${year}`;
    
    // Load data for current month
    renderData();
}

// Change month
function changeMonth(delta) {
    state.currentDate = new Date(
        state.currentDate.getFullYear(),
        state.currentDate.getMonth() + delta,
        1
    );
    updateCurrentMonthDisplay();
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

// Open expense modal for adding or editing
function openExpenseModal(expense = null) {
    elements.expenseModalTitle.textContent = expense ? 'Edit Expense' : 'Add Expense';
    
    // Reset form
    elements.expenseForm.reset();
    
    // Set default date to today if adding new expense
    if (!expense) {
        elements.expenseDate.valueAsDate = new Date();
    } else {
        elements.expenseId.value = expense.id;
        elements.expenseDate.value = expense.date;
        elements.expenseCategory.value = expense.category;
        elements.expenseDescription.value = expense.description;
        elements.expenseAmount.value = expense.amount;
        state.activeExpenseId = expense.id;
    }
    
    elements.expenseModal.style.display = 'block';
}

// Open income modal for adding or editing
function openIncomeModal(income = null) {
    elements.incomeModalTitle.textContent = income ? 'Edit Income' : 'Add Income';
    
    // Reset form
    elements.incomeForm.reset();
    
    // Set default date to today if adding new income
    if (!income) {
        elements.incomeDate.valueAsDate = new Date();
    } else {
        elements.incomeId.value = income.id;
        elements.incomeDate.value = income.date;
        elements.incomeSource.value = income.source;
        elements.incomeAmount.value = income.amount;
        state.activeIncomeId = income.id;
    }
    
    elements.incomeModal.style.display = 'block';
}

// Open settings modal
function openSettingsModal() {
    // Populate form with current settings
    elements.paydayFrequency.value = state.settings.paySchedule.frequency;
    elements.paydayStartDate.value = state.settings.paySchedule.startDate;
    elements.monthlyPayday.value = state.settings.paySchedule.monthlyPayday;
    elements.weeklyPayday.value = state.settings.paySchedule.weeklyPayday;
    elements.expectedPay.value = state.settings.expectedPay;
    
    // Show appropriate frequency settings
    updatePaydaySettings();
    
    elements.settingsModal.style.display = 'block';
}

// Update payday settings visibility based on frequency
function updatePaydaySettings() {
    const frequency = elements.paydayFrequency.value;
    
    // Hide all settings first
    elements.biweeklySettings.style.display = 'none';
    elements.monthlySettings.style.display = 'none';
    elements.weeklySettings.style.display = 'none';
    
    // Show relevant settings
    if (frequency === 'biweekly') {
        elements.biweeklySettings.style.display = 'block';
    } else if (frequency === 'monthly') {
        elements.monthlySettings.style.display = 'block';
    } else if (frequency === 'weekly') {
        elements.weeklySettings.style.display = 'block';
    }
}

// Close all modals
function closeAllModals() {
    elements.expenseModal.style.display = 'none';
    elements.incomeModal.style.display = 'none';
    elements.settingsModal.style.display = 'none';
    state.activeExpenseId = null;
    state.activeIncomeId = null;
}

// Handle expense form submission
function handleExpenseFormSubmit(e) {
    e.preventDefault();
    
    const expense = {
        id: state.activeExpenseId || Date.now().toString(),
        date: elements.expenseDate.value,
        category: elements.expenseCategory.value,
        description: elements.expenseDescription.value,
        amount: parseFloat(elements.expenseAmount.value)
    };
    
    if (state.activeExpenseId) {
        // Edit existing expense
        const index = state.expenses.findIndex(item => item.id === state.activeExpenseId);
        if (index !== -1) {
            state.expenses[index] = expense;
        }
    } else {
        // Add new expense
        state.expenses.push(expense);
    }
    
    saveData();
    renderData();
    closeAllModals();
}

// Handle income form submission
function handleIncomeFormSubmit(e) {
    e.preventDefault();
    
    const income = {
        id: state.activeIncomeId || Date.now().toString(),
        date: elements.incomeDate.value,
        source: elements.incomeSource.value,
        amount: parseFloat(elements.incomeAmount.value)
    };
    
    if (state.activeIncomeId) {
        // Edit existing income
        const index = state.income.findIndex(item => item.id === state.activeIncomeId);
        if (index !== -1) {
            state.income[index] = income;
        }
    } else {
        // Add new income
        state.income.push(income);
    }
    
    saveData();
    renderData();
    closeAllModals();
}

// Handle settings form submission
function handleSettingsFormSubmit(e) {
    e.preventDefault();
    
    // Update settings
    state.settings.paySchedule.frequency = elements.paydayFrequency.value;
    state.settings.paySchedule.startDate = elements.paydayStartDate.value;
    state.settings.paySchedule.monthlyPayday = parseInt(elements.monthlyPayday.value, 10);
    state.settings.paySchedule.weeklyPayday = elements.weeklyPayday.value;
    state.settings.expectedPay = parseFloat(elements.expectedPay.value);
    
    saveData();
    renderData();
    closeAllModals();
}

// Render data for current month
function renderData() {
    renderExpenses();
    renderIncome();
    updateSummary();
    renderCharts();
}

// Render expenses
function renderExpenses() {
    elements.expensesBody.innerHTML = '';
    
    const currentMonth = state.currentDate.getMonth();
    const currentYear = state.currentDate.getFullYear();
    
    // Filter expenses for current month
    const filteredExpenses = state.expenses.filter(expense => {
        const expenseDate = new Date(expense.date);
        return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
    });
    
    // Sort by date
    filteredExpenses.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Render each expense
    filteredExpenses.forEach(expense => {
        const row = document.createElement('tr');
        
        // Format the date
        const dateObj = new Date(expense.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${expense.category}</td>
            <td>${expense.description}</td>
            <td>${formatCurrency(expense.amount)}</td>
            <td>
                <button class="btn-edit" data-id="${expense.id}">Edit</button>
                <button class="btn-delete" data-id="${expense.id}">Delete</button>
            </td>
        `;
        
        elements.expensesBody.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.btn-edit').forEach(button => {
        if (button.closest('table') === elements.expensesTable) {
            button.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const expense = state.expenses.find(exp => exp.id === id);
                if (expense) openExpenseModal(expense);
            });
        }
    });
    
    document.querySelectorAll('.btn-delete').forEach(button => {
        if (button.closest('table') === elements.expensesTable) {
            button.addEventListener('click', (e) => {
                if (confirm('Are you sure you want to delete this expense?')) {
                    const id = e.target.getAttribute('data-id');
                    state.expenses = state.expenses.filter(exp => exp.id !== id);
                    saveData();
                    renderData();
                }
            });
        }
    });
}

// Render income
function renderIncome() {
    elements.incomeBody.innerHTML = '';
    
    const currentMonth = state.currentDate.getMonth();
    const currentYear = state.currentDate.getFullYear();
    
    // Filter income for current month
    const filteredIncome = state.income.filter(income => {
        const incomeDate = new Date(income.date);
        return incomeDate.getMonth() === currentMonth && incomeDate.getFullYear() === currentYear;
    });
    
    // Add expected income for payday dates that haven't occurred yet
    const paydays = calculatePaydaysForMonth(currentMonth, currentYear);
    const today = new Date();
    
    paydays.forEach(payday => {
        const paydayDate = new Date(payday);
        
        // If payday is future but in current month, add expected income if not already recorded
        if (paydayDate > today && 
            paydayDate.getMonth() === currentMonth && 
            paydayDate.getFullYear() === currentYear) {
            
            // Check if there's already an income entry for this date
            const existingIncome = filteredIncome.some(inc => {
                const incDate = new Date(inc.date);
                return incDate.getTime() === paydayDate.getTime();
            });
            
            if (!existingIncome) {
                filteredIncome.push({
                    id: `expected-${payday}`,
                    date: payday,
                    source: 'Salary (Expected)',
                    amount: state.settings.expectedPay,
                    isExpected: true
                });
            }
        }
    });
    
    // Sort by date
    filteredIncome.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Render each income entry
    filteredIncome.forEach(income => {
        const row = document.createElement('tr');
        
        // Format the date
        const dateObj = new Date(income.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
        
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>${income.source}</td>
            <td>${formatCurrency(income.amount)}</td>
            <td>
                ${income.isExpected ? 
                    '<span style="color: var(--text-light);">Expected</span>' : 
                    `<button class="btn-edit" data-id="${income.id}">Edit</button>
                     <button class="btn-delete" data-id="${income.id}">Delete</button>`
                }
            </td>
        `;
        
        elements.incomeBody.appendChild(row);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.btn-edit').forEach(button => {
        if (button.closest('table') === elements.incomeTable) {
            button.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const income = state.income.find(inc => inc.id === id);
                if (income) openIncomeModal(income);
            });
        }
    });
    
    document.querySelectorAll('.btn-delete').forEach(button => {
        if (button.closest('table') === elements.incomeTable) {
            button.addEventListener('click', (e) => {
                if (confirm('Are you sure you want to delete this income?')) {
                    const id = e.target.getAttribute('data-id');
                    state.income = state.income.filter(inc => inc.id !== id);
                    saveData();
                    renderData();
                }
            });
        }
    });
}

// Calculate paydays for a given month
function calculatePaydaysForMonth(month, year) {
    const paydays = [];
    const { frequency, startDate, monthlyPayday, weeklyPayday } = state.settings.paySchedule;
    
    if (frequency === 'monthly') {
        // Monthly - on specific day of month
        const payday = new Date(year, month, monthlyPayday);
        if (payday.getMonth() === month) {
            paydays.push(payday.toISOString().split('T')[0]);
        }
    } 
    else if (frequency === 'semimonthly') {
        // Semi-monthly - 15th and last day of month
        const firstPayday = new Date(year, month, 15);
        const lastDay = new Date(year, month + 1, 0).getDate();
        const secondPayday = new Date(year, month, lastDay);
        
        paydays.push(firstPayday.toISOString().split('T')[0]);
        paydays.push(secondPayday.toISOString().split('T')[0]);
    } 
    else if (frequency === 'biweekly') {
        // Bi-weekly - every two weeks from startDate
        const start = new Date(startDate);
        const targetMonth = new Date(year, month, 1);
        
        // Find first payday before or in target month
        while (start > targetMonth) {
            start.setDate(start.getDate() - 14);
        }
        
        // Find all paydays in this month
        let currentPayday = new Date(start);
        while (currentPayday.getMonth() <= month && currentPayday.getFullYear() === year) {
            if (currentPayday.getMonth() === month) {
                paydays.push(currentPayday.toISOString().split('T')[0]);
            }
            currentPayday.setDate(currentPayday.getDate() + 14);
        }
    } 
    else if (frequency === 'weekly') {
        // Weekly - on specific day of week
        const firstDayOfMonth = new Date(year, month, 1);
        let currentDay = new Date(firstDayOfMonth);
        
        // Find first payday in month
        while (currentDay.getDay() !== parseInt(weeklyPayday, 10)) {
            currentDay.setDate(currentDay.getDate() + 1);
        }
        
        // Add all paydays in month
        while (currentDay.getMonth() === month) {
            paydays.push(currentDay.toISOString().split('T')[0]);
            currentDay.setDate(currentDay.getDate() + 7);
        }
    }
    
    return paydays;
}

// Update summary statistics
function updateSummary() {
    const currentMonth = state.currentDate.getMonth();
    const currentYear = state.currentDate.getFullYear();
    
    // Calculate total income
    let totalIncome = 0;
    let totalExpenses = 0;
    
    // Calculate actual income (includes expected paychecks)
    const filteredIncome = state.income.filter(income => {
        const incomeDate = new Date(income.date);
        return incomeDate.getMonth() === currentMonth && incomeDate.getFullYear() === currentYear;
    });
    
    filteredIncome.forEach(income => {
        totalIncome += income.amount;
    });
    
    // Add expected income for future paydays
    const paydays = calculatePaydaysForMonth(currentMonth, currentYear);
    const today = new Date();
    
    paydays.forEach(payday => {
        const paydayDate = new Date(payday);
        
        // If payday is future but in current month, add expected income if not already recorded
        if (paydayDate > today && 
            paydayDate.getMonth() === currentMonth && 
            paydayDate.getFullYear() === currentYear) {
            
            // Check if there's already an income entry for this date
            const existingIncome = filteredIncome.some(inc => {
                const incDate = new Date(inc.date);
                return incDate.getTime() === paydayDate.getTime();
            });
            
            if (!existingIncome) {
                totalIncome += state.settings.expectedPay;
            }
        }
    });
    
    // Calculate total expenses
    state.expenses.forEach(expense => {
        const expenseDate = new Date(expense.date);
        if (expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear) {
            totalExpenses += expense.amount;
        }
    });
    
    // Update UI
    elements.totalIncome.textContent = formatCurrency(totalIncome);
    elements.totalExpenses.textContent = formatCurrency(totalExpenses);
    elements.balance.textContent = formatCurrency(totalIncome - totalExpenses);
    
    // Add color to balance based on value
    if (totalIncome - totalExpenses < 0) {
        elements.balance.style.color = 'var(--accent-color)';
    } else {
        elements.balance.style.color = 'var(--success-color)';
    }
}

// Render charts for current month data
function renderCharts() {
    const currentMonth = state.currentDate.getMonth();
    const currentYear = state.currentDate.getFullYear();
    
    // Prepare expense data by category
    const expensesByCategory = {};
    state.expenses.forEach(expense => {
        const expenseDate = new Date(expense.date);
        if (expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear) {
            if (!expensesByCategory[expense.category]) {
                expensesByCategory[expense.category] = 0;
            }
            expensesByCategory[expense.category] += expense.amount;
        }
    });
    
    // Render expense breakdown chart
    renderExpenseChart(expensesByCategory);
    
    // Render trend chart (last 6 months of income and expenses)
    renderTrendChart();
}

// Render expense chart
function renderExpenseChart(expensesByCategory) {
    // Destroy existing chart if it exists
    if (state.charts.expenseChart) {
        state.charts.expenseChart.destroy();
    }
    
    const categories = Object.keys(expensesByCategory);
    const amounts = categories.map(category => expensesByCategory[category]);
    const backgroundColors = categories.map(category => {
        return state.settings.categoryColors[category] || '#607d8b';
    });
    
    if (categories.length === 0) {
        // No data to show
        elements.expenseChart.getContext('2d').clearRect(0, 0, elements.expenseChart.width, elements.expenseChart.height);
        return;
    }
    
    state.charts.expenseChart = new Chart(elements.expenseChart.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: amounts,
                backgroundColor: backgroundColors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    });
}

// Render trend chart
function renderTrendChart() {
    // Destroy existing chart if it exists
    if (state.charts.trendChart) {
        state.charts.trendChart.destroy();
    }
    
    // Get data for the last 6 months
    const months = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date(state.currentDate.getFullYear(), state.currentDate.getMonth() - i, 1);
        const monthName = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        months.push(`${monthName} ${year}`);
        
        // Calculate income for this month
        const monthlyIncome = state.income.filter(income => {
            const incomeDate = new Date(income.date);
            return incomeDate.getMonth() === date.getMonth() && 
                   incomeDate.getFullYear() === date.getFullYear();
        }).reduce((sum, item) => sum + item.amount, 0);
        
        // Calculate expenses for this month
        const monthlyExpenses = state.expenses.filter(expense => {
            const expenseDate = new Date(expense.date);
            return expenseDate.getMonth() === date.getMonth() && 
                   expenseDate.getFullYear() === date.getFullYear();
        }).reduce((sum, item) => sum + item.amount, 0);
        
        incomeData.push(monthlyIncome);
        expenseData.push(monthlyExpenses);
    }
    
    state.charts.trendChart = new Chart(elements.trendChart.getContext('2d'), {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(75, 192, 192, 0.5)',
                    borderColor: 'rgb(75, 192, 192)',
                    borderWidth: 1
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(255, 99, 132, 0.5)',
                    borderColor: 'rgb(255, 99, 132)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                }
            }
        }
    });
}

// Export data to JSON file
function exportDataToFile() {
    const data = {
        expenses: state.expenses,
        income: state.income,
        settings: state.settings
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `finance_data_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }, 0);
}

// Import data from JSON file
function importDataFromFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const data = JSON.parse(event.target.result);
            
            if (confirm('This will replace all your current data. Are you sure you want to continue?')) {
                state.expenses = data.expenses || [];
                state.income = data.income || [];
                state.settings = { ...defaultSettings, ...data.settings };
                
                saveData();
                renderData();
                alert('Data imported successfully!');
            }
        } catch (error) {
            alert('Error importing data: ' + error.message);
        }
    };
    
    reader.readAsText(file);
}

// Initialize application
function init() {
    loadData();
    setupEventListeners();
    renderData();
}

// Start the app
init();