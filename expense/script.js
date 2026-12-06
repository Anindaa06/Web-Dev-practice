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

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const titleInput = document.getElementById("title");
  const amountInput = document.getElementById("amount");
  const typeInput = document.getElementById("type");
  const categoryInput = document.getElementById("category");
  const dateInput = document.getElementById("date");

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

  transactions.push(transaction)
  console.log(transaction);
  console.log(transactions);
  });