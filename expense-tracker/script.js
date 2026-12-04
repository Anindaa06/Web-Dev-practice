const STORAGE_KEY = "fintrack-transactions-v1";

const elements = {
  openFormBtn: document.querySelector("#openFormBtn"),
  emptyAddBtn: document.querySelector("#emptyAddBtn"),
  modalBackdrop: document.querySelector("#modalBackdrop"),
  closeModalBtn: document.querySelector("#closeModalBtn"),
  cancelBtn: document.querySelector("#cancelBtn"),
  form: document.querySelector("#transactionForm"),
  modalTitle: document.querySelector("#modalTitle"),
  transactionId: document.querySelector("#transactionId"),
  titleInput: document.querySelector("#titleInput"),
  amountInput: document.querySelector("#amountInput"),
  typeInput: document.querySelector("#typeInput"),
  categoryInput: document.querySelector("#categoryInput"),
  dateInput: document.querySelector("#dateInput"),
  tbody: document.querySelector("#transactionTableBody"),
  emptyState: document.querySelector("#emptyState"),
  searchInput: document.querySelector("#searchInput"),
  typeFilter: document.querySelector("#typeFilter"),
  sortSelect: document.querySelector("#sortSelect"),
  clearFiltersBtn: document.querySelector("#clearFiltersBtn"),
  balanceValue: document.querySelector("#balanceValue"),
  incomeValue: document.querySelector("#incomeValue"),
  expenseValue: document.querySelector("#expenseValue"),
  chartIncome: document.querySelector("#chartIncome"),
  chartExpense: document.querySelector("#chartExpense"),
  incomeBar: document.querySelector("#incomeBar"),
  expenseBar: document.querySelector("#expenseBar"),
  transactionCount: document.querySelector("#transactionCount"),
  largestExpense: document.querySelector("#largestExpense"),
  averageExpense: document.querySelector("#averageExpense"),
  toast: document.querySelector("#toast"),
  todayLabel: document.querySelector("#todayLabel")
};

let transactions = loadTransactions();
let toastTimer;

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved transactions:", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2300);
}

function openModal(transaction = null) {
  elements.form.reset();
  elements.transactionId.value = transaction ? transaction.id : "";
  elements.modalTitle.textContent = transaction ? "Edit transaction" : "Add transaction";
  elements.titleInput.value = transaction ? transaction.title : "";
  elements.amountInput.value = transaction ? transaction.amount : "";
  elements.typeInput.value = transaction ? transaction.type : "expense";
  elements.categoryInput.value = transaction ? transaction.category : "Food";
  elements.dateInput.value = transaction ? transaction.date : new Date().toISOString().slice(0, 10);
  elements.modalBackdrop.hidden = false;
  elements.titleInput.focus();
}

function closeModal() {
  elements.modalBackdrop.hidden = true;
  elements.form.reset();
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function renderTransactions() {
  const query = elements.searchInput.value.trim().toLowerCase();
  const type = elements.typeFilter.value;
  const sort = elements.sortSelect.value;

  let visibleTransactions = transactions.filter(transaction => {
    const matchesQuery =
      transaction.title.toLowerCase().includes(query) ||
      transaction.category.toLowerCase().includes(query);
    const matchesType = type === "all" || transaction.type === type;
    return matchesQuery && matchesType;
  });

  visibleTransactions.sort((a, b) => {
    if (sort === "oldest") return a.date.localeCompare(b.date);
    if (sort === "highest") return b.amount - a.amount;
    if (sort === "lowest") return a.amount - b.amount;
    return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
  });

  elements.tbody.replaceChildren();

  visibleTransactions.forEach(transaction => {
    const row = document.createElement("tr");

    const titleCell = document.createElement("td");
    titleCell.textContent = transaction.title;
    const categoryDetail = document.createElement("small");
    categoryDetail.textContent = transaction.category;
    titleCell.append(categoryDetail);

    const categoryCell = createCell(transaction.category);
    const dateCell = createCell(formatDate(transaction.date));

    const typeCell = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `type-pill ${transaction.type}`;
    pill.textContent = transaction.type;
    typeCell.append(pill);

    const sign = transaction.type === "income" ? "+" : "−";
    const amountCell = createCell(`${sign} ${formatCurrency(transaction.amount)}`, "amount-cell right");
    amountCell.classList.add(transaction.type === "income" ? "income-text" : "expense-text");

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit ${transaction.title}`);
    editButton.addEventListener("click", () => openModal(transaction));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${transaction.title}`);
    deleteButton.addEventListener("click", () => deleteTransaction(transaction.id));

    actions.append(editButton, deleteButton);
    actionsCell.append(actions);

    row.append(titleCell, categoryCell, dateCell, typeCell, amountCell, actionsCell);
    elements.tbody.append(row);
  });

  elements.emptyState.classList.toggle("show", visibleTransactions.length === 0);
}

