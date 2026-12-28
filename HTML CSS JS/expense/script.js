const STORAGE_KEY = "fintrack-transactions";
const THEME_STORAGE_KEY = "fintrack-theme";

const today = new Date();
const formatdate = today.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

document.querySelector(".date").textContent = formatdate.toUpperCase();

const addbtn = document.getElementById("addbtn");
const modal = document.querySelector("#transaction-form");
const closebtn = document.querySelector("#closeModal");
const addbtn2 = document.getElementById("addbtn2");
const emptystate = document.querySelector(".empty-state");
const trec = document.getElementById("transactions-recorded");
const larexp = document.getElementById("largest-expense");
const avgexp = document.getElementById("average-expense");
const tbody = document.getElementById("table-body");
const form = document.getElementById("form");
const balInput = document.getElementById("total-bal");
const incomeInput = document.getElementById("income");
const expenseInput = document.getElementById("expense");
const spendingOverview = document.getElementById("spending-overview-card");
const navEntries = [...document.querySelectorAll(".nav li")];
const dashboardSections = [
  document.querySelector(".top-content"),
  document.querySelector(".section-1"),
  document.querySelector(".section-2"),
];
const transactionSection = document.querySelector(".section-3");
const footer = document.querySelector(".footer");
const themeToggle = document.getElementById("theme-toggle");

function setDarkMode(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
  themeToggle.checked = isDark;
  localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
}

const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
setDarkMode(savedTheme === "dark");
themeToggle.addEventListener("change", () => {
  setDarkMode(themeToggle.checked);
});

function setActiveView(view) {
  const showDashboard = view === "dashboard";
  dashboardSections.forEach((section) => {
    section.hidden = !showDashboard;
  });
  transactionSection.hidden = false;
  footer.hidden = !showDashboard;

  navEntries.forEach((entry) => {
    const entryView = entry.textContent.trim().toLowerCase().includes("dashboard")
      ? "dashboard"
      : "transactions";
    const active = entryView === view;
    entry.classList.toggle("active", active);
    const link = entry.querySelector("a");
    if (link) {
      link.setAttribute("role", "button");
      link.setAttribute("tabindex", "0");
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  });
}

navEntries.forEach((entry) => {
  const link = entry.querySelector("a");
  const activate = () => {
    const view = entry.textContent.trim().toLowerCase().includes("dashboard")
      ? "dashboard"
      : "transactions";
    setActiveView(view);
  };
  entry.addEventListener("click", activate);
  link?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });
});

setActiveView("dashboard");

// Read the saved list each time it is needed so the UI always reflects storage.
function getTransactions() {
  try {
    const savedValue = localStorage.getItem(STORAGE_KEY);
    if (savedValue === null) {
      // Import transactions written by the earlier date-keyed implementation.
      const legacyTransactions = [];
      for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        try {
          const value = JSON.parse(localStorage.getItem(key));
          if (
            value &&
            typeof value === "object" &&
            !Array.isArray(value) &&
            "title" in value &&
            "amount" in value &&
            "type" in value &&
            "category" in value &&
            "date" in value
          ) {
            legacyTransactions.push(value);
          }
        } catch {
          // Ignore unrelated local storage values that are not JSON.
        }
      }
      saveTransactions(legacyTransactions);
      return legacyTransactions;
    }

    const savedTransactions = JSON.parse(savedValue);
    return Array.isArray(savedTransactions) ? savedTransactions : [];
  } catch (error) {
    console.warn("Could not read saved transactions. Starting with an empty list.", error);
    return [];
  }
}

