(function (global) {
  "use strict";

  var LY = (global.LiuYao = global.LiuYao || {});

  /**
   * 京房八宫世爻映射表
   * key 为下卦与上卦对应爻异或结果：(b0^b3)(b1^b4)(b2^b5)
   */
  var SHI_INDEX_MAP = {
    "000": 5, // 本宫六世（上爻）
    "100": 0, // 一世（初爻）
    "110": 1, // 二世（二爻）
    "111": 2, // 三世（三爻）
    "011": 3, // 四世（四爻）
    "001": 4, // 五世（五爻）
    "101": 3, // 游魂（四爻）
    "010": 2  // 归魂（三爻）
  };

  /**
   * 六爻位阶简洁释义
   */
  var POSITION_MEANINGS = [
    "起步萌芽之位，事态初起，重在蓄势与打基础",
    "内卦中正之位，主内政协调与自身修养根基",
    "下卦之极、进退交界，易生变动，宜慎行守分",
    "外卦之始、近君多惧，重在审时度势与分寸把握",
    "尊贵中正之位，主大局决断与核心权责所在",
    "卦之极点、物极必反，宜防过亢并妥善收官"
  ];

  /**
   * 卦象吉凶分值表（用于综合研判进/守/退姿态）
   */
  var LUCK_SCORE = {
    "大吉": 2,
    "中吉": 1.2,
    "小吉": 0.6,
    "平": 0,
    "需慎": -0.8,
    "小凶": -1.5
  };

  function shuffleCoins(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildLineBySum(sum) {
    if (sum === 6) {
      return {
        coins: [2, 2, 2],
        sum: 6,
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
        coins: shuffleCoins([3, 2, 2]),
        sum: 7,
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
        coins: shuffleCoins([3, 3, 2]),
        sum: 8,
        type: "young_yin",
        label: "少阴",
        isYang: false,
        isMoving: false,
        changedYang: false,
        mark: ""
      };
    }
    return {
      coins: [3, 3, 3],
      sum: 9,
      type: "old_yang",
      label: "老阳",
      isYang: true,
      isMoving: true,
      changedYang: false,
      mark: "○"
    };
  }

  /**
   * 模拟《高岛易断》略筮法起卦
   * 生成长度 6 的爻数组（自下而上：初爻→上爻），保证恰有 1 爻发动
   */
  function takashimaDivinate() {
    var movingIndex = Math.floor(Math.random() * 6);
    var lines = [];

    for (var i = 0; i < 6; i++) {
      var sum;
      if (i === movingIndex) {
        sum = Math.random() < 0.5 ? 9 : 6;
      } else {
        sum = Math.random() < 0.5 ? 7 : 8;
      }
      lines.push(buildLineBySum(sum));
    }

    return lines;
  }

  /**
   * 计算互卦 6 位编码：二三四爻为下互，三四五爻为上互
   * @param {string} primaryCode 6位二进制编码
   * @returns {string}
   */
  function computeMutualCode(primaryCode) {
    if (typeof primaryCode !== "string" || primaryCode.length !== 6) {
      throw new Error("互卦计算需要 6 位二进制卦象编码");
    }
    return primaryCode.slice(1, 4) + primaryCode.slice(2, 5);
  }

  /**
   * 按京房八宫规律计算世爻索引 (0..5)
   */
  function computeShiIndex(primaryCode) {
    var xorKey =
      (primaryCode[0] !== primaryCode[3] ? "1" : "0") +
      (primaryCode[1] !== primaryCode[4] ? "1" : "0") +
      (primaryCode[2] !== primaryCode[5] ? "1" : "0");
    return SHI_INDEX_MAP[xorKey];
  }

  function getLuckScore(hexagram) {
    if (!hexagram || !Object.prototype.hasOwnProperty.call(LUCK_SCORE, hexagram.luck)) {
      return 0;
    }
    return LUCK_SCORE[hexagram.luck];
  }

  function buildChengChengDesc(lines, focusIndex) {
    var cur = lines[focusIndex].isYang;
    var parts = [];
    if (focusIndex > 0) {
      var below = lines[focusIndex - 1].isYang;
      parts.push(below !== cur ? "与下爻阴阳相济（承）" : "与下爻同气相排");
    } else {
      parts.push("下无承爻，宜扎稳根基");
    }
    if (focusIndex < 5) {
      var above = lines[focusIndex + 1].isYang;
      parts.push(above !== cur ? "与上爻阴阳相依（乘）" : "与上爻同气竞势");
    } else {
      parts.push("上无乘爻，须防孤亢");
    }
    return parts.join("，");
  }

  /**
   * 高岛易断深度解卦分析
   * @param {Array} lines 自下而上共 6 个爻对象
   * @param {string} question 所占问题
   */
  function analyzeTakashima(lines, question) {
    var base = LY.Engine.analyzeDivination(lines, question);
    var primaryCode = base.primaryCode;
    var mutualCode = computeMutualCode(primaryCode);
    var mutual = LY.HEXAGRAMS[mutualCode];

    if (!mutual) {
      throw new Error("未找到互卦编码: " + mutualCode);
    }

    var mutualLower = LY.TRIGRAMS[mutualCode.slice(0, 3)];
    var mutualUpper = LY.TRIGRAMS[mutualCode.slice(3, 6)];

    var shiIndex = computeShiIndex(primaryCode);
    var yingIndex = (shiIndex + 3) % 6;

    var lineDetails = [];
    for (var i = 0; i < 6; i++) {
      var line = lines[i];
      var oppIndex = (i + 3) % 6;
      var isYang = !!line.isYang;
      var isDangWei = (isYang && i % 2 === 0) || (!isYang && i % 2 === 1);
      var isDeZhong = i === 1 || i === 4;
      var isZhengYing = isYang !== !!lines[oppIndex].isYang;

      lineDetails.push({
        index: i,
        posName: LY.LINE_NAMES[i],
        isYang: isYang,
        isMoving: !!line.isMoving,
        isDangWei: isDangWei,
        isDeZhong: isDeZhong,
        isZhengYing: isZhengYing,
        isShi: i === shiIndex,
        isYing: i === yingIndex,
        positionMeaning: POSITION_MEANINGS[i]
      });
    }

    var movingIndexes = base.movingIndexes;
    var focusLineIndex;
    if (movingIndexes.length === 1) {
      focusLineIndex = movingIndexes[0];
    } else if (movingIndexes.length > 1) {
      focusLineIndex = movingIndexes[movingIndexes.length - 1];
    } else {
      focusLineIndex = shiIndex;
    }

    var focus = lineDetails[focusLineIndex];
    var oppName = LY.LINE_NAMES[(focusLineIndex + 3) % 6];

    // 四维高岛易断原则
    var shiWeiText =
      "主断落于" + focus.posName + "（" + (focus.isYang ? "阳" : "阴") + "爻" +
      (focus.isMoving ? "发动" : "守静") + "），" +
      (focus.isDangWei ? "得位当权，行事顺理" : "位不当正，宜守分克己") + "，" +
      (focus.isDeZhong ? "且居二五中位，持中不偏可定大局。" : "非处中位，需借审慎调节过与不及。") +
      "（" + focus.positionMeaning + "）";

    var chengCheng = buildChengChengDesc(lines, focusLineIndex);
    var ganYingText =
      focus.posName + "与" + oppName + (focus.isZhengYing ? "阴阳相应（正应），外缘与助力可期" : "同气无应，宜反求诸己、自立破局") +
      "；世爻在" + LY.LINE_NAMES[shiIndex] + "，应爻在" + LY.LINE_NAMES[yingIndex] +
      "；旁观邻爻，" + chengCheng + "。";

    var huGuaText =
      "互卦得「" + mutual.fullName + "」（" + mutualLower.nature + mutualUpper.nature + "，吉凶：" + mutual.luck + "），" +
      "揭示事态推进的内在脉络：" + mutual.summary;

    var zhiGuaText;
    if (base.hasChange) {
      zhiGuaText =
        "之卦归于「" + base.changed.fullName + "」（" + base.changedLower.nature + base.changedUpper.nature + "，吉凶：" + base.changed.luck + "），" +
        "示终局演化趋势：" + base.changed.advice;
    } else {
      zhiGuaText =
        "六爻皆静，无变卦可趋，终局仍守本卦「" + base.primary.fullName + "」（" + base.primary.luck + "），" +
        "贵在持恒守正：" + base.primary.advice;
    }

    // 综合吉凶分值与主断爻当位/得中计算推荐策略
    var primaryScore = getLuckScore(base.primary);
    var mutualScore = getLuckScore(mutual);
    var changedScore = getLuckScore(base.changed);
    var totalScore = primaryScore * 0.4 + mutualScore * 0.25 + changedScore * 0.35;

    if (focus.isDangWei) {
      totalScore += 0.35;
    } else {
      totalScore -= 0.25;
    }
    if (focus.isDeZhong) {
      totalScore += 0.35;
    }

    var recommendedStance;
    var stanceReason;
    if (totalScore >= 0.75) {
      recommendedStance = "advance";
      stanceReason =
        "本互之三卦总体偏吉（" + base.primary.luck + "→" + mutual.luck + "→" + base.changed.luck + "），且" +
        focus.posName + (focus.isDangWei ? "当位" : "虽不当位但势能充沛") +
        (focus.isDeZhong ? "得中" : "") + "，宜乘势主动推进、把握关键窗口。";
    } else if (totalScore <= -0.45) {
      recommendedStance = "retreat";
      stanceReason =
        "三卦合参阻力与风险偏重（" + base.primary.luck + "→" + mutual.luck + "→" + base.changed.luck + "），" +
        focus.posName + (focus.isDangWei ? "虽得位仍受大势牵制" : "失位承压") +
        "，宜以退为进、收缩防线以待转机。";
    } else {
      recommendedStance = "hold";
      stanceReason =
        "本互之三卦吉凶互见（" + base.primary.luck + "→" + mutual.luck + "→" + base.changed.luck + "），" +
        focus.posName + (focus.isDangWei ? "当位" : "未得正位") +
        (focus.isDeZhong ? "且得中" : "") + "，宜稳守阵脚、蓄力观变后再作决断。";
    }

    var result = {};
    for (var key in base) {
      if (Object.prototype.hasOwnProperty.call(base, key)) {
        result[key] = base[key];
      }
    }

    result.mutualCode = mutualCode;
    result.mutual = mutual;
    result.mutualLower = mutualLower;
    result.mutualUpper = mutualUpper;
    result.shiIndex = shiIndex;
    result.yingIndex = yingIndex;
    result.lineDetails = lineDetails;
    result.focusLineIndex = focusLineIndex;
    result.takashimaRules = {
      shiWei: shiWeiText,
      ganYing: ganYingText,
      huGua: huGuaText,
      zhiGua: zhiGuaText
    };
    result.recommendedStance = recommendedStance;
    result.stanceReason = stanceReason;

    return result;
  }

  LY.Takashima = {
    takashimaDivinate: takashimaDivinate,
    computeMutualCode: computeMutualCode,
    analyzeTakashima: analyzeTakashima
  };
})(window);
