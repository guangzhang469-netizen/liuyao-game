(function () {
  "use strict";

  var LY = window.LiuYao;
  var Engine = LY.Engine;
  var Takashima = LY.Takashima;
  var Cases = LY.Cases;
  var SoundFX = LY.SoundFX;
  var LINE_NAMES = LY.LINE_NAMES;

  var STORAGE_PROGRESS = "liuyao_takashima_progress_v1";
  var STORAGE_HISTORY = "liuyao_history_v1";
  var STORAGE_SOUND = "liuyao_sound_v1";
  var MAX_HISTORY = 30;

  var state = {
    playMode: "story",      // "story" | "free"
    castMethod: "coins",    // "coins" | "takashima"
    currentCaseIndex: 0,
    lines: [],
    isTossing: false,
    currentResult: null,
    history: [],
    progress: {
      day: 1,
      rep: 0,
      gold: 0,
      solved: {}            // { [caseId]: { choice, matched, repGain, goldGain, lines, resultStance } }
    }
  };

  var el = {
    statDay: document.getElementById("statDay"),
    statRep: document.getElementById("statRep"),
    statGold: document.getElementById("statGold"),
    statTitle: document.getElementById("statTitle"),
    btnPlayStory: document.getElementById("btnPlayStory"),
    btnPlayFree: document.getElementById("btnPlayFree"),
    btnSound: document.getElementById("btnSound"),
    btnRules: document.getElementById("btnRules"),
    btnCloseRules: document.getElementById("btnCloseRules"),
    rulesModal: document.getElementById("rulesModal"),
    btnHistory: document.getElementById("btnHistory"),
    historyCount: document.getElementById("historyCount"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    historyDrawer: document.getElementById("historyDrawer"),
    btnCloseDrawer: document.getElementById("btnCloseDrawer"),
    historyList: document.getElementById("historyList"),
    btnClearHistory: document.getElementById("btnClearHistory"),
    leftPanelTitle: document.getElementById("leftPanelTitle"),
    leftPanelMeta: document.getElementById("leftPanelMeta"),
    storySidebar: document.getElementById("storySidebar"),
    freeSidebar: document.getElementById("freeSidebar"),
    caseQueue: document.getElementById("caseQueue"),
    caseProgressLabel: document.getElementById("caseProgressLabel"),
    caseProgressFill: document.getElementById("caseProgressFill"),
    btnResetProgress: document.getElementById("btnResetProgress"),
    questionInput: document.getElementById("questionInput"),
    quickTags: document.getElementById("quickTags"),
    dossierSeal: document.getElementById("dossierSeal"),
    dossierClientName: document.getElementById("dossierClientName"),
    dossierClientRole: document.getElementById("dossierClientRole"),
    dossierCategory: document.getElementById("dossierCategory"),
    dossierQuestion: document.getElementById("dossierQuestion"),
    dossierDayTag: document.getElementById("dossierDayTag"),
    dossierStory: document.getElementById("dossierStory"),
    methodCoins: document.getElementById("methodCoins"),
    methodTakashima: document.getElementById("methodTakashima"),
    stageStatusText: document.getElementById("stageStatusText"),
    coins: [
      document.getElementById("coin0"),
      document.getElementById("coin1"),
      document.getElementById("coin2")
    ],
    coinLabels: [
      document.getElementById("coinLabel0"),
      document.getElementById("coinLabel1"),
      document.getElementById("coinLabel2")
    ],
    progressText: document.getElementById("progressText"),
    tossFeedback: document.getElementById("tossFeedback"),
    progressFill: document.getElementById("progressFill"),
    btnToss: document.getElementById("btnToss"),
    btnResetCast: document.getElementById("btnResetCast"),
    boardHint: document.getElementById("boardHint"),
    livePreviewWrap: document.getElementById("livePreviewWrap"),
    previewStack: document.getElementById("previewStack"),
    tripleBoardWrap: document.getElementById("tripleBoardWrap"),
    rightPanelMeta: document.getElementById("rightPanelMeta"),
    rightPlaceholder: document.getElementById("rightPlaceholder"),
    rightAnalysis: document.getElementById("rightAnalysis"),
    analysisHexHeader: document.getElementById("analysisHexHeader"),
    analysisGuaCi: document.getElementById("analysisGuaCi"),
    analysisSummary: document.getElementById("analysisSummary"),
    ruleShiWei: document.getElementById("ruleShiWei"),
    ruleGanYing: document.getElementById("ruleGanYing"),
    ruleHuGua: document.getElementById("ruleHuGua"),
    ruleZhiGua: document.getElementById("ruleZhiGua"),
    storyDecisionSection: document.getElementById("storyDecisionSection"),
    choiceButtons: document.getElementById("choiceButtons"),
    storyOutcomeSection: document.getElementById("storyOutcomeSection"),
    outcomeBadgeRow: document.getElementById("outcomeBadgeRow"),
    outcomeText: document.getElementById("outcomeText"),
    stanceReasonText: document.getElementById("stanceReasonText"),
    takashimaNoteText: document.getElementById("takashimaNoteText"),
    btnNextCase: document.getElementById("btnNextCase"),
    freeAdviceSection: document.getElementById("freeAdviceSection"),
    aspectCareer: document.getElementById("aspectCareer"),
    aspectLove: document.getElementById("aspectLove"),
    aspectWealth: document.getElementById("aspectWealth"),
    aspectAdvice: document.getElementById("aspectAdvice"),
    btnCopy: document.getElementById("btnCopy"),
    btnFreeAgain: document.getElementById("btnFreeAgain"),
    toast: document.getElementById("toast")
  };

  var toastTimer = null;

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.remove("show");
    }, 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTitleByRep(rep) {
    var title = Cases.TITLES[0].name;
    for (var i = 0; i < Cases.TITLES.length; i++) {
      if (rep >= Cases.TITLES[i].minRep) {
        title = Cases.TITLES[i].name;
      }
    }
    return title;
  }

  function getLuckClass(luck) {
    if (luck === "大吉" || luck === "中吉" || luck === "小吉") return "good";
    if (luck === "平") return "neutral";
    return "caution";
  }

  function getCurrentCase() {
    return Cases.LIST[state.currentCaseIndex] || Cases.LIST[0];
  }

  function getActiveQuestion() {
    if (state.playMode === "story") {
      return getCurrentCase().question;
    }
    return el.questionInput.value.trim() || "今日综合运势如何？";
  }

  function loadStorage() {
    try {
      var savedSound = localStorage.getItem(STORAGE_SOUND);
      if (savedSound !== null) {
        SoundFX.setEnabled(savedSound === "1");
      }
      var rawProg = localStorage.getItem(STORAGE_PROGRESS);
      if (rawProg) {
        var p = JSON.parse(rawProg);
        if (p && typeof p === "object") {
          state.progress = {
            day: typeof p.day === "number" ? p.day : 1,
            rep: typeof p.rep === "number" ? p.rep : 0,
            gold: typeof p.gold === "number" ? p.gold : 0,
            solved: p.solved && typeof p.solved === "object" ? p.solved : {}
          };
        }
      }
      var rawHist = localStorage.getItem(STORAGE_HISTORY);
      if (rawHist) {
        var h = JSON.parse(rawHist);
        if (Array.isArray(h)) state.history = h;
      }
    } catch (e) {
      // 忽略异常
    }
    updateSoundBtn();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(state.progress));
    } catch (e) {}
  }

  function saveHistory() {
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(state.history.slice(0, MAX_HISTORY)));
    } catch (e) {}
  }

  function updateSoundBtn() {
    el.btnSound.textContent = SoundFX.isEnabled() ? "音效：开" : "音效：关";
  }

  function renderHud() {
    var solvedCount = Object.keys(state.progress.solved).length;
    el.statDay.textContent = "第 " + state.progress.day + " 天";
    el.statRep.textContent = String(state.progress.rep);
    el.statGold.textContent = state.progress.gold + " 两";
    el.statTitle.textContent = getTitleByRep(state.progress.rep);

    var total = Cases.LIST.length;
    var pending = Math.max(0, total - solvedCount);
    el.caseProgressLabel.textContent = solvedCount + " / " + total;
    el.caseProgressFill.style.width = (solvedCount / total) * 100 + "%";
    if (state.playMode === "story") {
      el.leftPanelMeta.textContent = pending > 0 ? "待断 " + pending + " 案" : "已全部断讫";
    } else {
      el.leftPanelMeta.textContent = "自由起卦";
    }
  }

  function renderCaseQueue() {
    var html = "";
    Cases.LIST.forEach(function (c, idx) {
      var solved = state.progress.solved[c.id];
      var isActive = idx === state.currentCaseIndex;
      var statusClass = "pending";
      var statusText = "待断";
      if (solved) {
        statusClass = solved.matched ? "good" : "off";
        statusText = solved.matched ? "契合" : "已断";
      }

      html +=
        '<button type="button" class="case-item' + (isActive ? " active" : "") + '" data-index="' + idx + '">' +
        '<div class="case-item-seal">' + escapeHtml(c.sealChar) + "</div>" +
        '<div class="case-item-info">' +
        '<div class="case-item-top">' +
        '<span class="case-item-name">' + escapeHtml(c.clientName) + "</span>" +
        '<span class="case-status ' + statusClass + '">' + statusText + "</span>" +
        "</div>" +
        '<div class="case-item-sub">第' + c.day + "天 · " + escapeHtml(c.category) + "</div>" +
        "</div>" +
        "</button>";
    });
    el.caseQueue.innerHTML = html;
  }

  function renderDossierBanner() {
    if (state.playMode === "story") {
      var c = getCurrentCase();
      el.dossierSeal.textContent = c.sealChar;
      el.dossierClientName.textContent = c.clientName;
      el.dossierClientRole.textContent = c.clientRole;
      el.dossierCategory.textContent = c.category;
      el.dossierQuestion.textContent = "所问：" + c.question;
      el.dossierDayTag.textContent = "第 " + c.day + " 天";
      el.dossierStory.textContent = c.story;
    } else {
      el.dossierSeal.textContent = "问";
      el.dossierClientName.textContent = "诚心自占";
      el.dossierClientRole.textContent = "自由模式";
      el.dossierCategory.textContent = "日常观象";
      el.dossierQuestion.textContent = "所问：" + getActiveQuestion();
      el.dossierDayTag.textContent = "一事一占";
      el.dossierStory.textContent = "在左侧输入心中所问，或点选快捷问事标签。静心片刻后，择一法起卦观象。";
    }
  }

  function setPlayMode(mode) {
    if (state.isTossing) return;
    state.playMode = mode;
    var isStory = mode === "story";

    el.btnPlayStory.classList.toggle("active", isStory);
    el.btnPlayStory.setAttribute("aria-selected", String(isStory));
    el.btnPlayFree.classList.toggle("active", !isStory);
    el.btnPlayFree.setAttribute("aria-selected", String(!isStory));

    el.leftPanelTitle.textContent = isStory ? "案头卷宗" : "自占问事";
    el.storySidebar.classList.toggle("hidden", !isStory);
    el.freeSidebar.classList.toggle("hidden", isStory);

    renderHud();
    renderDossierBanner();

    if (isStory) {
      loadCaseState(state.currentCaseIndex);
    } else {
      resetCastState();
    }
  }

  function setCastMethod(method) {
    if (state.isTossing) return;
    state.castMethod = method;
    var isCoins = method === "coins";
    el.methodCoins.classList.toggle("active", isCoins);
    el.methodCoins.setAttribute("aria-selected", String(isCoins));
    el.methodTakashima.classList.toggle("active", !isCoins);
    el.methodTakashima.setAttribute("aria-selected", String(!isCoins));
    updateCastControls();
  }

  function updateCastControls() {
    var count = state.lines.length;
    el.progressText.textContent = "已完成 " + count + " / 6 爻";
    el.progressFill.style.width = (count / 6) * 100 + "%";

    if (count < 6) {
      var nextName = LINE_NAMES[count];
      el.stageStatusText.textContent = state.isTossing ? "铜钱飞旋中…" : "待起" + nextName;
      el.btnToss.disabled = state.isTossing;
      el.btnToss.textContent = state.castMethod === "coins" ? "掷钱起" + nextName : "略筮速断成卦";
      el.btnResetCast.classList.toggle("hidden", count === 0);
    } else {
      el.stageStatusText.textContent = "六爻已成";
      el.btnToss.disabled = false;
      el.btnToss.textContent = state.playMode === "story" ? "重起此案之卦" : "重新起卦";
      el.btnResetCast.classList.add("hidden");
    }
  }

  function renderPreviewStack() {
    var html = "";
    for (var i = 5; i >= 0; i--) {
      var line = state.lines[i];
      var isCurrent = !line && i === state.lines.length;
      var rowClass = "yao-row";
      if (isCurrent) rowClass += " is-current";
      if (line && line.isMoving) rowClass += " is-moving";

      var barHtml = '<div class="yao-bar empty"><span class="yao-seg"></span></div>';
      var mark = "";
      var typeText = isCurrent ? "待掷" : "—";

      if (line) {
        var barClass = "yao-bar " + (line.isYang ? "yang" : "yin") + (line.isMoving ? " moving" : "");
        barHtml = line.isYang
          ? '<div class="' + barClass + '"><span class="yao-seg"></span></div>'
          : '<div class="' + barClass + '"><span class="yao-seg"></span><span class="yao-seg"></span></div>';
        mark = line.mark;
        typeText = line.label + " " + line.sum;
      }

      html +=
        '<div class="' + rowClass + '">' +
        '<span class="yao-pos">' + LINE_NAMES[i] + "</span>" +
        barHtml +
        '<span class="yao-mark">' + mark + "</span>" +
        '<span class="yao-type">' + typeText + "</span>" +
        "</div>";
    }
    el.previewStack.innerHTML = html;
  }

  function renderTripleBoard(res) {
    var primaryRows = "";
    for (var i = 5; i >= 0; i--) {
      var line = res.lines[i];
      var d = res.lineDetails[i];
      var isFocus = i === res.focusLineIndex;
      var barClass = "yao-bar " + (line.isYang ? "yang" : "yin") + (line.isMoving ? " moving" : "");
      var barInner = line.isYang
        ? '<span class="yao-seg"></span>'
        : '<span class="yao-seg"></span><span class="yao-seg"></span>';

      var badges = "";
      if (d.isShi) badges += '<span class="y-badge shi">世</span>';
      if (d.isYing) badges += '<span class="y-badge ying">应</span>';
      if (isFocus) badges += '<span class="y-badge focus">主断</span>';
      if (d.isDangWei) badges += '<span class="y-badge good">当位</span>';
      if (d.isDeZhong) badges += '<span class="y-badge good">得中</span>';
      if (d.isZhengYing) badges += '<span class="y-badge">正应</span>';

      primaryRows +=
        '<div class="primary-yao-row' + (line.isMoving ? " is-moving" : "") + (isFocus ? " is-focus" : "") + '">' +
        '<div class="primary-yao-top">' +
        '<span class="yao-pos">' + d.posName + "</span>" +
        '<div class="' + barClass + '">' + barInner + "</div>" +
        '<span class="yao-mark">' + line.mark + "</span>" +
        "</div>" +
        '<div class="yao-badges">' + badges + "</div>" +
        "</div>";
    }

    function buildCompactRows(code) {
      var s = "";
      for (var j = 5; j >= 0; j--) {
        var isYang = code[j] === "1";
        s +=
          '<div class="compact-yao-row">' +
          '<span class="yao-pos">' + LINE_NAMES[j] + "</span>" +
          '<div class="yao-bar ' + (isYang ? "yang" : "yin") + '">' +
          (isYang ? '<span class="yao-seg"></span>' : '<span class="yao-seg"></span><span class="yao-seg"></span>') +
          "</div></div>";
      }
      return s;
    }

    el.tripleBoardWrap.innerHTML =
      '<div class="mini-hex-card is-primary">' +
      '<div class="mini-hex-head">' +
      '<div><div class="mini-hex-role">本卦 · 当下</div>' +
      '<div class="mini-hex-name"><span class="mini-hex-sym">' + res.primary.symbol + "</span>" + res.primary.fullName + "</div></div>" +
      '<span class="luck-pill ' + getLuckClass(res.primary.luck) + '">' + res.primary.luck + "</span>" +
      "</div>" +
      '<div class="yao-stack">' + primaryRows + "</div>" +
      "</div>" +

      '<div class="mini-hex-card">' +
      '<div class="mini-hex-head">' +
      '<div><div class="mini-hex-role">互卦 · 暗流</div>' +
      '<div class="mini-hex-name"><span class="mini-hex-sym">' + res.mutual.symbol + "</span>" + res.mutual.fullName + "</div></div>" +
      '<span class="luck-pill ' + getLuckClass(res.mutual.luck) + '">' + res.mutual.luck + "</span>" +
      "</div>" +
      '<div class="yao-stack">' + buildCompactRows(res.mutualCode) + "</div>" +
      "</div>" +

      '<div class="mini-hex-card">' +
      '<div class="mini-hex-head">' +
      '<div><div class="mini-hex-role">' + (res.hasChange ? "之卦 · 归宿" : "静卦 · 守常") + "</div>" +
      '<div class="mini-hex-name"><span class="mini-hex-sym">' + res.changed.symbol + "</span>" + res.changed.fullName + "</div></div>" +
      '<span class="luck-pill ' + getLuckClass(res.changed.luck) + '">' + res.changed.luck + "</span>" +
      "</div>" +
      '<div class="yao-stack">' + buildCompactRows(res.changedCode) + "</div>" +
      "</div>";

    el.livePreviewWrap.classList.add("hidden");
    el.tripleBoardWrap.classList.remove("hidden");
    el.boardHint.textContent = "主断爻：" + LINE_NAMES[res.focusLineIndex] + " · 世在" + LINE_NAMES[res.shiIndex] + "，应在" + LINE_NAMES[res.yingIndex];
  }

  function animateCoins(coins) {
    return new Promise(function (resolve) {
      el.coins.forEach(function (coinEl, idx) {
        coinEl.classList.remove("tossing-front", "tossing-back", "show-back");
        void coinEl.offsetWidth;
        var isBack = coins[idx] === 2;
        coinEl.classList.add(isBack ? "tossing-back" : "tossing-front");
        el.coinLabels[idx].textContent = "…";
      });
      SoundFX.playCoinToss();

      setTimeout(function () {
        el.coins.forEach(function (coinEl, idx) {
          var isBack = coins[idx] === 2;
          coinEl.classList.remove("tossing-front", "tossing-back");
          coinEl.classList.toggle("show-back", isBack);
          el.coinLabels[idx].textContent = isBack ? "背 · 2" : "正 · 3";
        });
        resolve();
      }, 690);
    });
  }

  function handleTossClick() {
    if (state.isTossing) return;
    if (state.lines.length >= 6) {
      resetCastState();
      return;
    }
    if (state.castMethod === "coins") {
      tossOneCoinLine();
    } else {
      tossTakashimaFast();
    }
  }

  function tossOneCoinLine() {
    state.isTossing = true;
    updateCastControls();
    var line = Engine.tossCoins();
    var idx = state.lines.length;

    animateCoins(line.coins).then(function () {
      state.lines.push(line);
      state.isTossing = false;
      el.tossFeedback.innerHTML =
        "<strong>" + LINE_NAMES[idx] + "</strong>：" + line.coins.join("+") + "=" + line.sum +
        " · <strong>" + line.label + (line.isMoving ? " " + line.mark : "") + "</strong>";
      renderPreviewStack();
      updateCastControls();
      if (state.lines.length === 6) {
        finishDivination(false);
      }
    });
  }

  function tossTakashimaFast() {
    state.isTossing = true;
    updateCastControls();
    var fullLines = Takashima.takashimaDivinate();
    var lastLine = fullLines[5];

    animateCoins(lastLine.coins).then(function () {
      state.lines = fullLines;
      state.isTossing = false;
      var movingIdx = fullLines.findIndex(function (l) { return l.isMoving; });
      el.tossFeedback.innerHTML =
        "略筮成卦 · 单动在 <strong>" + LINE_NAMES[movingIdx] + "</strong>（" + fullLines[movingIdx].label + " " + fullLines[movingIdx].mark + "）";
      renderPreviewStack();
      updateCastControls();
      finishDivination(false);
    });
  }

  function finishDivination(skipHistory) {
    var question = getActiveQuestion();
    var res = Takashima.analyzeTakashima(state.lines, question);
    res.timestamp = new Date().toISOString();
    state.currentResult = res;

    if (!skipHistory) {
      SoundFX.playChime();
      state.history.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        question: res.question,
        lines: state.lines.slice(),
        primaryName: res.primary.fullName,
        changedName: res.hasChange ? res.changed.fullName : "",
        luck: res.primary.luck,
        timestamp: res.timestamp
      });
      if (state.history.length > MAX_HISTORY) {
        state.history = state.history.slice(0, MAX_HISTORY);
      }
      saveHistory();
      renderHistory();
    }

    renderTripleBoard(res);
    renderRightPanel(res);
  }

  function renderRightPanel(res) {
    el.rightPlaceholder.classList.add("hidden");
    el.rightAnalysis.classList.remove("hidden");
    el.rightPanelMeta.textContent = "已成卦 · 可推演";

    el.analysisHexHeader.innerHTML =
      "<span>" + res.primary.symbol + " " + res.primary.fullName +
      (res.hasChange ? " → " + res.changed.fullName : "") + "</span>" +
      '<span class="luck-pill ' + getLuckClass(res.primary.luck) + '">' + res.primary.luck + "</span>";
    el.analysisGuaCi.textContent = "卦辞：" + res.primary.guaCi;
    el.analysisSummary.textContent = res.primary.summary;

    el.ruleShiWei.textContent = res.takashimaRules.shiWei;
    el.ruleGanYing.textContent = res.takashimaRules.ganYing;
    el.ruleHuGua.textContent = res.takashimaRules.huGua;
    el.ruleZhiGua.textContent = res.takashimaRules.zhiGua;

    if (state.playMode === "story") {
      el.freeAdviceSection.classList.add("hidden");
      var c = getCurrentCase();
      var solved = state.progress.solved[c.id];
      if (solved) {
        showCaseOutcome(c, res, solved);
      } else {
        renderChoices(c);
        el.storyDecisionSection.classList.remove("hidden");
        el.storyOutcomeSection.classList.add("hidden");
      }
    } else {
      el.storyDecisionSection.classList.add("hidden");
      el.storyOutcomeSection.classList.add("hidden");
      el.freeAdviceSection.classList.remove("hidden");
      el.aspectCareer.textContent = res.primary.career;
      el.aspectLove.textContent = res.primary.love;
      el.aspectWealth.textContent = res.primary.wealth;
      el.aspectAdvice.textContent = res.primary.advice;
    }
  }

  function renderChoices(caseObj) {
    var keys = ["advance", "hold", "retreat"];
    var html = "";
    keys.forEach(function (k) {
      var ch = caseObj.choices[k];
      html +=
        '<button type="button" class="choice-btn" data-stance="' + k + '">' +
        '<span class="choice-btn-label">' + escapeHtml(ch.label) + "</span>" +
        '<span class="choice-btn-verdict">' + escapeHtml(ch.verdict) + "</span>" +
        "</button>";
    });
    el.choiceButtons.innerHTML = html;
  }

  function handleChoiceSelect(stance) {
    var c = getCurrentCase();
    var res = state.currentResult;
    if (!c || !res) return;

    var matched = stance === res.recommendedStance;
    var repGain = matched ? 25 : 5;
    var goldGain = matched ? 20 : 0;

    state.progress.rep += repGain;
    state.progress.gold += goldGain;
    state.progress.solved[c.id] = {
      choice: stance,
      matched: matched,
      repGain: repGain,
      goldGain: goldGain,
      lines: state.lines.slice(),
      recommendedStance: res.recommendedStance
    };

    var solvedCount = Object.keys(state.progress.solved).length;
    state.progress.day = Math.min(Cases.LIST.length, solvedCount + 1);
    saveProgress();
    renderHud();
    renderCaseQueue();

    SoundFX.playChime();
    showCaseOutcome(c, res, state.progress.solved[c.id]);
    showToast(matched ? "判词契合卦象！声望 +25，润金 +20" : "已呈示判词，声望 +5");
  }

  function showCaseOutcome(caseObj, res, solved) {
    el.storyDecisionSection.classList.add("hidden");
    el.storyOutcomeSection.classList.remove("hidden");

    var choiceObj = caseObj.choices[solved.choice];
    var tagClass = solved.matched ? "good" : "off";
    var tagLabel = solved.matched ? "契合卦象 · " + choiceObj.label : "略有偏离 · " + choiceObj.label;
    var reward = solved.goldGain > 0
      ? "声望 +" + solved.repGain + " · 润金 +" + solved.goldGain + " 两"
      : "声望 +" + solved.repGain;

    el.outcomeBadgeRow.innerHTML =
      '<span class="outcome-tag ' + tagClass + '">' + escapeHtml(tagLabel) + "</span>" +
      '<span class="outcome-reward">' + reward + "</span>";
    el.outcomeText.textContent = solved.matched ? choiceObj.outcomeGood : choiceObj.outcomeOff;
    el.stanceReasonText.textContent = res.stanceReason;
    el.takashimaNoteText.textContent = caseObj.takashimaNote;

    var hasNext = state.currentCaseIndex < Cases.LIST.length - 1;
    el.btnNextCase.textContent = hasNext ? "迎接下一位来客" : "已阅尽六案 · 回到首案";
  }

  function resetCastState() {
    state.lines = [];
    state.currentResult = null;
    el.tossFeedback.textContent = "轻触按钮掷钱，自初爻排至上爻";
    el.coins.forEach(function (coinEl, idx) {
      coinEl.classList.remove("tossing-front", "tossing-back", "show-back");
      el.coinLabels[idx].textContent = "正 · 3";
    });
    el.livePreviewWrap.classList.remove("hidden");
    el.tripleBoardWrap.classList.add("hidden");
    el.boardHint.textContent = "自下而上（初爻→上爻）";
    el.rightPlaceholder.classList.remove("hidden");
    el.rightAnalysis.classList.add("hidden");
    el.rightPanelMeta.textContent = "待起卦象";
    renderPreviewStack();
    updateCastControls();
  }

  function loadCaseState(idx) {
    state.currentCaseIndex = idx;
    renderCaseQueue();
    renderDossierBanner();

    var c = getCurrentCase();
    var solved = state.progress.solved[c.id];
    if (solved && Array.isArray(solved.lines) && solved.lines.length === 6) {
      state.lines = solved.lines.slice();
      renderPreviewStack();
      updateCastControls();
      finishDivination(true);
    } else {
      resetCastState();
    }
  }

  function formatTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    return (
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
      " " + pad(d.getHours()) + ":" + pad(d.getMinutes())
    );
  }

  function renderHistory() {
    el.historyCount.textContent = String(state.history.length);
    if (state.history.length === 0) {
      el.historyList.innerHTML = '<div class="history-empty">暂无起卦记录<br />占一卦后会留存于此</div>';
      el.btnClearHistory.disabled = true;
      return;
    }
    el.btnClearHistory.disabled = false;
    var html = "";
    state.history.forEach(function (item, idx) {
      var title = item.primaryName + (item.changedName ? " → " + item.changedName : "");
      html +=
        '<div class="history-item" data-idx="' + idx + '">' +
        '<div class="history-item-top">' +
        '<span class="history-hex">' + escapeHtml(title) + " · " + escapeHtml(item.luck) + "</span>" +
        '<span class="history-time">' + formatTime(item.timestamp) + "</span>" +
        "</div>" +
        '<p class="history-q">' + escapeHtml(item.question) + "</p>" +
        "</div>";
    });
    el.historyList.innerHTML = html;
  }

  function copyResultText() {
    var r = state.currentResult;
    if (!r) return;
    var text = [
      "【吞象易馆 · 高岛六爻】" + r.question,
      "本卦：" + r.primary.symbol + " " + r.primary.fullName + "（" + r.primary.luck + "）",
      "互卦：" + r.mutual.symbol + " " + r.mutual.fullName + "（" + r.mutual.luck + "）",
      "之卦：" + r.changed.symbol + " " + r.changed.fullName + "（" + r.changed.luck + "）",
      "卦辞：" + r.primary.guaCi,
      "时位：" + r.takashimaRules.shiWei,
      "感应：" + r.takashimaRules.ganYing,
      "建议：" + r.primary.advice
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("卦签已复制到剪贴板");
      }).catch(function () {
        fallbackCopy(text);
      });
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("卦签已复制到剪贴板");
    } catch (e) {
      showToast("复制失败，请手动复制");
    }
    document.body.removeChild(ta);
  }

  function openDrawer() {
    el.drawerBackdrop.classList.add("open");
    el.historyDrawer.classList.add("open");
  }

  function closeDrawer() {
    el.drawerBackdrop.classList.remove("open");
    el.historyDrawer.classList.remove("open");
  }

  function bindEvents() {
    el.btnPlayStory.addEventListener("click", function () { setPlayMode("story"); });
    el.btnPlayFree.addEventListener("click", function () { setPlayMode("free"); });
    el.methodCoins.addEventListener("click", function () { setCastMethod("coins"); });
    el.methodTakashima.addEventListener("click", function () { setCastMethod("takashima"); });

    el.btnToss.addEventListener("click", handleTossClick);
    el.btnResetCast.addEventListener("click", resetCastState);
    el.btnFreeAgain.addEventListener("click", resetCastState);
    el.btnCopy.addEventListener("click", copyResultText);

    el.caseQueue.addEventListener("click", function (e) {
      if (state.isTossing) return;
      var btn = e.target.closest(".case-item");
      if (!btn) return;
      var idx = Number(btn.getAttribute("data-index"));
      loadCaseState(idx);
    });

    el.choiceButtons.addEventListener("click", function (e) {
      var btn = e.target.closest(".choice-btn");
      if (!btn) return;
      var stance = btn.getAttribute("data-stance");
      if (stance) handleChoiceSelect(stance);
    });

    el.btnNextCase.addEventListener("click", function () {
      var nextIdx = (state.currentCaseIndex + 1) % Cases.LIST.length;
      loadCaseState(nextIdx);
    });

    el.btnResetProgress.addEventListener("click", function () {
      state.progress = { day: 1, rep: 0, gold: 0, solved: {} };
      saveProgress();
      renderHud();
      loadCaseState(0);
      showToast("已重置坐馆进度");
    });

    el.quickTags.addEventListener("click", function (e) {
      var chip = e.target.closest(".tag-chip");
      if (!chip) return;
      el.questionInput.value = chip.getAttribute("data-question") || "";
      Array.prototype.forEach.call(el.quickTags.querySelectorAll(".tag-chip"), function (c) {
        c.classList.toggle("active", c === chip);
      });
      renderDossierBanner();
    });

    el.questionInput.addEventListener("input", function () {
      Array.prototype.forEach.call(el.quickTags.querySelectorAll(".tag-chip"), function (c) {
        c.classList.toggle("active", c.getAttribute("data-question") === el.questionInput.value);
      });
      renderDossierBanner();
    });

    el.btnSound.addEventListener("click", function () {
      var next = !SoundFX.isEnabled();
      SoundFX.setEnabled(next);
      try { localStorage.setItem(STORAGE_SOUND, next ? "1" : "0"); } catch (e) {}
      updateSoundBtn();
      showToast(next ? "已开启音效" : "已静音");
    });

    el.btnRules.addEventListener("click", function () {
      el.rulesModal.classList.remove("hidden");
    });
    el.btnCloseRules.addEventListener("click", function () {
      el.rulesModal.classList.add("hidden");
    });
    el.rulesModal.addEventListener("click", function (e) {
      if (e.target === el.rulesModal) el.rulesModal.classList.add("hidden");
    });

    el.btnHistory.addEventListener("click", openDrawer);
    el.btnCloseDrawer.addEventListener("click", closeDrawer);
    el.drawerBackdrop.addEventListener("click", closeDrawer);

    el.historyList.addEventListener("click", function (e) {
      var itemEl = e.target.closest(".history-item");
      if (!itemEl) return;
      var idx = Number(itemEl.getAttribute("data-idx"));
      var item = state.history[idx];
      if (!item || !Array.isArray(item.lines) || item.lines.length !== 6) return;

      setPlayMode("free");
      el.questionInput.value = item.question;
      renderDossierBanner();
      state.lines = item.lines.slice();
      renderPreviewStack();
      updateCastControls();
      finishDivination(true);
      closeDrawer();
      showToast("已载入历史卦象");
    });

    el.btnClearHistory.addEventListener("click", function () {
      if (state.history.length === 0) return;
      state.history = [];
      saveHistory();
      renderHistory();
      showToast("已清空历史卦录");
    });
  }

  function init() {
    loadStorage();
    renderHud();
    renderHistory();
    loadCaseState(0);
    bindEvents();
  }

  init();
})();
