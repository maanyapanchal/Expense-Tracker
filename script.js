const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transaction-list");
const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");
const errorMessage = document.getElementById("error-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("theme-toggle");
const exportButton = document.getElementById("export-btn");
let transactions = [];
try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];
    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}
let currentFilter = "all";
dateInput.value = new Date().toLocaleDateString("en-CA");
function saveTransactions() {
    try {localStorage.setItem("transactions",JSON.stringify(transactions));
    } catch (error) {
        errorMessage.textContent ="Unable to save data in this browser.";
    }}
form.addEventListener("submit", function(event) {
    event.preventDefault();
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;
    if (description === "") {
        errorMessage.textContent ="Please enter a description.";
        descriptionInput.focus();
        return;
    }
    if (amountInput.value.trim() === "" || !Number.isFinite(amount) ||amount <= 0) {
        errorMessage.textContent ="Please enter a valid positive amount.";
        amountInput.focus();
        return;
    }
    if (category === "") {
        errorMessage.textContent = "Please select a category.";
        categoryInput.focus();
        return;
    }
    if (date === "") {
        errorMessage.textContent = "Please select a date.";
        dateInput.focus();
        return;
    }
    errorMessage.textContent = "";
    const transaction = {
        id: Date.now() + Math.random(),
        description,
        amount,
        type,
        category,
        date
    };
    transactions.push(transaction);
    saveTransactions();
    displayTransactions();
    updateSummary();
    form.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
});
function displayTransactions() {
    transactionList.innerHTML = "";
    const filteredTransactions = transactions.filter(
        transaction => {
            if (currentFilter === "all") {
                return true;
            }
            return transaction.type === currentFilter;
        }
    );
    if (filteredTransactions.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found!";
        transactionList.appendChild(message);
        return;
    }
    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.classList.add("transaction-item");
        item.classList.add(transaction.type);
        const details = document.createElement("div");
        details.className = "transaction-details";
        const title = document.createElement("strong");
        title.textContent = transaction.description;
        const info = document.createElement("p");
        info.textContent =`${transaction.category} | ${transaction.date}`;
        details.appendChild(title);
        details.appendChild(info);
        const actions = document.createElement("div");
        actions.className = "transaction-actions";
        const amount = document.createElement("strong");
        amount.className = "transaction-amount";
        const sign = transaction.type === "income" ? "+" : "-";
        amount.textContent =`${sign} ₹${transaction.amount.toFixed(2)}`;
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label",`Delete ${transaction.description}`);
        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });
        actions.appendChild(amount);
        actions.appendChild(deleteButton);
        item.appendChild(details);
        item.appendChild(actions);
        transactionList.appendChild(item);
    });
}
function updateSummary() {
    const income = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount,0);
    const expenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount,0);
    const balance = income - expenses;
    totalIncome.textContent =`₹${income.toFixed(2)}`;
    totalExpenses.textContent =`₹${expenses.toFixed(2)}`;
    balanceElement.textContent =`₹${balance.toFixed(2)}`;
}
function deleteTransaction(id) {
    transactions = transactions.filter (transaction => transaction.id !== id);
    saveTransactions();
    displayTransactions();
    updateSummary();
}
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;
        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });
        button.classList.add("active");
        displayTransactions();
    });
});
function updateThemeButton() {
    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "Light Mode";
    }
    else {
        themeToggle.textContent = "Dark Mode";
    }
}
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}
updateThemeButton();
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");
    const theme = document.body.classList.contains("dark-mode") ? "dark" : "light"; localStorage.setItem("theme", theme);
    updateThemeButton();
});
exportButton.addEventListener("click", function() {
    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }
    const headers = ["Description", "Amount", "Type", "Category", "Date"];
    const rows = transactions.map(transaction => [ transaction.description, transaction.amount,
                    transaction.type, transaction.category, transaction.date]);
    const csvContent = [headers, ...rows]
        .map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-transactions.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
});
displayTransactions();
updateSummary();