(function (global) {
  "use strict";

  var LY = (global.LiuYao = global.LiuYao || {});
  var LINE_NAMES = LY.LINE_NAMES || ["初爻", "二爻", "三爻", "四爻", "五爻", "上爻"];

  var BAGUA_GLYPHS = ["☰", "☱", "☲", "☳", "☴", "☵", "☶", "☷"];

  var svgUid = 0;

  /**
   * 生成唐代「开元通宝」高精度矢量 SVG
   * @param {boolean} isBack true=背面（仰月纹 · 2），false=正面（八分隶书“開元通寶” · 3）
   */
  function createKaiyuanSvg(isBack) {
    var id = "ky" + (++svgUid);
    if (!isBack) {
      return (
        '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<radialGradient id="' + id + '_metal" cx="34%" cy="28%" r="72%">' +
        '<stop offset="0%" stop-color="#f5dea0"/>' +
        '<stop offset="32%" stop-color="#d2aa5c"/>' +
        '<stop offset="68%" stop-color="#98702e"/>' +
        '<stop offset="100%" stop-color="#5d4219"/>' +
        '</radialGradient>' +
        '<radialGradient id="' + id + '_patina" cx="65%" cy="72%" r="60%">' +
        '<stop offset="0%" stop-color="rgba(54,84,72,0.34)"/>' +
        '<stop offset="100%" stop-color="rgba(54,84,72,0)"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + id + '_rim" x1="0%" y1="0%" x2="100%" y2="100%">' +
        '<stop offset="0%" stop-color="#fff0c1"/>' +
        '<stop offset="50%" stop-color="#a87f35"/>' +
        '<stop offset="100%" stop-color="#4e3411"/>' +
        '</linearGradient>' +
        '<mask id="' + id + '_hole">' +
        '<rect width="120" height="120" fill="#fff"/>' +
        '<rect x="44" y="44" width="32" height="32" rx="2.5" fill="#000"/>' +
        '</mask>' +
        '</defs>' +
        '<g mask="url(#' + id + '_hole)">' +
        '<circle cx="60" cy="60" r="58" fill="url(#' + id + '_metal)"/>' +
        '<circle cx="60" cy="60" r="58" fill="url(#' + id + '_patina)"/>' +
        '<circle cx="60" cy="60" r="54.5" fill="none" stroke="url(#' + id + '_rim)" stroke-width="6.5"/>' +
        '<circle cx="60" cy="60" r="48.5" fill="none" stroke="rgba(68,45,12,0.55)" stroke-width="1.2"/>' +
        '<rect x="40" y="40" width="40" height="40" rx="3" fill="none" stroke="rgba(255,232,175,0.45)" stroke-width="3"/>' +
        '<rect x="42.5" y="42.5" width="35" height="35" rx="2" fill="none" stroke="#4a310e" stroke-width="2.2"/>' +
        '<g fill="#3f2709" font-family="Noto Serif SC, Songti SC, STSong, SimSun, serif" font-weight="800" font-size="22" text-anchor="middle" dominant-baseline="central">' +
        '<text x="60" y="25.5" style="text-shadow:0 1px 0 rgba(255,236,184,0.4)">開</text>' +
        '<text x="60" y="94.5">元</text>' +
        '<text x="95" y="60">通</text>' +
        '<text x="25" y="60">寶</text>' +
        '</g>' +
        '<path d="M22,28 A46,46 0 0,1 86,20" fill="none" stroke="rgba(255,244,212,0.28)" stroke-width="3.5" stroke-linecap="round"/>' +
        '</g>' +
        '</svg>'
      );
    }

    return (
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="' + id + '_metal" cx="38%" cy="32%" r="70%">' +
      '<stop offset="0%" stop-color="#e5cb89"/>' +
      '<stop offset="40%" stop-color="#b89048"/>' +
      '<stop offset="76%" stop-color="#7f5d24"/>' +
      '<stop offset="100%" stop-color="#4e3714"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + id + '_patina" cx="30%" cy="76%" r="58%">' +
      '<stop offset="0%" stop-color="rgba(48,79,68,0.42)"/>' +
      '<stop offset="100%" stop-color="rgba(48,79,68,0)"/>' +
      '</radialGradient>' +
      '<mask id="' + id + '_hole">' +
      '<rect width="120" height="120" fill="#fff"/>' +
      '<rect x="44" y="44" width="32" height="32" rx="2.5" fill="#000"/>' +
      '</mask>' +
      '</defs>' +
      '<g mask="url(#' + id + '_hole)">' +
      '<circle cx="60" cy="60" r="58" fill="url(#' + id + '_metal)"/>' +
      '<circle cx="60" cy="60" r="58" fill="url(#' + id + '_patina)"/>' +
      '<circle cx="60" cy="60" r="54" fill="none" stroke="rgba(235,204,132,0.48)" stroke-width="6"/>' +
      '<circle cx="60" cy="60" r="48.5" fill="none" stroke="rgba(62,40,10,0.52)" stroke-width="1.2"/>' +
      '<rect x="40" y="40" width="40" height="40" rx="3" fill="none" stroke="rgba(244,214,148,0.34)" stroke-width="3"/>' +
      '<rect x="42.5" y="42.5" width="35" height="35" rx="2" fill="none" stroke="#462f0d" stroke-width="2"/>' +
      // 经典唐代「仰月纹」
      '<path d="M47,26 Q60,35 73,26 Q60,31.5 47,26 Z" fill="#462f0e" stroke="rgba(255,232,175,0.45)" stroke-width="0.9"/>' +
      // 轻微星点纹饰
      '<circle cx="60" cy="92" r="2.2" fill="rgba(70,47,14,0.65)"/>' +
      '<circle cx="28" cy="60" r="1.4" fill="rgba(70,47,14,0.42)"/>' +
      '<circle cx="92" cy="60" r="1.4" fill="rgba(70,47,14,0.42)"/>' +
      '</g>' +
      '</svg>'
    );
  }

  function renderMiniCoinSvg(isBack) {
    return createKaiyuanSvg(!!isBack);
  }

  var callbacks = {};
  var el = {};
  var arenaState = {
    isOpen: false,
    isThrowing: false,
    charging: false,
    chargePower: 0.45,
    chargeDir: 1,
    chargeRaf: null,
    simRaf: null,
    context: {
      question: "",
      lines: [],
      castMethod: "coins"
    },
    bodies: []
  };

  function bindElements() {
    el = {
      overlay: document.getElementById("coinArenaOverlay"),
      question: document.getElementById("arenaQuestion"),
      lamps: document.getElementById("arenaLamps"),
      btnClose: document.getElementById("btnArenaClose"),
      tray: document.getElementById("arenaTray"),
      baguaRing: document.getElementById("arenaBaguaRing"),
      fxLayer: document.getElementById("arenaFxLayer"),
      coinsLayer: document.getElementById("arenaCoinsLayer"),
      yaoList: document.getElementById("arenaYaoList"),
      resultBanner: document.getElementById("arenaResultBanner"),
      feedback: document.getElementById("arenaFeedback"),
      powerFill: document.getElementById("arenaPowerFill"),
      btnThrow: document.getElementById("btnArenaThrow"),
      btnReset: document.getElementById("btnArenaReset"),
      btnConfirm: document.getElementById("btnArenaConfirm")
    };
  }

  function buildBaguaRing() {
    if (!el.baguaRing) return;
    var rx = 250;
    var ry = 152;
    var html = "";
    for (var i = 0; i < 8; i++) {
      var angle = (i * Math.PI * 2) / 8 - Math.PI / 2;
      var x = Math.cos(angle) * rx;
      var y = Math.sin(angle) * ry;
      var deg = (angle * 180) / Math.PI + 90;
      html +=
        '<span class="tray-bagua-glyph" style="transform:translate(-50%,-50%) translate3d(' +
        x.toFixed(1) + "px," + y.toFixed(1) + "px,1px) rotate(" + deg.toFixed(1) + 'deg)">' +
        BAGUA_GLYPHS[i] +
        "</span>";
    }
    el.baguaRing.innerHTML = html;
  }

  function buildCoins3D() {
    if (!el.coinsLayer) return;
    arenaState.bodies = [];
    var html = "";
    var initX = [-126, 0, 126];

    for (var i = 0; i < 3; i++) {
      html += '<div class="coin-shadow" id="arenaShadow' + i + '"></div>';
      html +=
        '<div class="coin3d" id="arenaCoin3d' + i + '">' +
        '<div class="coin3d-edge e1"></div>' +
        '<div class="coin3d-edge e2"></div>' +
        '<div class="coin3d-edge e3"></div>' +
        '<div class="coin3d-edge e4"></div>' +
        '<div class="coin3d-edge e5"></div>' +
        '<div class="coin3d-face coin3d-front">' + createKaiyuanSvg(false) + "</div>" +
        '<div class="coin3d-face coin3d-back">' + createKaiyuanSvg(true) + "</div>" +
        "</div>";
    }
    el.coinsLayer.innerHTML = html;

    for (var j = 0; j < 3; j++) {
      arenaState.bodies.push({
        coinEl: document.getElementById("arenaCoin3d" + j),
        shadowEl: document.getElementById("arenaShadow" + j),
        x: initX[j],
        y: 8,
        z: 6,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: (j - 1) * 14,
        wx: 0,
        wy: 0,
        wz: 0,
        targetIsBack: false,
        bounces: 0,
        settled: true
      });
    }
    applyTransforms();
  }

  function applyTransforms() {
    for (var i = 0; i < arenaState.bodies.length; i++) {
      var b = arenaState.bodies[i];
      if (!b.coinEl || !b.shadowEl) continue;

      b.coinEl.style.transform =
        "translate3d(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px," + b.z.toFixed(1) + "px) " +
        "rotateX(" + b.rx.toFixed(1) + "deg) rotateY(" + b.ry.toFixed(1) + "deg) rotateZ(" + b.rz.toFixed(1) + "deg)";

      var heightRatio = Math.max(0, Math.min(1, b.z / 300));
      var shadowScale = 1 - heightRatio * 0.42;
      var shadowOpacity = Math.max(0.18, 0.85 - heightRatio * 0.58);
      var shadowShiftX = heightRatio * 18;
      var shadowShiftY = heightRatio * 16;

      b.shadowEl.style.transform =
        "translate3d(" + (b.x + shadowShiftX).toFixed(1) + "px," + (b.y + shadowShiftY).toFixed(1) + "px,1px) scale(" + shadowScale.toFixed(2) + ")";
      b.shadowEl.style.opacity = shadowOpacity.toFixed(2);
    }
  }

  function spawnImpactFx(x, y, intensity) {
    if (!el.fxLayer) return;

    var ripple = document.createElement("div");
    ripple.className = "impact-ripple";
    ripple.style.setProperty("--ix", x.toFixed(1) + "px");
    ripple.style.setProperty("--iy", y.toFixed(1) + "px");
    el.fxLayer.appendChild(ripple);
    setTimeout(function () {
      if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
    }, 600);

    var sparkCount = Math.max(4, Math.round(intensity * 9));
    for (var i = 0; i < sparkCount; i++) {
      var spark = document.createElement("div");
      spark.className = "impact-spark";
      var ang = Math.random() * Math.PI * 2;
      var dist = (28 + Math.random() * 56) * intensity;
      spark.style.setProperty("--sx", x.toFixed(1) + "px");
      spark.style.setProperty("--sy", y.toFixed(1) + "px");
      spark.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(1) + "px");
      spark.style.setProperty("--dy", (Math.sin(ang) * dist).toFixed(1) + "px");
      spark.style.setProperty("--dz", (18 + Math.random() * 48).toFixed(1) + "px");
      el.fxLayer.appendChild(spark);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 600);
      })(spark);
    }

    if (el.tray && intensity > 0.38) {
      el.tray.classList.remove("shake");
      void el.tray.offsetWidth;
      el.tray.classList.add("shake");
    }
  }

  function pickNonOverlappingTargets() {
    var targets = [];
    var minDist = 118;
    var maxX = 165;
    var maxY = 85;
    for (var i = 0; i < 3; i++) {
      var chosen = null;
      for (var tries = 0; tries < 40; tries++) {
        var tx = (Math.random() * 2 - 1) * maxX;
        var ty = (Math.random() * 2 - 1) * maxY;
        var ok = true;
        for (var j = 0; j < targets.length; j++) {
          var dx = tx - targets[j].x;
          var dy = ty - targets[j].y;
          if (Math.sqrt(dx * dx + dy * dy) < minDist) {
            ok = false;
            break;
          }
        }
        if (ok) {
          chosen = { x: tx, y: ty };
          break;
        }
      }
      if (!chosen) {
        chosen = { x: (i - 1) * 128, y: (i === 1 ? -14 : 18) };
      }
      targets.push(chosen);
    }
    return targets;
  }

  function runPhysicsThrow(coins, power) {
    return new Promise(function (resolve) {
      if (arenaState.simRaf) {
        cancelAnimationFrame(arenaState.simRaf);
        arenaState.simRaf = null;
      }

      var p = Math.max(0.25, Math.min(1, power));
      var targets = pickNonOverlappingTargets();
      var gravity = -1850;
      var lastTime = performance.now();
      var maxDuration = 2600;
      var startTime = lastTime;

      if (LY.SoundFX && typeof LY.SoundFX.playCoinThrow === "function") {
        LY.SoundFX.playCoinThrow(p);
      }

      for (var i = 0; i < 3; i++) {
        var b = arenaState.bodies[i];
        var isBack = coins[i] === 2;
        var airTime = 0.85 + p * 0.42 + i * 0.06;

        b.x = (i - 1) * 44 + (Math.random() - 0.5) * 12;
        b.y = 140;
        b.z = 16;
        b.targetIsBack = isBack;
        b.bounces = 0;
        b.settled = false;

        b.vx = (targets[i].x - b.x) / airTime;
        b.vy = (targets[i].y - b.y) / airTime;
        b.vz = 560 + p * 390 + Math.random() * 110;

        b.rx = Math.random() * 90;
        b.ry = Math.random() * 90;
        b.rz = Math.random() * 360;

        var spinSign = Math.random() < 0.5 ? 1 : -1;
        b.wx = (680 + p * 520 + Math.random() * 180) * spinSign;
        b.wy = (160 + Math.random() * 240) * (Math.random() < 0.5 ? 1 : -1);
        b.wz = (120 + Math.random() * 220) * (Math.random() < 0.5 ? 1 : -1);
      }

      function tick(now) {
        var dt = Math.min(0.032, (now - lastTime) / 1000);
        lastTime = now;
        var elapsed = now - startTime;
        var allSettled = true;

        for (var i = 0; i < 3; i++) {
          var b = arenaState.bodies[i];
          if (b.settled) continue;

          allSettled = false;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.z += b.vz * dt;
          b.vz += gravity * dt;

          b.rx += b.wx * dt;
          b.ry += b.wy * dt;
          b.rz += b.wz * dt;

          // 盘缘柔和回弹，防止铜钱飞出卜盘
          var norm = (b.x * b.x) / (198 * 198) + (b.y * b.y) / (114 * 114);
          if (norm > 1) {
            var s = 1 / Math.sqrt(norm);
            b.x *= s;
            b.y *= s;
            b.vx *= -0.45;
            b.vy *= -0.45;
          }

          if (b.z <= 6 && b.vz < 0) {
            b.z = 6;
            var impact = Math.min(1, Math.abs(b.vz) / 860);
            b.bounces++;

            if (LY.SoundFX && typeof LY.SoundFX.playCoinBounce === "function") {
              LY.SoundFX.playCoinBounce(impact);
            }
            spawnImpactFx(b.x, b.y, impact);

            if (b.bounces <= 2 && impact > 0.24) {
              b.vz = -b.vz * (0.42 - b.bounces * 0.06);
              b.vx *= 0.45;
              b.vy *= 0.45;
              b.wx *= 0.42;
              b.wy *= 0.35;
              b.wz *= 0.42;
            } else {
              // 最终平贴盘面，精确落到正(0°)/反(180°)
              b.vz = 0;
              b.vx = 0;
              b.vy = 0;
              b.wx = 0;
              b.wy = 0;
              b.wz = 0;
              b.rx = b.targetIsBack ? 180 : 0;
              b.ry = 0;
              b.settled = true;
            }
          }
        }

        applyTransforms();

        if (allSettled || elapsed > maxDuration) {
          for (var k = 0; k < 3; k++) {
            var bk = arenaState.bodies[k];
            bk.z = 6;
            bk.rx = coins[k] === 2 ? 180 : 0;
            bk.ry = 0;
            bk.settled = true;
          }
          applyTransforms();
          arenaState.simRaf = null;
          resolve();
          return;
        }

        arenaState.simRaf = requestAnimationFrame(tick);
      }

      arenaState.simRaf = requestAnimationFrame(tick);
    });
  }

  function renderArenaUi() {
    var lines = arenaState.context.lines || [];
    var count = lines.length;
    var method = arenaState.context.castMethod || "coins";

    if (el.question) {
      el.question.textContent = "所占：" + (arenaState.context.question || "今日综合运势");
    }

    if (el.lamps) {
      var lampsHtml = "";
      for (var i = 0; i < 6; i++) {
        var l = lines[i];
        var cls = "arena-lamp";
        if (l) {
          cls += " done";
          if (l.isMoving) cls += " moving";
        } else if (i === count) {
          cls += " current";
        }
        lampsHtml += '<span class="' + cls + '">' + (l ? (l.isMoving ? l.mark : i + 1) : i + 1) + "</span>";
      }
      el.lamps.innerHTML = lampsHtml;
    }

    if (el.yaoList) {
      var listHtml = "";
      for (var j = 5; j >= 0; j--) {
        var line = lines[j];
        var isCur = !line && j === count;
        var itemCls = "arena-yao-item" + (isCur ? " is-current" : "") + (line && line.isMoving ? " is-moving" : "");
        var barHtml = '<div class="arena-yao-bar empty"><span class="arena-yao-seg"></span></div>';
        var mark = "";
        var lbl = isCur ? "待掷" : "—";
        if (line) {
          var bCls = "arena-yao-bar " + (line.isYang ? "yang" : "yin") + (line.isMoving ? " moving" : "");
          barHtml = line.isYang
            ? '<div class="' + bCls + '"><span class="arena-yao-seg"></span></div>'
            : '<div class="' + bCls + '"><span class="arena-yao-seg"></span><span class="arena-yao-seg"></span></div>';
          mark = line.mark;
          lbl = line.label + " " + line.sum;
        }
        listHtml +=
          '<div class="' + itemCls + '">' +
          '<span class="arena-yao-pos">' + LINE_NAMES[j] + "</span>" +
          barHtml +
          '<span class="arena-yao-mark">' + mark + "</span>" +
          '<span class="arena-yao-label">' + lbl + "</span>" +
          "</div>";
      }
      el.yaoList.innerHTML = listHtml;
    }

    var done = count >= 6;
    if (el.resultBanner) {
      el.resultBanner.classList.toggle("hidden", !done);
      if (done) {
        el.resultBanner.textContent = "六爻已成！点击下方「展开卦盘推演」查看本互之三卦与高岛四维断语。";
      }
    }

    if (el.btnThrow) {
      el.btnThrow.classList.toggle("hidden", done);
      el.btnThrow.disabled = arenaState.isThrowing;
      if (!done) {
        el.btnThrow.textContent =
          method === "takashima" ? "抛掷 · 高岛略筮成卦" : "长按蓄力 · 掷" + LINE_NAMES[count];
      }
    }

    if (el.btnConfirm) {
      el.btnConfirm.classList.toggle("hidden", !done);
    }

    if (el.btnReset) {
      el.btnReset.classList.toggle("hidden", count === 0);
    }

    if (el.powerFill && !arenaState.charging) {
      el.powerFill.style.width = done ? "100%" : "0%";
    }
  }

  function startCharge() {
    if (!arenaState.isOpen || arenaState.isThrowing || arenaState.charging) return;
    if ((arenaState.context.lines || []).length >= 6) return;

    arenaState.charging = true;
    arenaState.chargePower = 0.2;
    arenaState.chargeDir = 1;
    var last = performance.now();

    function loop(now) {
      if (!arenaState.charging) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      arenaState.chargePower += arenaState.chargeDir * dt * 1.15;
      if (arenaState.chargePower >= 1) {
        arenaState.chargePower = 1;
        arenaState.chargeDir = -1;
      } else if (arenaState.chargePower <= 0.2) {
        arenaState.chargePower = 0.2;
        arenaState.chargeDir = 1;
      }
      if (el.powerFill) {
        el.powerFill.style.width = Math.round(arenaState.chargePower * 100) + "%";
      }
      arenaState.chargeRaf = requestAnimationFrame(loop);
    }

    arenaState.chargeRaf = requestAnimationFrame(loop);
  }

  function releaseThrow() {
    if (!arenaState.charging) return;
    arenaState.charging = false;
    if (arenaState.chargeRaf) {
      cancelAnimationFrame(arenaState.chargeRaf);
      arenaState.chargeRaf = null;
    }
    var power = arenaState.chargePower;
    triggerThrow(power);
  }

  function triggerThrow(power) {
    if (arenaState.isThrowing) return;
    var lines = arenaState.context.lines || [];
    if (lines.length >= 6) return;

    var method = arenaState.context.castMethod || "coins";
    arenaState.isThrowing = true;
    if (el.btnThrow) el.btnThrow.disabled = true;

    if (method === "takashima") {
      if (el.feedback) el.feedback.textContent = "开元通宝腾空旋落 · 略筮求单动爻…";
      var fullLines = LY.Takashima.takashimaDivinate();
      var showCoins = fullLines[5].coins;

      runPhysicsThrow(showCoins, power).then(function () {
        arenaState.isThrowing = false;
        arenaState.context.lines = fullLines;
        var mIdx = -1;
        for (var i = 0; i < fullLines.length; i++) {
          if (fullLines[i].isMoving) { mIdx = i; break; }
        }
        if (el.feedback) {
          el.feedback.innerHTML =
            "略筮成卦！单动落于 <strong>" + LINE_NAMES[mIdx] + "</strong>（" +
            fullLines[mIdx].label + " " + fullLines[mIdx].mark + "）";
        }
        if (callbacks.onTakashimaComplete) {
          callbacks.onTakashimaComplete(fullLines);
        }
        renderArenaUi();
      });
    } else {
      var lineIdx = lines.length;
      if (el.feedback) el.feedback.textContent = "掷出" + LINE_NAMES[lineIdx] + " · 三钱腾跃落盘…";
      var newLine = LY.Engine.tossCoins();

      runPhysicsThrow(newLine.coins, power).then(function () {
        arenaState.isThrowing = false;
        arenaState.context.lines = lines.concat([newLine]);
        var faceDesc = newLine.coins.map(function (c) { return c === 3 ? "開(3)" : "月(2)"; }).join(" + ");
        if (el.feedback) {
          el.feedback.innerHTML =
            "<strong>" + LINE_NAMES[lineIdx] + "</strong>：" + faceDesc + " = <strong>" +
            newLine.sum + " · " + newLine.label + (newLine.isMoving ? " " + newLine.mark : "") + "</strong>";
        }
        if (callbacks.onLineCast) {
          callbacks.onLineCast(newLine);
        }
        renderArenaUi();
      });
    }
  }

  function open(context) {
    sync(context);
    arenaState.isOpen = true;
    if (el.overlay) {
      el.overlay.classList.add("open");
    }
    if ((arenaState.context.lines || []).length < 6 && el.feedback) {
      el.feedback.textContent = "点击或长按按钮（或空格键）蓄力，抛掷三枚唐 · 开元通宝";
    }
  }

  function close() {
    arenaState.isOpen = false;
    arenaState.charging = false;
    if (arenaState.chargeRaf) {
      cancelAnimationFrame(arenaState.chargeRaf);
      arenaState.chargeRaf = null;
    }
    if (el.overlay) {
      el.overlay.classList.remove("open");
    }
  }

  function sync(context) {
    if (context) {
      arenaState.context = {
        question: context.question || "",
        lines: Array.isArray(context.lines) ? context.lines.slice() : [],
        castMethod: context.castMethod || "coins"
      };
    }
    renderArenaUi();
  }

  function bindEvents() {
    if (el.btnClose) {
      el.btnClose.addEventListener("click", close);
    }

    if (el.btnThrow) {
      el.btnThrow.addEventListener("pointerdown", function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        startCharge();
      });
      el.btnThrow.addEventListener("pointerup", releaseThrow);
      el.btnThrow.addEventListener("pointerleave", releaseThrow);
      el.btnThrow.addEventListener("pointercancel", releaseThrow);
    }

    if (el.btnReset) {
      el.btnReset.addEventListener("click", function () {
        if (arenaState.isThrowing) return;
        arenaState.context.lines = [];
        if (el.feedback) el.feedback.textContent = "已清盘，请重新抛掷三枚开元通宝";
        if (callbacks.onReset) callbacks.onReset();
        renderArenaUi();
      });
    }

    if (el.btnConfirm) {
      el.btnConfirm.addEventListener("click", function () {
        close();
        if (callbacks.onConfirm) callbacks.onConfirm();
      });
    }

    global.addEventListener("keydown", function (e) {
      if (!arenaState.isOpen) return;
      if (e.code === "Escape") {
        close();
        return;
      }
      if (e.code === "Space" && !e.repeat) {
        if ((arenaState.context.lines || []).length >= 6) {
          close();
          if (callbacks.onConfirm) callbacks.onConfirm();
          return;
        }
        e.preventDefault();
        startCharge();
      }
    });

    global.addEventListener("keyup", function (e) {
      if (!arenaState.isOpen) return;
      if (e.code === "Space") {
        e.preventDefault();
        releaseThrow();
      }
    });
  }

  function init(cbs) {
    callbacks = cbs || {};
    bindElements();
    buildBaguaRing();
    buildCoins3D();
    bindEvents();
    renderArenaUi();
  }

  LY.CoinArena = {
    init: init,
    open: open,
    close: close,
    sync: sync,
    renderMiniCoinSvg: renderMiniCoinSvg
  };
})(window);
