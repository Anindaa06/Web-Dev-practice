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

addbtn.addEventListener("click", () => {
  modal.classList.add("show");
});

closebtn.addEventListener("click", () => {
  modal.classList.remove("show");
});