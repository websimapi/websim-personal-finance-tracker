// Default user settings
export const defaultSettings = {
    // Pay schedule configuration
    paySchedule: {
        frequency: 'biweekly', // biweekly, monthly, semimonthly, weekly
        startDate: '2023-01-01', // For biweekly
        monthlyPayday: 1, // Day of month for monthly
        weeklyPayday: 5, // Day of week (0-6 where 0 is Sunday) for weekly
    },
    
    // Expected pay amount
    expectedPay: 2000.00,
    
    // Recurring expenses for monthly generation
    recurringExpenses: [
        // Example: { category: 'Housing', description: 'Rent', amount: 1000, dayOfMonth: 1 }
    ],
    
    // Expense categories
    expenseCategories: [
        'Housing',
        'Utilities',
        'Food',
        'Transportation',
        'Entertainment',
        'Healthcare',
        'Debt',
        'Savings',
        'Other'
    ],
    
    // Income sources
    incomeSources: [
        'Salary',
        'Freelance',
        'Investment',
        'Gift',
        'Other'
    ],
    
    // Chart colors for different categories
    categoryColors: {
        'Housing': '#4a6fa5',
        'Utilities': '#ff9800',
        'Food': '#4caf50',
        'Transportation': '#e8505b',
        'Entertainment': '#9c27b0',
        'Healthcare': '#00bcd4',
        'Debt': '#f44336',
        'Savings': '#009688',
        'Other': '#607d8b'
    }
};

