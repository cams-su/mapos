// DEMO ONLY: these are stored in the code, so this is not real security.
// A real system would check the login on a server.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "mapos123";

// If already logged in, go straight to the dashboard
if (sessionStorage.getItem("maposLoggedIn") === "yes") {
  window.location.href = "admin.html";
}

const form = document.getElementById("login-form");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");
const errorEl = document.getElementById("login-error");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = usernameEl.value.trim();
  const password = passwordEl.value;

  if (username === "" || password === "") {
    errorEl.textContent = "Please enter your username and password.";
    errorEl.classList.remove("hidden");
    return;
  }

  if (username === DEMO_USERNAME && password === DEMO_PASSWORD) {
    sessionStorage.setItem("maposLoggedIn", "yes");
    window.location.href = "admin.html";
  } else {
    errorEl.textContent = "Incorrect username or password.";
    errorEl.classList.remove("hidden");
    passwordEl.value = "";
    passwordEl.focus();
  }
});