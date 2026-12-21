/* Frontend Guides · HTML Phase 01 Quiz */
const QUIZ_TIME = 15 * 60;
const PASS_SCORE = 18;
const COOLDOWN_HOURS = 24;
const STORAGE_STATUS = "fg-html-quiz-status";
const STORAGE_TIME = "fg-html-quiz-last-at";

const questions = [
  {q:"What is the main purpose of HTML?",o:["To style a webpage","To structure webpage content","To store passwords","To connect to Wi-Fi"],a:1,e:"HTML describes the structure and meaning of webpage content."},
  {q:"What does HTML stand for?",o:["Hyper Text Markup Language","High Text Machine Language","Hyperlinks and Text Markup Language","Home Tool Markup Language"],a:0,e:"HTML stands for Hyper Text Markup Language."},
  {q:"Which declaration identifies an HTML5 document?",o:["<html5>","<!HTML>","<!DOCTYPE html>","<doctype>"],a:2,e:"<!DOCTYPE html> declares the document as HTML."},
  {q:"Which element contains the visible content of a webpage?",o:["<head>","<meta>","<title>","<body>"],a:3,e:"Visible content such as headings, paragraphs and images belongs inside <body>."},
  {q:"Where do metadata and stylesheet links normally go?",o:["<head>","<footer>","<main>","<section>"],a:0,e:"The <head> contains document metadata and resource references."},
  {q:"Which tag creates the highest-level heading?",o:["<h6>","<heading>","<h1>","<head>"],a:2,e:"<h1> is the highest-level heading. Heading levels range from <h1> to <h6>."},
  {q:"Which element is used for a paragraph?",o:["<para>","<p>","<text>","<pg>"],a:1,e:"Use <p> to mark a paragraph."},
  {q:"Which element marks text as strongly important?",o:["<b>","<i>","<strong>","<small>"],a:2,e:"<strong> marks content as strongly important."},
  {q:"Which element represents emphasized text?",o:["<em>","<mark>","<sub>","<del>"],a:0,e:"<em> marks stress emphasis."},
  {q:"How do you write an HTML comment?",o:["// comment","/* comment */","<!-- comment -->","<comment>text</comment>"],a:2,e:"HTML comments begin with <!-- and end with -->."},
  {q:"Which element creates a hyperlink?",o:["<link>","<a>","<href>","<url>"],a:1,e:"The <a> element creates a hyperlink."},
  {q:"Which attribute specifies a hyperlink's destination?",o:["src","alt","href","target"],a:2,e:"The href attribute contains the link destination."},
  {q:"Which element inserts an image?",o:["<picture-file>","<image>","<img>","<src>"],a:2,e:"The <img> element embeds an image."},
  {q:"Which image attribute provides alternative text?",o:["title","alt","href","name"],a:1,e:"The alt attribute provides a text alternative for an image."},
  {q:"Which attribute specifies an image file location?",o:["href","link","alt","src"],a:3,e:"The src attribute specifies the image file location."},
  {q:"Which element creates a numbered list?",o:["<ul>","<ol>","<li>","<dl>"],a:1,e:"<ol> creates an ordered list."},
  {q:"Which element creates a bulleted list?",o:["<ul>","<ol>","<li>","<list>"],a:0,e:"<ul> creates an unordered list."},
  {q:"Which element represents an individual list item?",o:["<item>","<list>","<li>","<point>"],a:2,e:"Each list item is placed inside an <li> element."},
  {q:"Which element creates an HTML table?",o:["<grid>","<table>","<tab>","<td>"],a:1,e:"The <table> element wraps table rows and cells."},
  {q:"Which element creates a table row?",o:["<td>","<th>","<tr>","<row>"],a:2,e:"<tr> represents a table row."},
  {q:"Which element represents a regular table data cell?",o:["<th>","<td>","<tr>","<tc>"],a:1,e:"<td> represents a table data cell."},
  {q:"Which element represents a table header cell?",o:["<thead>","<header>","<td>","<th>"],a:3,e:"<th> represents a header cell."},
  {q:"Which element creates an HTML form?",o:["<input>","<fieldset>","<form>","<label>"],a:2,e:"The <form> element groups controls used to collect user input."},
  {q:"Which input type is suitable for a password field?",o:['type="text"','type="password"','type="email"','type="button"'],a:1,e:'Use <input type="password"> for a password field.'},
  {q:"Which element associates descriptive text with a form control?",o:["<caption>","<label>","<legend>","<description>"],a:1,e:"A <label> describes a form control and improves usability and accessibility."}
];

