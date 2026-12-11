const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
let page = "";
let stage = 0;
let activeLesson = null;
let passedLessons = new Set();
let nextLesson = 1;

function updateScores(scores) {
  let best = 0;
  let totalSpeed = 0;
  let totalAccuracy = 0;
  for (const score of scores) {
    best = Math.max(best, score.wpm);
    totalSpeed += score.wpm;
    totalAccuracy += score.accuracy;
  }
  const count = scores.length;
  byId("best").textContent = count ? best + " WPM" : "—";
  byId("average").textContent = count ? Math.round(totalSpeed / count) + " WPM" : "—";
  byId("average-accuracy").textContent = count ? Math.round(totalAccuracy * 100 / count) + "%" : "—";
  byId("session-count").textContent = count;
  byId("empty-history").hidden = count > 0;
  byId("history-wrap").hidden = count === 0;

  const history = byId("history-body");
  history.replaceChildren();
  for (const score of scores.slice(0, 12)) {
    const row = history.insertRow();
    const name = score.lesson ? lessons[score.lesson - 1]?.title ?? "Lesson" : score.seconds + "s typing test";
    row.insertCell().textContent = name;
    row.insertCell().textContent = dateFormat.format(score.date);
    row.insertCell().textContent = score.wpm;
    row.insertCell().textContent = Math.floor(score.accuracy * 100) + "%";
  }
}

function refreshProfile() {
  const profile = currentProfile();
  byId("account-link").textContent = profile ? profile.username : "Sign in";
  byId("storage-status").textContent = "Progress is saved in this browser.";
  const scores = loadScores(profile?.id ?? null);
  updateScores(scores);

  passedLessons = new Set();
  for (const score of scores) {
    if (score.passed && lessons[score.lesson - 1]) passedLessons.add(score.lesson);
  }
  nextLesson = lessons.find(lesson => !passedLessons.has(lesson.id))?.id ?? lessons.length + 1;
  byId("progress-text").textContent = passedLessons.size + " / " + lessons.length;
  byId("course-progress").value = passedLessons.size;
  if (activeLesson && !canOpenLesson(activeLesson.id)) showCourse();
  else renderLessons();
}

function canOpenLesson(id) {
  return passedLessons.has(id) || id === nextLesson;
}

function renderStageButtons() {
  const buttons = byId("stage-buttons");
  buttons.replaceChildren();
  for (let i = 0; i < course.length; i++) {
    const completed = lessons.filter(lesson => lesson.stage === i && passedLessons.has(lesson.id)).length;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "stage-button";
    button.textContent = course[i].title;
    button.setAttribute("aria-pressed", String(i === stage));
    const count = document.createElement("span");
    count.textContent = completed + "/10";
    button.append(count);
    button.addEventListener("click", () => {
      stage = i;
      renderLessons();
      buttons.children[i].focus();
    });
    buttons.append(button);
  }
}

function renderLessons() {
  renderStageButtons();
  byId("stage-title").textContent = course[stage].title;
  byId("stage-description").textContent = course[stage].description;
  const list = byId("lesson-list");
  list.replaceChildren();

  for (const lesson of lessons) {
    if (lesson.stage !== stage) continue;
    const row = document.createElement("li");
    row.className = "lesson-row";

    const number = document.createElement("span");
    number.className = "lesson-number";
    number.textContent = lesson.id;
    const title = document.createElement("strong");
    title.textContent = lesson.title;
    const keys = document.createElement("small");
    keys.textContent = lesson.keys;
    title.append(keys);
    const status = document.createElement("span");
    status.className = "lesson-status";
    const passed = passedLessons.has(lesson.id);
    status.textContent = passed ? "Passed" : lesson.id === nextLesson ? "Ready" : "Locked";
    row.append(number, title, status);

    if (canOpenLesson(lesson.id)) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = passed ? "Replay" : "Start";
      button.setAttribute("aria-label", button.textContent + " lesson " + lesson.id + " " + lesson.title);
      button.addEventListener("click", () => openLesson(lesson.id));
      row.append(button);
    }
    list.append(row);
  }
}

function openLesson(id) {
  if (!lessons[id - 1] || !canOpenLesson(id)) return;
  activeLesson = lessons[id - 1];
  stage = activeLesson.stage;
  byId("curriculum").hidden = true;
  byId("lesson-detail").hidden = false;
  byId("lesson-number").textContent = "Lesson " + id + " of " + lessons.length;
  byId("lesson-title").textContent = activeLesson.title;
  byId("focus-keys").textContent = activeLesson.keys;
  byId("lesson-trainer").append(byId("trainer"));
  resetPractice(activeLesson);
  window.scrollTo(0, 0);
  byId("lesson-title").focus({ preventScroll: true });
}

function showCourse() {
  clearInterval(timer);
  activeLesson = null;
  byId("curriculum").hidden = false;
  byId("lesson-detail").hidden = true;
  byId("test-trainer").append(byId("trainer"));
  renderLessons();
}

function showPage() {
  const nextPage = location.hash === "#lessons" ? "lessons" : "test";
  if (page === nextPage) return;
  const firstLoad = !page;
  page = nextPage;
  const isTest = page === "test";
  byId("page-test").hidden = !isTest;
  byId("page-lessons").hidden = isTest;
  byId("nav-" + page).setAttribute("aria-current", "page");
  byId("nav-" + (isTest ? "lessons" : "test")).removeAttribute("aria-current");
  document.title = isTest ? "Typin — Typing test" : "Typin — Lessons";

  showCourse();
  if (isTest) {
    const opening = firstLoad ? "little work around world point first think great water house place before change still never under right while learn again carry " : "";
    resetPractice(null, opening ? opening + randomPassage() : "");
  }
  window.scrollTo(0, 0);
}

byId("all-lessons").addEventListener("click", () => {
  showCourse();
  byId("stage-buttons").children[stage].focus();
});

byId("next-lesson").addEventListener("click", () => {
  openLesson(activeLesson.id + 1);
  typingInput.focus({ preventScroll: true });
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (byId("account-dialog").open) return;
  if (page === "lessons" && !activeLesson) return;
  if (event.key === "Escape") {
    event.preventDefault();
    resetPractice();
    typingInput.focus({ preventScroll: true });
  } else if (!finished && event.target === document.body && /^[!-~]$/.test(event.key)) {
    event.preventDefault();
    typingInput.focus({ preventScroll: true });
    typeCharacter(event.key);
  }
});

window.addEventListener("hashchange", showPage);
window.addEventListener("storage", event => {
  if (event.key === null || event.key.startsWith(storagePrefix)) refreshProfile();
});

refreshProfile();
showPage();
