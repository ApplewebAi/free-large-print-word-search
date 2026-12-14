/* On-page word search: tap first + last letter, or drag. Progress kept in localStorage. */
(function () {
  var dataEl = document.getElementById('puzzle-data');
  if (!dataEl) return;
  var P = JSON.parse(dataEl.textContent);
  var N = P.size;
  var board = document.querySelector('.board');
  var gridEl = board.querySelector('.grid');
  var svg = board.querySelector('.marks');
  var cells = gridEl.querySelectorAll('.cell');
  var listItems = {};
  document.querySelectorAll('.words li').forEach(function (li) { listItems[li.getAttribute('data-w')] = li; });
  var progressEl = document.querySelector('[data-progress]');
  var doneEl = document.querySelector('[data-done]');
  var revealBtn = document.querySelector('[data-reveal]');
  var noteEl = document.querySelector('[data-answer-note]');
  var KEY = 'ws-found:' + P.slug;
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#F6C445', '#8FD3B6', '#9CC5F2', '#F5A3A3', '#C9B3F0', '#F7B77E', '#A9DC7C', '#F2A8D4'];

  var found = [];
  try { found = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function (w) { return listItems[w]; }); } catch (e) { found = []; }

  function cellAt(r, c) { return cells[r * N + c]; }
  function endOf(w) { return [w.r + w.dr * (w.w.length - 1), w.c + w.dc * (w.w.length - 1)]; }

  function line(r0, c0, r1, c1, cls, color) {
    var l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', c0 + 0.5); l.setAttribute('y1', r0 + 0.5);
    l.setAttribute('x2', c1 + 0.5); l.setAttribute('y2', r1 + 0.5);
    l.setAttribute('class', cls);
    if (color) l.style.stroke = color;
    svg.appendChild(l);
    return l;
  }

  var revealed = false;
  function draw() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    P.words.forEach(function (w, i) {
      var e = endOf(w);
      if (found.indexOf(w.w) >= 0) line(w.r, w.c, e[0], e[1], 'found', COLORS[found.indexOf(w.w) % COLORS.length]);
      else if (revealed) line(w.r, w.c, e[0], e[1], 'answer');
    });
    Object.keys(listItems).forEach(function (k) { listItems[k].classList.toggle('found', found.indexOf(k) >= 0); });
    progressEl.textContent = found.length + ' of ' + P.words.length;
    doneEl.hidden = found.length !== P.words.length;
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(found)); } catch (e) {} }

  // straight line of cells from a to b (8 directions), or null
  function path(a, b) {
    var dr = b[0] - a[0], dc = b[1] - a[1];
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
    var len = Math.max(Math.abs(dr), Math.abs(dc));
    var sr = Math.sign(dr), sc = Math.sign(dc), out = [];
    for (var i = 0; i <= len; i++) out.push([a[0] + sr * i, a[1] + sc * i]);
    return out;
  }

  function trySelect(a, b) {
    var p = path(a, b);
    if (!p || p.length < 2) return false;
    var hit = null;
    P.words.forEach(function (w) {
      if (hit || found.indexOf(w.w) >= 0 || w.w.length !== p.length) return;
      var e = endOf(w);
      var fwd = a[0] === w.r && a[1] === w.c && b[0] === e[0] && b[1] === e[1];
      var back = b[0] === w.r && b[1] === w.c && a[0] === e[0] && a[1] === e[1];
      if (fwd || back) hit = w;
    });
    if (!hit) return false;
    found.push(hit.w);
    save();
    draw();
    var li = listItems[hit.w];
    li.classList.add('just');
    setTimeout(function () { li.classList.remove('just'); }, 900);
    return true;
  }

  // ---- interaction
  var anchor = null, start = null, dragging = false, preview = null, moved = false;

  function rcOf(el) {
    if (!el || !el.classList || !el.classList.contains('cell')) return null;
    return [+el.getAttribute('data-r'), +el.getAttribute('data-c')];
  }
  function setAnchor(rc) {
    if (anchor) cellAt(anchor[0], anchor[1]).classList.remove('anchor');
    anchor = rc;
    if (rc) cellAt(rc[0], rc[1]).classList.add('anchor');
  }
  function showPreview(a, b) {
    if (preview) { preview.remove(); preview = null; }
    if (!a || !b) return;
    var p = path(a, b);
    if (!p) return;
    preview = line(a[0], a[1], b[0], b[1], 'preview');
  }
  function shake() {
    board.classList.remove('miss'); void board.offsetWidth; board.classList.add('miss');
  }

  gridEl.addEventListener('pointerdown', function (e) {
    var rc = rcOf(e.target);
    if (!rc) return;
    e.preventDefault();
    dragging = true; moved = false; start = rc;
    showPreview(rc, rc);
  });
  document.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var rc = rcOf(document.elementFromPoint(e.clientX, e.clientY));
    if (!rc) return;
    if (rc[0] !== start[0] || rc[1] !== start[1]) moved = true;
    showPreview(start, rc);
  });
  document.addEventListener('pointerup', function (e) {
    if (!dragging) return;
    dragging = false;
    var rc = rcOf(document.elementFromPoint(e.clientX, e.clientY)) || start;
    showPreview(null);
    if (moved && (rc[0] !== start[0] || rc[1] !== start[1])) {
      setAnchor(null);
      if (!trySelect(start, rc)) shake();
      return;
    }
    // a tap
    if (anchor && (anchor[0] !== rc[0] || anchor[1] !== rc[1])) {
      var a = anchor;
      setAnchor(null);
      if (!trySelect(a, rc)) shake();
    } else if (anchor) {
      setAnchor(null);
    } else {
      setAnchor(rc);
    }
  });
  document.addEventListener('pointercancel', function () { dragging = false; showPreview(null); });

  // keyboard: Enter/Space on a focused cell behaves like a tap
  gridEl.addEventListener('keydown', function (e) {
    var rc = rcOf(e.target);
    if (!rc) return;
    var move = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (move) {
      e.preventDefault();
      var r = Math.min(N - 1, Math.max(0, rc[0] + move[0])), c = Math.min(N - 1, Math.max(0, rc[1] + move[1]));
      cellAt(r, c).focus();
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (anchor && (anchor[0] !== rc[0] || anchor[1] !== rc[1])) { var a = anchor; setAnchor(null); if (!trySelect(a, rc)) shake(); }
      else if (anchor) setAnchor(null);
      else setAnchor(rc);
    }
  });
  gridEl.addEventListener('click', function (e) { e.preventDefault(); });

  revealBtn.addEventListener('click', function () {
    revealed = !revealed;
    revealBtn.textContent = revealed ? 'Hide answers' : 'Show answers';
    revealBtn.setAttribute('aria-pressed', String(revealed));
    noteEl.hidden = !revealed;
    draw();
  });
  document.querySelector('[data-reset]').addEventListener('click', function () {
    found = []; save(); setAnchor(null);
    if (revealed) revealBtn.click(); else draw();
  });

  draw();
})();
