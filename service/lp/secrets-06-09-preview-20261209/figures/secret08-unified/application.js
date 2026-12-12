const form = document.querySelector("form");
const confirmation = document.querySelector(".u8-demo-confirm");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  form.reset();
  form.hidden = true;
  confirmation.hidden = false;
  confirmation.focus();
});

