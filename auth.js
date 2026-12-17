// Shared by every admin page: only logged-in staff may stay, and Log out works.
if (sessionStorage.getItem("maposLoggedIn") !== "yes") {
  window.location.href = "login.html";
}

const logoutButton = document.getElementById("logout");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    sessionStorage.removeItem("maposLoggedIn");
    window.location.href = "login.html";
  });
}