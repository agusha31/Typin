const typingInput = byId("typing-input");
const typingWindow = byId("typing-window");
const keyboard = byId("keyboard");
const keyboardKeys = {};
const keyboardRows = ['`1234567890-=', "qwertyuiop[]\\", "asdfghjkl;'", "zxcvbnm,./"];
const shiftedKeys = '~!@#$%^&*()_+{}|:"<>?';
const baseKeys = '`1234567890-=[]\\;\',./';

let seconds = 30;
let lessonInPractice = null;
let timer = null;
let startedAt = null;
let scoreOwner = null;
let finished = false;
let passage = "";
let letters = [];
let typed = [];
let correct = 0;
let correctAttempts = 0;
let attempts = 0;
let highlightedKey = null;

function addKeyboardRow(keys) {
  const row = document.createElement("div");
  row.className = "key-row";
  for (const key of keys) {
    const label = document.createElement("span");
    label.className = key === "f" || key === "j" ? "key home" : "key";
    label.textContent = key === " " ? "Space" : key.toUpperCase();
    row.append(label);
    keyboardKeys[key] = label;
  }
  keyboard.append(row);
}

function showNextKey() {
  const character = passage[typed.length] ?? "";
  const symbol = shiftedKeys.indexOf(character);
  const key = symbol >= 0 && character ? baseKeys[symbol] : character.toLowerCase();
  highlightedKey?.classList.remove("next-key");
  highlightedKey = keyboardKeys[key];
  highlightedKey?.classList.add("next-key");
  keyboardKeys.Shift.classList.toggle("next-key", Boolean(character && (symbol >= 0 || character !== character.toLowerCase())));
}

function randomPassage() {
  const words = [];
  for (let i = 0; i < 55; i++) {
    const index = Math.floor(Math.random() * testWords.length);
    words.push(testWords[index]);
  }
  return words.join(" ");
}

function showPassage(text) {
  passage = text;
  byId("readable-passage").textContent = text;
  const display = byId("passage");
  display.replaceChildren();
  typed = [];
  letters = [];
  const words = text.split(" ");

  for (let i = 0; i < words.length; i++) {
    const word = document.createElement("span");
    word.className = "word";
    const text = i < words.length - 1 ? words[i] + " " : words[i];
    for (const character of text) {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = character;
      letters.push(letter);
      word.append(letter);
    }
    display.append(word, document.createElement("wbr"));
  }
  typingWindow.scrollTop = 0;
  showCursor();
}

function showCursor() {
  const letter = letters[typed.length];
  if (!letter) return;
  letter.classList.add("current");
  const line = letter.getBoundingClientRect();
  const windowBounds = typingWindow.getBoundingClientRect();
  if (line.top < windowBounds.top || line.bottom > windowBounds.bottom) {
    typingWindow.scrollTop += line.top - windowBounds.top;
  }
  showNextKey();
}

function elapsedTime() {
  if (startedAt === null) return 0;
  return performance.now() - startedAt;
}

function speed(elapsed) {
  return Math.round(correct * 12000 / Math.max(elapsed, 1000));
}

function accuracy() {
  return attempts ? correctAttempts / attempts : 0;
}

function showLiveScores(elapsed) {
  const elapsedSeconds = Math.floor(elapsed / 1000);
  byId("time").textContent = (lessonInPractice ? elapsedSeconds : seconds - elapsedSeconds) + "s";
  byId("wpm").textContent = speed(elapsed);
  byId("accuracy").textContent = attempts ? Math.floor(accuracy() * 100) + "%" : "—";
}

function resetPractice(lesson = lessonInPractice, text = "") {
  clearInterval(timer);
  lessonInPractice = lesson;
  startedAt = null;
  finished = false;
  attempts = correctAttempts = correct = 0;
  typingInput.value = "";
  byId("clock-label").textContent = lesson ? "Elapsed" : "Time left";
  byId("durations").hidden = Boolean(lesson);
  byId("typing-area").hidden = false;
  byId("results").hidden = true;
  byId("restart").textContent = "Restart";
  byId("typing-status").textContent = "Type to begin";
  showPassage(lesson ? lesson.text : text || randomPassage());
  showLiveScores(0);
}

function updateTime() {
  const elapsed = elapsedTime();
  if (!lessonInPractice && elapsed >= seconds * 1000) finishPractice(seconds * 1000);
  else showLiveScores(elapsed);
}