function updateSummary() {
  const income = transactions
    .filter(transaction => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expenses = transactions
    .filter(transaction => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const balance = income - expenses;
  const expenseTransactions = transactions.filter(transaction => transaction.type === "expense");
  const largest = expenseTransactions.reduce(
    (max, transaction) => transaction.amount > max.amount ? transaction : max,
    { amount: 0, title: "—" }
  );
  const average = expenseTransactions.length ? expenses / expenseTransactions.length : 0;
  const maxValue = Math.max(income, expenses, 1);

  elements.balanceValue.textContent = formatCurrency(balance);
  elements.balanceValue.classList.toggle("expense-text", balance < 0);
  elements.balanceValue.classList.toggle("income-text", balance >= 0);
  elements.incomeValue.textContent = formatCurrency(income);
  elements.expenseValue.textContent = formatCurrency(expenses);
  elements.chartIncome.textContent = formatCurrency(income);
  elements.chartExpense.textContent = formatCurrency(expenses);
  elements.incomeBar.style.height = `${(income / maxValue) * 100}%`;
  elements.expenseBar.style.height = `${(expenses / maxValue) * 100}%`;
  elements.transactionCount.textContent = transactions.length;
  elements.largestExpense.textContent = largest.amount ? `${largest.title} · ${formatCurrency(largest.amount)}` : "—";
  elements.averageExpense.textContent = formatCurrency(average);
}

function renderApp() {
  updateSummary();
  renderTransactions();
}

function deleteTransaction(id) {
  const transaction = transactions.find(item => item.id === id);
  if (!transaction) return;
  if (!window.confirm(`Delete "${transaction.title}"?`)) return;

  transactions = transactions.filter(item => item.id !== id);
  saveTransactions();
  renderApp();
  showToast("Transaction deleted.");
}

elements.form.addEventListener("submit", event => {
  event.preventDefault();

  const title = elements.titleInput.value.trim();
  const amount = Number(elements.amountInput.value);
  const type = elements.typeInput.value;
  const category = elements.categoryInput.value;
  const date = elements.dateInput.value;

  if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
    showToast("Enter a description, valid amount and date.");
    return;
  }

  const existingId = elements.transactionId.value;
  if (existingId) {
    transactions = transactions.map(transaction =>
      transaction.id === existingId
        ? { ...transaction, title, amount, type, category, date }
        : transaction
    );
    showToast("Transaction updated.");
  } else {
    transactions.push({
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title,
      amount,
      type,
      category,
      date,
      createdAt: Date.now()
    });
    showToast("Transaction added.");
  }

  saveTransactions();
  renderApp();
  closeModal();
});

elements.openFormBtn.addEventListener("click", () => openModal());
elements.emptyAddBtn.addEventListener("click", () => openModal());
elements.closeModalBtn.addEventListener("click", closeModal);
elements.cancelBtn.addEventListener("click", closeModal);

elements.modalBackdrop.addEventListener("click", event => {
  if (event.target === elements.modalBackdrop) closeModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !elements.modalBackdrop.hidden) closeModal();
});

elements.searchInput.addEventListener("input", renderTransactions);
elements.typeFilter.addEventListener("change", renderTransactions);
elements.sortSelect.addEventListener("change", renderTransactions);

elements.clearFiltersBtn.addEventListener("click", () => {
  elements.searchInput.value = "";
  elements.typeFilter.value = "all";
  elements.sortSelect.value = "newest";
  renderTransactions();
});

elements.todayLabel.textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long"
}).format(new Date()).toUpperCase();

renderApp();
