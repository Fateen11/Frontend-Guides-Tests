
(() => {
    'use strict';

    // ==========================================
    // 1. CONFIGURATION
    // ==========================================

    const $ = id => document.getElementById(id);

    const PASS_MARK = 60;
    const EXAM_DURATION = 120 * 60 * 1000;
    const RETAKE_WAIT = 24 * 60 * 60 * 1000;

    const RESULT_KEY = 'fg-final-exam-result';
    const PASSED_KEY = 'fg-final-exam-passed';
    const DRAFT_KEY = 'fg-final-exam-draft';

    // ==========================================
    // 2. EXAMINATION STAGES
    // ==========================================

    const stages = [
        {
            title: 'HTML Coding Challenge',
            label: 'STAGE 01 OF 04',
            marks: 20,

            task: 'Build a personal profile webpage using semantic HTML and the elements covered in the HTML course.',

            requirements: [
                'Use a valid HTML document structure (doctype, html, head and body).',
                'Add a main heading and at least two paragraphs.',
                'Include an image with alternative text.',
                'Add at least two navigation or external links.',
                'Create a list with at least three items.',
                'Create a form containing a text input and a submit button.'
            ],

            starter: {
                html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Profile</title>
</head>
<body>
    <!-- Build your profile here -->
</body>
</html>`,

                css: '/* Optional styling */',

                js: '// No JavaScript is required for this stage.'
            }
        },

        {
            title: 'CSS Coding Challenge',
            label: 'STAGE 02 OF 04',
            marks: 20,

            task: 'Create a styled portfolio layout. You may use the starter HTML or replace it with your own structure.',

            requirements: [
                'Style the page with a consistent background and text colors.',
                'Use a readable font and appropriate heading sizes.',
                'Use padding, margin and borders to create spacing and sections.',
                'Use Flexbox to arrange at least two elements in a row.',
                'Add a responsive media query.',
                'Add a hover effect and a CSS transition to an interactive element.'
            ],

            starter: {
                html: `<main class="portfolio">
    <header>
        <h1>My Portfolio</h1>
        <p>Welcome to my creative space.</p>
    </header>

    <section class="cards">
        <article class="card">
            <h2>About Me</h2>
            <p>I enjoy building for the web.</p>
            <a href="#projects">Explore</a>
        </article>

        <article class="card" id="projects">
            <h2>My Projects</h2>
            <p>Some things I have created.</p>
            <button>View projects</button>
        </article>
    </section>
</main>`,

                css: '/* Style your portfolio here */',

                js: '// No JavaScript is required for this stage.'
            }
        },

        {
            title: 'JavaScript Coding Challenge',
            label: 'STAGE 03 OF 04',
            marks: 20,

            task: 'Make the supplied mini page interactive using JavaScript. Add behaviour that responds to user input.',

            requirements: [
                'Declare at least one variable using let or const.',
                'Create and call a function.',
                'Select an HTML element using the DOM.',
                'Add a click event listener to the button.',
                'Update visible page content after the click.',
                'Validate the form and show a useful message for invalid input.'
            ],

            starter: {
                html: `<main class="app">
    <h1>Interactive Greeting</h1>

    <label>
        Your name
        <input id="nameInput" type="text">
    </label>

    <button id="greetButton">Say hello</button>

    <p id="message">Your greeting will appear here.</p>

    <form id="demoForm">
        <label>
            Email
            <input id="emailInput" type="text">
        </label>

        <button type="submit">Check email</button>
    </form>

    <p id="formMessage"></p>
</main>`,

                css: `.app {
    font-family: Arial, sans-serif;
    padding: 24px;
}

input, button {
    padding: 9px;
    margin: 6px;
}`,

                js: '// Add your JavaScript here.'
            }
        },

        {
            title: 'Integrated Portfolio Project',
            label: 'STAGE 04 OF 04',
            marks: 40,

            task: 'Build a complete, responsive personal portfolio. Combine your HTML, CSS and JavaScript skills into one finished project.',

            requirements: [
                'Create a clear navigation area and introduction/hero section.',
                'Include About Me, Skills and Projects sections.',
                'Use a consistent visual design and responsive layout.',
                'Add at least one meaningful interactive feature using JavaScript.',
                'Include a contact form with JavaScript validation and visible feedback.',
                'Ensure links, buttons and interactive elements work as intended.'
            ],

            starter: {
                html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Portfolio</title>
</head>
<body>
    <!-- Build your complete portfolio -->
</body>
</html>`,

                css: '/* Your portfolio styles */',

                js: '// Your portfolio interactions'
            }
        }
    ];

    // ==========================================
    // 3. STATE
    // ==========================================

    let current = 0;
    let deadline = 0;
    let timerId = null;
    let retakeTimerId = null;

    let editors = {};

    let answers = stages.map(stage => ({
        ...stage.starter
    }));

    let student = '';

    const welcome = $('welcome');
    const exam = $('exam');
    const result = $('result');

    // ==========================================
    // 4. EDITOR INITIALIZATION
    // ==========================================

    function initEditors() {

        // Prevent duplicate CodeMirror initialization.
        if (
            editors.html ||
            editors.css ||
            editors.js
        ) {
            return;
        }

        if (!window.CodeMirror) {

            ['html', 'css', 'js'].forEach(k => {
                $(k + 'Code').value = answers[current][k];
            });

            return;
        }

        editors.html = CodeMirror.fromTextArea(
            $('htmlCode'),
            {
                mode: 'htmlmixed',
                theme: 'material-darker',
                lineNumbers: true,
                tabSize: 2,
                indentUnit: 2
            }
        );

        editors.css = CodeMirror.fromTextArea(
            $('cssCode'),
            {
                mode: 'css',
                theme: 'material-darker',
                lineNumbers: true,
                tabSize: 2
            }
        );

        editors.js = CodeMirror.fromTextArea(
            $('jsCode'),
            {
                mode: 'javascript',
                theme: 'material-darker',
                lineNumbers: true,
                tabSize: 2
            }
        );

        Object.keys(editors).forEach(k => {

            editors[k].on('change', () => {

                answers[current][k] = editors[k].getValue();

                saveDraft();

            });

        });

    }

    function getCode(k) {

        return editors[k]
            ? editors[k].getValue()
            : $(k + 'Code').value;

    }

    function setCode(k, value) {

        if (editors[k]) {
            editors[k].setValue(value);
        } else {
            $(k + 'Code').value = value;
        }

    }

    // ==========================================
    // 5. DRAFT STORAGE
    // ==========================================

    function saveDraft() {

        try {

            localStorage.setItem(
                DRAFT_KEY,
                JSON.stringify({
                    student,
                    answers,
                    deadline
                })
            );

        } catch (error) {
            console.error('Could not save draft:', error);
        }

    }

    // ==========================================
    // 6. STAGE RENDERING
    // ==========================================

    function renderStage() {

        const stage = stages[current];

        $('stageKicker').textContent = stage.label;
        $('stageTitle').textContent = stage.title;
        $('stageMarks').textContent = stage.marks;

        $('taskTitle').textContent = stage.title;
        $('taskDescription').textContent = stage.task;

        $('requirements').innerHTML =
            stage.requirements
                .map(item => `<li>${escapeHTML(item)}</li>`)
                .join('');

        $('progressBar').style.width =
            ((current + 1) / 4 * 100) + '%';

        ['html', 'css', 'js'].forEach(k => {
            setCode(k, answers[current][k]);
        });

        document.querySelectorAll('.tab').forEach(tab => {

            tab.classList.toggle(
                'active',
                tab.dataset.editor === 'html'
            );

        });

        showEditor('html');

        $('backBtn').disabled = current === 0;

        $('backBtn').style.opacity =
            current === 0 ? '.4' : '1';

        $('nextBtn').textContent =
            current === 3
                ? 'Submit examination'
                : 'Save & continue →';

        runPreview();

    }

    function showEditor(k) {

        ['html', 'css', 'js'].forEach(x => {

            const visible = x === k;

            if (editors[x]) {

                editors[x]
                    .getWrapperElement()
                    .classList.toggle('hidden', !visible);

            } else {

                $(x + 'Code')
                    .classList.toggle('hidden', !visible);

            }

        });

        $('editorHint').textContent = {
            html: 'index.html',
            css: 'style.css',
            js: 'script.js'
        }[k];

        if (editors[k]) {
            editors[k].refresh();
        }

    }

    // ==========================================
    // 7. LIVE PREVIEW
    // ==========================================

    function runPreview() {

        const doc = `
<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        ${getCode('css')}
    </style>
</head>
<body>
    ${getCode('html')}

    <script>
        try {
            ${getCode('js')}
        } catch(e) {
            document.body.insertAdjacentHTML(
                'beforeend',
                '<pre style="color:red">' + e.message + '</pre>'
            );
        }
    <\/script>
</body>
</html>`;

        $('preview').srcdoc = doc;

    }

    // ==========================================
    // 8. HTML ESCAPING
    // ==========================================

    function escapeHTML(value) {

        return String(value).replace(
            /[&<>"']/g,
            character => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[character]
        );

    }

    // ==========================================
    // 9. START EXAMINATION
    // ==========================================

    function start() {

        student = $('studentName').value.trim();

        if (!student) {
            $('studentName').focus();
            return;
        }

        current = 0;

        deadline = Date.now() + EXAM_DURATION;

        welcome.classList.add('hidden');
        result.classList.add('hidden');

        exam.classList.remove('hidden');

        initEditors();

        renderStage();

        if (timerId) {
            clearInterval(timerId);
        }

        timerId = setInterval(tick, 1000);

        tick();

        saveDraft();

    }

    // ==========================================
    // 10. EXAMINATION TIMER
    // ==========================================

    function tick() {

        const left = Math.max(
            0,
            deadline - Date.now()
        );

        const sec = Math.floor(left / 1000);

        const h = String(
            Math.floor(sec / 3600)
        ).padStart(2, '0');

        const m = String(
            Math.floor(sec % 3600 / 60)
        ).padStart(2, '0');

        const s = String(
            sec % 60
        ).padStart(2, '0');

        $('timer').textContent = `${h}:${m}:${s}`;

        if (left <= 0) {

            $('timer').textContent = '00:00:00';

            submitExam(true);

        }

    }

    // ==========================================
    // 11. AUTOMATED GRADING
    // ==========================================

    function gradeStage(i) {

        const a = answers[i];

        const h = a.html.toLowerCase();
        const c = a.css.toLowerCase();
        const j = a.js.toLowerCase();

        const checks = [];

        const add = (label, ok, points) => {

            checks.push({
                label,
                ok: !!ok,
                points
            });

        };

        // HTML
        if (i === 0) {

            add(
                'HTML document structure',
                /<!doctype html/.test(h) &&
                /<html/.test(h) &&
                /<head/.test(h) &&
                /<body/.test(h),
                4
            );

            add(
                'Heading and paragraphs',
                /<h1\b/.test(h) &&
                (h.match(/<p\b/g) || []).length >= 2,
                3
            );

            add(
                'Image with alternative text',
                /<img\b[^>]*\balt\s*=/.test(h),
                3
            );

            add(
                'At least two links',
                (h.match(/<a\b[^>]*href=/g) || []).length >= 2,
                3
            );

            add(
                'List with three or more items',
                (h.match(/<li\b/g) || []).length >= 3,
                3
            );

            add(
                'Form with text input and submit control',
                /<form\b/.test(h) &&
                /<input\b[^>]*type=["']?text/.test(h) &&
                (
                    /<button\b[^>]*type=["']?submit/.test(h) ||
                    /<input\b[^>]*type=["']?submit/.test(h)
                ),
                4
            );

        }

        // CSS
        if (i === 1) {

            add(
                'Consistent colors and background',
                /(color|background)\s*:/.test(c),
                3
            );

            add(
                'Typography styling',
                /(font-family|font-size|font-weight)\s*:/.test(c),
                3
            );

            add(
                'Spacing and box model',
                /(padding|margin|border)\s*:/.test(c),
                3
            );

            add(
                'Flexbox layout',
                /display\s*:\s*flex/.test(c),
                4
            );

            add(
                'Responsive media query',
                /@media/.test(c),
                3
            );

            add(
                'Hover effect and transition',
                /:hover/.test(c) &&
                /transition\s*:/.test(c),
                4
            );

        }

        // JavaScript
        if (i === 2) {

            add(
                'Variable declaration',
                /\b(const|let|var)\s+\w+/.test(j),
                3
            );

            add(
                'Function declaration or expression',
                /function\s+\w+|\b\w+\s*=\s*\([^)]*\)\s*=>/.test(j),
                3
            );

            add(
                'DOM element selection',
                /getelementbyid|queryselector/.test(j),
                3
            );

            add(
                'Click event listener',
                /addeventlistener\s*\(\s*["']click/.test(j),
                4
            );

            add(
                'Dynamic content update',
                /textcontent|innerhtml|innertext/.test(j),
                3
            );

            add(
                'Form validation and feedback',
                /preventdefault|checkvalidity|\.value/.test(j) &&
                /formmessage|message|alert/.test(j),
                4
            );

        }

        // Integrated portfolio
        if (i === 3) {

            add(
                'Navigation and introduction',
                /<nav\b/.test(h) &&
                /<h1\b/.test(h),
                6
            );

            add(
                'About, skills and projects sections',
                /about/.test(h) &&
                /skills/.test(h) &&
                /projects/.test(h),
                7
            );

            add(
                'Consistent design and responsive CSS',
                /(color|background)\s*:/.test(c) &&
                /@media/.test(c),
                7
            );

            add(
                'Meaningful JavaScript interaction',
                /addeventlistener/.test(j) &&
                /(textcontent|innerhtml|classlist|style\.)/.test(j),
                8
            );

            add(
                'Contact form and validation',
                /<form\b/.test(h) &&
                /addeventlistener\s*\(\s*["']submit/.test(j) &&
                /(preventdefault|checkvalidity)/.test(j),
                7
            );

            add(
                'Functional links and controls',
                /<a\b[^>]*href=/.test(h) &&
                /<button\b/.test(h),
                5
            );

        }

        const score = checks.reduce(
            (total, check) =>
                total + (check.ok ? check.points : 0),
            0
        );

        return {
            checks,
            score,
            max: stages[i].marks
        };

    }

    // ==========================================
    // 12. EXAMINATION SUBMISSION
    // ==========================================

    function submitExam(auto = false) {

        if (!result.classList.contains('hidden')) {
            return;
        }

        if (timerId) {
            clearInterval(timerId);
            timerId = null;
        }

        if (retakeTimerId) {
            clearInterval(retakeTimerId);
            retakeTimerId = null;
        }

        // Save all current editor contents.
        ['html', 'css', 'js'].forEach(k => {
            answers[current][k] = getCode(k);
        });

        if (auto) {
            $('timer').textContent = '00:00:00';
        }

        // Grade all four stages.
        const grades = stages.map((_, i) => gradeStage(i));

        const total = grades.reduce(
            (n, grade) => n + grade.score,
            0
        );

        const passed = total >= PASS_MARK;

        const submittedAt = Date.now();

        const record = {
            student,
            total,
            grades,

            submittedAt: new Date(submittedAt).toISOString(),
            submittedAtMs: submittedAt,

            automatic: auto,
            passed,

            failedAt: passed ? null : submittedAt
        };

        // Save examination result.
        try {

            localStorage.setItem(
                RESULT_KEY,
                JSON.stringify(record)
            );

            if (passed) {
                localStorage.setItem(PASSED_KEY, 'true');
            } else {
                localStorage.removeItem(PASSED_KEY);
            }

            localStorage.removeItem(DRAFT_KEY);

        } catch (error) {

            console.error(
                'Could not save examination result:',
                error
            );

        }

        // Display result.
        displaySavedResult(record);

    }

    // ==========================================
    // 13. DISPLAY RESULT
    // ==========================================

    function displaySavedResult(record) {

        welcome.classList.add('hidden');
        exam.classList.add('hidden');

        result.classList.remove('hidden');

        $('totalScore').textContent = record.total;

        $('resultHeading').textContent = record.passed
            ? 'Well done, ' + record.student + '!'
            : 'Examination completed';

        $('resultMessage').textContent = record.passed
            ? `You scored ${record.total} out of 100 (${record.total}%). You passed the examination!`
            : `You scored ${record.total} out of 100 (${record.total}%). The passing mark is ${PASS_MARK}. You can try again after 24 hours.`;

        const grades = Array.isArray(record.grades)
            ? record.grades
            : [];

        $('breakdown').innerHTML = grades.map((g, i) => `
            <div class="break-row">
                <span>${stages[i].title}</span>
                <strong>${g.score}/${g.max}</strong>
            </div>
        `).join('');

        $('details').innerHTML = grades.map((g, i) => `
            <h3>${stages[i].title} · ${g.score}/${g.max}</h3>

            <ul>
                ${g.checks.map(x => `
                    <li>
                        ${x.ok ? '✓' : '○'}
                        ${escapeHTML(x.label)}
                        (${x.ok ? x.points : 0}/${x.points})
                    </li>
                `).join('')}
            </ul>
        `).join('');

        $('reviewBtn').onclick = () => {
            $('details').classList.toggle('hidden');
        };

        showOutcomeActions(record);

    }

    // ==========================================
    // 14. PASS / FAIL ACTIONS
    // ==========================================

    function showOutcomeActions(record) {

        let actions = $('examOutcomeActions');

        if (!actions) {

            actions = document.createElement('div');

            actions.id = 'examOutcomeActions';

            actions.style.cssText = `
                display: flex;
                flex-wrap: wrap;
                gap: 12px;
                align-items: center;
                margin-top: 24px;
            `;

            result.appendChild(actions);

        }

        actions.innerHTML = '';

        // --------------------------------------
        // PASSED
        // --------------------------------------

if (record.passed) {

    const certificateButton =
        document.createElement('button');

    certificateButton.type = 'button';

    certificateButton.textContent =
        'View Certificate →';

    certificateButton.className = 'primary-btn';

    certificateButton.style.cssText = `
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 12px 20px;
        border: none;
        border-radius: 10px;
        font-weight: 600;
        cursor: pointer;
    `;

    certificateButton.addEventListener('click', () => {
        window.location.href = '../certificate.html';
    });

    actions.appendChild(certificateButton);

    return;

}

        // --------------------------------------
        // FAILED
        // --------------------------------------

        const countdown = document.createElement('p');

        const retakeButton = document.createElement('button');

        retakeButton.type = 'button';

        retakeButton.textContent =
            'Retake Examination →';

        retakeButton.disabled = true;

        actions.append(countdown, retakeButton);

        const failedAt = Number(
            record.failedAt || record.submittedAtMs
        );

        function updateCountdown() {

            const remaining =
                failedAt + RETAKE_WAIT - Date.now();

            if (remaining > 0) {

                const seconds = Math.ceil(remaining / 1000);

                const hours = String(
                    Math.floor(seconds / 3600)
                ).padStart(2, '0');

                const minutes = String(
                    Math.floor(seconds % 3600 / 60)
                ).padStart(2, '0');

                const secs = String(
                    seconds % 60
                ).padStart(2, '0');

                countdown.textContent =
                    `You can try again in ${hours}:${minutes}:${secs}`;

                retakeButton.disabled = true;

            } else {

                countdown.textContent =
                    'Your waiting period is over. You can retake the examination now.';

                retakeButton.disabled = false;

                if (retakeTimerId) {
                    clearInterval(retakeTimerId);
                    retakeTimerId = null;
                }

            }

        }

        updateCountdown();

        if (Date.now() < failedAt + RETAKE_WAIT) {

            retakeTimerId = setInterval(
                updateCountdown,
                1000
            );

        }

        retakeButton.addEventListener('click', () => {

            if (Date.now() < failedAt + RETAKE_WAIT) {
                return;
            }

            if (retakeTimerId) {
                clearInterval(retakeTimerId);
                retakeTimerId = null;
            }

            localStorage.removeItem(RESULT_KEY);
            localStorage.removeItem(DRAFT_KEY);

            current = 0;
            deadline = 0;
            student = '';

            answers = stages.map(stage => ({
                ...stage.starter
            }));

            result.classList.add('hidden');
            welcome.classList.remove('hidden');

            $('studentName').value = '';

        });

    }

    // ==========================================
    // 15. LOAD PREVIOUS RESULT
    // ==========================================

    function getSavedResult() {

        try {

            const saved = localStorage.getItem(RESULT_KEY);

            if (!saved) {
                return null;
            }

            const record = JSON.parse(saved);

            if (
                !record ||
                typeof record.total !== 'number'
            ) {
                return null;
            }

            // Recognise older passing results.
            record.passed = record.total >= PASS_MARK;

            if (record.passed) {

                localStorage.setItem(
                    PASSED_KEY,
                    'true'
                );

            }

            // Support older timestamp formats.
            const timestamp =
                Number(record.submittedAtMs) ||
                Date.parse(record.submittedAt);

            if (
                Number.isFinite(timestamp) &&
                timestamp > 0
            ) {

                record.submittedAtMs = timestamp;

                if (!record.passed && !record.failedAt) {
                    record.failedAt = timestamp;
                }

            } else if (!record.passed) {

                record.failedAt = Date.now();

            }

            localStorage.setItem(
                RESULT_KEY,
                JSON.stringify(record)
            );

            return record;

        } catch (error) {

            console.error(
                'Could not read saved exam result:',
                error
            );

            return null;

        }

    }

    // ==========================================
    // 16. EVENT LISTENERS
    // ==========================================

    document.querySelectorAll('.tab').forEach(tab => {

        tab.addEventListener('click', () => {
            showEditor(tab.dataset.editor);
        });

    });

    // START BUTTON
    $('startBtn').addEventListener('click', () => {

        const saved = getSavedResult();

        if (saved) {

            // Previously passed.
            if (saved.passed) {

                displaySavedResult(saved);

                return;

            }

            // Previously failed.
            const failedAt = Number(saved.failedAt);

            if (
                Date.now() < failedAt + RETAKE_WAIT
            ) {

                displaySavedResult(saved);

                return;

            }

            // Waiting period has ended.
            localStorage.removeItem(RESULT_KEY);

        }

        // Start a new examination.
        start();

    });

    // RUN PREVIEW
    $('runBtn').addEventListener(
        'click',
        runPreview
    );

    // BACK BUTTON
    $('backBtn').addEventListener('click', () => {

        ['html', 'css', 'js'].forEach(k => {
            answers[current][k] = getCode(k);
        });

        if (current > 0) {

            current--;

            renderStage();

        }

    });

    // NEXT / SUBMIT BUTTON
    $('nextBtn').addEventListener('click', () => {

        ['html', 'css', 'js'].forEach(k => {
            answers[current][k] = getCode(k);
        });

        saveDraft();

        if (current < 3) {

            current++;

            renderStage();

        } else {

            if (
                confirm(
                    'Submit your examination now? You cannot edit your answers after submission.'
                )
            ) {

                submitExam(false);

            }

        }

    });

})();
