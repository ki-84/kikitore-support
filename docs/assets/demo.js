(() => {
  const DEFAULT_STRINGS = {
    "demo.btnPlay": "▶ ネイティブ音声を聴く",
    "demo.btnPlaying": "🔊 再生中…",
    "demo.btnReplay": "▶ もう一度聴く",
    "demo.btnRetry": "▶ もう一度再生する",
    "demo.dotPeak": "強い音（山）",
    "demo.dotValley": "弱い音（谷）",
    "demo.dotLegend": "大きい丸＝大切な語（山） / 小さい丸＝弱音OK（谷）",
    "demo.btnReveal": "聞き取れた？ 山と谷の正体を見る",
    "demo.btnHide": "もう一度ブラインド（文字隠し）に戻す",
    "demo.weakOk": "弱音OK",
    "demo.dinnerLevel": "LV.1 初級 ・ 日常英会話ドラマ（Public Domain）",
    "demo.dinnerTranslation": "夕飯を作りたいんだ。",
    "demo.dinnerOverall": "97点",
    "demo.dinnerVerdict": "合格！「want / cook / dinner」の山が通じていれば、弱形の「to」が曖昧・脱落しても高得点。逆に「to」を長く丁寧に言いすぎるとネイティブ流へアドバイスします。",
    "demo.supermarketLevel": "LV.1 初級 ・ 日常英会話ドラマ（Public Domain）",
    "demo.supermarketTranslation": "この近くにスーパーマーケットはあるかな？",
    "demo.supermarketOverall": "97点",
    "demo.supermarketVerdict": "合格！ネイティブは「Is there a」を一息で軽く流し、「supermarket near here」を響かせます。冠詞「a」が聞き取れなくても減点しません。",
    "demo.freakyLevel": "LV.3 上級 ・ 実写SF映画 Tears of Steel（CC-BY 3.0）",
    "demo.freakyTranslation": "これ、かなり不気味（ヤバい）な。",
    "demo.freakyOverall": "96点",
    "demo.freakyVerdict": "合格！映画の速いセリフも「This / pretty / freaky」の強い山＋フラップTを口で真似ることで、字幕なしで単語の切れ目が耳に飛び込んできます。"
  };

  const DEMOS = {
    dinner: {
      levelKey: "demo.dinnerLevel",
      translationKey: "demo.dinnerTranslation",
      overallKey: "demo.dinnerOverall",
      verdictKey: "demo.dinnerVerdict",
      audio: "assets/audio/demo-cook-dinner.m4a",
      transcript: "I want to cook dinner.",
      soundGuide: "I  wan(t)‿to [tə]  cook  dinner.",
      tokens: [
        { text: "I", role: "valley" },
        { text: "want", role: "peak" },
        { text: "to [tə]", role: "valley" },
        { text: "cook", role: "peak" },
        { text: "dinner", role: "peak" }
      ],
      scores: { peak: "98%", connected: "95%", rhythm: "96%" }
    },
    supermarket: {
      levelKey: "demo.supermarketLevel",
      translationKey: "demo.supermarketTranslation",
      overallKey: "demo.supermarketOverall",
      verdictKey: "demo.supermarketVerdict",
      audio: "assets/audio/demo-supermarket.m4a",
      transcript: "Is there a supermarket near here?",
      soundGuide: "Is  there‿a  supermarket  near  here?",
      tokens: [
        { text: "Is", role: "valley" },
        { text: "there", role: "valley" },
        { text: "a [ə]", role: "valley" },
        { text: "supermarket", role: "peak" },
        { text: "near", role: "peak" },
        { text: "here", role: "peak" }
      ],
      scores: { peak: "99%", connected: "95%", rhythm: "96%" }
    },
    freaky: {
      levelKey: "demo.freakyLevel",
      translationKey: "demo.freakyTranslation",
      overallKey: "demo.freakyOverall",
      verdictKey: "demo.freakyVerdict",
      audio: "assets/audio/demo-pretty-freaky.m4a",
      transcript: "This is pretty freaky.",
      soundGuide: "This‿is  pre[ɾ]y  freaky.",
      tokens: [
        { text: "This", role: "peak" },
        { text: "is", role: "valley" },
        { text: "pretty", role: "peak" },
        { text: "freaky", role: "peak" }
      ],
      scores: { peak: "97%", connected: "96%", rhythm: "95%" }
    }
  };

  let strings = { ...DEFAULT_STRINGS };
  let currentKey = "dinner";
  let playbackRate = 1.0;
  let isRevealed = false;
  let playState = "idle"; // idle | playing | ended | retry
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

  function t(key) {
    if (strings && Object.prototype.hasOwnProperty.call(strings, key)) {
      return strings[key];
    }
    return DEFAULT_STRINGS[key] || key;
  }

  function updatePlayLabel() {
    if (playState === "playing") playBtn.textContent = t("demo.btnPlaying");
    else if (playState === "ended") playBtn.textContent = t("demo.btnReplay");
    else if (playState === "retry") playBtn.textContent = t("demo.btnRetry");
    else playBtn.textContent = t("demo.btnPlay");
  }

  function render(resetAudio = true) {
    const d = DEMOS[currentKey];
    if (resetAudio) {
      audio.pause();
      audio.src = d.audio;
      audio.playbackRate = playbackRate;
      playState = "idle";
    }
    updatePlayLabel();

    levelEl.textContent = t(d.levelKey);

    dotsEl.innerHTML = "";
    d.tokens.forEach((tok) => {
      const span = document.createElement("span");
      span.className = "stress-dot " + tok.role;
      span.title = tok.role === "peak" ? t("demo.dotPeak") : t("demo.dotValley");
      dotsEl.appendChild(span);
    });
    const label = document.createElement("span");
    label.className = "stress-dots-legend";
    label.textContent = t("demo.dotLegend");
    dotsEl.appendChild(label);

    transcriptEl.textContent = d.transcript;
    translationEl.textContent = t(d.translationKey);
    soundGuideEl.textContent = d.soundGuide;

    const weakNote = t("demo.weakOk");
    tokensEl.innerHTML = "";
    d.tokens.forEach((tok) => {
      const chip = document.createElement("span");
      chip.className = "token-chip " + tok.role;
      chip.textContent = tok.role === "valley" ? `${tok.text} (${weakNote})` : tok.text;
      tokensEl.appendChild(chip);
    });

    scorePeakEl.textContent = d.scores.peak;
    scoreConnEl.textContent = d.scores.connected;
    scoreRhyEl.textContent = d.scores.rhythm;
    verdictEl.textContent = `${t(d.overallKey)} — ${t(d.verdictKey)}`;

    blindNotice.hidden = isRevealed;
    revealPanel.hidden = !isRevealed;
    revealBtn.textContent = isRevealed ? t("demo.btnHide") : t("demo.btnReveal");
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentKey = btn.dataset.demoKey;
      isRevealed = false;
      tabs.forEach((b) => b.classList.toggle("is-active", b === btn));
      render(true);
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
    playState = "playing";
    updatePlayLabel();
    audio.play().catch(() => {
      playState = "retry";
      updatePlayLabel();
    });
  });

  audio.addEventListener("ended", () => {
    playState = "ended";
    updatePlayLabel();
  });

  revealBtn.addEventListener("click", () => {
    isRevealed = !isRevealed;
    render(false);
  });

  window.addEventListener("kikitore:langchange", (ev) => {
    if (ev.detail && ev.detail.strings) {
      strings = ev.detail.strings;
      render(false);
    }
  });

  if (window.KikitoreI18n && window.KikitoreI18n.strings) {
    strings = window.KikitoreI18n.strings;
  }

  render(true);
})();
