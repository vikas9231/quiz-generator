// 🔐 Protect quiz page
if (window.location.pathname.includes("quiz.html")) {
  const user = localStorage.getItem("currentUser");

  if (!user) {
    window.location.href = "login.html";
  } else {
    window.playerName = user;
  }
}


let quizData = {};
let currentQuiz = [];
let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 15; // ✅ fixed timer

// 🔥 Load JSON
async function loadQuizData() {
  const res = await fetch("quizData.json");
  quizData = await res.json();
}

loadQuizData();

// 🔀 Shuffle function
function shuffleArray(arr) {
  return arr.sort(() => Math.random() - 0.5);
}

// 🚀 Start Quiz
async function startQuiz() {
  if (Object.keys(quizData).length === 0) {
    await loadQuizData();
  }

  const topic = document.getElementById("category").value;

  if (!topic || !quizData[topic]) {
    alert("Please select a valid topic!");
    return;
  }

  currentQuiz = shuffleArray([...quizData[topic]]);
  currentQuestion = 0;
  score = 0;

  showQuestion();
}

// 📌 Show Question
function showQuestion() {
  clearInterval(timer);
  timeLeft = 15; // ✅ fixed

  const q = currentQuiz[currentQuestion];
  const container = document.getElementById("quiz-container");

container.innerHTML = `
  <div class="card">
    <h2>Q${currentQuestion + 1}: ${q.question}</h2>

    <div class="progress">
      <div class="progress-bar" style="width:${(currentQuestion / currentQuiz.length)*100}%"></div>
    </div>

    <p>⏱ Time: <span id="timer">${timeLeft}</span>s</p>

    <div id="options"></div>
  </div>
`;

  const optionsDiv = document.getElementById("options");

  // 🔥 Shuffle options (fix correct answer position)
  const shuffledOptions = shuffleArray([...q.options]);

  shuffledOptions.forEach(opt => {
    const btn = document.createElement("div");
    btn.className = "option";
    btn.innerText = opt;

    btn.onclick = () => selectAnswer(btn, q.answer);

    optionsDiv.appendChild(btn);
  });

  startTimer();
}

// ✅ Answer Logic
function selectAnswer(selectedElement, correctAnswer) {
  clearInterval(timer);

  const options = document.querySelectorAll(".option");

  options.forEach(opt => {
    opt.onclick = null;
  });

  if (selectedElement.innerText === correctAnswer) {
    selectedElement.classList.add("correct");
    score++;
  } else {
    selectedElement.classList.add("wrong");

    // show correct answer
    options.forEach(opt => {
      if (opt.innerText === correctAnswer) {
        opt.classList.add("correct");
      }
    });
  }

  setTimeout(nextQuestion, 1200);
}

// ⏱ Timer
function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = timeLeft;

    if (timeLeft === 0) {
      clearInterval(timer);
      nextQuestion();
    }
  }, 1000);
}

// ➡ Next Question
function nextQuestion() {
  currentQuestion++;

  if (currentQuestion < currentQuiz.length) {
    showQuestion();
  } else {
    showResult();
  }
}

// 🎉 Result
function showResult() {
  const container = document.getElementById("quiz-container");

  let scores = JSON.parse(localStorage.getItem("scores")) || [];

  scores.push({
    name: window.playerName || "Player",
    score: score,
    total: currentQuiz.length,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("scores", JSON.stringify(scores));

  container.innerHTML = `
    <div class="card result">
      <h2>🎉 Quiz Finished!</h2>
      <p>${window.playerName}, your score: ${score}/${currentQuiz.length}</p>
      <button onclick="showLeaderboard()">🏆 View Leaderboard</button>
    </div>
  `;
}

function showLeaderboard() {
  const container = document.getElementById("quiz-container");

  let scores = JSON.parse(localStorage.getItem("scores")) || [];

  if (scores.length === 0) {
    container.innerHTML = "<h2>No scores yet!</h2>";
    return;
  }

  // 🔥 Sort highest score first
  scores.sort((a, b) => b.score - a.score);

  let html = `
    <div class="card">
      <h2>🏆 Leaderboard</h2>
  `;

  scores.forEach((s, i) => {
  html += `
    <p>#${i + 1} - ${s.name} → ${s.score}/${s.total} (${s.date})</p>
  `;
});
  html += `<button onclick="location.reload()">🔄 Play Again</button></div>`;

  container.innerHTML = html;
}

function showError(msg) {
  document.getElementById("error-msg").innerText = msg;
}

// 🔐 Signup
// AUTH
function signup() {
  const u = document.getElementById("auth-username").value;
  const p = document.getElementById("auth-password").value;

  let users = JSON.parse(localStorage.getItem("users")) || {};

  if (users[u]) {
    document.getElementById("error-msg").innerText = "Username exists!";
    return;
  }

  users[u] = p;
  localStorage.setItem("users", JSON.stringify(users));

  document.getElementById("error-msg").innerText = "Signup success!";
}

function login() {
  const u = document.getElementById("auth-username").value;
  const p = document.getElementById("auth-password").value;

  let users = JSON.parse(localStorage.getItem("users")) || {};

  if (users[u] === p) {
    localStorage.setItem("currentUser", u);
    window.location.href = "quiz.html";
  } else {
    document.getElementById("error-msg").innerText = "Invalid login!";
  }
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}

// SHOW USER
window.onload = function () {
  const user = localStorage.getItem("currentUser");
  if (user && document.getElementById("user-name")) {
    document.getElementById("user-name").innerText = "👤 " + user;
  }
};

window.onload = function () {
  const user = localStorage.getItem("currentUser");

  // show username
  if (user && document.getElementById("user-name")) {
    document.getElementById("user-name").innerText = "👤 " + user;
  }

  // 🔐 ADMIN CHECK
  const clearBtn = document.getElementById("clear-btn");

  if (user !== "Vikash" && clearBtn) {
    clearBtn.style.display = "none";
  }
};
function clearLeaderboard() {
  const user = localStorage.getItem("currentUser");

  if (!user || user.trim().toLowerCase() !== "vikash") {
    alert("Only admin can clear leaderboard ❌");
    return;
  }

  if (confirm("Are you sure?")) {
    localStorage.removeItem("scores");
    location.reload();
  }
}