/* =========================================================
   RTTP i18n runtime — 한/영 자동 전환 (의존성 없음)
   우선순위: ?lang=ko|en  >  localStorage('rttp_lang')  >  navigator.language
   사용: t('한국어 원문', {변수})  /  RTTP_I18N.setLang('en')
   ========================================================= */
(function () {
  "use strict";

  var STORAGE_KEY = "rttp_lang";
  var DICT = {
"랜덤픽": "Random Pick",
"랜덤 도구": "Random Tools",
"확률·이용 가이드": "Odds & How-to Guide",
"소개": "About",
"개인정보": "Privacy",
"100% 무료 · 서버 전송 없음 · 회원가입 불필요": "100% free · Nothing sent to a server · No sign-up",
"랜덤 룰렛·사다리타기·로또 번호 생성기·제비뽑기": "Random Wheel, Ladder Game, Lotto Number Generator & Drawing Lots",
"점심 메뉴 고르기부터 회식 벌칙, 사다리타기, 로또 6/45 번호 뽑기, 제비뽑기·팀 나누기까지 한 페이지에서 해결하세요. 모든 추첨은 브라우저 안에서 보안 난수(crypto.getRandomValues)로 공정하게 처리됩니다.": "From picking lunch to after-work forfeits, ladder games, lotto 6/45 numbers and drawing lots or making teams — do it all on one page. Every draw is handled fairly inside your browser with a secure random source (crypto.getRandomValues).",
"🎡 감속 회전 애니메이션 랜덤 돌림판": "🎡 Random wheel with a decelerating spin animation",
"🪜 사다리타기 2~12명 · 한 명씩/전체 결과": "🪜 Ladder game for 2–12 players · one at a time or all at once",
"🎱 로또 6/45 · 1~5게임 · 고정수·제외수": "🎱 Lotto 6/45 · 1–5 games · fixed & excluded numbers",
"🎁 제비뽑기 · 팀 나누기": "🎁 Drawing lots · Team maker",
"✓ 설치·회원가입 없음 · 서버 전송 없음": "✓ No install or sign-up · Nothing sent to a server",
"랜덤 룰렛": "Random Wheel",
"사다리타기": "Ladder Game",
"로또 6/45": "Lotto 6/45",
"제비뽑기·팀": "Lots & Teams",
"① 랜덤 돌림판(룰렛)": "① Random Wheel (Roulette)",
"부드러운 감속 회전 · 항목 자유 입력 · 당첨 이력": "Smooth decelerating spin · Free-entry items · Win history",
"돌리기 버튼을 눌러 시작하세요": "Press the Spin button to start",
"🎯 돌리기": "🎯 Spin",
"돌림판 항목": "Wheel items",
"한 줄에 항목 하나씩 입력하세요. (2~24개 · 입력하는 즉시 돌림판에 반영)": "Enter one item per line. (2–24 items · updates the wheel as you type)",
"🍚 점심 메뉴": "🍚 Lunch menu",
"🍖 회식 메뉴": "🍖 Dinner out",
"🍩 간식": "🍩 Snacks",
"😈 벌칙": "😈 Forfeits",
"✅ 오늘 할 일": "✅ Today's to-dos",
"당첨 이력": "Win history",
"기록 지우기": "Clear history",
"② 사다리타기": "② Ladder Game",
"2~12명 · 자동 가로선 · 한 명씩/전체 결과 애니메이션": "2–12 players · auto rungs · one-by-one or full-result animation",
"사다리 판": "Ladder board",
"4명 · 자동 생성": "4 players · auto-generated",
"🎲 사다리 새로 만들기": "🎲 New ladder",
"▶ 한 명씩 실행": "▶ Run one player",
"▶ 전체 결과 실행": "▶ Run all results",
"인원 수": "Players",
"4명": "4 players",
"참가자 (위)": "Players (top)",
"결과 (아래)": "Results (bottom)",
"결과": "Result",
"③ 로또 6/45 번호 생성기": "③ Lotto 6/45 Number Generator",
"1~5게임 · 고정수·제외수 · 번호대별 색상 공 · 기록 저장": "1–5 games · fixed & excluded numbers · colour-coded balls · saved history",
"게임 수": "Games",
"1게임": "Game 1",
"2게임": "Game 2",
"3게임": "Game 3",
"4게임": "Game 4",
"5게임": "Game 5",
"번호를 클릭하면": "Click a number to",
"고정수(포함)": "Fixed (include)",
"제외수": "Excluded",
"고정수": "Fixed",
"번호를 클릭해 고정수(최대 5개) 또는 제외수(최대 39개)를 고른 뒤 번호 생성을 누르세요. 고정수와 제외수는 서로 겹칠 수 없으며, 선택한 번호는 칩을 눌러 해제할 수 있습니다.": "Click numbers to mark up to 5 fixed numbers or up to 39 excluded numbers, then press Generate. A number cannot be both fixed and excluded, and you can remove a selected number by pressing its chip.",
"🎱 번호 생성": "🎱 Generate numbers",
"📋 결과 복사": "📋 Copy results",
"선택 초기화": "Reset selections",
"번호 생성 버튼을 누르면 1~5게임 번호가 여기에 표시됩니다.": "Press Generate numbers and 1–5 games of numbers will appear here.",
"생성 기록": "Generation history",
"④ 제비뽑기 · 팀 나누기": "④ Drawing Lots · Team Maker",
"참가자 무작위 배정 · 팀 인원 최대 1명 차이": "Random assignment · team sizes differ by at most 1",
"참가자 목록": "Participants",
"한 줄에 한 명씩 입력하세요. 쉼표(,)로 구분해도 됩니다.": "Enter one name per line. You can also separate names with commas (,).",
"방식": "Mode",
"팀 나누기": "Make teams",
"제비뽑기(순서)": "Draw lots (order)",
"팀 수 (2~10팀)": "Teams (2–10)",
"🎁 팀 나누기": "🎁 Make teams",
"참가자 6명": "6 participants",
"참가자를 입력하고 [팀 나누기]를 누르면 무작위로 팀이 나뉩니다.": "Enter participants and press [Make teams] to split them randomly into teams.",
"한 페이지에 담은 랜덤 도구 4종": "Four random tools on one page",
"카드를 누르면 해당 도구로 바로 이동합니다.": "Press a card to jump straight to that tool.",
"랜덤 돌림판(룰렛)": "Random Wheel (Roulette)",
"Canvas 감속 회전 애니메이션. 항목을 자유롭게 넣거나 점심 메뉴·회식·간식·벌칙 프리셋을 사용하고 당첨 이력을 기록하세요.": "Canvas spin with a smooth slow-down. Add any items you like or use the lunch, dinner, snack and forfeit presets, and keep a history of winners.",
"2~12명 인원과 참가자·결과를 입력하면 가로선이 자동으로 생성됩니다. 한 명씩 또는 전체 결과를 애니메이션으로 확인하세요.": "Choose 2–12 players and enter names and results; the rungs are generated automatically. Watch one player's path or all results at once.",
"로또 6/45 번호 생성": "Lotto 6/45 numbers",
"1~5게임을 한 번에, 고정수·제외수 설정까지. 1~45 번호대별 색상 공으로 표시하고 생성 기록을 저장·복사할 수 있습니다.": "1–5 games at once, with fixed and excluded numbers. Balls are colour-coded by number range, and generation history can be saved and copied.",
"제비뽑기·팀 나누기": "Drawing lots & team maker",
"참가자 목록을 무작위로 섞어 N개 팀으로 공정하게 배정하거나, 제비뽑기로 전체 순서를 뽑습니다.": "Shuffle the participant list fairly into N teams, or draw lots to decide the order for everyone.",
"룰렛·사다리타기·로또 확률이 궁금한가요?": "Curious about the odds for the wheel, ladder or lotto?",
"각 도구의 확률 계산 원리, 로또 6/45 등수별 확률과 세금 기초, 공정한 팀 나누기 방법을 정리한 가이드를 읽어 보세요.": "Read the guide to how each tool's odds work, the prize tiers and basic tax rules for lotto 6/45, and fair ways to make teams.",
"확률·이용 가이드 보기 →": "View the Odds & How-to Guide →",
"자주 묻는 질문 (FAQ)": "Frequently Asked Questions (FAQ)",
"랜덤 돌림판(룰렛)은 정말 공정한가요?": "Is the random wheel really fair?",
"각 항목에 정확히 같은 넓이의 칸을 배정하고, 브라우저의 보안 난수(crypto.getRandomValues)로 당첨 칸을 먼저 뽑은 뒤 그 칸에 멈추도록 감속 회전합니다. 항목이 n개이면 각 항목의 당첨 확률은 모두 1/n로 같습니다. 다만 재미와 의사결정 보조를 위한 도구입니다.": "Each item gets a slice of exactly the same size, and the winning slice is chosen first with the browser's secure random source (crypto.getRandomValues); the wheel then slows to a stop on that slice. With n items, every item has the same 1/n chance of winning. It is a tool for fun and for helping make decisions.",
"사다리타기는 몇 명까지 할 수 있고 결과가 겹치지 않나요?": "How many players can the ladder game take, and can results overlap?",
"인원 수는 2명부터 12명까지 설정할 수 있습니다. 가로선은 무작위로 자동 생성되며, 한 사람은 반드시 하나의 결과 열에 도착하므로 참가자끼리 결과가 겹치지 않습니다. [한 명씩 실행]으로 선택한 참가자의 경로만 애니메이션으로 보거나 [전체 결과 실행]으로 모든 참가자의 결과를 한 번에 확인할 수 있습니다.": "You can set 2 to 12 players. The rungs are generated randomly, and each player ends at exactly one result column, so no two players share a result. Use [Run one player] to animate only the selected player's path, or [Run all results] to see everyone's results at once.",
"로또 6/45 번호 생성기는 어떻게 번호를 뽑나요?": "How does the lotto 6/45 generator draw numbers?",
"1부터 45까지의 번호 중 고정수와 제외수를 뺀 번호 풀에서 보안 난수로 중복 없이 6개를 뽑아 오름차순으로 정렬합니다. 1~5게임을 한 번에 생성할 수 있고, 고정수는 최대 5개, 제외수는 최대 39개까지 선택할 수 있습니다.": "From the pool of numbers 1 to 45 minus the fixed and excluded numbers, it draws 6 numbers without repetition using a secure random source and sorts them in ascending order. You can generate 1–5 games at once, with up to 5 fixed numbers and up to 39 excluded numbers.",
"로또 번호 공에 색깔이 나뉘어 있는 이유는 무엇인가요?": "Why do the lotto balls have different colours?",
"실제 로또 6/45의 공 색 구간을 따라 1~10은 노란색, 11~20은 파란색, 21~30은 빨간색, 31~40은 회색, 41~45는 초록색으로 표시합니다. 번호대가 한눈에 들어오도록 돕는 표시일 뿐 당첨 확률과는 관계가 없습니다.": "Following the real lotto 6/45 ball colours, 1–10 are yellow, 11–20 blue, 21–30 red, 31–40 grey and 41–45 green. This is only a visual aid to read number ranges at a glance and has nothing to do with winning odds.",
"이 도구를 쓰면 로또 당첨 확률이 올라가나요?": "Does using this tool improve my chance of winning the lotto?",
"아닙니다. 로또 6/45에서 나올 수 있는 조합은 8,145,060가지이며 모든 조합의 당첨 확률은 같습니다. 고정수·제외수 설정은 번호를 골라 보는 편의 기능일 뿐이므로 재미와 오락 목적으로만 사용하세요. 구매는 1인당 1회 5,000원 한도 등 관계 법령과 복권 판매처 안내를 따릅니다.": "No. There are 8,145,060 possible combinations in lotto 6/45, and every combination has the same chance. Choosing fixed and excluded numbers is just a convenience for picking numbers, so please use it for fun and entertainment only. Purchases follow the relevant laws and lottery retailer rules, including the 5,000 won limit per person per draw.",
"제비뽑기와 팀 나누기는 어떻게 공정하게 나뉘나요?": "How are drawing lots and team making kept fair?",
"참가자 목록을 보안 난수로 무작위 셔플한 뒤 팀 수만큼 돌아가며 배정하므로 팀 인원 차이가 최대 1명이 됩니다. 제비뽑기(순서) 모드는 참가자 전체의 순서를 무작위로 뽑아 1번부터 차례대로 보여 줍니다.": "The participant list is shuffled with a secure random source and then dealt out in turn to each team, so team sizes differ by at most one person. The Draw lots (order) mode randomly orders all participants and shows them starting from number 1.",
"입력한 항목과 기록은 어디에 저장되나요?": "Where are my items and history stored?",
"서버가 아니라 지금 사용하는 브라우저의 localStorage에만 저장됩니다. 룰렛 항목과 당첨 이력, 로또 생성 기록이 자동 저장되며 다른 기기나 다른 브라우저에서는 보이지 않습니다. 각 기록 영역의 [기록 지우기] 버튼으로 언제든 삭제할 수 있습니다.": "Not on a server — only in the localStorage of the browser you are using now. Wheel items, win history and lotto generation history are saved automatically and are not visible on another device or browser. You can delete them at any time with the [Clear history] button in each history section.",
"룰렛·사다리타기·로또 번호 생성기·제비뽑기를 한 페이지에 담은 무료 랜덤 도구": "A free random-pick tool that puts the wheel, ladder game, lotto number generator and drawing lots on one page",
"개인정보처리방침": "Privacy Policy",
"모든 추첨은 이용자의 브라우저에서 보안 난수로 처리되며 입력한 내용은 서버로 전송되지 않습니다. 룰렛·로또 결과는 재미와 의사결정 보조용이며 당첨을 보장하지 않습니다.": "All draws are handled with a secure random source in your browser, and what you enter is never sent to a server. Wheel and lotto results are for fun and decision support and do not guarantee a win.",
"© 2026 랜덤픽 · 본 사이트는 Google AdSense 광고를 게재할 수 있습니다.": "© 2026 Random Pick · This site may display Google AdSense ads.",
"주요 메뉴": "Main menu",
"랜덤 도구 선택": "Select a random tool",
"랜덤 돌림판": "Random wheel",
"한 줄에 항목 하나씩 입력 예) 치킨 피자 김밥": "Enter one item per line\nExample) Chicken\nPizza\nGimbap",
"돌림판 항목 입력": "Wheel items input",
"돌림판 프리셋": "Wheel presets",
"사다리타기 판": "Ladder board",
"한 명씩 실행할 참가자 선택": "Choose a player to run one by one",
"사다리타기 인원 수": "Number of players",
"인원 줄이기": "Decrease players",
"인원 늘리기": "Increase players",
"로또 게임 수": "Number of lotto games",
"번호 선택 모드": "Number selection mode",
"로또 번호 1~45 선택": "Select lotto numbers 1–45",
"제비뽑기 방식": "Drawing method",
"팀 수": "Number of teams",
"팀 수 줄이기": "Decrease teams",
"팀 수 늘리기": "Increase teams",
"바닥글 메뉴": "Footer menu",
"복사에 실패했습니다. 직접 선택해 복사해 주세요.": "Copy failed. Please select and copy it manually.",
"점심 메뉴": "Lunch menu",
"회식 메뉴": "Dinner out",
"간식": "Snacks",
"벌칙": "Forfeits",
"오늘 할 일": "Today's to-dos",
"항목을 2개 이상 입력하세요": "Enter at least 2 items",
"돌아가는 중…": "Spinning…",
"아직 당첨 기록이 없습니다. 돌림판을 돌려 보세요!": "No wins yet. Give the wheel a spin!",
"항목을 2개 이상 입력해 주세요.": "Please enter at least 2 items.",
"돌림판이 돌아가는 중…": "The wheel is spinning…",
"항목은 최대 24개까지 사용할 수 있습니다. 앞의 24개만 돌림판에 표시됩니다.": "You can use up to 24 items. Only the first 24 are shown on the wheel.",
"돌림판을 돌리려면 항목을 2개 이상 입력해 주세요.": "Enter at least 2 items to spin the wheel.",
"「{label}」 프리셋을 넣었습니다.": "Loaded the “{label}” preset.",
"지울 당첨 이력이 없습니다.": "There is no win history to clear.",
"당첨 이력을 지웠습니다.": "Win history cleared.",
"참가자 {n}": "Player {n}",
"결과 {n}": "Result {n}",
"‘한 명씩 실행’ 또는 ‘전체 결과 실행’을 누르면 참가자별 결과가 표시됩니다.": "Press ‘Run one player’ or ‘Run all results’ to see each player's result.",
"모든 참가자의 결과가 나왔습니다.": "Every player's result is in.",
"{n}명": "{n} players",
"{n}명 · 자동 생성": "{n} players · auto-generated",
"참가자 {n} 이름": "Player {n} name",
"결과 {n} 이름": "Result {n} name",
"전체 결과가 나왔습니다.": "All results are in.",
"사다리 가로선을 새로 만들었습니다.": "New ladder rungs generated.",
"{n}번": "Number {n}",
"{n}번 (고정수)": "Number {n} (fixed)",
"{n}번 (제외수)": "Number {n} (excluded)",
"고정수 {n} 제거": "Remove fixed number {n}",
"제외수 {n} 제거": "Remove excluded number {n}",
"선택 없음": "None selected",
"고정수는 최대 5개까지 선택할 수 있습니다.": "You can pick up to 5 fixed numbers.",
"제외수는 최대 39개까지 선택할 수 있습니다.": "You can pick up to 39 excluded numbers.",
"{n}게임 {nums}": "Game {n} {nums}",
"선택한 번호가 너무 많아 6개를 만들 수 없습니다.": "Too many numbers are selected to make a set of 6.",
"{n}게임 번호를 생성했습니다.": "Generated {n} games of numbers.",
"{n}게임": "Game {n}",
"아직 생성 기록이 없습니다. 번호를 생성하면 여기에 저장됩니다.": "No generation history yet. Generated numbers are saved here.",
"📋 복사": "📋 Copy",
"{n}게임 번호를 복사했습니다.": "Copied {n} games of numbers.",
"먼저 번호를 생성해 주세요.": "Generate numbers first.",
"고정수·제외수 선택을 초기화했습니다.": "Fixed and excluded numbers cleared.",
"지울 생성 기록이 없습니다.": "There is no generation history to clear.",
"로또 생성 기록을 지웠습니다.": "Lotto generation history cleared.",
"참가자 {n}명": "{n} participants",
"🎏 순서 뽑기": "🎏 Draw order",
"참가자를 입력하고 [순서 뽑기]를 누르면 제비뽑기 순서가 여기에 표시됩니다.": "Enter participants and press [Draw order] to see the drawn order here.",
"참가자를 2명 이상 입력해 주세요.": "Please enter at least 2 participants.",
"제비뽑기 순서를 뽑았습니다.": "Drew the order by lots.",
"{n}팀": "Team {n}",
"{n}명을 {k}개 팀으로 나눴습니다.": "Split {n} people into {k} teams.",
"먼저 팀을 나누거나 순서를 뽑아 주세요.": "Make teams or draw lots first.",
"{name} ({n}명): {members}": "{name} ({n} players): {members}",
"결과를 복사했습니다.": "Results copied."
};      /* ko 원문 -> en 번역 */
  var BLOCKS = {};  /* data-i18n-block 키 -> en HTML */
  var META = {"title": "Random Wheel · Ladder Game · Lotto Number Generator · Drawing Lots (Free) | Random Pick", "description": "Four free random tools on one page: a random wheel (roulette) with decelerating spin, lunch-menu and penalty presets and win history; a 2–12 player ladder game (amidakuji) with one-by-one or all-at-once animation; a lotto 6/45 number generator (1–5 games, fixed and excluded numbers, colour-coded balls, saved history); and drawing lots / team maker. No install or sign-up, works right in the browser, nothing sent to a server.", "ogTitle": "Random Wheel · Ladder Game · Lotto Number Generator · Drawing Lots (Free)", "ogDescription": "Random wheel (roulette), ladder game, lotto 6/45 number generator and drawing lots/team maker on one page, free. Decelerating spin animation, 1–5 lotto games, fixed and excluded numbers, saved history.", "ogSiteName": "Random Pick"};      /* title / description / og */

  function norm(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }
  function has(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function readQueryLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      q = (q || "").toLowerCase();
      return (q === "ko" || q === "en") ? q : "";
    } catch (e) { return ""; }
  }

  function resolveLang() {
    var q = readQueryLang();
    if (q) return q;
    try {
      var s = localStorage.getItem(STORAGE_KEY);
      if (s === "ko" || s === "en") return s;
    } catch (e) {}
    return ((navigator.language || "").toLowerCase().indexOf("ko") === 0) ? "ko" : "en";
  }

  var lang = resolveLang();
  var listeners = [];
  var missingDynamic = {};
  var missingStatic = {};
  var origText = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origAttr = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  var origBlock = typeof WeakMap !== "undefined" ? new WeakMap() : null;

  function interpolate(s, vars) {
    if (!vars) return s;
    return String(s).replace(/\{(\w+)\}/g, function (m, k) {
      return has(vars, k) ? String(vars[k]) : m;
    });
  }

  /* 동적 문자열 번역. ko 모드에서는 원문 그대로(변수만 치환). */
  function t(key, vars) {
    var out = key;
    if (lang === "en") {
      if (has(DICT, key)) out = DICT[key];
      else { missingDynamic[key] = 1; out = key; }
    }
    return interpolate(out, vars);
  }

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };

  function skipAncestor(node) {
    var p = node.parentNode;
    while (p && p.nodeType === 1) {
      if (SKIP_TAGS[p.tagName]) return true;
      if (p.hasAttribute && (p.hasAttribute("data-i18n-skip") || p.hasAttribute("data-i18n-block"))) return true;
      p = p.parentNode;
    }
    return false;
  }

  function applyBlocks(root) {
    if (!root || !origBlock) return;
    var els = root.querySelectorAll("[data-i18n-block]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var key = el.getAttribute("data-i18n-block");
      if (!origBlock.has(el)) origBlock.set(el, el.innerHTML);
      if (lang === "en" && has(BLOCKS, key)) el.innerHTML = BLOCKS[key];
      else el.innerHTML = origBlock.get(el);
    }
  }

  function applyText(root) {
    if (!root || !document.createTreeWalker || !origText) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = w.nextNode())) {
      if (!norm(n.nodeValue)) continue;
      if (skipAncestor(n)) continue;
      nodes.push(n);
    }
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (!origText.has(node)) origText.set(node, node.nodeValue);
      var orig = origText.get(node);
      var key = norm(orig);
      if (lang === "en" && has(DICT, key)) {
        var lead = orig.match(/^\s*/)[0];
        var trail = orig.match(/\s*$/)[0];
        node.nodeValue = lead + DICT[key] + trail;
      } else {
        if (lang === "en" && /[\uac00-\ud7a3]/.test(key)) missingStatic[key] = 1;
        node.nodeValue = orig;
      }
    }
  }

  var ATTRS = ["placeholder", "title", "aria-label", "alt"];

  function applyAttrs(root) {
    if (!root || !origAttr) return;
    var els = root.querySelectorAll("[placeholder],[title],[aria-label],[alt]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest && el.closest("[data-i18n-block]")) continue;
      var store = origAttr.get(el);
      if (!store) { store = {}; origAttr.set(el, store); }
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j];
        if (!el.hasAttribute(a)) continue;
        if (!(a in store)) store[a] = el.getAttribute(a);
        var orig = store[a];
        var key = norm(orig);
        if (!key) continue;
        if (lang === "en" && has(DICT, key)) el.setAttribute(a, DICT[key]);
        else el.setAttribute(a, orig);
      }
    }
  }

  var metaOrig = null;

  function setMetaContent(sel, val) {
    if (val === null || val === undefined) return;
    var m = document.querySelector(sel);
    if (m) m.setAttribute("content", val);
  }

  function applyMeta() {
    if (!metaOrig) {
      var md = document.querySelector('meta[name="description"]');
      var ogt = document.querySelector('meta[property="og:title"]');
      var ogd = document.querySelector('meta[property="og:description"]');
      var ogs = document.querySelector('meta[property="og:site_name"]');
      metaOrig = {
        title: document.title,
        description: md ? md.getAttribute("content") : null,
        ogTitle: ogt ? ogt.getAttribute("content") : null,
        ogDesc: ogd ? ogd.getAttribute("content") : null,
        ogSite: ogs ? ogs.getAttribute("content") : null
      };
    }
    var en = lang === "en";
    document.documentElement.setAttribute("lang", en ? "en" : "ko");
    document.title = (en && META.title) ? META.title : metaOrig.title;
    setMetaContent('meta[name="description"]', (en && META.description) ? META.description : metaOrig.description);
    setMetaContent('meta[property="og:title"]', (en && META.ogTitle) ? META.ogTitle : metaOrig.ogTitle);
    setMetaContent('meta[property="og:description"]', (en && META.ogDescription) ? META.ogDescription : metaOrig.ogDesc);
    setMetaContent('meta[property="og:site_name"]', (en && META.ogSiteName) ? META.ogSiteName : metaOrig.ogSite);
  }

  function syncButtons() {
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute("data-lang") === lang;
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
      btns[i].classList.toggle("active", on);
    }
  }

  function apply() {
    applyBlocks(document.body);
    applyText(document.body);
    applyAttrs(document.body);
    applyMeta();
    syncButtons();
  }

  function setLang(l) {
    if (l !== "ko" && l !== "en") return;
    lang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) {}
    try {
      var u = new URL(window.location.href);
      u.searchParams.set("lang", l);
      window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) {}
    apply();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang); } catch (e) { if (window.console) console.error("[i18n] listener error", e); }
    }
  }

  function onChange(cb) {
    if (typeof cb === "function") listeners.push(cb);
  }

  function init() {
    apply();
    var btns = document.querySelectorAll(".lang-btn[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        btn.addEventListener("click", function () { setLang(btn.getAttribute("data-lang")); });
      })(btns[i]);
    }
  }

  window.RTTP_I18N = {
    get lang() { return lang; },
    t: t,
    norm: norm,
    setLang: setLang,
    apply: apply,
    onChange: onChange,
    missing: function () { return { dynamic: Object.keys(missingDynamic), statics: Object.keys(missingStatic) }; }
  };
  window.t = t;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
