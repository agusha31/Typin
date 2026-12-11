const byId = id => document.getElementById(id);
const storagePrefix = "typin:v1:";
const sessionKey = storagePrefix + "session";

function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Typin could not save data in this browser.");
  }
}

function localProfile() {
  const id = readLocal(sessionKey);
  if (typeof id !== "string") return null;
  const account = readLocal(storagePrefix + "account:" + id);
  return account ? { id, username: account.username } : null;
}

function currentProfile() {
  return localProfile();
}

async function hashPassword(password, salt, rounds) {
  if (!globalThis.crypto?.subtle) throw new Error("Open Typin through localhost or HTTPS to use accounts.");
  const bytes = new TextEncoder().encode(password);
  const key = await crypto.subtle.importKey("raw", bytes, "PBKDF2", false, ["deriveBits"]);
  const options = { name: "PBKDF2", hash: "SHA-256", salt: new Uint8Array(salt), iterations: rounds };
  const hash = await crypto.subtle.deriveBits(options, key, 256);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function registerAccount(username, password) {
  if (!/^[a-z0-9_-]{3,24}$/i.test(username)) {
    throw new Error("Use 3–24 letters, numbers, hyphens, or underscores for your username.");
  }
  if (password.length < 8) throw new Error("Use at least 8 characters for your password.");

  const id = username.toLowerCase();
  const key = storagePrefix + "account:" + id;
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const rounds = 600000;
  const hash = await hashPassword(password, salt, rounds);

  function saveAccount() {
    if (readLocal(key)) throw new Error("That username is already in use.");
    writeLocal(key, { username, salt, rounds, hash });
    writeLocal(sessionKey, id);
  }

  if (navigator.locks) await navigator.locks.request(key, saveAccount);
  else saveAccount();
}

async function signIn(username, password) {
  const id = username.toLowerCase();
  const account = readLocal(storagePrefix + "account:" + id);
  if (!account || await hashPassword(password, account.salt, account.rounds) !== account.hash) {
    throw new Error("The username or password is incorrect.");
  }
  writeLocal(sessionKey, id);
}

function runPrefix(profileId) {
  return storagePrefix + "run:" + (profileId ?? "guest:local") + ":";
}

function saveScore(profileId, score) {
  const random = crypto.getRandomValues(new Uint32Array(3)).join("-");
  writeLocal(runPrefix(profileId) + score.date + ":" + random, score);
}

function loadScores(profileId) {
  try {
    const prefix = runPrefix(profileId);
    return Object.keys(localStorage)
      .filter(key => key.startsWith(prefix))
      .map(key => {
        const score = readLocal(key);
        return score && { ...score, id: key.slice(prefix.length).replace(":", "-") };
      })
      .filter(score => score && Number.isFinite(score.wpm) && Number.isFinite(score.accuracy))
      .sort((a, b) => b.date - a.date);
  } catch {
    return [];
  }
}