/* Frontend Guides · CSS Phase 02 Quiz */
const QUIZ_TIME = 15 * 60;
const PASS_SCORE = 18;
const COOLDOWN_HOURS = 24;
const STORAGE_STATUS = "fg-css-quiz-status";
const STORAGE_TIME = "fg-css-quiz-last-at";

const questions = [
  {q:"What is the main purpose of CSS?",o:["To structure webpage content","To style and lay out webpage content","To store website data","To create database tables"],a:1,e:"CSS controls how HTML content looks and how it is presented."},
  {q:"What does CSS stand for?",o:["Computer Style Sheets","Creative Styling System","Cascading Style Sheets","Colorful Style Syntax"],a:2,e:"CSS stands for Cascading Style Sheets."},
  {q:"Which HTML element is used to connect an external stylesheet?",o:["<style>","<css>","<script>","<link>"],a:3,e:'An external stylesheet is connected in the document head with a <link> element.'},
  {q:"Which attribute on the link element points to the CSS file?",o:["src","href","class","rel"],a:1,e:"The href attribute gives the path to the stylesheet."},
  {q:"Where is internal CSS written?",o:["Inside a <style> element","Inside a <script> element","Inside the page footer","In a separate .js file"],a:0,e:"Internal CSS rules are written inside a <style> element, usually in the document head."},
  {q:"Which is an example of inline CSS?",o:['<p class="red">','<p style="color: red;">','p { color: red; }','<style>p</style>'],a:1,e:"Inline CSS is written in an element's style attribute."},
  {q:"Which selector targets every paragraph element?",o:[".p"," #p","p","*p"],a:2,e:"A type selector uses the element name, such as p."},
  {q:"Which selector targets elements with class=\"card\"?",o:["#card",".card","card","*card"],a:1,e:"A class selector begins with a dot."},
  {q:"Which selector targets the element with id=\"header\"?",o:[".header","#header","header()","@header"],a:1,e:"An ID selector begins with a hash symbol."},
  {q:"Which CSS property changes the text color?",o:["font-color","text-color","color","foreground"],a:2,e:"The color property sets the foreground color of text."},
  {q:"Which property changes an element's background color?",o:["background-color","color-fill","bg","fill-color"],a:0,e:"Use background-color to set an element's background color."},
  {q:"Which property changes the typeface of text?",o:["font-style","font-family","text-font","font-weight"],a:1,e:"font-family specifies the typeface or font stack."},
  {q:"Which property controls the size of text?",o:["text-size","font-size","size","font-height"],a:1,e:"font-size controls how large text appears."},
  {q:"Which property aligns text to the centre?",o:["align-items","vertical-align","text-align","position"],a:2,e:"text-align: center; centres inline text content within its block."},
  {q:"Which CSS unit is relative to the root element's font size?",o:["px","rem","%","vh"],a:1,e:"rem is based on the root element's font size."},
  {q:"Which property sets an element's width?",o:["wide","size-x","width","inline-size-only"],a:2,e:"The width property sets the width of an element's content area by default."},
  {q:"In the CSS box model, what is the space between content and border?",o:["margin","padding","outline","gap"],a:1,e:"Padding is the space between the content and its border."},
  {q:"In the CSS box model, what is the space outside an element's border?",o:["padding","line-height","margin","border-spacing"],a:2,e:"Margin creates space outside an element's border."},
  {q:"Which declaration rounds the corners of a box?",o:["border-style","corner-radius","border-radius","round"],a:2,e:"border-radius controls the rounding of an element's corners."},
  {q:"Which declaration adds a visible border around an element?",o:["outline-text","border","box-line","edge"],a:1,e:"The border property sets an element's border."},
  {q:"Which pseudo-class applies styles when a pointer is over an element?",o:[":active",":focus",":visited",":hover"],a:3,e:":hover matches an element while the pointer is over it."},
  {q:"Which property controls how long a CSS transition takes?",o:["transform","transition-duration","animation-name","delay"],a:1,e:"transition-duration sets the time a transition takes to complete."},
  {q:"Which Flexbox property aligns items along the main axis?",o:["align-items","justify-content","flex-wrap","text-align"],a:1,e:"justify-content distributes items along the main axis."},
  {q:"Which CSS rule is commonly used to apply styles at different screen widths?",o:["@font-face","@keyframes","@media","@supports-font"],a:2,e:"A media query uses @media to apply CSS when conditions, such as viewport width, match."},
  {q:"What is the purpose of a CSS box-shadow?",o:["To add a shadow around an element's box","To change text capitalization","To move an element into HTML","To hide an element"],a:0,e:"box-shadow adds a shadow effect around an element's box."}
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
    showLockedState("Quiz completed!", "You've already passed the CSS quiz. Continue to the next part of your learning journey.");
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
  status.textContent = passed ? "CSS PHASE CHECKPOINT CLEARED" : "KEEP LEARNING";
  const title = document.createElement("h3"); title.textContent = passed ? "Well done!" : "Keep practising and try again.";
  const scoreLine = document.createElement("p"); scoreLine.className = "result-score";
  scoreLine.append("Your score: ");
  const scoreStrong = document.createElement("strong"); scoreStrong.textContent = `${score} / ${questions.length}`;
  scoreLine.append(scoreStrong);
  const message = document.createElement("p"); message.className = "result-message";
  message.textContent = passed
    ? "You've passed the CSS quiz. You can move forward in your Frontend Guides learning journey."
    : `You need at least ${PASS_SCORE} correct answers to pass. Review the explanations above. You can retry after 24 hours.`;
  if (timedOut) message.textContent += " The timer ran out, so your quiz was submitted automatically.";
  card.append(status,title,scoreLine,message); resultContainer.replaceChildren(card);
  card.scrollIntoView({behavior:"smooth",block:"center"});
}
if (!checkLock()) initQuiz();