function typeCharacter(character) {
  if (finished || !/^[\x20-\x7e]$/.test(character)) return;
  if (startedAt === null) {
    startedAt = performance.now();
    scoreOwner = currentProfile()?.id ?? null;
    timer = setInterval(updateTime, 125);
    byId("typing-status").textContent = "Practice in progress";
  }
  const elapsed = elapsedTime();
  if (!lessonInPractice && elapsed >= seconds * 1000) {
    finishPractice(seconds * 1000);
    return;
  }

  const index = typed.length;
  const matched = character === passage[index];
  typed.push(matched);
  attempts++;
  if (matched) {
    correct++;
    correctAttempts++;
  }
  letters[index].classList.replace("current", matched ? "correct" : "wrong");

  if (typed.length === passage.length && lessonInPractice) finishPractice(elapsed);
  else if (typed.length === passage.length) showPassage(randomPassage());
  else showCursor();
  showLiveScores(elapsed);
}

function undoCharacter() {
  if (finished || typed.length === 0) return;
  letters[typed.length]?.classList.remove("current");
  if (typed.pop()) correct--;
  letters[typed.length].classList.remove("wrong", "correct");
  showCursor();
  updateTime();
}

function finishPractice(elapsed) {
  clearInterval(timer);
  finished = true;
  const lessonId = lessonInPractice?.id ?? null;
  const passed = Boolean(lessonId && accuracy() >= 0.9);
  const score = {
    date: Date.now(),
    lesson: lessonId,
    passed,
    seconds: lessonId ? Math.round(elapsed / 1000) : seconds,
    wpm: speed(elapsed),
    accuracy: accuracy()
  };
  let saved = true;
  try {
    saveScore(scoreOwner, score);
  } catch {
    saved = false;
  }

  showLiveScores(elapsed);
  const keepFocus = document.activeElement === typingInput;
  byId("typing-area").hidden = true;
  byId("results").hidden = false;
  byId("result-title").textContent = score.wpm + " WPM · " + Math.floor(score.accuracy * 100) + "% accuracy";
  let message = "Test complete.";
  if (lessonId && !passed) message = "Try again and reach 90% accuracy to pass.";
  if (passed) message = lessonId === lessons.length ? "Course complete." : "Lesson passed.";
  if (!saved) message += " Your score could not be saved.";
  byId("result-message").textContent = message;
  byId("typing-status").textContent = saved ? "Score saved" : "Score not saved";
  byId("restart").textContent = "Try again";
  const next = byId("next-lesson");
  next.hidden = !saved || !passed || lessonId === lessons.length || scoreOwner !== (currentProfile()?.id ?? null);
  refreshProfile();
  if (keepFocus) (next.hidden ? byId("restart") : next).focus({ preventScroll: true });
}

for (const row of keyboardRows) addKeyboardRow(row);
addKeyboardRow(["Shift", " "]);

byId("typing-area").addEventListener("click", () => typingInput.focus({ preventScroll: true }));
byId("restart").addEventListener("click", () => {
  resetPractice();
  typingInput.focus({ preventScroll: true });
});

byId("toggle-keyboard").addEventListener("click", event => {
  const guide = byId("keyboard-body");
  guide.hidden = !guide.hidden;
  event.target.textContent = guide.hidden ? "Show guide" : "Hide guide";
  event.target.setAttribute("aria-expanded", String(!guide.hidden));
});

for (const button of byId("durations").querySelectorAll("button")) {
  button.addEventListener("click", () => {
    seconds = Number(button.dataset.seconds);
    for (const option of byId("durations").children) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    resetPractice();
    typingInput.focus({ preventScroll: true });
  });
}

function readTypingInput() {
  const text = typingInput.value;
  typingInput.value = "";
  for (const character of text) typeCharacter(character);
}

typingInput.addEventListener("paste", event => event.preventDefault());
typingInput.addEventListener("drop", event => event.preventDefault());
typingInput.addEventListener("beforeinput", event => {
  if (event.inputType === "insertReplacementText") event.preventDefault();
});
typingInput.addEventListener("input", event => {
  if (event.isComposing) return;
  if (event.inputType === "deleteContentBackward") undoCharacter();
  readTypingInput();
});
typingInput.addEventListener("compositionend", readTypingInput);
typingInput.addEventListener("keydown", event => {
  if (event.key === "Backspace" && !event.isComposing) {
    event.preventDefault();
    undoCharacter();
  }
});
