const TEACHER_PIN = "1234";
const STORAGE_KEY = "detective_zen_registry_v2";
let RAW_CASES = [], sessionCases = [], currentIndex = 0, score = 0, timerInterval = null, timeLeft = 30, questionStartTime = 0, useTimer = true, useSound = true, studentName = "", studentClass = "", currentSessionLog = [];

fetch("cases.json")
  .then(r => r.json())
  .then(data => { RAW_CASES = data; })
  .catch(() => { alert("Could not load cases.json."); });

function shuffleArray(arr) { const copy = [...arr]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }

function playTone(type) { if (!useSound) return; try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.connect(gain); gain.connect(ctx.destination); if (type === "correct") { osc.frequency.setValueAtTime(523.25, ctx.currentTime); osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1); gain.gain.setValueAtTime(0.15, ctx.currentTime); osc.start(); osc.stop(ctx.currentTime + 0.25); } else { osc.type = "sawtooth"; osc.frequency.setValueAtTime(180, ctx.currentTime); gain.gain.setValueAtTime(0.12, ctx.currentTime); osc.start(); osc.stop(ctx.currentTime + 0.25); } } catch (e) {} }

function startInvestigation() {
  if (!RAW_CASES.length) { alert("Cases are still loading. Wait 2 seconds and tap again."); return; }
  const nameVal = document.getElementById("student-name").value.trim();
  const classVal = document.getElementById("student-class").value;
  const regError = document.getElementById("reg-error");
  if (!nameVal) { regError.style.display = "block"; document.getElementById("student-name").focus(); return; }
  regError.style.display = "none"; studentName = nameVal; studentClass = classVal; currentSessionLog = [];
  const shouldShuffle = document.getElementById("shuffle-toggle").checked;
  useTimer = document.getElementById("timer-toggle").checked;
  useSound = document.getElementById("sound-toggle").checked;
  let prepared = RAW_CASES.map(c => { if (!shouldShuffle) return { ...c }; const correctText = c.options[c.answer]; const shuffledOptions = shuffleArray(c.options); return { ...c, options: shuffledOptions, answer: shuffledOptions.indexOf(correctText) }; });
  sessionCases = shouldShuffle ? shuffleArray(prepared) : prepared;
  document.getElementById("student-badge").textContent = `🕵️ ${studentName} (${studentClass})`;
  document.getElementById("timer-badge").style.display = useTimer ? "inline-block" : "none";
  document.getElementById("start-screen").style.display = "none";
  document.getElementById("pin-box").style.display = "none";
  document.getElementById("teacher-dashboard").style.display = "none";
  document.getElementById("hud").style.display = "flex";
  document.getElementById("game-area").style.display = "block";
  loadCase();
}

function startTimer() {
  clearInterval(timerInterval); questionStartTime = Date.now();
  const timerBadge = document.getElementById("timer-badge");
  if (!useTimer) return;
  timeLeft = 30; timerBadge.textContent = `⏱️ ${timeLeft}s`; timerBadge.classList.remove("timer-warn");
  timerInterval = setInterval(() => { timeLeft--; timerBadge.textContent = `⏱️ ${timeLeft}s`; if (timeLeft <= 10) timerBadge.classList.add("timer-warn"); if (timeLeft <= 0) { clearInterval(timerInterval); handleTimeout(); } }, 1000);
}

function recordAnswer(selectedText, isCorrect, statusLabel) {
  const current = sessionCases[currentIndex];
  const secondsSpent = Math.round((Date.now() - questionStartTime) / 1000);
  currentSessionLog.push({ studentName, studentClass, timestamp: new Date().toLocaleString(), skill: current.skill, question: current.question, studentAnswer: selectedText, correctAnswer: current.options[current.answer], isCorrect, status: statusLabel, timeTaken: `${secondsSpent}s` });
}

function saveSessionToLocalStorage() { try { const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.concat(currentSessionLog))); } catch (e) {} }
function handleTimeout() {
  const current = sessionCases[currentIndex]; const allBtns = document.querySelectorAll(".option-btn");
  allBtns.forEach(b => b.disabled = true); allBtns[current.answer].classList.add("correct"); playTone("wrong");
  recordAnswer("(Timed Out)", false, "Timed Out");
  const feedbackBox = document.getElementById("feedback-box"); feedbackBox.className = "feedback show bad"; feedbackBox.textContent = `Time's up! ${current.explanation}`;
  showNextButton();
}

function loadCase() {
  const current = sessionCases[currentIndex];
  document.getElementById("case-counter").textContent = `Case ${currentIndex + 1} / ${sessionCases.length}`;
  document.getElementById("skill-tag").textContent = `Skill: ${current.skill}`;
  document.getElementById("story-text").innerHTML = current.story;
  document.getElementById("question-text").textContent = current.question;
  const optionsContainer = document.getElementById("options-container"); const feedbackBox = document.getElementById("feedback-box");
  optionsContainer.innerHTML = ""; feedbackBox.className = "feedback"; document.getElementById("next-btn").style.display = "none";
  current.options.forEach((opt, idx) => { const btn = document.createElement("button"); btn.type = "button"; btn.className = "option-btn"; btn.textContent = opt; btn.onclick = () => checkAnswer(idx, btn); optionsContainer.appendChild(btn); });
  startTimer();
}

