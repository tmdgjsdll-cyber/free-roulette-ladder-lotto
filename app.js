/* =========================================================
   랜덤픽 — 랜덤 룰렛·사다리타기·로또 6/45·제비뽑기/팀 나누기
   100% 브라우저 동작 (서버 전송 없음)
   ========================================================= */
(function () {
  'use strict';

  /* ================= 공통 유틸 ================= */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function t(key, vars) { return (window.RTTP_I18N ? window.RTTP_I18N.t(key, vars) : key); }
  function isEn() { return !!(window.RTTP_I18N && window.RTTP_I18N.lang === 'en'); }

  // 브라우저 보안 난수 (crypto.getRandomValues) 기반 0 이상 max 미만 정수
  function randInt(max) {
    if (max <= 1) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      var arr = new Uint32Array(1);
      var limit = Math.floor(0xFFFFFFFF / max) * max;
      var x;
      do { window.crypto.getRandomValues(arr); x = arr[0]; } while (x >= limit);
      return x % max;
    }
    return Math.floor(Math.random() * max);
  }

  // Fisher-Yates 무작위 셔플 (원본 유지)
  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(i + 1);
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function formatClock(ts) {
    var d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }
  function formatDateTime(ts) {
    var d = new Date(ts);
    return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2300);
  }

  function storageGet(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 시 조용히 무시 */ }
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return fallbackCopy(text); }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyTextWithToast(text, okMessage) {
    copyToClipboard(text).then(function (ok) {
      toast(ok ? okMessage : t('복사에 실패했습니다. 직접 선택해 복사해 주세요.'));
    });
  }

  function setupCanvas(canvas, ctx, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var tw = Math.round(w * dpr), th = Math.round(h * dpr);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  var PERSON_COLORS = ['#7c3aed', '#ec4899', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444', '#6366f1', '#14b8a6', '#d946ef', '#84cc16', '#f97316', '#0891b2'];
  function personColor(i) { return PERSON_COLORS[i % PERSON_COLORS.length]; }

  /* ================= 탭 전환 ================= */

  var TAB_NAMES = ['roulette', 'ladder', 'lotto', 'teams'];

  function activateTab(name, opts) {
    if (TAB_NAMES.indexOf(name) === -1) name = 'roulette';
    $$('.tool-tab').forEach(function (btn) {
      var on = btn.getAttribute('data-tab') === name;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.tool-panel').forEach(function (panel) {
      var on = panel.id === 'panel-' + name;
      panel.classList.toggle('active', on);
      panel.hidden = !on;
    });
    if (!opts || !opts.noHash) {
      try { window.history.replaceState(null, '', '#' + name); } catch (e) { /* 무시 */ }
    }
    if (name === 'roulette') drawWheel(roulette.rotation);
    if (name === 'ladder') renderLadder();
  }

  /* ================= ① 랜덤 돌림판 ================= */

  var WHEEL_SIZE = 480;
  var WHEEL_COLORS = ['#7c3aed', '#ec4899', '#f59e0b', '#06b6d4', '#10b981', '#ef4444', '#3b82f6', '#a855f7', '#14b8a6', '#f97316'];

  var ROULETTE_PRESETS = {
    lunch: {
      label: '점심 메뉴',
      items: ['김치찌개', '된장찌개', '비빔밥', '칼국수', '돈까스', '제육볶음', '초밥', '샐러드', '버거', '국밥']
    },
    dinner: {
      label: '회식 메뉴',
      items: ['삼겹살', '치킨', '족발', '곱창', '회', '고기집', '포차', '이자카야', '양꼬치', '해물찜']
    },
    snack: {
      label: '간식',
      items: ['붕어빵', '호떡', '아이스크림', '케이크', '과일', '커피', '떡볶이', '핫도그', '쿠키', '요거트']
    },
    penalty: {
      label: '벌칙',
      items: ['커피 쏘기', '노래 1절', '설거지', '청소하기', '안마 5분', '귀신폰', '드라이브', '점심 사기']
    },
    todo: {
      label: '오늘 할 일',
      items: ['산책하기', '독서 30분', '방 정리', '운동 20분', '일찍 자기', '물 2L 마시기', '휴식', '영화 보기']
    }
  };

  var ROULETTE_PRESET_ITEMS_EN = {
    lunch: ['Kimchi stew', 'Doenjang stew', 'Bibimbap', 'Kalguksu noodles', 'Pork cutlet', 'Spicy pork', 'Sushi', 'Salad', 'Burger', 'Gukbap'],
    dinner: ['Samgyeopsal', 'Fried chicken', 'Jokbal', 'Gopchang', 'Sashimi', 'BBQ restaurant', 'Pojangmacha', 'Izakaya', 'Lamb skewers', 'Braised seafood'],
    snack: ['Bungeoppang', 'Hotteok', 'Ice cream', 'Cake', 'Fruit', 'Coffee', 'Tteokbokki', 'Hot dog', 'Cookie', 'Yogurt'],
    penalty: ['Buy coffee', 'Sing a verse', 'Do the dishes', 'Clean up', '5-min massage', 'Dare call', 'Go for a drive', 'Buy lunch'],
    todo: ['Take a walk', 'Read 30 min', 'Tidy room', 'Work out 20 min', 'Sleep early', 'Drink 2L water', 'Rest', 'Watch a movie']
  };
  var ROULETTE_DEFAULT_KO = ['치킨', '피자', '김밥', '떡볶이', '돈까스', '라면', '초밥', '국밥'];
  var ROULETTE_DEFAULT_EN = ['Chicken', 'Pizza', 'Gimbap', 'Tteokbokki', 'Pork cutlet', 'Ramen', 'Sushi', 'Gukbap'];

  function defaultRouletteItems() {
    return (isEn() ? ROULETTE_DEFAULT_EN : ROULETTE_DEFAULT_KO).slice();
  }

  function presetItems(key) {
    if (isEn() && ROULETTE_PRESET_ITEMS_EN[key]) return ROULETTE_PRESET_ITEMS_EN[key].slice();
    return ROULETTE_PRESETS[key].items.slice();
  }

  var roulette = {
    items: defaultRouletteItems(),
    rotation: 0,
    spinning: false,
    history: []
  };

  var rouletteItemsEl, wheelCanvas, wctx;

  function truncateLabel(label, maxChars) {
    var chars = Array.from(String(label));
    if (chars.length <= maxChars) return label;
    return chars.slice(0, maxChars - 1).join('') + '…';
  }

  function drawWheel(rotation) {
    if (!wheelCanvas || !wctx) return;
    var ctx = wctx;
    var size = WHEEL_SIZE;
    var cx = size / 2, cy = size / 2;
    var r = size / 2 - 26;
    ctx.clearRect(0, 0, size, size);

    // 바깥 흰색 링 + 그림자
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(29, 22, 55, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fill();
    ctx.restore();

    var items = roulette.items;
    var n = items.length;

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#f1eefe';
      ctx.fill();
      ctx.fillStyle = '#8a84a3';
      ctx.font = '700 18px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('항목을 2개 이상 입력하세요'), cx, cy - 80);
      return;
    }

    var seg = (Math.PI * 2) / n;
    for (var i = 0; i < n; i++) {
      var start = rotation + i * seg;
      var end = start + seg;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 항목 이름 (바깥쪽을 향해 방사형으로)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + seg / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      var fontSize = n <= 6 ? 23 : n <= 10 ? 19 : n <= 16 ? 15 : 12.5;
      ctx.font = '800 ' + fontSize + 'px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      var maxChars = n <= 6 ? 8 : n <= 10 ? 8 : n <= 16 ? 7 : 6;
      ctx.fillText(truncateLabel(items[i], maxChars), r - 20, 0);
      ctx.restore();
    }

    // 가운데 허브
    ctx.beginPath();
    ctx.arc(cx, cy, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1d1637';
    ctx.stroke();
    ctx.fillStyle = '#1d1637';
    ctx.font = '800 19px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PICK', cx, cy);
  }

  function updateSpinEnabled() {
    var btn = $('#btnSpin');
    if (!btn || roulette.spinning) return;
    btn.disabled = roulette.items.length < 2;
    btn.textContent = t('🎯 돌리기');
  }

  function setSpinUi(spinning) {
    roulette.spinning = spinning;
    var btn = $('#btnSpin');
    btn.disabled = spinning || roulette.items.length < 2;
    btn.textContent = spinning ? t('돌아가는 중…') : t('🎯 돌리기');
    if (rouletteItemsEl) rouletteItemsEl.disabled = spinning;
    $$('.preset-btn').forEach(function (b) { b.disabled = spinning; });
    $('#btnClearRouletteHistory').disabled = spinning;
    wheelCanvas.setAttribute('aria-busy', spinning ? 'true' : 'false');
  }

  function renderRouletteHistory() {
    var list = $('#rouletteHistory');
    list.innerHTML = '';
    if (!roulette.history.length) {
      var empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = t('아직 당첨 기록이 없습니다. 돌림판을 돌려 보세요!');
      list.appendChild(empty);
      return;
    }
    roulette.history.forEach(function (entry) {
      var li = document.createElement('li');
      var name = document.createElement('span');
      name.className = 'history-item';
      name.textContent = entry.item;
      var time = document.createElement('span');
      time.className = 'history-time';
      time.textContent = formatClock(entry.time);
      li.appendChild(name);
      li.appendChild(time);
      list.appendChild(li);
    });
  }

  function saveRoulette() {
    storageSet('randpick:roulette', { items: roulette.items, history: roulette.history });
  }

  function loadRoulette() {
    var data = storageGet('randpick:roulette');
    if (!data) return;
    if (Array.isArray(data.items) && data.items.length >= 2) {
      roulette.items = data.items.slice(0, 24).map(function (s) { return String(s); }).filter(function (s) { return s.length > 0; });
    }
    if (Array.isArray(data.history)) {
      roulette.history = data.history.filter(function (h) {
        return h && typeof h.item === 'string' && isFinite(h.time);
      }).slice(0, 50);
    }
  }

  function spinRoulette() {
    if (roulette.spinning) return;
    var items = roulette.items;
    if (items.length < 2) {
      toast(t('항목을 2개 이상 입력해 주세요.'));
      return;
    }
    var n = items.length;
    var seg = (Math.PI * 2) / n;
    var winner = randInt(n);
    var pointer = -Math.PI / 2; // 12시 방향 포인터
    var jitter = 0.18 + (randInt(10000) / 10000) * 0.64; // 칸 가운데 64% 안에서 멈춤
    var desiredLocal = (winner + jitter) * seg;
    var finalBase = pointer - desiredLocal;
    var turns = 6 + randInt(3); // 6~8바퀴
    var startRot = roulette.rotation;
    var k = Math.ceil((startRot + turns * Math.PI * 2 - finalBase) / (Math.PI * 2));
    var finalRot = finalBase + k * Math.PI * 2;

    var resultEl = $('#rouletteResult');
    resultEl.textContent = t('돌림판이 돌아가는 중…');
    resultEl.classList.remove('is-win');
    setSpinUi(true);

    var duration = 4200;
    var startTime = null;

    function frame(now) {
      if (startTime === null) startTime = now;
      var t = Math.min(1, (now - startTime) / duration);
      var ease = 1 - Math.pow(1 - t, 3); // 부드러운 감속 (ease-out cubic)
      roulette.rotation = startRot + (finalRot - startRot) * ease;
      drawWheel(roulette.rotation);
      if (t < 1) {
        window.requestAnimationFrame(frame);
        return;
      }
      roulette.rotation = finalRot % (Math.PI * 2);
      drawWheel(roulette.rotation);
      setSpinUi(false);
      var item = items[winner];
      resultEl.textContent = '🎉 ' + item;
      resultEl.classList.add('is-win');
      roulette.history.unshift({ item: item, time: Date.now() });
      if (roulette.history.length > 50) roulette.history.length = 50;
      renderRouletteHistory();
      saveRoulette();
    }
    window.requestAnimationFrame(frame);
  }

  function initRoulette() {
    rouletteItemsEl = $('#rouletteItems');
    wheelCanvas = $('#wheelCanvas');
    wctx = wheelCanvas.getContext('2d');

    loadRoulette();
    rouletteItemsEl.value = roulette.items.join('\n');
    setupCanvas(wheelCanvas, wctx, WHEEL_SIZE, WHEEL_SIZE);
    drawWheel(roulette.rotation);
    renderRouletteHistory();
    updateSpinEnabled();

    rouletteItemsEl.addEventListener('input', function () {
      var lines = rouletteItemsEl.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      var warn = $('#rouletteWarn');
      if (lines.length > 24) {
        warn.hidden = false;
        warn.textContent = t('항목은 최대 24개까지 사용할 수 있습니다. 앞의 24개만 돌림판에 표시됩니다.');
        lines = lines.slice(0, 24);
      } else if (lines.length < 2) {
        warn.hidden = false;
        warn.textContent = t('돌림판을 돌리려면 항목을 2개 이상 입력해 주세요.');
      } else {
        warn.hidden = true;
        warn.textContent = '';
      }
      roulette.items = lines;
      drawWheel(roulette.rotation);
      updateSpinEnabled();
      saveRoulette();
    });

    $$('.preset-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (roulette.spinning) return;
        var presetKey = btn.getAttribute('data-preset');
        var preset = ROULETTE_PRESETS[presetKey];
        if (!preset) return;
        roulette.items = presetItems(presetKey);
        rouletteItemsEl.value = roulette.items.join('\n');
        var warn = $('#rouletteWarn');
        warn.hidden = true;
        warn.textContent = '';
        drawWheel(roulette.rotation);
        updateSpinEnabled();
        saveRoulette();
        toast(t('「{label}」 프리셋을 넣었습니다.', { label: t(preset.label) }));
      });
    });

    $('#btnSpin').addEventListener('click', spinRoulette);
    wheelCanvas.addEventListener('click', spinRoulette);

    $('#btnClearRouletteHistory').addEventListener('click', function () {
      if (roulette.spinning) return;
      if (!roulette.history.length) { toast(t('지울 당첨 이력이 없습니다.')); return; }
      roulette.history = [];
      renderRouletteHistory();
      saveRoulette();
      toast(t('당첨 이력을 지웠습니다.'));
    });
  }

  /* ================= ② 사다리타기 ================= */

  var ladderCanvas, lctx;
  function playerDefault(i) { return t('참가자 {n}', { n: i + 1 }); }
  function resultDefault(i) { return t('결과 {n}', { n: i + 1 }); }
  function isDefaultLabel(v, i) {
    return v === ('참가자 ' + (i + 1)) || v === ('결과 ' + (i + 1)) || v === ('Player ' + (i + 1)) || v === ('Result ' + (i + 1));
  }

  var ladder = {
    count: 4,
    names: [playerDefault(0), playerDefault(1), playerDefault(2), playerDefault(3)],
    results: [resultDefault(0), resultDefault(1), resultDefault(2), resultDefault(3)],
    rows: 0,
    rungs: [],
    revealed: {},
    animating: false
  };

  function displayName(i) {
    var v = (ladder.names[i] || '').trim();
    return v || playerDefault(i);
  }
  function displayResult(i) {
    var v = (ladder.results[i] || '').trim();
    return v || resultDefault(i);
  }

  function computeMapping(rungs, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var col = i;
      for (var r = 0; r < rungs.length; r++) {
        var row = rungs[r];
        if (row.indexOf(col) !== -1) col += 1;
        else if (col > 0 && row.indexOf(col - 1) !== -1) col -= 1;
      }
      out.push(col);
    }
    return out;
  }

  function ladderLayout() {
    var n = ladder.count;
    var width = 660;
    var padX = 56;
    var padTop = 46;
    var padBottom = 46;
    var rowH = 38;
    var height = padTop + ladder.rows * rowH + padBottom;
    return {
      width: width,
      height: height,
      padX: padX,
      padTop: padTop,
      padBottom: padBottom,
      rowH: rowH,
      colX: function (c) { return padX + (width - 2 * padX) * (n <= 1 ? 0.5 : c / (n - 1)); },
      topY: padTop,
      bottomY: padTop + ladder.rows * rowH
    };
  }

  function computePathPoints(personIdx, lay) {
    var col = personIdx;
    var pts = [[lay.colX(col), lay.topY]];
    for (var r = 0; r < ladder.rows; r++) {
      var yMid = lay.topY + (r + 0.5) * lay.rowH;
      pts.push([lay.colX(col), yMid]);
      var row = ladder.rungs[r];
      if (row.indexOf(col) !== -1) {
        col += 1;
        pts.push([lay.colX(col), yMid]);
      } else if (col > 0 && row.indexOf(col - 1) !== -1) {
        col -= 1;
        pts.push([lay.colX(col), yMid]);
      }
    }
    pts.push([lay.colX(col), lay.bottomY]);
    return { pts: pts, endCol: col };
  }

  function drawPartialPath(ctx, pts, progress, color, lineWidth, alpha) {
    if (!pts || pts.length < 2) return;
    var segLens = [], total = 0;
    for (var i = 1; i < pts.length; i++) {
      var len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      segLens.push(len);
      total += len;
    }
    var target = total * Math.max(0, Math.min(1, progress));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    var acc = 0;
    for (var j = 0; j < segLens.length; j++) {
      if (target >= acc + segLens[j]) {
        ctx.lineTo(pts[j + 1][0], pts[j + 1][1]);
        acc += segLens[j];
      } else {
        var t = segLens[j] > 0 ? (target - acc) / segLens[j] : 0;
        var x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t;
        var y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, Math.max(5, lineWidth * 0.9), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function fitText(ctx, text, maxWidth) {
    text = String(text);
    if (ctx.measureText(text).width <= maxWidth) return text;
    var chars = Array.from(text);
    while (chars.length > 1) {
      chars.pop();
      var candidate = chars.join('') + '…';
      if (ctx.measureText(candidate).width <= maxWidth) return candidate;
    }
    return chars.join('') + '…';
  }

  function renderLadder(activeTraces) {
    if (!ladderCanvas || !lctx || !ladder.rows) return;
    var ctx = lctx;
    var lay = ladderLayout();
    setupCanvas(ladderCanvas, ctx, lay.width, lay.height);
    ctx.clearRect(0, 0, lay.width, lay.height);

    // 세로줄
    ctx.strokeStyle = '#b9aede';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (var c = 0; c < ladder.count; c++) {
      var x = lay.colX(c);
      ctx.beginPath();
      ctx.moveTo(x, lay.topY);
      ctx.lineTo(x, lay.bottomY);
      ctx.stroke();
    }

    // 가로선 (사다리 발판)
    ctx.strokeStyle = '#4f3f8a';
    ctx.lineWidth = 5;
    for (var r = 0; r < ladder.rows; r++) {
      var yMid = lay.topY + (r + 0.5) * lay.rowH;
      ladder.rungs[r].forEach(function (col) {
        ctx.beginPath();
        ctx.moveTo(lay.colX(col), yMid);
        ctx.lineTo(lay.colX(col + 1), yMid);
        ctx.stroke();
      });
    }

    // 이미 나온 결과 경로 (옅게)
    Object.keys(ladder.revealed).forEach(function (key) {
      var idx = Number(key);
      var pts = computePathPoints(idx, lay).pts;
      drawPartialPath(ctx, pts, 1, personColor(idx), 4.5, 0.55);
    });

    // 애니메이션 중인 경로
    if (activeTraces) {
      activeTraces.forEach(function (tr) {
        if (tr.progress <= 0) return;
        var pts = computePathPoints(tr.person, lay).pts;
        drawPartialPath(ctx, pts, tr.progress, personColor(tr.person), 6.5, 1);
      });
    }

    // 이름 / 결과 라벨
    var n = ladder.count;
    var spacing = n > 1 ? (lay.width - 2 * lay.padX) / (n - 1) : (lay.width - 2 * lay.padX);
    var maxLabelW = Math.max(34, spacing - 4);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < n; i++) {
      ctx.font = '800 13px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      ctx.fillStyle = personColor(i);
      ctx.fillText(fitText(ctx, displayName(i), maxLabelW), lay.colX(i), 22);
      ctx.font = '700 13px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
      ctx.fillStyle = '#3a2b66';
      ctx.fillText(fitText(ctx, displayResult(i), maxLabelW), lay.colX(i), lay.bottomY + 24);
    }
  }

  function renderLadderResults() {
    var list = $('#ladderResultList');
    list.innerHTML = '';
    var keys = Object.keys(ladder.revealed).map(Number).sort(function (a, b) { return a - b; });
    if (!keys.length) {
      var empty = document.createElement('li');
      empty.className = 'result-empty';
      empty.textContent = t('‘한 명씩 실행’ 또는 ‘전체 결과 실행’을 누르면 참가자별 결과가 표시됩니다.');
      list.appendChild(empty);
      return;
    }
    var mapping = computeMapping(ladder.rungs, ladder.count);
    keys.forEach(function (personIdx) {
      var endCol = mapping[personIdx];
      var li = document.createElement('li');
      li.setAttribute('data-person', String(personIdx));
      li.setAttribute('data-result', String(endCol));
      var dot = document.createElement('span');
      dot.className = 'lr-dot';
      dot.style.background = personColor(personIdx);
      var name = document.createElement('span');
      name.textContent = displayName(personIdx);
      var arrow = document.createElement('span');
      arrow.className = 'lr-arrow';
      arrow.textContent = '→';
      var res = document.createElement('span');
      res.className = 'lr-result';
      res.textContent = displayResult(endCol);
      li.appendChild(dot);
      li.appendChild(name);
      li.appendChild(arrow);
      li.appendChild(res);
      list.appendChild(li);
    });
    if (keys.length === ladder.count) {
      var all = document.createElement('li');
      all.className = 'result-empty';
      all.style.borderStyle = 'solid';
      all.style.borderColor = '#b5e6d6';
      all.style.background = '#e3f7f0';
      all.style.color = '#0b6f54';
      all.style.fontWeight = '700';
      all.textContent = t('모든 참가자의 결과가 나왔습니다.');
      list.appendChild(all);
    }
  }

  function setLadderBusy(busy) {
    ladder.animating = busy;
    ['btnLadderNew', 'btnLadderOne', 'btnLadderAll', 'ladderMinus', 'ladderPlus'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.disabled = busy;
    });
    var sel = $('#ladderPerson');
    if (sel) sel.disabled = busy;
    ladderCanvas.setAttribute('aria-busy', busy ? 'true' : 'false');
  }

  function generateLadder() {
    var n = ladder.count;
    var rows = Math.max(7, n + 3);
    var rungs = [];
    var attempts = 0;
    do {
      rungs = [];
      for (var r = 0; r < rows; r++) {
        var row = [];
        var c = 0;
        while (c < n - 1) {
          if (randInt(100) < 32) { row.push(c); c += 2; }
          else { c += 1; }
        }
        rungs.push(row);
      }
      var total = 0;
      rungs.forEach(function (rw) { total += rw.length; });
      if (total === 0) rungs[Math.floor(rows / 2)] = [randInt(n - 1)];
      var map = computeMapping(rungs, n);
      var identity = map.every(function (v, i) { return v === i; });
      attempts++;
      if (!identity) break;
    } while (attempts < 10);

    ladder.rungs = rungs;
    ladder.rows = rows;
    ladder.revealed = {};
    ladder.animating = false;
    setLadderBusy(false);
    renderLadder();
    renderLadderResults();
  }

  function updateLadderInfo() {
    $('#ladderCount').textContent = t('{n}명', { n: ladder.count });
    $('#ladderInfoTag').textContent = t('{n}명 · 자동 생성', { n: ladder.count });
  }

  function renderLadderInputs() {
    var namesBox = $('#ladderNames');
    var resultsBox = $('#ladderResultsInputs');
    namesBox.innerHTML = '';
    resultsBox.innerHTML = '';
    for (var i = 0; i < ladder.count; i++) {
      (function (idx) {
        var ni = document.createElement('input');
        ni.type = 'text';
        ni.id = 'ladderName' + idx;
        ni.value = ladder.names[idx] || '';
        ni.placeholder = t('참가자 {n}', { n: idx + 1 });
        ni.setAttribute('aria-label', t('참가자 {n} 이름', { n: idx + 1 }));
        ni.addEventListener('input', function () {
          ladder.names[idx] = ni.value;
          var opt = $('#ladderPerson').querySelector('option[value="' + idx + '"]');
          if (opt) opt.textContent = displayName(idx);
          renderLadder();
          renderLadderResults();
        });
        namesBox.appendChild(ni);

        var ri = document.createElement('input');
        ri.type = 'text';
        ri.id = 'ladderResultLabel' + idx;
        ri.value = ladder.results[idx] || '';
        ri.placeholder = t('결과 {n}', { n: idx + 1 });
        ri.setAttribute('aria-label', t('결과 {n} 이름', { n: idx + 1 }));
        ri.addEventListener('input', function () {
          ladder.results[idx] = ri.value;
          renderLadder();
          renderLadderResults();
        });
        resultsBox.appendChild(ri);
      })(i);
    }
    var sel = $('#ladderPerson');
    var prev = sel.value;
    sel.innerHTML = '';
    for (var j = 0; j < ladder.count; j++) {
      var opt = document.createElement('option');
      opt.value = String(j);
      opt.textContent = displayName(j);
      sel.appendChild(opt);
    }
    if (prev && Number(prev) < ladder.count) sel.value = prev;
    updateLadderInfo();
  }

  function setLadderCount(n) {
    n = Math.max(2, Math.min(12, n));
    if (n === ladder.count) return;
    var oldCount = ladder.count;
    if (n > oldCount) {
      for (var i = oldCount; i < n; i++) {
        ladder.names[i] = playerDefault(i);
        ladder.results[i] = resultDefault(i);
      }
    } else {
      ladder.names.length = n;
      ladder.results.length = n;
    }
    ladder.count = n;
    renderLadderInputs();
    generateLadder();
  }

  function runLadderSingle(personIdx) {
    if (ladder.animating) return;
    setLadderBusy(true);
    var lay = ladderLayout();
    var duration = 1400;
    var startTime = null;
    function frame(now) {
      if (startTime === null) startTime = now;
      var t = Math.min(1, (now - startTime) / duration);
      var ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      renderLadder([{ person: personIdx, progress: ease }]);
      if (t < 1) {
        window.requestAnimationFrame(frame);
        return;
      }
      ladder.revealed[personIdx] = true;
      setLadderBusy(false);
      renderLadder();
      renderLadderResults();
    }
    window.requestAnimationFrame(frame);
  }

  function runLadderAll() {
    if (ladder.animating) return;
    setLadderBusy(true);
    var lay = ladderLayout();
    var n = ladder.count;
    var duration = 1500;
    var stagger = 90;
    var startTime = null;
    function frame(now) {
      if (startTime === null) startTime = now;
      var traces = [];
      var allDone = true;
      for (var i = 0; i < n; i++) {
        var local = (now - startTime - i * stagger) / duration;
        if (local < 0) { traces.push({ person: i, progress: 0 }); allDone = false; continue; }
        var prog = Math.min(1, local);
        if (prog < 1) allDone = false;
        traces.push({ person: i, progress: 1 - Math.pow(1 - prog, 3) });
      }
      renderLadder(traces);
      if (!allDone) {
        window.requestAnimationFrame(frame);
        return;
      }
      for (var j = 0; j < n; j++) ladder.revealed[j] = true;
      setLadderBusy(false);
      renderLadder();
      renderLadderResults();
      toast(t('전체 결과가 나왔습니다.'));
    }
    window.requestAnimationFrame(frame);
  }

  function initLadder() {
    ladderCanvas = $('#ladderCanvas');
    lctx = ladderCanvas.getContext('2d');

    renderLadderInputs();
    generateLadder();

    $('#ladderMinus').addEventListener('click', function () { setLadderCount(ladder.count - 1); });
    $('#ladderPlus').addEventListener('click', function () { setLadderCount(ladder.count + 1); });
    $('#btnLadderNew').addEventListener('click', function () {
      if (ladder.animating) return;
      generateLadder();
      toast(t('사다리 가로선을 새로 만들었습니다.'));
    });
    $('#btnLadderOne').addEventListener('click', function () {
      if (ladder.animating) return;
      var idx = parseInt($('#ladderPerson').value, 10);
      if (!isFinite(idx) || idx < 0 || idx >= ladder.count) idx = 0;
      runLadderSingle(idx);
    });
    $('#btnLadderAll').addEventListener('click', function () {
      if (ladder.animating) return;
      runLadderAll();
    });
  }

  /* ================= ③ 로또 6/45 ================= */

  var lotto = {
    count: 5,
    mode: 'fixed',
    fixed: [],
    excluded: [],
    last: null,
    history: []
  };
  var numButtons = [];

  function ballClass(n) {
    if (n <= 10) return 'c1';
    if (n <= 20) return 'c2';
    if (n <= 30) return 'c3';
    if (n <= 40) return 'c4';
    return 'c5';
  }
  function inArr(arr, n) { return arr.indexOf(n) !== -1; }
  function removeFromArr(arr, n) {
    var i = arr.indexOf(n);
    if (i !== -1) arr.splice(i, 1);
  }

  function initLottoGrid() {
    var grid = $('#numGrid');
    grid.innerHTML = '';
    numButtons = [];
    for (var n = 1; n <= 45; n++) {
      (function (num) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'num-btn ' + ballClass(num);
        b.setAttribute('data-n', String(num));
        b.textContent = String(num);
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', t('{n}번', { n: num }));
        b.addEventListener('click', function () { toggleLottoNumber(num); });
        grid.appendChild(b);
        numButtons[num] = b;
      })(n);
    }
  }

  function renderChipSet(container, arr, kind, emptyText) {
    container.innerHTML = '';
    if (!arr.length) {
      var sp = document.createElement('span');
      sp.className = 'chips-empty';
      sp.textContent = emptyText;
      container.appendChild(sp);
      return;
    }
    arr.forEach(function (n) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip chip-' + kind;
      chip.setAttribute('data-n', String(n));
      chip.setAttribute('aria-label', kind === 'fixed' ? t('고정수 {n} 제거', { n: n }) : t('제외수 {n} 제거', { n: n }));
      chip.textContent = n + ' ×';
      chip.addEventListener('click', function () {
        removeFromArr(kind === 'fixed' ? lotto.fixed : lotto.excluded, n);
        updateLottoUi();
      });
      container.appendChild(chip);
    });
  }

  function updateLottoUi() {
    for (var n = 1; n <= 45; n++) {
      var b = numButtons[n];
      if (!b) continue;
      var inF = inArr(lotto.fixed, n);
      var inE = inArr(lotto.excluded, n);
      b.classList.toggle('in-fixed', inF);
      b.classList.toggle('in-excluded', inE);
      b.setAttribute('aria-pressed', (inF || inE) ? 'true' : 'false');
      b.setAttribute('aria-label', inF ? t('{n}번 (고정수)', { n: n }) : inE ? t('{n}번 (제외수)', { n: n }) : t('{n}번', { n: n }));
    }
    renderChipSet($('#fixedChips'), lotto.fixed, 'fixed', t('선택 없음'));
    renderChipSet($('#excludedChips'), lotto.excluded, 'excluded', t('선택 없음'));
    $$('#lottoCountSeg button').forEach(function (b) {
      var on = Number(b.getAttribute('data-count')) === lotto.count;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('#lottoModeSeg button').forEach(function (b) {
      var on = b.getAttribute('data-mode') === lotto.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function toggleLottoNumber(num) {
    if (lotto.mode === 'fixed') {
      if (inArr(lotto.fixed, num)) {
        removeFromArr(lotto.fixed, num);
      } else {
        if (lotto.fixed.length >= 5) { toast(t('고정수는 최대 5개까지 선택할 수 있습니다.')); return; }
        removeFromArr(lotto.excluded, num);
        lotto.fixed.push(num);
        lotto.fixed.sort(function (a, b) { return a - b; });
      }
    } else {
      if (inArr(lotto.excluded, num)) {
        removeFromArr(lotto.excluded, num);
      } else {
        if (lotto.excluded.length >= 39) { toast(t('제외수는 최대 39개까지 선택할 수 있습니다.')); return; }
        removeFromArr(lotto.fixed, num);
        lotto.excluded.push(num);
        lotto.excluded.sort(function (a, b) { return a - b; });
      }
    }
    updateLottoUi();
  }

  function makeBall(n, extraClass) {
    var s = document.createElement('span');
    s.className = 'ball ' + ballClass(n) + (extraClass ? ' ' + extraClass : '');
    s.textContent = String(n);
    return s;
  }

  function gamesToText(games) {
    return games.map(function (g, i) { return t('{n}게임 {nums}', { n: i + 1, nums: g.join(' ') }); }).join('\n');
  }

  function generateLotto() {
    var fixed = lotto.fixed.slice();
    var excluded = lotto.excluded.slice();
    var need = 6 - fixed.length;
    var pool = [];
    for (var n = 1; n <= 45; n++) {
      if (!inArr(fixed, n) && !inArr(excluded, n)) pool.push(n);
    }
    if (pool.length < need || need < 1) {
      toast(t('선택한 번호가 너무 많아 6개를 만들 수 없습니다.'));
      return;
    }
    var games = [];
    for (var g = 0; g < lotto.count; g++) {
      var picked = shuffle(pool).slice(0, need);
      var six = fixed.concat(picked).sort(function (a, b) { return a - b; });
      games.push(six);
    }
    lotto.last = games;
    lotto.history.unshift({
      time: Date.now(),
      games: games,
      fixed: fixed,
      excluded: excluded
    });
    if (lotto.history.length > 30) lotto.history.length = 30;
    storageSet('randpick:lotto:history', lotto.history);
    renderLottoResults();
    renderLottoHistory();
    toast(t('{n}게임 번호를 생성했습니다.', { n: lotto.count }));
  }

  function renderLottoResults() {
    var box = $('#lottoResults');
    box.innerHTML = '';
    if (!lotto.last || !lotto.last.length) {
      var p = document.createElement('p');
      p.className = 'result-empty';
      p.textContent = t('번호 생성 버튼을 누르면 1~5게임 번호가 여기에 표시됩니다.');
      box.appendChild(p);
      return;
    }
    lotto.last.forEach(function (g, i) {
      var row = document.createElement('div');
      row.className = 'game-row';
      row.setAttribute('data-game', String(i + 1));
      row.setAttribute('data-numbers', g.join(','));
      var label = document.createElement('span');
      label.className = 'game-label';
      label.textContent = t('{n}게임', { n: i + 1 });
      var balls = document.createElement('div');
      balls.className = 'balls';
      g.forEach(function (n) {
        balls.appendChild(makeBall(n, inArr(lotto.fixed, n) ? 'ball-fixed' : ''));
      });
      row.appendChild(label);
      row.appendChild(balls);
      box.appendChild(row);
    });
  }

  function renderLottoHistory() {
    var box = $('#lottoHistory');
    box.innerHTML = '';
    if (!lotto.history.length) {
      var p = document.createElement('p');
      p.className = 'history-empty';
      p.textContent = t('아직 생성 기록이 없습니다. 번호를 생성하면 여기에 저장됩니다.');
      box.appendChild(p);
      return;
    }
    lotto.history.forEach(function (entry) {
      var wrap = document.createElement('div');
      wrap.className = 'history-entry';
      var head = document.createElement('div');
      head.className = 'history-entry-head';
      var time = document.createElement('span');
      time.className = 'history-entry-time';
      time.textContent = formatDateTime(entry.time) + ' · ' + t('{n}게임', { n: entry.games.length });
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-sm';
      copyBtn.textContent = t('📋 복사');
      copyBtn.addEventListener('click', function () {
        copyTextWithToast(gamesToText(entry.games), t('{n}게임 번호를 복사했습니다.', { n: entry.games.length }));
      });
      head.appendChild(time);
      head.appendChild(copyBtn);
      wrap.appendChild(head);

      var gamesBox = document.createElement('div');
      gamesBox.className = 'history-entry-games';
      entry.games.forEach(function (g, gi) {
        var gr = document.createElement('div');
        gr.className = 'history-entry-game';
        var gl = document.createElement('span');
        gl.className = 'gl';
        gl.textContent = t('{n}게임', { n: gi + 1 });
        gr.appendChild(gl);
        g.forEach(function (n) { gr.appendChild(makeBall(n, 'ball-sm')); });
        gamesBox.appendChild(gr);
      });
      wrap.appendChild(gamesBox);
      box.appendChild(wrap);
    });
  }

  function loadLottoHistory() {
    var data = storageGet('randpick:lotto:history');
    if (!Array.isArray(data)) return;
    lotto.history = data.filter(function (entry) {
      return entry && Array.isArray(entry.games) && entry.games.every(function (g) {
        return Array.isArray(g) && g.length === 6;
      });
    }).slice(0, 30);
  }

  function initLotto() {
    initLottoGrid();
    loadLottoHistory();

    $$('#lottoCountSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = Number(b.getAttribute('data-count'));
        if (c >= 1 && c <= 5) { lotto.count = c; updateLottoUi(); }
      });
    });
    $$('#lottoModeSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mode');
        if (m === 'fixed' || m === 'excluded') { lotto.mode = m; updateLottoUi(); }
      });
    });

    $('#btnLottoGen').addEventListener('click', generateLotto);
    $('#btnLottoCopy').addEventListener('click', function () {
      if (!lotto.last || !lotto.last.length) { toast(t('먼저 번호를 생성해 주세요.')); return; }
      copyTextWithToast(gamesToText(lotto.last), t('{n}게임 번호를 복사했습니다.', { n: lotto.last.length }));
    });
    $('#btnLottoReset').addEventListener('click', function () {
      lotto.fixed = [];
      lotto.excluded = [];
      updateLottoUi();
      toast(t('고정수·제외수 선택을 초기화했습니다.'));
    });
    $('#btnLottoClearHistory').addEventListener('click', function () {
      if (!lotto.history.length) { toast(t('지울 생성 기록이 없습니다.')); return; }
      lotto.history = [];
      storageSet('randpick:lotto:history', lotto.history);
      renderLottoHistory();
      toast(t('로또 생성 기록을 지웠습니다.'));
    });

    updateLottoUi();
    renderLottoResults();
    renderLottoHistory();
  }

  /* ================= ④ 제비뽑기 / 팀 나누기 ================= */

  var teamState = { mode: 'team', last: null };

  function parseTeamNames() {
    return $('#teamNames').value.split(/[\n,]+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 0; });
  }

  function updateTeamInfo() {
    var names = parseTeamNames();
    $('#teamParseInfo').textContent = t('참가자 {n}명', { n: names.length });
    var countInput = $('#teamCount');
    var maxTeams = Math.min(10, Math.max(2, names.length));
    countInput.max = String(maxTeams);
    var v = parseInt(countInput.value, 10);
    if (!isFinite(v)) v = 3;
    v = Math.max(2, Math.min(maxTeams, v));
    countInput.value = String(v);
  }

  function setTeamMode(mode) {
    teamState.mode = mode === 'draw' ? 'draw' : 'team';
    $$('#teamModeSeg button').forEach(function (b) {
      var on = b.getAttribute('data-mode') === teamState.mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $('#teamCountWrap').hidden = teamState.mode !== 'team';
    $('#btnTeamRun').textContent = teamState.mode === 'team' ? t('🎁 팀 나누기') : t('🎏 순서 뽑기');
    teamState.last = null;
    renderTeamsResult();
  }

  function renderTeamsResult() {
    var box = $('#teamResult');
    box.innerHTML = '';
    var last = teamState.last;
    if (!last) {
      var p = document.createElement('p');
      p.className = 'result-empty';
      p.textContent = teamState.mode === 'team'
        ? t('참가자를 입력하고 [팀 나누기]를 누르면 무작위로 팀이 나뉩니다.')
        : t('참가자를 입력하고 [순서 뽑기]를 누르면 제비뽑기 순서가 여기에 표시됩니다.');
      box.appendChild(p);
      return;
    }
    if (last.mode === 'draw') {
      var ol = document.createElement('ol');
      ol.className = 'order-list';
      ol.setAttribute('data-count', String(last.order.length));
      last.order.forEach(function (name, i) {
        var li = document.createElement('li');
        li.setAttribute('data-name', name);
        var no = document.createElement('span');
        no.className = 'order-no';
        no.textContent = String(i + 1);
        var nm = document.createElement('span');
        nm.textContent = name;
        li.appendChild(no);
        li.appendChild(nm);
        ol.appendChild(li);
      });
      box.appendChild(ol);
      return;
    }
    var grid = document.createElement('div');
    grid.className = 'team-grid';
    grid.setAttribute('data-team-count', String(last.teams.length));
    last.teams.forEach(function (team) {
      var card = document.createElement('div');
      card.className = 'team-card';
      card.setAttribute('data-team', team.name);
      card.setAttribute('data-size', String(team.members.length));
      var head = document.createElement('div');
      head.className = 'team-card-head';
      var nm = document.createElement('span');
      nm.className = 'team-name';
      nm.textContent = team.name;
      var sz = document.createElement('span');
      sz.className = 'team-size';
      sz.textContent = t('{n}명', { n: team.members.length });
      head.appendChild(nm);
      head.appendChild(sz);
      var members = document.createElement('div');
      members.className = 'team-members';
      team.members.forEach(function (m) {
        var chip = document.createElement('span');
        chip.className = 'member-chip';
        chip.textContent = m;
        members.appendChild(chip);
      });
      card.appendChild(head);
      card.appendChild(members);
      grid.appendChild(card);
    });
    box.appendChild(grid);
  }

  function runTeams() {
    var names = parseTeamNames();
    if (names.length < 2) {
      toast(t('참가자를 2명 이상 입력해 주세요.'));
      return;
    }
    if (teamState.mode === 'draw') {
      teamState.last = { mode: 'draw', order: shuffle(names), at: Date.now() };
      renderTeamsResult();
      toast(t('제비뽑기 순서를 뽑았습니다.'));
      return;
    }
    var countInput = $('#teamCount');
    var k = parseInt(countInput.value, 10);
    var maxTeams = Math.min(10, names.length);
    if (!isFinite(k)) k = 2;
    k = Math.max(2, Math.min(maxTeams, k));
    countInput.value = String(k);
    var shuffled = shuffle(names);
    var groups = [];
    for (var i = 0; i < k; i++) groups.push([]);
    shuffled.forEach(function (name, idx) { groups[idx % k].push(name); });
    teamState.last = {
      mode: 'team',
      teams: groups.map(function (members, i) { return { name: t('{n}팀', { n: i + 1 }), members: members }; }),
      at: Date.now()
    };
    renderTeamsResult();
    toast(t('{n}명을 {k}개 팀으로 나눴습니다.', { n: names.length, k: k }));
  }

  function copyTeamsResult() {
    var last = teamState.last;
    if (!last) { toast(t('먼저 팀을 나누거나 순서를 뽑아 주세요.')); return; }
    var text;
    if (last.mode === 'draw') {
      text = last.order.map(function (name, i) { return (i + 1) + '. ' + name; }).join('\n');
    } else {
      text = last.teams.map(function (tm) {
        return window.RTTP_I18N.t('{name} ({n}명): {members}', { name: tm.name, n: tm.members.length, members: tm.members.join(', ') });
      }).join('\n');
    }
    copyTextWithToast(text, t('결과를 복사했습니다.'));
  }

  function initTeams() {
    $('#teamNames').addEventListener('input', updateTeamInfo);
    $('#teamCount').addEventListener('change', updateTeamInfo);
    $('#teamMinus').addEventListener('click', function () {
      var v = parseInt($('#teamCount').value, 10) || 2;
      $('#teamCount').value = String(Math.max(2, v - 1));
      updateTeamInfo();
    });
    $('#teamPlus').addEventListener('click', function () {
      var v = parseInt($('#teamCount').value, 10) || 2;
      $('#teamCount').value = String(Math.min(10, v + 1));
      updateTeamInfo();
    });
    $$('#teamModeSeg button').forEach(function (b) {
      b.addEventListener('click', function () { setTeamMode(b.getAttribute('data-mode')); });
    });
    $('#btnTeamRun').addEventListener('click', runTeams);
    $('#btnTeamCopy').addEventListener('click', copyTeamsResult);
    updateTeamInfo();
    renderTeamsResult();
  }

  /* ================= 초기화 ================= */

  function initTabs() {
    $$('.tool-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-tab'));
      });
    });
    $$('.feature-card[data-goto]').forEach(function (card) {
      card.addEventListener('click', function (ev) {
        ev.preventDefault();
        activateTab(card.getAttribute('data-goto'));
        var toolEl = document.getElementById('tool');
        if (toolEl && toolEl.scrollIntoView) {
          try { toolEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
          catch (e) { toolEl.scrollIntoView(); }
        }
      });
    });
    var hash = (window.location.hash || '').replace('#', '');
    if (TAB_NAMES.indexOf(hash) !== -1) activateTab(hash, { noHash: true });
    else activateTab('roulette', { noHash: true });
  }

  initRoulette();
  initLadder();
  initLotto();
  initTeams();
  initTabs();

  /* ================= 언어 전환 시 동적 화면 갱신 ================= */
  function sameList(a, b) {
    return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
  }
  function refreshLang() {
    // 룰렛: 기본 항목이면 새 언어 기본값으로 교체
    if (sameList(roulette.items, ROULETTE_DEFAULT_KO) || sameList(roulette.items, ROULETTE_DEFAULT_EN)) {
      roulette.items = defaultRouletteItems();
      if (rouletteItemsEl) rouletteItemsEl.value = roulette.items.join('\n');
    }
    var resultEl = $('#rouletteResult');
    if (resultEl && !roulette.spinning && !resultEl.classList.contains('is-win')) {
      resultEl.textContent = t('돌리기 버튼을 눌러 시작하세요');
    }
    drawWheel(roulette.rotation);
    updateSpinEnabled();
    renderRouletteHistory();

    // 사다리: 기본 참가자/결과 이름이면 새 언어 기본값으로 교체
    for (var i = 0; i < ladder.count; i++) {
      if (isDefaultLabel(ladder.names[i], i)) ladder.names[i] = playerDefault(i);
      if (isDefaultLabel(ladder.results[i], i)) ladder.results[i] = resultDefault(i);
    }
    renderLadderInputs();
    renderLadder();
    renderLadderResults();

    // 로또
    updateLottoUi();
    renderLottoResults();
    renderLottoHistory();

    // 제비뽑기·팀
    $('#btnTeamRun').textContent = teamState.mode === 'team' ? t('🎁 팀 나누기') : t('🎏 순서 뽑기');
    updateTeamInfo();
    renderTeamsResult();
  }
  if (window.RTTP_I18N) window.RTTP_I18N.onChange(refreshLang);
})();