function saveTransactions(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatAmount(amount) {
  return `\u20B9${Number(amount).toFixed(2)}`;
}

function formatDisplayDate(value) {
  if (typeof value !== "string") return value || "";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function renderMonthlyOverview() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysSoFar = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dailyExpenses = Array(daysSoFar).fill(0);

  const monthTransactions = getTransactions().filter((transaction) => {
    if (transaction.type !== "Expense" || typeof transaction.date !== "string") return false;
    const [transactionYear, transactionMonth, transactionDay] = transaction.date.split("-").map(Number);
    if (!transactionYear || !transactionMonth || !transactionDay) return false;
    if (transactionYear !== year || transactionMonth - 1 !== month || transactionDay > daysSoFar) return false;
    dailyExpenses[transactionDay - 1] += Number(transaction.amount) || 0;
    return true;
  });

  const monthlyTotal = dailyExpenses.reduce((sum, amount) => sum + amount, 0);
  const averagePerDay = monthlyTotal / daysSoFar;
  const highestAmount = Math.max(0, ...dailyExpenses);
  const highestDayIndex = dailyExpenses.indexOf(highestAmount);
  const highestDayLabel = highestAmount > 0
    ? new Date(year, month, highestDayIndex + 1).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "—";
  const monthLabel = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  spendingOverview.replaceChildren();

  const header = document.createElement("div");
  header.className = "overview-header";
  header.innerHTML = `<div><p class="insight-sub-txt">MONTHLY SPENDING</p><h3 class="insight-main-txt">${monthLabel}</h3></div><span class="overview-period">Month to date</span>`;
  spendingOverview.appendChild(header);

  const stats = document.createElement("div");
  stats.className = "overview-stats";
  [
    { label: "Spent this month", value: formatAmount(monthlyTotal) },
    { label: "Average per day", value: formatAmount(averagePerDay) },
    { label: "Highest day", value: highestAmount > 0 ? `${highestDayLabel} · ${formatAmount(highestAmount)}` : "—" },
  ].forEach(({ label, value }) => {
    const stat = document.createElement("div");
    stat.className = "overview-stat";
    const statLabel = document.createElement("span");
    statLabel.textContent = label;
    const statValue = document.createElement("strong");
    statValue.textContent = value;
    stat.append(statLabel, statValue);
    stats.appendChild(stat);
  });
  spendingOverview.appendChild(stats);

  const chart = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  chart.setAttribute("class", "monthly-chart");
  chart.setAttribute("viewBox", "0 0 600 112");
  chart.setAttribute("role", "img");
  chart.setAttribute("aria-label", `Daily expenses for ${monthLabel}`);

  const plot = { left: 30, top: 8, width: 556, height: 78 };
  const maxValue = Math.max(...dailyExpenses, 1);
  const niceMax = maxValue <= 100 ? Math.ceil(maxValue / 25) * 25 : Math.ceil(maxValue / 100) * 100;
  const grid = document.createElementNS(chart.namespaceURI, "line");
  grid.setAttribute("x1", plot.left);
  grid.setAttribute("x2", plot.left + plot.width);
  grid.setAttribute("y1", plot.top + plot.height);
  grid.setAttribute("y2", plot.top + plot.height);
  grid.setAttribute("class", "chart-axis");
  chart.appendChild(grid);

  const slotWidth = plot.width / daysSoFar;
  const barWidth = Math.max(3, Math.min(13, slotWidth * 0.62));
  dailyExpenses.forEach((amount, index) => {
    const height = amount > 0 ? Math.max(3, (amount / niceMax) * plot.height) : 0;
    if (height > 0) {
      const bar = document.createElementNS(chart.namespaceURI, "rect");
      bar.setAttribute("x", plot.left + index * slotWidth + (slotWidth - barWidth) / 2);
      bar.setAttribute("y", plot.top + plot.height - height);
      bar.setAttribute("width", barWidth);
      bar.setAttribute("height", height);
      bar.setAttribute("rx", "3");
      bar.setAttribute("class", "chart-bar");
      const tip = document.createElementNS(chart.namespaceURI, "title");
      tip.textContent = `${new Date(year, month, index + 1).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}: ${formatAmount(amount)}`;
      bar.appendChild(tip);
      chart.appendChild(bar);
    }

    const day = index + 1;
    if (day === 1 || day % 5 === 0 || day === daysSoFar) {
      const label = document.createElementNS(chart.namespaceURI, "text");
      label.setAttribute("x", plot.left + index * slotWidth + slotWidth / 2);
      label.setAttribute("y", 105);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "chart-label");
      label.textContent = String(day);
      chart.appendChild(label);
    }
  });

  spendingOverview.appendChild(chart);
  const footnote = document.createElement("p");
  footnote.className = "overview-footnote";
  footnote.textContent = monthTransactions.length
    ? `Daily expense totals · ${monthTransactions.length} transaction${monthTransactions.length === 1 ? "" : "s"} this month`
    : "No expenses recorded this month yet";
  spendingOverview.appendChild(footnote);
}

function renderTransactions() {
  const transactions = getTransactions();
  tbody.replaceChildren();

  let totalBalance = 0;
  let totalIncome = 0;
  let totalExpense = 0;
  const expenses = [];

  transactions.forEach((transaction) => {
    const amount = Number(transaction.amount) || 0;
    const isIncome = transaction.type === "Income";
    if (isIncome) {
      totalIncome += amount;
      totalBalance += amount;
    } else {
      totalExpense += amount;
      totalBalance -= amount;
      expenses.push(amount);
    }

    const row = document.createElement("tr");
    [transaction.title, transaction.category, formatDisplayDate(transaction.date), transaction.type].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value || "";
      row.appendChild(cell);
    });
    const amountCell = document.createElement("td");
    amountCell.textContent = `${isIncome ? "+ " : "- "}${formatAmount(amount)}`;
    row.appendChild(amountCell);
    tbody.appendChild(row);
  });

  balInput.textContent = formatAmount(totalBalance);
  incomeInput.textContent = formatAmount(totalIncome);
  expenseInput.textContent = formatAmount(totalExpense);
  trec.textContent = String(transactions.length);

  const largestExpense = expenses.length ? Math.max(...expenses) : 0;
  const averageExpense = expenses.length
    ? expenses.reduce((sum, amount) => sum + amount, 0) / expenses.length
    : 0;
  larexp.textContent = formatAmount(largestExpense);
  avgexp.textContent = formatAmount(averageExpense);
  emptystate.classList.toggle("show", transactions.length > 0);
  renderMonthlyOverview();
}

function openModal() {
  modal.classList.add("show");
}

addbtn.addEventListener("click", openModal);
addbtn2.addEventListener("click", openModal);

closebtn.addEventListener("click", () => {
  modal.classList.remove("show");
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const transaction = {
    title: document.getElementById("title").value.trim(),
    amount: Number(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);
  renderTransactions();

  form.reset();
  modal.classList.remove("show");
});

// Initial render restores rows and summary values after a page refresh.
renderTransactions();

// Refresh the monthly view at midnight so a new month starts with a clean chart.
function scheduleMonthlyRefresh() {
  const now = new Date();
  const nextDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  window.setTimeout(() => {
    renderTransactions();
    scheduleMonthlyRefresh();
  }, nextDay.getTime() - now.getTime());
}

scheduleMonthlyRefresh();