function checkAnswer(selectedIndex, selectedBtn) {
  clearInterval(timerInterval);
  const current = sessionCases[currentIndex]; const allBtns = document.querySelectorAll(".option-btn"); const feedbackBox = document.getElementById("feedback-box");
  allBtns.forEach(b => b.disabled = true);
  const isCorrect = selectedIndex === current.answer;
  recordAnswer(current.options[selectedIndex], isCorrect, isCorrect ? "Correct" : "Incorrect");
  if (isCorrect) { score++; document.getElementById("score-counter").textContent = `Clues: ${score}`; selectedBtn.classList.add("correct"); feedbackBox.className = "feedback show good"; feedbackBox.textContent = `Spot on! ${current.explanation}`; playTone("correct"); }
  else { selectedBtn.classList.add("wrong"); allBtns[current.answer].classList.add("correct"); feedbackBox.className = "feedback show bad"; feedbackBox.textContent = `Not quite! ${current.explanation}`; playTone("wrong"); }
  showNextButton();
}

function showNextButton() { const nextBtn = document.getElementById("next-btn"); nextBtn.textContent = currentIndex === sessionCases.length - 1 ? "Finish Investigation" : "Next Clue →"; nextBtn.style.display = "inline-block"; }
function nextCase() { currentIndex++; if (currentIndex < sessionCases.length) loadCase(); else showEndScreen(); }

function showEndScreen() {
  saveSessionToLocalStorage(); document.getElementById("game-area").style.display = "none"; document.getElementById("hud").style.display = "none"; document.getElementById("end-screen").style.display = "block";
  const pct = (score / sessionCases.length) * 100;
  let rank = pct >= 90 ? "Chief Inspector Zen" : pct >= 70 ? "Senior Detective" : pct >= 50 ? "Junior Sleuth" : "Rookie Investigator";
  document.getElementById("rank-display").textContent = `Rank: ${rank}`;
  document.getElementById("final-summary").textContent = `${studentName} (${studentClass}) solved ${score} out of ${sessionCases.length} English mystery clues (${Math.round(pct)}%).`;
}

function restartGame() { currentIndex = 0; score = 0; currentSessionLog = []; document.getElementById("student-name").value = ""; document.getElementById("score-counter").textContent = "Clues: 0"; document.getElementById("teacher-dashboard").style.display = "none"; document.getElementById("pin-box").style.display = "none"; document.getElementById("end-screen").style.display = "none"; document.getElementById("start-screen").style.display = "block"; }
function openPinModal() { document.getElementById("pin-input").value = ""; document.getElementById("pin-error").style.display = "none"; document.getElementById("pin-box").style.display = "block"; document.getElementById("pin-input").focus(); }
function closePinModal() { document.getElementById("pin-box").style.display = "none"; }
function verifyTeacherPin() { if (document.getElementById("pin-input").value.trim() === TEACHER_PIN) { document.getElementById("pin-box").style.display = "none"; populateStudentFilter(); renderDashboardTable(); document.getElementById("teacher-dashboard").style.display = "block"; } else { document.getElementById("pin-error").style.display = "block"; } }
function closeTeacherDashboard() { document.getElementById("teacher-dashboard").style.display = "none"; }
function getSavedLogs() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch (e) { return []; } }

function populateStudentFilter() { const allLogs = getSavedLogs(); const filterSelect = document.getElementById("student-filter"); const uniqueStudents = [...new Set(allLogs.map(item => item.studentName))]; filterSelect.innerHTML = `<option value="ALL">All Students (${uniqueStudents.length})</option>`; uniqueStudents.forEach(name => { const opt = document.createElement("option"); opt.value = name; opt.textContent = name; filterSelect.appendChild(opt); }); }

function renderDashboardTable() {
  const allLogs = getSavedLogs(); const selectedStudent = document.getElementById("student-filter").value;
  const filtered = selectedStudent === "ALL" ? allLogs : allLogs.filter(item => item.studentName === selectedStudent);
  const tbody = document.getElementById("log-table-body"); tbody.innerHTML = "";
  if (filtered.length === 0) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--muted);">No student records saved yet.</td></tr>`; return; }
  filtered.forEach(entry => { const tr = document.createElement("tr"); tr.innerHTML = `<td><strong>${entry.studentName}</strong></td><td>${entry.studentClass || "-"}</td><td>${entry.skill}</td><td>${entry.studentAnswer}</td><td>${entry.correctAnswer}</td><td class="${entry.isCorrect ? 'status-pass' : 'status-fail'}">${entry.status}</td><td>${entry.timeTaken}</td>`; tbody.appendChild(tr); });
}

function downloadClassCSV() {
  const allLogs = getSavedLogs(); if (allLogs.length === 0) { alert("No records available to export yet."); return; }
  const headers = ["Student Name", "Class", "Timestamp", "Skill", "Question", "Student Answer", "Correct Answer", "Result", "Time Taken"];
  const rows = allLogs.map(e => [`"${e.studentName.replace(/"/g,'""')}"`, `"${(e.studentClass||"").replace(/"/g,'""')}"`, `"${e.timestamp}"`, `"${e.skill.replace(/"/g,'""')}"`, `"${e.question.replace(/"/g,'""')}"`, `"${e.studentAnswer.replace(/"/g,'""')}"`, `"${e.correctAnswer.replace(/"/g,'""')}"`, e.status, e.timeTaken]);
  const blob = new Blob([[headers.join(","), ...rows.map(r => r.join(","))].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `detective_zen_registry_${new Date().toISOString().slice(0,10)}.csv`; link.click(); URL.revokeObjectURL(url);
}

function clearAllHistory() { if (confirm("Delete all saved student records from this browser?")) { localStorage.removeItem(STORAGE_KEY); populateStudentFilter(); renderDashboardTable(); } }
