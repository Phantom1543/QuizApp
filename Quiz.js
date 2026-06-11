const QuizApp = {

    questions: [
        { question: "Capital of Japan?", options: ["Tokyo", "Seoul", "Beijing", "Bangkok"], correct: 0 },
        { question: "2 + 8 × 2?", options: ["20", "18", "16", "12"], correct: 1 },
        { question: "HTML stands for?", options: ["High Text", "Hyper Text Markup Language", "Home Tool", "None"], correct: 1 },
        { question: "Fastest land animal?", options: ["Lion", "Tiger", "Cheetah", "Horse"], correct: 2 },
        { question: "JS is used for?", options: ["Styling", "Structure", "Interactivity", "Database"], correct: 2 },
        { question: "Largest planet?", options: ["Mars", "Jupiter", "Earth", "Saturn"], correct: 1 },
        { question: "CSS controls?", options: ["Logic", "Style", "Data", "Server"], correct: 1 },
        { question: "Binary of 2?", options: ["11", "10", "01", "00"], correct: 1 },
        { question: "Which is frontend?", options: ["Node", "React", "Mongo", "SQL"], correct: 1 },
        { question: "Water formula?", options: ["H2O", "CO2", "O2", "NaCl"], correct: 0 }
    ],

    state: {
        current: 0,
        score: 0,
        streak: 0,
        difficulty: "",
        questionTime: 10,
        timeLeft: 10,
        timer: null,
        paused: false,
        used5050: false,
        usedSkip: false
    },

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadTheme();
    },

    cacheDOM() {
        this.difficultyBtns = document.querySelectorAll(".difficulty");
        this.quizScreen = document.getElementById("quizScreen");
        this.difficultyScreen = document.getElementById("difficultyScreen");
        this.questionText = document.getElementById("questionText");
        this.optionBtns = document.querySelectorAll(".option");
        this.timerProgress = document.getElementById("timerProgress");
        this.timerText = document.getElementById("timerText");
        this.questionCounter = document.getElementById("questionCounter");
        this.scoreDisplay = document.getElementById("scoreDisplay");
        this.result = document.getElementById("result");
        this.streakDisplay = document.getElementById("streakDisplay");
        this.fiftyBtn = document.getElementById("fiftyBtn");
        this.skipBtn = document.getElementById("skipBtn");
        this.pauseBtn = document.getElementById("pauseBtn");
        this.leaderboard = document.getElementById("leaderboard");
        this.themeToggle = document.getElementById("themeToggle");

        this.sounds = {
            click: document.getElementById("clickSound"),
            correct: document.getElementById("correctSound"),
            wrong: document.getElementById("wrongSound"),
            tick: document.getElementById("tickSound"),
            timeout: document.getElementById("timeoutSound")
        };
    },

    bindEvents() {

        this.difficultyBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                this.state.difficulty = btn.dataset.level;
                this.state.questionTime =
                    this.state.difficulty === "easy" ? 15 :
                        this.state.difficulty === "medium" ? 10 : 5;

                this.difficultyScreen.classList.add("hidden");
                this.quizScreen.classList.remove("hidden");
                this.start();
            });
        });

        this.optionBtns.forEach((btn, i) => {
            btn.addEventListener("click", () => this.selectAnswer(i));
        });

        this.fiftyBtn.addEventListener("click", () => this.use5050());
        this.skipBtn.addEventListener("click", () => this.skipQuestion());
        this.pauseBtn.addEventListener("click", () => this.togglePause());

        this.themeToggle.addEventListener("click", () => {
            document.body.classList.toggle("dark");
            localStorage.setItem("theme",
                document.body.classList.contains("dark") ? "dark" : "light");
        });
    },

    loadTheme() {
        if (localStorage.getItem("theme") === "dark") {
            document.body.classList.add("dark");
        }
    },

    playSound(name) {
        const sound = this.sounds[name];
        if (!sound) return;

        sound.currentTime = 0;   // reset
        sound.volume = 0.5;
        sound.play();
    },

    start() {
        this.state.current = 0;
        this.state.score = 0;
        this.state.streak = 0;
        this.state.used5050 = false;
        this.state.usedSkip = false;
        this.fiftyBtn.disabled = false;
        this.skipBtn.disabled = false;
        this.shuffle(this.questions);
        this.loadQuestion();
    },

    shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    },

    loadQuestion() {
        this.clearOptions();

        let q = this.questions[this.state.current];

        this.questionText.innerText = q.question;

        this.questionCounter.innerText =
            `Question ${this.state.current + 1}/${this.questions.length}`;

        this.scoreDisplay.innerText = `Score: ${this.state.score}`;

        this.streakDisplay.innerText =
            this.state.streak > 1 ? `🔥 Streak: ${this.state.streak}` : "";

        this.optionBtns.forEach((btn, i) => {
            btn.innerText = q.options[i];
        });

        this.startTimer();
    },

    startTimer() {
        clearInterval(this.state.timer);
        this.state.timeLeft = this.state.questionTime;

        this.state.timer = setInterval(() => {

    if (this.state.paused) return;

    this.state.timeLeft--;

    this.timerText.innerText = `Time: ${this.state.timeLeft}s`;
    this.timerProgress.style.width =
        (this.state.timeLeft / this.state.questionTime) * 100 + "%";

    // ✅ Play tick ONLY at exactly 3 seconds
    if (this.state.timeLeft === 3) {
        this.playSound("tick");
    }

    // ✅ Play timeout ONLY at 0
    if (this.state.timeLeft === 0) {

        clearInterval(this.state.timer);

        this.playSound("timeout");

        setTimeout(() => {
            this.nextQuestion();
        }, 1000);
    }

}, 1000);        
    },

    selectAnswer(index) {

        clearInterval(this.state.timer);
        this.playSound("click");

        let correctIndex = this.questions[this.state.current].correct;

        if (index === correctIndex) {
            this.playSound("correct");
            this.state.score += this.state.timeLeft;
            this.state.streak++;
            this.optionBtns[index].classList.add("correct");
        } else {
            this.playSound("wrong");
            this.state.streak = 0;
            this.optionBtns[index].classList.add("wrong");
            this.optionBtns[correctIndex].classList.add("correct");
        }

        this.optionBtns.forEach(btn => btn.disabled = true);

        setTimeout(() => this.nextQuestion(), 1200);
    },

    clearOptions() {
        this.optionBtns.forEach(btn => {
            btn.classList.remove("correct", "wrong");
            btn.disabled = false;
            btn.style.display = "block";
        });
    },

    use5050() {
        if (this.state.used5050) return;
        this.state.used5050 = true;
        this.fiftyBtn.disabled = true;

        let correctIndex = this.questions[this.state.current].correct;
        let removed = 0;

        this.optionBtns.forEach((btn, i) => {
            if (i !== correctIndex && removed < 2) {
                btn.style.display = "none";
                removed++;
            }
        });
    },

    skipQuestion() {
        if (this.state.usedSkip) return;
        this.state.usedSkip = true;
        this.skipBtn.disabled = true;
        clearInterval(this.state.timer);
        this.nextQuestion();
    },

    togglePause() {
        this.state.paused = !this.state.paused;
        this.pauseBtn.innerText = this.state.paused ? "Resume" : "Pause";
    },

    nextQuestion() {

        // 🔥 STOP ALL SOUNDS HERE
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });

        this.state.current++;

        if (this.state.current < this.questions.length) {
            this.loadQuestion();
        } else {
            this.showResult();
        }
    },

    showResult() {

        let name = prompt("Enter your name:");
        let leaderboard =
            JSON.parse(localStorage.getItem("leaderboard") || "[]");

        leaderboard.push({ name, score: this.state.score });
        leaderboard.sort((a, b) => b.score - a.score);
        leaderboard = leaderboard.slice(0, 5);

        localStorage.setItem("leaderboard",
            JSON.stringify(leaderboard));

        this.result.innerHTML = `
            🎯 Final Score: ${this.state.score}<br>
            🔥 Final Streak: ${this.state.streak}<br><br>
            <button onclick="location.reload()">Play Again</button>
        `;

        this.leaderboard.innerHTML =
            "<h3>🏆 Leaderboard</h3>" +
            leaderboard.map((p, i) =>
                `${i + 1}. ${p.name} - ${p.score}`
            ).join("<br>");
    }

};

QuizApp.init();