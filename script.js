(() => {
  const board = document.getElementById("board");
  const redBtn = document.getElementById("redBtn");
  const greenBtn = document.getElementById("greenBtn");
  const resetBtn = document.getElementById("resetBtn");
  const winnerBadge = document.getElementById("winnerBadge");
  const soundToggle = document.getElementById("soundToggle");

  let state = "ready"; // "ready" | "red" | "green"
  let soundEnabled = true;
  let audioCtx = null;

  function playTone(freq, duration = 0.22, type = "triangle") {
    if (!soundEnabled) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.28, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  function buzz(color) {
    if (state !== "ready") return;
    state = color;
    board.dataset.state = color;
    winnerBadge.textContent = color === "red" ? "Red Buzzed!" : "Green Buzzed!";
    playTone(color === "red" ? 440 : 587.33, 0.28, "sawtooth");
  }

  function reset() {
    if (state === "ready") return;
    state = "ready";
    board.dataset.state = "ready";
    winnerBadge.textContent = "";
    playTone(330, 0.1, "sine");
  }

  redBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    buzz("red");
  });

  greenBtn.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    buzz("green");
  });

  // Keyboard support for button activation
  redBtn.addEventListener("click", () => buzz("red"));
  greenBtn.addEventListener("click", () => buzz("green"));

  resetBtn.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
  });

  resetBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    reset();
  });

  soundToggle.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
  });

  soundToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  });

  document.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (state === "ready") {
      if (e.key === "1" || e.key === "ArrowUp") {
        buzz("red");
      } else if (e.key === "2" || e.key === "ArrowDown") {
        buzz("green");
      }
    } else if (e.key === "r" || e.key === "R" || e.key === "Escape" || e.key === " ") {
      e.preventDefault();
      reset();
    }
  });
})();
