/* Frontend Guides · JavaScript Phase 03 Quiz */
const QUIZ_TIME = 15 * 60;
const PASS_SCORE = 18;
const COOLDOWN_HOURS = 24;
const STORAGE_STATUS = "fg-js-quiz-status";
const STORAGE_TIME = "fg-js-quiz-last-at";

const questions = [
  {q:"What is JavaScript mainly used for on webpages?",o:["Structuring page content", "Adding interactivity and behavior", "Styling colors and layouts", "Storing image files"],a:1,e:"JavaScript can respond to user actions and make webpage content interactive."},
  {q:"Which HTML element includes an external JavaScript file?",o:["<style>", "<link>", "<script>", "<javascript>"],a:2,e:"An external JavaScript file is included with a script element."},
  {q:"Which attribute points to the external JavaScript file?",o:["href", "src", "rel", "class"],a:1,e:"The src attribute on a script element points to the JavaScript file."},
  {q:"Which symbol begins a single-line JavaScript comment?",o:["<!--", "//", "**", "##"],a:1,e:"A JavaScript single-line comment begins with two forward slashes."},
  {q:"Which keyword declares a variable that can be reassigned?",o:["const", "let", "static", "fixed"],a:1,e:"A variable declared with let can be reassigned."},
  {q:"Which keyword declares a variable that cannot be reassigned?",o:["let", "varies", "const", "change"],a:2,e:"const prevents reassignment of the variable binding."},
  {q:"Which is a valid JavaScript variable name?",o:["2score", "user-name", "userName", "let"],a:2,e:"userName is valid. Identifiers cannot start with a digit or contain a hyphen, and let is reserved."},
  {q:"What data type is the value \"Hello\"?",o:["String", "Number", "Boolean", "Undefined"],a:0,e:"Text enclosed in quotes is a string."},
  {q:"Which value represents an intentional absence of a value?",o:["true", "null", "12", "\"hello\""],a:1,e:"null represents an intentional absence of a value."},
  {q:"What is the result of 8 + 4 in JavaScript?",o:["84", "12", "2", "Error"],a:1,e:"The + operator adds two numeric values, so 8 + 4 is 12."},
  {q:"Which operator checks strict equality without converting types?",o:["=", "==", "===", "!="],a:2,e:"The strict equality operator === compares both value and type."},
  {q:"What does the expression 10 % 3 return?",o:["0", "1", "3", "3.33"],a:1,e:"The remainder operator % returns the remainder after division; 10 divided by 3 leaves 1."},
  {q:"Which statement runs a block only when its condition is true?",o:["if", "for", "return", "function"],a:0,e:"An if statement runs its block when its condition evaluates to true."},
  {q:"Which keyword provides an alternative branch when an if condition is false?",o:["else", "repeat", "switches", "otherwise"],a:0,e:"The else block runs when the preceding if condition is false."},
  {q:"Which loop is commonly used when you know how many times to repeat?",o:["if loop", "for loop", "else loop", "style loop"],a:1,e:"A for loop is commonly used when the number of repetitions is known or controlled by a counter."},
  {q:"How many times does this loop run? for (let i = 0; i < 3; i++) {}",o:["2", "3", "4", "It never runs"],a:1,e:"The values 0, 1, and 2 satisfy i < 3, so the loop runs three times."},
  {q:"Which keyword starts a function declaration?",o:["make", "function", "method", "define"],a:1,e:"A function declaration begins with the function keyword."},
  {q:"What does return do inside a function?",o:["Repeats the function", "Sends a value back to the caller", "Changes the page color", "Creates a loop"],a:1,e:"return ends the function's execution and can send a value back to the code that called it."},
  {q:"What does DOM stand for?",o:["Document Object Model", "Data Output Method", "Display Order Mode", "Digital Object Map"],a:0,e:"DOM stands for Document Object Model, the browser's object representation of a webpage."},
  {q:"Which method selects an element by its ID?",o:["document.getElementById()", "document.getElementsByClass()", "document.findId()", "document.selectTag()"],a:0,e:"getElementById() finds the element whose id matches the supplied string."},
  {q:"Which property changes the text content of an element?",o:["textContent", "styleColor", "src", "href"],a:0,e:"textContent reads or sets the text inside an element."},
  {q:"Which method listens for a user action on an element?",o:["addEventListener()", "addStyle()", "listenNow()", "onAction()"],a:0,e:"addEventListener() registers a function to run when the specified event occurs."},
  {q:"Which event commonly occurs when a user clicks a button?",o:["change", "submit", "click", "load"],a:2,e:"The click event occurs when the user clicks an element."},
  {q:"Which event is commonly used when a form is submitted?",o:["hover", "submit", "resize", "keydown"],a:1,e:"The submit event fires when a form is submitted."},
  {q:"Which check helps ensure a text input is not empty?",o:["input.value.trim() !== ''", "input.style !== ''", "input.id === null", "input.type === 'button'"],a:0,e:"trim() removes surrounding whitespace, so comparing the result with an empty string checks for non-empty text."}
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
