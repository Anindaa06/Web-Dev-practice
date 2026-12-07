const today = new Date();
const formatdate = today.toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

document.querySelector(".date").innerHTML = formatdate.toUpperCase();

const addbtn = document.getElementById("addbtn");
const modal = document.querySelector("#transaction-form");
const closebtn = document.querySelector("#closeModal");
const addbtn2 = document.getElementById("addbtn2");
const emptystate = document.querySelector(".empty-state");

addbtn.addEventListener("click", () => {
  modal.classList.add("show");
});

addbtn2.addEventListener("click", () => {
  modal.classList.add("show");
});

closebtn.addEventListener("click", () => {
  modal.classList.remove("show");
});

const transactions = [];
const trec = document.getElementById("transactions-recorded");
const larexp = document.getElementById("largest-expense");
const avgexp = document.getElementById("average-expense");
const tbody = document.getElementById("table-body");
const form = document.getElementById("form");
let totalBal = 0.00;
let income = 0.00;
let expense = 0.00;


form.addEventListener("submit", (event) => {
  event.preventDefault();
  const titleInput = document.getElementById("title");
  const amountInput = document.getElementById("amount");
  const typeInput = document.getElementById("type");
  const categoryInput = document.getElementById("category");
  const dateInput = document.getElementById("date");
  const balInput = document.getElementById("total-bal");
  const incomeInput = document.getElementById("income");
  const expenseInput = document.getElementById("expense");
  const row = document.createElement("tr");
  
  const title = titleInput.value;
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  const transaction = {
    title,
    amount,
    type,
    category,
    date
  }

  if (type === "Income") {
    totalBal += amount;
    income += amount;
  } else {
    totalBal -= amount;
    expense += amount;
  }

  row.innerHTML = `
    <td>${transaction.title}</td>
    <td>${transaction.category}</td>
    <td>${transaction.date}</td>
    <td>${transaction.type}</td>
    <td>${transaction.type === "Income" ? "+ " : "- "}₹${transaction.amount}</td>
  `;

  tbody.appendChild(row);

  balInput.textContent = `₹${totalBal}`;
  incomeInput.textContent = `₹${income}`;
  expenseInput.textContent = `₹${expense}`;

  transactions.push(transaction);

  trec.textContent = `${transactions.length}`;
  const expenseList = transactions.filter(
    t => t.type === `Expense`
  );
  const largestExpense = expenseList.length > 0 ? Math.max(... expenseList.map(t => t.amount)): 0;
  const totalexpense = expenseList.reduce(
    (sum, t) => sum + t.amount, 0
  );
  
  const averageexp = expenseList.length > 0 ? totalexpense / expenseList.length : 0;

  larexp.textContent = `₹${largestExpense.toFixed(2)}`;
  avgexp.textContent = `₹${averageexp.toFixed(2)}`;

  form.reset();
  modal.classList.remove("show");
  emptystate.classList.add("show");

});


  