const app = document.getElementById("app");
const timerEl = document.getElementById("timer");
const themeToggle = document.getElementById("themeToggle");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const quizNotice = document.getElementById("quizNotice");
const resultContainer = document.getElementById("quiz-result");
let timerInterval = null;
let cooldownInterval = null;
let submitted = false;
let timeLeft = QUIZ_TIME;

function setTheme(theme) {
  document.body.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0c1719" : "#f5f9f9";
}
function readTheme() {
  try {
    const saved = localStorage.getItem("fg-theme") || localStorage.getItem("darkMode");
    return saved === "light" || saved === "false" ? "light" : "dark";
  } catch { return "dark"; }
}
setTheme(readTheme());
themeToggle.addEventListener("click", () => {
  const next = document.body.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("fg-theme", next); } catch {}
});
function updateTimer(sec) {
  timerEl.textContent = `${String(Math.floor(sec/60)).padStart(2,"0")}:${String(sec%60).padStart(2,"0")}`;
  timerEl.classList.toggle("warning", sec <= 60);
}
function updateProgress() {
  const answered = questions.filter((q,i) => document.querySelector(`input[name="q${i}"]:checked`)).length;
  progressFill.style.width = `${answered/questions.length*100}%`;
  progressText.textContent = `${answered} / ${questions.length} answered`;
}
function hideQuizProgress() {
  document.querySelector(".quiz-meta").hidden = true;
  document.querySelector(".progress-track").hidden = true;
  document.querySelector(".progress-caption").hidden = true;
}
function showLockedState(title, message, remaining = 0) {
  hideQuizProgress();
  app.innerHTML = `<div class="locked-state"><div class="locked-icon" aria-hidden="true">✓</div><h2>${title}</h2><p>${message}</p>${remaining ? '<strong class="cooldown-clock" id="cooldownClock"></strong>' : ""}</div>`;
  if (!remaining) return;
  const clock = document.getElementById("cooldownClock");
  const endAt = Date.now() + remaining;
  function tick() {
    const seconds = Math.max(0, Math.ceil((endAt-Date.now())/1000));
    clock.textContent = `${String(Math.floor(seconds/3600)).padStart(2,"0")}:${String(Math.floor(seconds%3600/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
    if (!seconds) { clearInterval(cooldownInterval); location.reload(); }
  }
  tick();
  cooldownInterval = setInterval(tick,1000);
}
function checkLock() {
  const status = localStorage.getItem(STORAGE_STATUS);
  const last = Number(localStorage.getItem(STORAGE_TIME)) || 0;
  if (status === "passed") {
    showLockedState("Quiz completed!", "You've already passed the HTML quiz. Continue to the next part of your learning journey.");
    timerEl.textContent = "DONE";
    return true;
  }
  if (status === "failed") {
    const remaining = last + COOLDOWN_HOURS*3600000 - Date.now();
    if (remaining > 0) {
      showLockedState("Your next attempt is waiting.", "Your previous attempt did not reach the pass mark. You can try again when the cooldown ends.", remaining);
      timerEl.textContent = "LOCKED";
      return true;
    }
  }
  return false;
}
function initQuiz() {
  const form = document.createElement("form");
  form.id = "quizForm";
  questions.forEach((q,i) => {
    const section = document.createElement("section");
    section.className = "question";
    section.id = `question-${i+1}`;
    const heading = document.createElement("div");
    heading.className = "question-heading";
    const number = document.createElement("span");
    number.className = "question-number";
    number.textContent = i+1;
    const title = document.createElement("h3");
    title.textContent = q.q;
    heading.append(number,title);
    const options = document.createElement("div");
    options.className = "options";
    q.o.forEach((text,j) => {
      const label = document.createElement("label");
      label.className = "option";
      const input = document.createElement("input");
      input.type = "radio"; input.name = `q${i}`; input.value = j;
      input.addEventListener("change",updateProgress);
      const span = document.createElement("span");
      span.textContent = text;
      label.append(input,span); options.append(label);
    });
    section.append(heading,options); form.append(section);
  });
  const actions = document.createElement("div");
  actions.className = "quiz-actions";
  const hint = document.createElement("span");
  hint.className = "action-hint";
  hint.textContent = "You can review your answers before submitting.";
  const submit = document.createElement("button");
  submit.type = "submit"; submit.className = "submit-btn"; submit.textContent = "Submit answers →";
  actions.append(hint,submit); form.append(actions); app.append(form);
  form.addEventListener("submit",e => { e.preventDefault(); submitQuiz(); });
  updateTimer(timeLeft);
  timerInterval = setInterval(() => {
    if (submitted) return;
    updateTimer(--timeLeft);
    if (timeLeft <= 0) submitQuiz(true);
  },1000);
}
function submitQuiz(timedOut = false) {
  if (submitted) return;
  submitted = true;
  clearInterval(timerInterval);
  const form = document.getElementById("quizForm");
  const submit = form.querySelector(".submit-btn");
  submit.disabled = true; submit.textContent = "Quiz submitted";
  let score = 0;
  questions.forEach((q,i) => {
    const inputs = [...form.querySelectorAll(`input[name="q${i}"]`)];
    const selected = inputs.find(input => input.checked);
    const correct = selected && Number(selected.value) === q.a;
    if (correct) score++;
    inputs.forEach(input => {
      input.disabled = true;
      const label = input.closest(".option");
      if (Number(input.value) === q.a) label.classList.add("correct");
      if (selected === input && !correct) label.classList.add("incorrect");
    });
    const explanation = document.createElement("p");
    explanation.className = "question-explanation";
    const strong = document.createElement("strong");
    strong.textContent = correct ? "Correct. " : "Review this one. ";
    explanation.append(strong,document.createTextNode(q.e));
    form.querySelector(`#question-${i+1}`).append(explanation);
  });
  const passed = score >= PASS_SCORE;
  try {
    localStorage.setItem(STORAGE_STATUS,passed ? "passed" : "failed");
    localStorage.setItem(STORAGE_TIME,String(Date.now()));
  } catch {
    quizNotice.hidden = false;
    quizNotice.textContent = "Your browser could not save the quiz status. Your result is shown, but the retake lock may not persist.";
  }
  timerEl.textContent = timedOut ? "TIME UP" : "FINISHED";
  timerEl.classList.remove("warning");
  progressFill.style.width = "100%";
  progressText.textContent = "25 / 25 reviewed";
  const card = document.createElement("section");
  card.className = `result-card ${passed ? "pass" : "fail"}`;
  const status = document.createElement("p"); status.className = "result-status";
  status.textContent = passed ? "HTML PHASE CHECKPOINT CLEARED" : "KEEP LEARNING";
  const title = document.createElement("h3"); title.textContent = passed ? "Well done!" : "Keep practising and try again.";
  const scoreLine = document.createElement("p"); scoreLine.className = "result-score";
  scoreLine.append("Your score: ");
  const scoreStrong = document.createElement("strong"); scoreStrong.textContent = `${score} / ${questions.length}`;
  scoreLine.append(scoreStrong);
  const message = document.createElement("p"); message.className = "result-message";
  message.textContent = passed
    ? "You've passed the HTML quiz. You can move forward in your Frontend Guides learning journey."
    : `You need at least ${PASS_SCORE} correct answers to pass. Review the explanations above. You can retry after 24 hours.`;
  if (timedOut) message.textContent += " The timer ran out, so your quiz was submitted automatically.";
  card.append(status,title,scoreLine,message); resultContainer.replaceChildren(card);
  card.scrollIntoView({behavior:"smooth",block:"center"});
}
if (!checkLock()) initQuiz();
