(function (global) {
  "use strict";

  var LY = (global.LiuYao = global.LiuYao || {});

  var LINE_NAMES = ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];

  var WUXING_GENERATES = {
    金: "水",
    水: "木",
    木: "火",
    火: "土",
    土: "金"
  };

  var WUXING_CONTROLS = {
    金: "木",
    木: "土",
    土: "水",
    水: "火",
    火: "金"
  };

  /**
   * 掷三枚铜钱
   * 约定：正面(有字面)=3，背面(背纹面)=2
   * 6 = 老阴 (2+2+2) 阴动变阳 ×
   * 7 = 少阳 (3+2+2) 阳静
   * 8 = 少阴 (3+3+2) 阴静
   * 9 = 老阳 (3+3+3) 阳动变阴 ○
   */
  function tossCoins() {
    var coins = [
      Math.random() < 0.5 ? 3 : 2,
      Math.random() < 0.5 ? 3 : 2,
      Math.random() < 0.5 ? 3 : 2
    ];
    var sum = coins[0] + coins[1] + coins[2];

    if (sum === 6) {
      return {
        coins: coins,
        sum: sum,
        type: "old_yin",
        label: "老阴",
        isYang: false,
        isMoving: true,
        changedYang: true,
        mark: "×"
      };
    }
    if (sum === 7) {
      return {
        coins: coins,
        sum: sum,
        type: "young_yang",
        label: "少阳",
        isYang: true,
        isMoving: false,
        changedYang: true,
        mark: ""
      };
    }
    if (sum === 8) {
      return {
        coins: coins,
        sum: sum,
        type: "young_yin",
        label: "少阴",
        isYang: false,
        isMoving: false,
        changedYang: false,
        mark: ""
      };
    }
    return {
      coins: coins,
      sum: sum,
      type: "old_yang",
      label: "老阳",
      isYang: true,
      isMoving: true,
      changedYang: false,
      mark: "○"
    };
  }

  function getElementRelation(lowerEl, upperEl) {
    if (lowerEl === upperEl) {
      return {
        relation: "比和",
        detail: "上下卦同属「" + lowerEl + "」，气场相应，势均力敌，重在守正合力。"
      };
    }
    if (WUXING_GENERATES[lowerEl] === upperEl) {
      return {
        relation: "下生上",
        detail: "下卦" + lowerEl + "生上卦" + upperEl + "，内力助推外势，宜循序渐进、由内而外发力。"
      };
    }
    if (WUXING_GENERATES[upperEl] === lowerEl) {
      return {
        relation: "上生下",
        detail: "上卦" + upperEl + "生下卦" + lowerEl + "，外势惠及自身，易得贵人或环境助力。"
      };
    }
    if (WUXING_CONTROLS[lowerEl] === upperEl) {
      return {
        relation: "下克上",
        detail: "下卦" + lowerEl + "克上卦" + upperEl + "，内有突破之意，但须留意分寸，避免急进生隙。"
      };
    }
    return {
      relation: "上克下",
      detail: "上卦" + upperEl + "克下卦" + lowerEl + "，外境略有约束与考验，宜蓄力待时、稳妥应对。"
    };
  }

  function getMovingAnalysis(movingIndexes, primary, changed) {
    var count = movingIndexes.length;
    var names = movingIndexes.map(function (idx) {
      return LINE_NAMES[idx];
    });

    if (count === 0) {
      return {
        title: "六爻皆静 · 以本卦为主",
        text: "本次起卦无动爻，局势相对稳定，近期不易剧烈翻盘。重点参考本卦「" + primary.fullName + "」的卦辞与当前节奏，稳中求进即可。"
      };
    }
    if (count === 1) {
      return {
        title: "一爻独动 · 关键转机在" + names[0],
        text: "动爻落在" + names[0] + "，往往代表眼下最核心的变量与突破口。本卦「" + primary.fullName + "」示当下处境，变卦「" + changed.fullName + "」示事情演化后的趋势，把握此一关键即可。"
      };
    }
    if (count === 2 || count === 3) {
      return {
        title: count + "爻发动 · 事态正在转向",
        text: "动爻见于" + names.join("、") + "，说明局势正处于新旧交替的窗口期。前期可按本卦「" + primary.fullName + "」应对，中后期需结合变卦「" + changed.fullName + "」提前布局。"
      };
    }
    if (count === 4 || count === 5) {
      return {
        title: count + "爻齐动 · 大势以变卦为主",
        text: "动爻多达 " + count + " 处（" + names.join("、") + "），变动幅度较大，原有格局即将重塑。解卦重心可偏向变卦「" + changed.fullName + "」，顺势调整策略更为有利。"
      };
    }
    return {
      title: "六爻全变 · 乾坤翻转之象",
      text: "六爻悉数发动，极为罕见，代表此事面临根本性的转折与更新。可由本卦「" + primary.fullName + "」直察变卦「" + changed.fullName + "」，放下旧执念，拥抱新阶段。"
    };
  }

  /**
   * 综合分析六爻结果
   * @param {Array} lines 自下而上共6个爻对象
   * @param {string} question 所占问题
   */
  function analyzeDivination(lines, question) {
    if (!Array.isArray(lines) || lines.length !== 6) {
      throw new Error("需要完整的六爻数据才能解卦");
    }

    var primaryCode = lines.map(function (l) { return l.isYang ? "1" : "0"; }).join("");
    var changedCode = lines.map(function (l) { return l.changedYang ? "1" : "0"; }).join("");

    var primary = LY.HEXAGRAMS[primaryCode];
    var changed = LY.HEXAGRAMS[changedCode];

    if (!primary || !changed) {
      throw new Error("未找到对应的卦象编码: " + primaryCode + " / " + changedCode);
    }

    var lowerTrigram = LY.TRIGRAMS[primaryCode.slice(0, 3)];
    var upperTrigram = LY.TRIGRAMS[primaryCode.slice(3, 6)];
    var elementRelation = getElementRelation(lowerTrigram.element, upperTrigram.element);

    var movingIndexes = [];
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].isMoving) {
        movingIndexes.push(i);
      }
    }

    var movingAnalysis = getMovingAnalysis(movingIndexes, primary, changed);
    var hasChange = primaryCode !== changedCode;

    var changedLower = LY.TRIGRAMS[changedCode.slice(0, 3)];
    var changedUpper = LY.TRIGRAMS[changedCode.slice(3, 6)];

    return {
      question: (question || "").trim() || "今日综合运势",
      primaryCode: primaryCode,
      changedCode: changedCode,
      hasChange: hasChange,
      primary: primary,
      changed: changed,
      lowerTrigram: lowerTrigram,
      upperTrigram: upperTrigram,
      changedLower: changedLower,
      changedUpper: changedUpper,
      elementRelation: elementRelation,
      movingIndexes: movingIndexes,
      movingNames: movingIndexes.map(function (idx) { return LINE_NAMES[idx]; }),
      movingAnalysis: movingAnalysis,
      lines: lines
    };
  }

  /**
   * 轻量 Web Audio 音效合成（无需外部音频文件）
   */
  var audioCtx = null;
  var soundEnabled = true;

  function ensureAudioCtx() {
    if (!soundEnabled) return null;
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playCoinToss() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;

    var now = ctx.currentTime;
    var delays = [0, 0.09, 0.19, 0.34, 0.48];
    var freqs = [2480, 3120, 2760, 3380, 2940];

    delays.forEach(function (d, idx) {
      var osc = ctx.createOscillator();
      var osc2 = ctx.createOscillator();
      var gain = ctx.createGain();

      osc.type = "triangle";
      osc2.type = "sine";
      osc.frequency.setValueAtTime(freqs[idx], now + d);
      osc2.frequency.setValueAtTime(freqs[idx] * 1.48, now + d);

      gain.gain.setValueAtTime(0.0001, now + d);
      gain.gain.exponentialRampToValueAtTime(0.065 / (idx * 0.25 + 1), now + d + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.16);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + d);
      osc2.start(now + d);
      osc.stop(now + d + 0.18);
      osc2.stop(now + d + 0.18);
    });
  }

  function playCoinThrow(power) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;

    var p = typeof power === "number" ? Math.max(0.15, Math.min(1, power)) : 0.6;
    var now = ctx.currentTime;

    // 起手拂风轻响
    var bufLen = Math.floor(ctx.sampleRate * 0.12);
    var buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
    }
    var noise = ctx.createBufferSource();
    noise.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900 + p * 700, now);
    filter.Q.setValueAtTime(1.4, now);
    var nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.03 + p * 0.04, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // 三钱离手微碰
    var baseFreqs = [2650, 3240, 2910];
    baseFreqs.forEach(function (f, idx) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var t = now + idx * 0.028;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f + p * 260, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.028 * (0.6 + p * 0.6), t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  function playCoinBounce(intensity) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;

    var amp = typeof intensity === "number" ? Math.max(0.15, Math.min(1, intensity)) : 0.6;
    var now = ctx.currentTime;
    var base = 2150 + Math.random() * 680;
    var partials = [
      { mult: 1.0, weight: 0.075, decay: 0.22, type: "triangle" },
      { mult: 1.54, weight: 0.042, decay: 0.15, type: "sine" },
      { mult: 2.38, weight: 0.024, decay: 0.1, type: "sine" }
    ];

    partials.forEach(function (part) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = part.type;
      osc.frequency.setValueAtTime(base * part.mult, now);
      osc.frequency.exponentialRampToValueAtTime(base * part.mult * 0.96, now + part.decay);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(part.weight * amp, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + part.decay);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + part.decay + 0.02);
    });

    // 漆盘木质闷响
    var thud = ctx.createOscillator();
    var tGain = ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(165 + Math.random() * 45, now);
    thud.frequency.exponentialRampToValueAtTime(68, now + 0.07);
    tGain.gain.setValueAtTime(0.0001, now);
    tGain.gain.exponentialRampToValueAtTime(0.055 * amp, now + 0.005);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    thud.connect(tGain);
    tGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.08);
  }

  function playChime() {
    var ctx = ensureAudioCtx();
    if (!ctx) return;

    var now = ctx.currentTime;
    var notes = [523.25, 659.25, 783.99];
    notes.forEach(function (freq, idx) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = now + idx * 0.08;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + 1.2);
    });
  }

  LY.LINE_NAMES = LINE_NAMES;
  LY.Engine = {
    tossCoins: tossCoins,
    analyzeDivination: analyzeDivination,
    getElementRelation: getElementRelation
  };
  LY.SoundFX = {
    isEnabled: function () { return soundEnabled; },
    setEnabled: function (val) { soundEnabled = !!val; },
    playCoinToss: playCoinToss,
    playCoinThrow: playCoinThrow,
    playCoinBounce: playCoinBounce,
    playChime: playChime
  };
})(window);
