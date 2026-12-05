(() => {
  const DEMOS = {
    dinner: {
      level: "LV.1 初級 ・ 日常英会話ドラマ（Public Domain）",
      audio: "assets/audio/demo-cook-dinner.m4a",
      transcript: "I want to cook dinner.",
      translation: "夕飯を作りたいんだ。",
      soundGuide: "I  wan(t)‿to [tə]  cook  dinner.",
      tokens: [
        { text: "I", role: "valley", note: "弱音OK" },
        { text: "want", role: "peak" },
        { text: "to [tə]", role: "valley", note: "弱音OK" },
        { text: "cook", role: "peak" },
        { text: "dinner", role: "peak" }
      ],
      scores: { peak: "98%", connected: "95%", rhythm: "96%", overall: "97点" },
      verdict: "合格！「want / cook / dinner」の山が通じていれば、弱形の「to」が曖昧・脱落しても高得点。逆に「to」を長く丁寧に言いすぎるとネイティブ流へアドバイスします。"
    },
    supermarket: {
      level: "LV.1 初級 ・ 日常英会話ドラマ（Public Domain）",
      audio: "assets/audio/demo-supermarket.m4a",
      transcript: "Is there a supermarket near here?",
      translation: "この近くにスーパーマーケットはあるかな？",
      soundGuide: "Is  there‿a  supermarket  near  here?",
      tokens: [
        { text: "Is", role: "valley", note: "弱音OK" },
        { text: "there", role: "valley", note: "弱音OK" },
        { text: "a [ə]", role: "valley", note: "弱音OK" },
        { text: "supermarket", role: "peak" },
        { text: "near", role: "peak" },
        { text: "here", role: "peak" }
      ],
      scores: { peak: "99%", connected: "95%", rhythm: "96%", overall: "97点" },
      verdict: "合格！ネイティブは「Is there a」を一息で軽く流し、「supermarket near here」を響かせます。冠詞「a」が聞き取れなくても減点しません。"
    },
    freaky: {
      level: "LV.3 上級 ・ 実写SF映画 Tears of Steel（CC-BY 3.0）",
      audio: "assets/audio/demo-pretty-freaky.m4a",
      transcript: "This is pretty freaky.",
      translation: "これ、かなり不気味（ヤバい）な。",
      soundGuide: "This‿is  pre[ɾ]y  freaky.",
      tokens: [
        { text: "This", role: "peak" },
        { text: "is", role: "valley", note: "弱音OK" },
        { text: "pretty", role: "peak" },
        { text: "freaky", role: "peak" }
      ],
      scores: { peak: "97%", connected: "96%", rhythm: "95%", overall: "96点" },
      verdict: "合格！映画の速いセリフも「This / pretty / freaky」の強い山＋フラップTを口で真似ることで、字幕なしで単語の切れ目が耳に飛び込んできます。"
    }
  };

  let currentKey = "dinner";
  let playbackRate = 1.0;
  let isRevealed = false;
  const audio = new Audio();
  audio.preload = "metadata";

  const tabs = document.querySelectorAll("[data-demo-key]");
  const levelEl = document.getElementById("demo-level");
  const dotsEl = document.getElementById("demo-dots");
  const playBtn = document.getElementById("demo-play");
  const speedBtns = document.querySelectorAll("[data-speed]");
  const revealBtn = document.getElementById("demo-reveal");
  const blindNotice = document.getElementById("demo-blind-notice");
  const revealPanel = document.getElementById("demo-reveal-panel");
  const transcriptEl = document.getElementById("demo-transcript");
  const translationEl = document.getElementById("demo-translation");
  const soundGuideEl = document.getElementById("demo-sound-guide");
  const tokensEl = document.getElementById("demo-tokens");
  const scorePeakEl = document.getElementById("score-peak");
  const scoreConnEl = document.getElementById("score-connected");
  const scoreRhyEl = document.getElementById("score-rhythm");
  const verdictEl = document.getElementById("demo-verdict");

  if (!levelEl || !playBtn) return;

  function render() {
    const d = DEMOS[currentKey];
    audio.pause();
    audio.src = d.audio;
    audio.playbackRate = playbackRate;
    playBtn.textContent = "▶ ネイティブ音声を聴く";

    levelEl.textContent = d.level;

    dotsEl.innerHTML = "";
    d.tokens.forEach((tok) => {
      const span = document.createElement("span");
      span.className = "stress-dot " + tok.role;
      span.title = tok.role === "peak" ? "強い音（山）" : "弱い音（谷）";
      dotsEl.appendChild(span);
    });
    const label = document.createElement("span");
    label.style.marginLeft = "auto";
    label.style.fontSize = "0.78rem";
    label.style.color = "#94a3b8";
    label.textContent = "大きい丸＝大切な語（山） / 小さい丸＝弱音OK（谷）";
    dotsEl.appendChild(label);

    transcriptEl.textContent = d.transcript;
    translationEl.textContent = d.translation;
    soundGuideEl.textContent = d.soundGuide;

    tokensEl.innerHTML = "";
    d.tokens.forEach((tok) => {
      const chip = document.createElement("span");
      chip.className = "token-chip " + tok.role;
      chip.textContent = tok.role === "valley" ? `${tok.text} (${tok.note})` : tok.text;
      tokensEl.appendChild(chip);
    });

    scorePeakEl.textContent = d.scores.peak;
    scoreConnEl.textContent = d.scores.connected;
    scoreRhyEl.textContent = d.scores.rhythm;
    verdictEl.textContent = `${d.scores.overall} — ${d.verdict}`;

    blindNotice.hidden = isRevealed;
    revealPanel.hidden = !isRevealed;
    revealBtn.textContent = isRevealed ? "もう一度ブラインド（文字隠し）に戻す" : "聞き取れた？ 山と谷の正体を見る";
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentKey = btn.dataset.demoKey;
      isRevealed = false;
      tabs.forEach((b) => b.classList.toggle("is-active", b === btn));
      render();
    });
  });

  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      playbackRate = parseFloat(btn.dataset.speed || "1.0");
      audio.playbackRate = playbackRate;
      speedBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  playBtn.addEventListener("click", () => {
    audio.currentTime = 0;
    audio.playbackRate = playbackRate;
    playBtn.textContent = "🔊 再生中…";
    audio.play().catch(() => {
      playBtn.textContent = "▶ もう一度再生する";
    });
  });

  audio.addEventListener("ended", () => {
    playBtn.textContent = "▶ もう一度聴く";
  });

  revealBtn.addEventListener("click", () => {
    isRevealed = !isRevealed;
    render();
  });

  render();
})();
