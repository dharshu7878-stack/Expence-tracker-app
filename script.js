
// My Expense Tracker

const STORAGE_KEY = "myExpenseTrackerData";

let transactions = [];

try {
    const savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));
    transactions = Array.isArray(savedData) ? savedData : [];
} catch (error) {
    transactions = [];
}

// Elements
const incomeForm = document.getElementById("incomeForm");
const expenseForm = document.getElementById("expenseForm");
const transactionList = document.getElementById("transactionList");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const dateFilter = document.getElementById("dateFilter");

// Currency formatter
const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
});

function formatMoney(amount) {
    return currency.format(amount);
}

// Today's date
function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Set default dates
document.getElementById("incomeDate").value = getToday();
document.getElementById("expenseDate").value = getToday();

// Save data
function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (error) {
        alert("Unable to save data. Please check your browser storage.");
    }
}

// Add Income
incomeForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const source = document.getElementById("incomeSource").value.trim();
    const amount = Number(document.getElementById("incomeAmount").value);
    const date = document.getElementById("incomeDate").value;

    if (!source || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid income details. Amount must be greater than zero.");
        return;
    }

    transactions.push({
        id: Date.now() + Math.random(),
        name: source,
        amount: amount,
        category: "Income",
        date: date,
        type: "income",
        payment: "—"
    });

    saveData();
    incomeForm.reset();
    document.getElementById("incomeDate").value = getToday();

    updateApp();

    alert("Income added successfully!");
});

// Add Expense
expenseForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("expenseName").value.trim();
    const amount = Number(document.getElementById("expenseAmount").value);
    const category = document.getElementById("expenseCategory").value;
    const date = document.getElementById("expenseDate").value;
    const payment = document.getElementById("paymentMethod").value;

    if (
        !name ||
        !category ||
        !date ||
        !payment ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {
        alert("Please fill in all expense details correctly.");
        return;
    }

    transactions.push({
        id: Date.now() + Math.random(),
        name: name,
        amount: amount,
        category: category,
        date: date,
        type: "expense",
        payment: payment
    });

    saveData();
    expenseForm.reset();
    document.getElementById("expenseDate").value = getToday();

    updateApp();

    alert("Expense added successfully!");
});

// Update Dashboard
function updateDashboard() {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expenses;

    document.getElementById("totalIncome").textContent =
        formatMoney(income);

    document.getElementById("totalExpenses").textContent =
        formatMoney(expenses);

    document.getElementById("balance").textContent =
        formatMoney(balance);

    document.getElementById("transactionCount").textContent =
        transactions.length;
}

// Display Transactions
function displayTransactions() {
    transactionList.replaceChildren();

    const search = searchInput.value.trim().toLowerCase();
    const type = typeFilter.value;
    const category = categoryFilter.value;
    const date = dateFilter.value;

    const filtered = transactions
        .filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(search);
            const matchesType = type === "all" || item.type === type;

            const matchesCategory =
                category === "all" ||
                (item.type === "expense" && item.category === category);

            const matchesDate = !date || item.date === date;

            return matchesSearch &&
                matchesType &&
                matchesCategory &&
                matchesDate;
        })
        .sort((a, b) => b.date.localeCompare(a.date));

    if (filtered.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No matching transactions found.";

        row.appendChild(cell);
        transactionList.appendChild(row);
        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("tr");

        const values = [
            item.name,
            formatMoney(item.amount),
            item.category,
            item.date,
            item.type === "income" ? "Income" : "Expense",
            item.payment || "—"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 1) {
                cell.className =
                    item.type === "income" ? "income-text" : "expense-text";
            }

            if (index === 4) {
                cell.className =
                    item.type === "income" ? "income-text" : "expense-text";
            }

            row.appendChild(cell);
        });

        // Actions
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.type = "button";
        editButton.addEventListener("click", () => editTransaction(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => deleteTransaction(item.id));

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        transactionList.appendChild(row);
    });
}

