const accountDialog = byId("account-dialog");
const accountForm = byId("account-form");
const accountSubmit = byId("submit");
const signInTab = byId("sign-in");
const registerTab = byId("register");
const passwordInput = byId("password");
const statusText = byId("account-error");
let registering = false;

function showAccountMessage(message) {
  statusText.textContent = message;
  statusText.hidden = !message;
}

function showAccount() {
  const profile = currentProfile();
  const action = registering ? "Create account" : "Sign in";
  byId("account-title").textContent = profile ? profile.username : action;
  byId("account-description").textContent = "This profile saves your progress in this browser.";
  accountForm.hidden = Boolean(profile);
  byId("account-modes").hidden = Boolean(profile);
  byId("sign-out").hidden = !profile;
  signInTab.setAttribute("aria-pressed", String(!registering));
  registerTab.setAttribute("aria-pressed", String(registering));
  byId("username").required = !profile;
  passwordInput.required = !profile;
  passwordInput.autocomplete = registering ? "new-password" : "current-password";
  passwordInput.placeholder = registering ? "At least 8 characters" : "";
  accountSubmit.textContent = action;
}

function changeMode(create) {
  registering = create;
  passwordInput.value = "";
  showAccountMessage("");
  showAccount();
}

byId("account-link").addEventListener("click", () => {
  showAccount();
  accountDialog.showModal();
  if (currentProfile()) byId("close-account").focus();
  else byId("username").focus();
});

byId("close-account").addEventListener("click", () => accountDialog.close());
accountDialog.addEventListener("close", () => {
  passwordInput.value = "";
  showAccountMessage("");
});
signInTab.addEventListener("click", () => changeMode(false));
registerTab.addEventListener("click", () => changeMode(true));

accountForm.addEventListener("submit", async event => {
  event.preventDefault();
  showAccountMessage("");
  accountSubmit.disabled = signInTab.disabled = registerTab.disabled = true;
  const username = byId("username").value.trim();
  try {
    if (registering) await registerAccount(username, passwordInput.value);
    else await signIn(username, passwordInput.value);
    accountForm.reset();
    refreshProfile();
    showAccount();
    if (accountDialog.open) byId("close-account").focus();
  } catch (error) {
    showAccountMessage(error.message);
  } finally {
    accountSubmit.disabled = signInTab.disabled = registerTab.disabled = false;
  }
});

byId("sign-out").addEventListener("click", () => {
  writeLocal(sessionKey, null);
  changeMode(false);
  refreshProfile();
});

byId("export-scores").addEventListener("click", () => {
  const scores = loadScores(currentProfile()?.id ?? null);
  if (!scores.length) {
    showAccountMessage("There are no scores to export.");
    return;
  }
  const file = new Blob([JSON.stringify({ format: "typin-scores-v1", scores })], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "typin-scores.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

window.addEventListener("storage", event => {
  if (accountDialog.open && (event.key === sessionKey || event.key === null)) showAccount();
});

showAccount();