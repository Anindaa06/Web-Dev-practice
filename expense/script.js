const today = new Date();
const formatdate = today.toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

document.querySelector(".date").innerHTML = formatdate.toUpperCase();