// Edit Transaction
function editTransaction(id) {
    const item = transactions.find(transaction => transaction.id === id);

    if (!item) return;

    const newName = prompt("Enter transaction name:", item.name);

    if (newName === null) return;

    const cleanName = newName.trim();

    if (!cleanName) {
        alert("Name cannot be empty.");
        return;
    }

    const newAmount = prompt("Enter amount:", item.amount);

    if (newAmount === null) return;

    const amount = Number(newAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Amount must be greater than zero.");
        return;
    }

    const newDate = prompt("Enter date (YYYY-MM-DD):", item.date);

    if (newDate === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        alert("Please enter a valid date in YYYY-MM-DD format.");
        return;
    }

    const parsedDate = new Date(newDate + "T00:00:00");

    if (
        Number.isNaN(parsedDate.getTime()) ||
        getLocalDate(parsedDate) !== newDate
    ) {
        alert("Please enter a valid calendar date.");
        return;
    }

    let newCategory = item.category;
    let newPayment = item.payment;

    if (item.type === "expense") {
        const categoryInput = prompt(
            "Category (Food, Shopping, Travel, Education, Entertainment, Bills, Health, Others):",
            item.category
        );

        if (categoryInput === null) return;

        const categories = [
            "Food", "Shopping", "Travel", "Education",
            "Entertainment", "Bills", "Health", "Others"
        ];

        const matchedCategory = categories.find(
            category => category.toLowerCase() === categoryInput.trim().toLowerCase()
        );

        if (!matchedCategory) {
            alert("Please enter a valid category.");
            return;
        }

        newCategory = matchedCategory;

        const paymentInput = prompt(
            "Payment method (Cash, UPI, Debit Card, Credit Card, Bank Transfer, Other):",
            item.payment
        );

        if (paymentInput === null) return;

        const methods = [
            "Cash", "UPI", "Debit Card",
            "Credit Card", "Bank Transfer", "Other"
        ];

        const matchedPayment = methods.find(
            method => method.toLowerCase() === paymentInput.trim().toLowerCase()
        );

        if (!matchedPayment) {
            alert("Please enter a valid payment method.");
            return;
        }

        newPayment = matchedPayment;
    }

    item.name = cleanName;
    item.amount = amount;
    item.date = newDate;
    item.category = newCategory;
    item.payment = newPayment;

    saveData();
    updateApp();

    alert("Transaction updated successfully!");
}

function getLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Delete Transaction
function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) return;

    transactions = transactions.filter(item => item.id !== id);

    saveData();
    updateApp();
}

// Clear All Transactions
document.getElementById("clearAll").addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("There are no transactions to clear.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete ALL transactions? This cannot be undone."
    );

    if (!confirmed) return;

    transactions = [];

    saveData();
    updateApp();

    alert("All transactions cleared successfully!");
});

// Search and Filters
searchInput.addEventListener("input", displayTransactions);
typeFilter.addEventListener("change", displayTransactions);
categoryFilter.addEventListener("change", displayTransactions);
dateFilter.addEventListener("change", displayTransactions);

// Monthly Summary
function updateMonthlySummary() {
    const currentMonth = getToday().slice(0, 7);

    const monthlyTransactions = transactions.filter(
        item => item.date.slice(0, 7) === currentMonth
    );

    const monthlyIncome = monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const monthlyExpenses = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const savings = monthlyIncome - monthlyExpenses;

    document.getElementById("monthlyIncome").textContent =
        formatMoney(monthlyIncome);

    document.getElementById("monthlyExpenses").textContent =
        formatMoney(monthlyExpenses);

    document.getElementById("monthlySavings").textContent =
        formatMoney(savings);

    updateExpenseChart(monthlyTransactions);
}

// Expense Chart
function updateExpenseChart(monthlyTransactions) {
    const chart = document.getElementById("expenseChart");
    const legend = document.getElementById("chartLegend");

    const colors = [
        "#8e44ad",
        "#3498db",
        "#e67e22",
        "#27ae60",
        "#e84393",
        "#f1c40f",
        "#16a085",
        "#7f8c8d"
    ];

    const categoryTotals = {};

    monthlyTransactions
        .filter(item => item.type === "expense")
        .forEach(item => {
            categoryTotals[item.category] =
                (categoryTotals[item.category] || 0) + item.amount;
        });

    const entries = Object.entries(categoryTotals);
    const total = entries.reduce((sum, item) => sum + item[1], 0);

    legend.replaceChildren();

    if (total === 0) {
        chart.style.background = "#eee";
        chart.title = "No expenses this month";
        return;
    }

    let currentAngle = 0;
    const gradients = [];

    entries.forEach(([category, amount], index) => {
        const percentage = (amount / total) * 100;
        const nextAngle = currentAngle + (percentage * 3.6);

        gradients.push(
            `${colors[index % colors.length]} ${currentAngle}deg ${nextAngle}deg`
        );

        currentAngle = nextAngle;

        const legendItem = document.createElement("div");
        legendItem.className = "legend-item";

        const colorBox = document.createElement("span");
        colorBox.className = "legend-color";
        colorBox.style.backgroundColor = colors[index % colors.length];

        const label = document.createElement("span");
        label.textContent =
            `${category}: ${formatMoney(amount)} (${percentage.toFixed(1)}%)`;

        legendItem.append(colorBox, label);
        legend.appendChild(legendItem);
    });

    chart.style.background =
        `conic-gradient(${gradients.join(", ")})`;

    chart.title = `Total monthly expenses: ${formatMoney(total)}`;
}

// Refresh Everything
function updateApp() {
    updateDashboard();
    displayTransactions();
    updateMonthlySummary();
}

// Initial Load
updateApp();
