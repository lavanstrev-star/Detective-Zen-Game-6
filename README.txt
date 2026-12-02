# <!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Detective Zen — Grade 6 English Mystery</title>
  <style>
    :root {
      --bg: #121622;
      --card: #1c2233;
      --accent: #f5b942;
      --accent-hover: #ffca5c;
      --text: #eef2f7;
      --muted: #9aa5b8;
      --correct: #2ecc71;
      --wrong: #e74c3c;
    }

    * { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
    }

    .container {
      width: 100%;
      max-width: 720px;
      background: var(--card);
      border-radius: 14px;
      padding: 28px;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
      border: 1px solid #2b344d;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #2b344d;
      padding-bottom: 16px;
      margin-bottom: 20px;
    }

    h1 {
      margin: 0;
      font-size: 1.6rem;
      color: var(--accent);
    }

    .stats {
      display: flex;
      gap: 16px;
      font-weight: bold;
      font-size: 0.95rem;
    }

    .badge {
      background: #273047;
      padding: 6px 12px;
      border-radius: 20px;
    }

    .case-tag {
      display: inline-block;
      background: rgba(245, 185, 66, 0.15);
      color: var(--accent);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 10px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .story-box {
      background: #151a27;
      border-left: 4px solid var(--accent);
      padding: 16px;
      border-radius: 6px;
      line-height: 1.6;
      margin-bottom: 18px;
      font-size: 1.05rem;
    }

    .question {
      font-size: 1.15rem;
      font-weight: 600;
      margin-bottom: 16px;
    }

    .options {
      display: grid;
      gap: 12px;
    }

    button.option-btn {
      background: #262f45;
      color: var(--text);
      border: 2px solid transparent;
      border-radius: 8px;
      padding: 14px 16px;
      text-align: left;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    button.option-btn:hover:not(:disabled) {
      background: #303b57;
      border-color: var(--accent);
    }

    button.option-btn.correct {
      background: rgba(46, 204, 113, 0.2);
      border-color: var(--correct);
    }

    button.option-btn.wrong {
      background: rgba(231, 76, 60, 0.2);
      border-color: var(--wrong);
    }

    .feedback {
      margin-top: 18px;
      padding: 14px;
      border-radius: 8px;
      display: none;
      line-height: 1.5;
    }

    .feedback.show { display: block; }
    .feedback.good { background: rgba(46, 204, 113, 0.15); border: 1px solid var(--correct); }
    .feedback.bad { background: rgba(231, 76, 60, 0.15); border: 1px solid var(--wrong); }

    .primary-btn {
      margin-top: 20px;
      background: var(--accent);
      color: #121622;
      border: none;
      padding: 12px 24px;
      font-size: 1rem;
      font-weight: bold;
      border-radius: 8px;
      cursor: pointer;
      display: none;
    }

    .primary-btn:hover { background: var(--accent-hover); }

    .end-screen {
      text-align: center;
      display: none;
    }

    .end-screen h2 { color: var(--accent); font-size: 1.8rem; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🕵️ Detective Zen</h1>
      <div class="stats">
        <span class="badge" id="case-counter">Case 1 / 5</span>
        <span class="badge" id="score-counter">Clues: 0</span>
      </div>
    </header>

    <div id="game-area">
      <div class="case-tag" id="skill-tag">Skill: Context Clues</div>
      <div class="story-box" id="story-text"></div>
      <div class="question" id="question-text"></div>
      <div class="options" id="options-container"></div>
      <div class="feedback" id="feedback-box"></div>
      <button class="primary-btn" id="next-btn">Next Clue →</button>
    </div>

    <div class="end-screen" id="end-screen">
      <h2>Case Closed, Detective!</h2>
      <p id="final-summary"></p>
      <button class="primary-btn" style="display:inline-block;" onclick="restartGame()">Play Again</button>
    </div>
  </div>

  <script>
    const cases = [
      {
        skill: "Context Clues (Vocabulary)",
        story: "Detective Zen examined the muddy footprints leading away from the museum vault. 'The culprit was clearly <strong style='color:#f5b942'>furtive</strong>,' Zen whispered, 'moving silently behind the marble pillars so the security cameras wouldn't spot them.'",
        question: "Based on the clues in the sentence, what does the word 'furtive' mean?",
        options: [
          "Loud and clumsy",
          "Secretive and trying to avoid notice",
          "Confused and lost",
          "Fast and energetic"
        ],
        answer: 1,
        explanation: "Correct! Moving silently behind pillars to avoid cameras shows secretive, sneaky behavior."
      },
      {
        skill: "Grammar: Subject-Verb Agreement",
        story: "At the train station, Detective Zen found a torn note dropped by the suspect. Only one of the four sentences on the note used proper grammar—proving which suspect wrote it.",
        question: "Which sentence uses correct subject-verb agreement?",
        options: [
          "Neither the guards nor the manager were at the desk.",
          "The box of stolen jewels were hidden under the bench.",
          "Each of the suspects has an alibi for midnight.",
          "The team of detectives are searching the alley."
        ],
        answer: 2,
        explanation: "Spot on! 'Each' is a singular indefinite pronoun, so it takes the singular verb 'has'."
      },
      {
        skill: "Figurative Language",
        story: "Zen interviewed a nervous witness at the harbor. 'When the alarm rang,' the witness said, 'the thief became a shadow and vanished into the fog.'",
        question: "Which type of figurative language is used in the phrase 'the thief became a shadow'?",
        options: [
          "Simile",
          "Metaphor",
          "Personification",
          "Hyperbole"
        ],
        answer: 1,
        explanation: "Great work! A metaphor directly compares two things (the thief and a shadow) without using 'like' or 'as'."
      },
      {
        skill: "Reading Inference",
        story: "Inside the suspect's apartment, Detective Zen noticed a half-eaten bowl of melting ice cream on the counter, a steaming mug of tea, and the back window swinging wide open into the rain.",
        question: "What can Detective Zen most logically infer from these clues?",
        options: [
          "The suspect left the apartment days ago.",
          "The suspect left in a sudden hurry just moments ago.",
          "The suspect was planning a dinner party.",
          "The suspect broke in from outside."
        ],
        answer: 1,
        explanation: "Sharp thinking! Melting ice cream and steaming tea show the suspect was just there and fled quickly through the window."
      },
      {
        skill: "Punctuation & Dialogue",
        story: "To unlock the final safe, Detective Zen had to enter a pass-phrase written with completely accurate dialogue punctuation.",
        question: "Which sentence is punctuated correctly?",
        options: [
          "\"Watch your step\" warned Detective Zen, \"the floor is slippery.\"",
          "\"Watch your step,\" warned Detective Zen, \"the floor is slippery.\"",
          "\"Watch your step,\" warned Detective Zen \"the floor is slippery.\"",
          "\"Watch your step\" warned Detective Zen \"the floor is slippery.\""
        ],
        answer: 1,
        explanation: "Case solved! A comma goes inside the first quotation mark before the dialogue tag, and another comma follows 'Zen'."
      }
    ];

    let currentIndex = 0;
    let score = 0;

    const skillTag = document.getElementById("skill-tag");
    const storyText = document.getElementById("story-text");
    const questionText = document.getElementById("question-text");
    const optionsContainer = document.getElementById("options-container");
    const feedbackBox = document.getElementById("feedback-box");
    const nextBtn = document.getElementById("next-btn");
    const caseCounter = document.getElementById("case-counter");
    const scoreCounter = document.getElementById("score-counter");
    const gameArea = document.getElementById("game-area");
    const endScreen = document.getElementById("end-screen");
    const finalSummary = document.getElementById("final-summary");

    function loadCase() {
      const current = cases[currentIndex];
      caseCounter.textContent = `Case ${currentIndex + 1} / ${cases.length}`;
      skillTag.textContent = `Skill: ${current.skill}`;
      storyText.innerHTML = current.story;
      questionText.textContent = current.question;

      optionsContainer.innerHTML = "";
      feedbackBox.className = "feedback";
      feedbackBox.textContent = "";
      nextBtn.style.display = "none";

      current.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(idx, btn);
        optionsContainer.appendChild(btn);
      });
    }

    function checkAnswer(selectedIndex, selectedBtn) {
      const current = cases[currentIndex];
      const allBtns = document.querySelectorAll(".option-btn");
      allBtns.forEach(b => b.disabled = true);

      if (selectedIndex === current.answer) {
        score++;
        scoreCounter.textContent = `Clues: ${score}`;
