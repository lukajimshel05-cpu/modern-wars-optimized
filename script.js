var COLS = 720, ROWS = 284, DL = 0.5, LON0 = -180, LAT1 = 84;
var CELL = 2, SS = 2, REACH = 5, TICK_MS = 300;
var N = COLS * ROWS;
var TOPO_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json",
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
];

var land = new Uint8Array(N);
var owner = new Int16Array(N);
var ownerInit = new Int16Array(N);
var stamp = new Int32Array(N), stampN = 0;
var sideArr = new Int8Array(512);
var landList = [], countries = [], tg = [];

var DR = [-1, -1, -1, 0, 0, 1, 1, 1];
var DC = [-1, 0, 1, -1, 1, -1, 0, 1];

var cv = document.getElementById("map");
var ctx = cv.getContext("2d");
cv.width = COLS * CELL;
cv.height = ROWS * CELL;
var base = document.createElement("canvas");
base.width = cv.width * SS;
base.height = cv.height * SS;
var bctx = base.getContext("2d");
var dirty = true;

var view = { z: 1, x: 0, y: 0 };
var pdrag = null;

var phase = "setup";          // setup | war | over
var tool = 1;                 // 1 = A, 2 = B, 0 = neutral
var paused = false, speed = 1, acc = 0, lastTs = 0;
var hoverK = -1, hoverCells = [];
var flashes = [], frontList = [], pending = [];
var noFront = 0, tickCount = 0, logLines = [];
var lobbyOpen = true;

function el(id) { return document.getElementById(id); }
function setMsg(t) { el("msg").textContent = t; }
function hashStr(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
function addLog(t) {
  logLines.unshift(t);
  if (logLines.length > 40) logLines.pop();
}

/* ---------- ფერები ---------- */

function colorFor(k, s) {
  var v = (k * 7) % 18;
  if (s === 1) return "hsl(212,72%," + (36 + v) + "%)";
  if (s === 2) return "hsl(2,72%," + (38 + v) + "%)";
  return "hsl(" + (40 + (k * 13) % 40) + ",9%," + (28 + v) + "%)";
}

function setSide(k, s) {
  countries[k].side = s;
  sideArr[k] = s;
  countries[k].color = colorFor(k, s);
  dirty = true;
}

/* ---------- რუკის ჩატვირთვა ---------- */

function decodeTopo(topo) {
  var obj = topo.objects.countries;
  var hasT = !!topo.transform;
  var sc = hasT ? topo.transform.scale : [1, 1];
  var tr = hasT ? topo.transform.translate : [0, 0];
  var arcs = topo.arcs.map(function (arc) {
    var x = 0, y = 0;
    return arc.map(function (p) {
      if (hasT) { x += p[0]; y += p[1]; return [x * sc[0] + tr[0], y * sc[1] + tr[1]]; }
      return [p[0], p[1]];
    });
  });
  function arcPts(i) { return i >= 0 ? arcs[i] : arcs[~i].slice().reverse(); }
  function ring(idxs) {
    var pts = [];
    idxs.forEach(function (ai) {
      var a = arcPts(ai);
      for (var k = (pts.length ? 1 : 0); k < a.length; k++) pts.push(a[k]);
    });
    return pts;
  }
  var out = [];
  obj.geometries.forEach(function (g) {
    var rings = [];
    if (g.type === "Polygon") {
      g.arcs.forEach(function (r) { rings.push(ring(r)); });
    } else if (g.type === "MultiPolygon") {
      g.arcs.forEach(function (poly) { poly.forEach(function (r) { rings.push(ring(r)); }); });
    }
    out.push({ name: (g.properties && g.properties.name) || ("Country " + out.length), rings: rings });
  });
  return out;
}

function rasterize(rings, k) {
  var rows = {};
  rings.forEach(function (rg) {
    for (var a = 0, b = rg.length - 1; a < rg.length; b = a++) {
      var x1 = rg[b][0], y1 = rg[b][1], x2 = rg[a][0], y2 = rg[a][1];
      if (y1 === y2) continue;
      var ylo = Math.min(y1, y2), yhi = Math.max(y1, y2);
      var rMin = Math.floor((LAT1 - yhi) / DL - 0.5) + 1;
      var rMax = Math.floor((LAT1 - ylo) / DL - 0.5);
      if (rMin < 0) rMin = 0;
      if (rMax > ROWS - 1) rMax = ROWS - 1;
      for (var r = rMin; r <= rMax; r++) {
        var lat = LAT1 - (r + 0.5) * DL;
        var x = x1 + (lat - y1) * (x2 - x1) / (y2 - y1);
        if (!rows[r]) rows[r] = [];
        rows[r].push(x);
      }
    }
  });
  var cnt = 0;
  for (var key in rows) {
    var xs = rows[key].sort(function (p, q) { return p - q; });
    var rr = +key;
    for (var m = 0; m + 1 < xs.length; m += 2) {
      var c0 = Math.ceil((xs[m] - LON0) / DL - 0.5);
      var c1 = Math.floor((xs[m + 1] - LON0) / DL - 0.5);
      if (c0 < 0) c0 = 0;
      if (c1 > COLS - 1) c1 = COLS - 1;
      for (var c = c0; c <= c1; c++) {
        var i = rr * COLS + c;
        if (!land[i]) { land[i] = 1; owner[i] = k; cnt++; }
      }
    }
  }
  return cnt;
}

function buildWorld(topo) {
  land.fill(0);
  owner.fill(-1);
  countries = [];
  tg = [];

  decodeTopo(topo).forEach(function (f) {
    if (f.name === "Antarctica" || f.name === "Fr. S. Antarctic Lands") return;
    var k = countries.length;
    var cnt = rasterize(f.rings, k);
    if (!cnt) return;
    countries.push({
      name: f.name, cells: cnt, n0: cnt, sx: 0, sy: 0, sx0: 0, sy0: 0,
      army: 0, side: 0, alive: true,
      tech: 0.85 + (hashStr(f.name) % 41) / 100,
      color: "#777"
    });
    tg.push([]);
  });

  landList = [];
  for (var i = 0; i < N; i++) {
    if (!land[i]) continue;
    landList.push(i);
    var o = owner[i], r = (i / COLS) | 0;
    countries[o].sx += i - r * COLS;
    countries[o].sy += r;
  }
  countries.forEach(function (c, k) {
    c.sx0 = c.sx;
    c.sy0 = c.sy;
    sideArr[k] = 0;
    c.color = colorFor(k, 0);
  });
  ownerInit.set(owner);
  dirty = true;
}

function loadWorld(i) {
  if (i >= TOPO_URLS.length) {
    el("lobbyMsg").textContent = "⚠ Could not load the world map. Check your internet and reload.";
    return;
  }
  fetch(TOPO_URLS[i])
    .then(function (r) {
      if (!r.ok) throw new Error("bad");
      return r.json();
    })
    .then(function (topo) {
      el("lobbyMsg").textContent = "Building the map…";
      setTimeout(function () {
        buildWorld(topo);
        drawBase();
        dirty = false;
        paintLobbyMap();
        el("btnPlay").disabled = false;
        el("lobbyMsg").textContent = countries.length + " countries ready.";
        updateSideUI();
      }, 30);
    })
    .catch(function () { loadWorld(i + 1); });
}

function paintLobbyMap() {
  var lc = el("lobbyMap");
  lc.width = cv.width;
  lc.height = cv.height;
  lc.getContext("2d").drawImage(base, 0, 0, lc.width, lc.height);
}

/* ---------- ხატვა: ძირითადი ფენა ---------- */

function edgeSegs(i, bp, cp) {
  var r = (i / COLS) | 0, c = i - r * COLS;
  var x = c * CELL, y = r * CELL, o = owner[i];

  if (c === COLS - 1 || !land[i + 1]) { cp.moveTo(x + CELL, y); cp.lineTo(x + CELL, y + CELL); }
  else if (owner[i + 1] !== o) { bp.moveTo(x + CELL, y); bp.lineTo(x + CELL, y + CELL); }

  if (c === 0 || !land[i - 1]) { cp.moveTo(x, y); cp.lineTo(x, y + CELL); }
  else if (owner[i - 1] !== o) { bp.moveTo(x, y); bp.lineTo(x, y + CELL); }

  if (r === ROWS - 1 || !land[i + COLS]) { cp.moveTo(x, y + CELL); cp.lineTo(x + CELL, y + CELL); }
  else if (owner[i + COLS] !== o) { bp.moveTo(x, y + CELL); bp.lineTo(x + CELL, y + CELL); }

  if (r === 0 || !land[i - COLS]) { cp.moveTo(x, y); cp.lineTo(x + CELL, y); }
  else if (owner[i - COLS] !== o) { bp.moveTo(x, y); bp.lineTo(x + CELL, y); }
}

function strokePaths(g, bp, cp) {
  g.lineWidth = 0.7;
  g.strokeStyle = "rgba(0,0,0,0.65)";
  g.stroke(bp);
  g.lineWidth = 0.5;
  g.strokeStyle = "rgba(255,255,255,0.28)";
  g.stroke(cp);
}

function drawBase() {
  var g = bctx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = "#0b2239";
  g.fillRect(0, 0, base.width, base.height);
  g.setTransform(SS, 0, 0, SS, 0, 0);

  var n, i, r, c;
  for (n = 0; n < landList.length; n++) {
    i = landList[n];
    r = (i / COLS) | 0;
    c = i - r * COLS;
    g.fillStyle = countries[owner[i]].color;
    g.fillRect(c * CELL, r * CELL, CELL, CELL);
  }
  var bp = new Path2D(), cp = new Path2D();
  for (n = 0; n < landList.length; n++) edgeSegs(landList[n], bp, cp);
  strokePaths(g, bp, cp);
}

// ცვლილების შემდეგ მხოლოდ შეცვლილი უჯრების გადახატვა
function repaintCells(list) {
  stampN++;
  var set = [];
  for (var a = 0; a < list.length; a++) {
    var t = list[a], r = (t / COLS) | 0, c = t - r * COLS;
    for (var dr = -1; dr <= 1; dr++) {
      for (var dc = -1; dc <= 1; dc++) {
        var rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
        var j = rr * COLS + cc;
        if (land[j] && stamp[j] !== stampN) { stamp[j] = stampN; set.push(j); }
      }
    }
  }
  var g = bctx;
  g.setTransform(SS, 0, 0, SS, 0, 0);
  var n, i, r2, c2;
  for (n = 0; n < set.length; n++) {
    i = set[n];
    r2 = (i / COLS) | 0;
    c2 = i - r2 * COLS;
    g.fillStyle = countries[owner[i]].color;
    g.fillRect(c2 * CELL, r2 * CELL, CELL, CELL);
  }
  var bp = new Path2D(), cp = new Path2D();
  for (n = 0; n < set.length; n++) edgeSegs(set[n], bp, cp);
  strokePaths(g, bp, cp);
}

/* ---------- ზუმი ---------- */

function clampView() {
  view.z = Math.max(1, Math.min(12, view.z));
  view.x = Math.min(0, Math.max(cv.width * (1 - view.z), view.x));
  view.y = Math.min(0, Math.max(cv.height * (1 - view.z), view.y));
}

function zoomAt(sx, sy, f) {
  var nz = Math.max(1, Math.min(12, view.z * f));
  if (nz === view.z) return;
  var wx = (sx - view.x) / view.z, wy = (sy - view.y) / view.z;
  view.z = nz;
  view.x = sx - wx * nz;
  view.y = sy - wy * nz;
  clampView();
}

/* ---------- ხატვა: დინამიკა ---------- */

function render() {
  if (!landList.length) return;
  if (dirty) { drawBase(); dirty = false; }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0b2239";
  ctx.fillRect(0, 0, cv.width, cv.height);

  ctx.setTransform(view.z, 0, 0, view.z, view.x, view.y);
  ctx.imageSmoothingEnabled = view.z < 2.5;
  ctx.drawImage(base, 0, 0, cv.width, cv.height);

  var now = performance.now(), n, i, r, c;

  if (phase === "setup" && hoverCells.length) {
    ctx.fillStyle = "rgba(255,255,255,0.30)";
    for (n = 0; n < hoverCells.length; n++) {
      i = hoverCells[n];
      r = (i / COLS) | 0;
      c = i - r * COLS;
      ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }

  if (phase === "war" && frontList.length) {
    ctx.fillStyle = "rgba(255,255,255," + (0.35 + 0.3 * Math.sin(now / 160)) + ")";
    for (n = 0; n < frontList.length; n++) {
      i = frontList[n];
      r = (i / COLS) | 0;
      c = i - r * COLS;
      if (((r + c) & 1) === 0) ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
    }
  }

  for (n = 0; n < flashes.length; n++) {
    var age = now - flashes[n].t;
    if (age > 500) continue;
    ctx.fillStyle = "rgba(255,255,255," + (0.9 * (1 - age / 500)) + ")";
    i = flashes[n].i;
    r = (i / COLS) | 0;
    c = i - r * COLS;
    ctx.fillRect(c * CELL - 1, r * CELL - 1, CELL + 2, CELL + 2);
  }

  // ქვეყნების სახელები (ეკრანის კოორდინატებში)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  var rect = cv.getBoundingClientRect();
  if (rect.width > 0) {
    var scale = cv.width / rect.width;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.font = "bold " + Math.round(10 * scale) + "px Arial";
    for (n = 0; n < countries.length; n++) {
      var ct = countries[n];
      if (!ct.alive || ct.cells < 4) continue;
      var w = Math.sqrt(ct.cells) * CELL * view.z;
      if (w < (ct.name.length * 2.2 + 10) * scale) continue;
      var x = (ct.sx / ct.cells + 0.5) * CELL * view.z + view.x;
      var y = (ct.sy / ct.cells + 0.5) * CELL * view.z + view.y;
      if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue;
      ctx.lineWidth = 3 * scale;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(ct.name, x, y);
      ctx.fillStyle = "#fff";
      ctx.fillText(ct.name, x, y);
    }
  }
}

/* ---------- სიმულაცია ---------- */

function rebuildTargets() {
  var k, n, i, r, c, d, s, o, oj, so;
  for (k = 0; k < tg.length; k++) tg[k].length = 0;
  frontList.length = 0;

  for (n = 0; n < landList.length; n++) {
    i = landList[n];
    o = owner[i];
    so = sideArr[o];
    if (so === 0) continue;
    r = (i / COLS) | 0;
    c = i - r * COLS;
    for (d = 0; d < 8; d++) {
      for (s = 1; s <= REACH; s++) {
        var rr = r + DR[d] * s, cc = c + DC[d] * s;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break;
        var j = rr * COLS + cc;
        if (land[j]) {
          oj = owner[j];
          if (oj !== o) {
            var sj = sideArr[oj];
            if (sj !== 0 && sj !== so) {
              tg[o].push(j);
              if (frontList.length < 3000 && (n & 3) === 0) frontList.push(j);
            }
          }
          break;
        }
      }
    }
  }
}

function conquerSim(k, t) {
  var dk = owner[t], A = countries[k], D = countries[dk];
  var r = (t / COLS) | 0, c = t - r * COLS;
  owner[t] = k;
  A.cells++; D.cells--;
  A.sx += c; A.sy += r;
  D.sx -= c; D.sy -= r;
  pending.push(t);
  flashes.push({ i: t, t: performance.now() });
  if (flashes.length > 2500) flashes.splice(0, flashes.length - 2500);

  if (D.cells <= 0) {
    D.alive = false;
    D.army = 0;
    addLog("☠ " + D.name + " was eliminated by " + A.name);
  } else if (D.cells === Math.floor(D.n0 / 2)) {
    addLog("⚠ " + D.name + " lost half of its land");
  }
}

function simTick() {
  tickCount++;
  rebuildTargets();

  var total = 0, k;
  for (k = 0; k < tg.length; k++) total += tg[k].length;
  if (total === 0) {
    noFront++;
    if (noFront >= 4) {
      paused = true;
      updatePauseBtn();
      setMsg("⚠ No front lines: the two sides cannot reach each other. Choose neighbouring countries.");
      return;
    }
  } else {
    noFront = 0;
  }

  var order = [];
  for (k = 0; k < countries.length; k++) {
    if (countries[k].alive && sideArr[k] !== 0 && tg[k].length) order.push(k);
  }
  for (var q = order.length - 1; q > 0; q--) {
    var z = (Math.random() * (q + 1)) | 0, tmp = order[q];
    order[q] = order[z];
    order[z] = tmp;
  }

  order.forEach(function (ak) {
    var A = countries[ak], list = tg[ak];
    var steps = Math.min(6, 1 + Math.floor(A.army / 600));
    for (var s = 0; s < steps; s++) {
      var t = list[(Math.random() * list.length) | 0];
      var dk = owner[t];
      var D = countries[dk];
      if (dk === ak || !D.alive || sideArr[dk] === 0 || sideArr[dk] === sideArr[ak]) continue;

      var ratio = (A.army * A.tech) / (D.army * D.tech * 1.25 + 1);
      var lossA = Math.max(0.2, 0.0045 * D.army * D.tech);
      var lossD = Math.max(0.2, 0.003 * A.army * A.tech);
      A.army = Math.max(0, A.army - lossA);
      D.army = Math.max(0, D.army - lossD);
      if (Math.random() < ratio / (ratio + 1)) conquerSim(ak, t);
    }
  });

  // ჯარის აღდგენა
  countries.forEach(function (c) {
    if (!c.alive || c.side === 0) return;
    var cap = 60 + c.cells * 0.9 * c.tech;
    c.army = Math.min(cap, c.army + c.cells * 0.003 * c.tech + 0.1);
  });

  if (pending.length) {
    repaintCells(pending);
    pending.length = 0;
  }

  var a1 = 0, a2 = 0;
  countries.forEach(function (c) {
    if (c.alive) {
      if (c.side === 1) a1++;
      if (c.side === 2) a2++;
    }
  });
  if (!a1 || !a2) endWar(a1 ? 1 : 2);

  if (tickCount % 3 === 0 || phase !== "war") updateSideUI();
  if (phase === "war") setMsg("War in progress · tick " + tickCount + " · " + speed + "x");
}

function endWar(winner) {
  phase = "over";
  updateSideUI();
  var st = sideStats(winner);
  el("ovTitle").textContent = (winner === 1 ? "SIDE A" : "SIDE B") + " WINS 🏆";
  el("ovText").textContent = st.n + " countries survive · " + st.cells + " cells · " + tickCount + " ticks";
  el("ovTitle").style.color = winner === 1 ? "#4ea0f5" : "#f05a5a";
  el("overlay").classList.remove("hidden");
  addLog("🏆 " + (winner === 1 ? "Side A" : "Side B") + " won the war");
  updateSideUI();
}

/* ---------- ინტერფეისი ---------- */

function sideStats(s) {
  var n = 0, tot = 0, cells = 0, army = 0;
  countries.forEach(function (c) {
    if (c.side === s) {
      tot++;
      if (c.alive) { n++; cells += c.cells; army += Math.round(c.army); }
    }
  });
  return { n: n, tot: tot, cells: cells, army: army };
}

function listHtml(s) {
  var arr = countries.filter(function (c) { return c.side === s; });
  arr.sort(function (a, b) { return b.cells - a.cells; });
  var html = "";
  arr.slice(0, 60).forEach(function (c) {
    html += '<div class="row' + (c.alive ? "" : " dead") + '"><i style="background:' + c.color + '"></i>' +
      "<span>" + c.name + "</span><b>" + c.cells + "</b>" +
      (phase !== "setup" ? "<em>⚔" + Math.round(c.army) + "</em>" : "") + "</div>";
  });
  return html || '<div class="empty">— none —</div>';
}

function updateSideUI() {
  var a = sideStats(1), b = sideStats(2);
  el("aStat").textContent = a.n + " countries · " + a.cells + " cells";
  el("bStat").textContent = b.n + " countries · " + b.cells + " cells";
  var tot = a.cells + b.cells;
  el("balA").style.width = tot ? (a.cells / tot * 50 + (tot ? 0 : 0)) * 2 * 0.5 + "%" : "0";
  el("balB").style.width = tot ? (b.cells / tot * 50) * 2 * 0.5 + "%" : "0";
  el("listA").innerHTML = listHtml(1);
  el("listB").innerHTML = listHtml(2);

  var lh = "";
  logLines.slice(0, 16).forEach(function (t) { lh += "<div>" + t + "</div>"; });
  el("log").innerHTML = lh;
}

function updatePauseBtn() {
  el("btnPause").textContent = paused ? "▶ RESUME" : "⏸ PAUSE";
}

function setTool(t) {
  tool = t;
  el("toolA").classList.toggle("on", t === 1);
  el("toolB").classList.toggle("on", t === 2);
  el("toolN").classList.toggle("on", t === 0);
}

function setSpeed(s) {
  speed = s;
  [1, 2, 4, 8].forEach(function (v) {
    el("spd" + v).classList.toggle("on", v === s);
  });
}

function showMode() {
  var war = (phase !== "setup");
  el("tools").classList.toggle("hidden", war);
  el("war").classList.toggle("hidden", !war);
}

/* ---------- თამაშის მდგომარეობა ---------- */

function clearSides() {
  countries.forEach(function (c, k) { setSide(k, 0); });
  updateSideUI();
}

function randomSides() {
  clearSides();
  var pool = [];
  countries.forEach(function (c, k) { if (c.cells > 120) pool.push(k); });
  for (var q = pool.length - 1; q > 0; q--) {
    var z = (Math.random() * (q + 1)) | 0, tmp = pool[q];
    pool[q] = pool[z];
    pool[z] = tmp;
  }
  for (var n = 0; n < Math.min(12, pool.length); n++) setSide(pool[n], n % 2 === 0 ? 1 : 2);
  updateSideUI();
  setMsg("Random sides assigned. Adjust them or press START WAR.");
}

function resetToSetup() {
  owner.set(ownerInit);
  countries.forEach(function (c) {
    c.cells = c.n0;
    c.sx = c.sx0;
    c.sy = c.sy0;
    c.alive = true;
    c.army = 0;
  });
  phase = "setup";
  paused = false;
  acc = 0;
  noFront = 0;
  tickCount = 0;
  flashes = [];
  frontList = [];
  pending = [];
  logLines = [];
  el("overlay").classList.add("hidden");
  updatePauseBtn();
  setSpeed(1);
  showMode();
  dirty = true;
  updateSideUI();
  setMsg("Pick a tool, then click countries on the map.");
}

function startWar() {
  var a = sideStats(1).tot, b = sideStats(2).tot;
  if (!a || !b) {
    setMsg("Choose at least one country for SIDE A and one for SIDE B.");
    return;
  }
  countries.forEach(function (c) { c.army = Math.round(30 + c.cells * 0.35 * c.tech); });
  phase = "war";
  paused = false;
  acc = 0;
  noFront = 0;
  tickCount = 0;
  logLines = [];
  addLog("⚔ The war begins: " + a + " vs " + b + " countries");
  updatePauseBtn();
  showMode();
  updateSideUI();
  setMsg("War in progress…");
}

/* ---------- მაუსი ---------- */

function canvasPoint(e) {
  var rc = cv.getBoundingClientRect();
  return {
    x: (e.clientX - rc.left) * cv.width / rc.width,
    y: (e.clientY - rc.top) * cv.height / rc.height
  };
}

function cellFromEvent(e) {
  if (!landList.length) return -1;
  var p = canvasPoint(e);
  var x = (p.x - view.x) / view.z, y = (p.y - view.y) / view.z;
  var c = Math.floor(x / CELL), r = Math.floor(y / CELL);
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return -1;
  var i = r * COLS + c;
  return land[i] ? i : -1;
}

function setHover(k) {
  if (k === hoverK) return;
  hoverK = k;
  hoverCells = [];
  if (k >= 0 && phase === "setup") {
    for (var n = 0; n < landList.length; n++) {
      if (owner[landList[n]] === k) hoverCells.push(landList[n]);
    }
  }
}

function showTip(e, i) {
  var tip = el("tip");
  if (i < 0) { tip.classList.add("hidden"); return; }
  var C = countries[owner[i]];
  var sname = C.side === 1 ? "SIDE A" : (C.side === 2 ? "SIDE B" : "Neutral");
  var text = "<b>" + C.name + "</b> · " + sname + "<br>Cells: " + C.cells +
    " · Tech: " + C.tech.toFixed(2);
  if (phase !== "setup") text += "<br>Army: " + Math.round(C.army);
  else text += "<br>Click to set as " + (tool === 1 ? "SIDE A" : tool === 2 ? "SIDE B" : "Neutral");
  tip.innerHTML = text;
  tip.classList.remove("hidden");
  var box = el("mapBox").getBoundingClientRect();
  var left = e.clientX - box.left + 14, top = e.clientY - box.top + 14;
  if (left > box.width - 200) left = e.clientX - box.left - 200;
  tip.style.left = left + "px";
  tip.style.top = top + "px";
}

function onMapClick(i) {
  if (i < 0 || phase !== "setup") return;
  var k = owner[i];
  setSide(k, tool);
  updateSideUI();
  var s = sideStats(1).tot, b = sideStats(2).tot;
  setMsg(countries[k].name + " → " + (tool === 1 ? "SIDE A" : tool === 2 ? "SIDE B" : "Neutral") +
    "  (A: " + s + " · B: " + b + ")");
}

cv.addEventListener("pointerdown", function (e) {
  if (!landList.length) return;
  pdrag = { cx: e.clientX, cy: e.clientY, vx: view.x, vy: view.y, moved: false, btn: e.button };
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
});

cv.addEventListener("pointermove", function (e) {
  if (pdrag) {
    var dxp = e.clientX - pdrag.cx, dyp = e.clientY - pdrag.cy;
    if (!pdrag.moved && Math.sqrt(dxp * dxp + dyp * dyp) > 5) pdrag.moved = true;
    if (pdrag.moved) {
      if (view.z > 1) {
        var rc = cv.getBoundingClientRect();
        view.x = pdrag.vx + dxp * cv.width / rc.width;
        view.y = pdrag.vy + dyp * cv.height / rc.height;
        clampView();
        el("tip").classList.add("hidden");
      }
      return;
    }
  }
  var i = cellFromEvent(e);
  showTip(e, i);
  setHover(i >= 0 ? owner[i] : -1);
});

cv.addEventListener("pointerup", function (e) {
  var d = pdrag;
  pdrag = null;
  try { cv.releasePointerCapture(e.pointerId); } catch (err) {}
  if (!d || d.moved || d.btn !== 0) return;
  onMapClick(cellFromEvent(e));
});

cv.addEventListener("pointercancel", function () { pdrag = null; });
cv.addEventListener("pointerleave", function () {
  if (pdrag) return;
  el("tip").classList.add("hidden");
  setHover(-1);
});

cv.addEventListener("wheel", function (e) {
  e.preventDefault();
  if (!landList.length) return;
  var p = canvasPoint(e);
  zoomAt(p.x, p.y, e.deltaY < 0 ? 1.25 : 1 / 1.25);
}, { passive: false });

cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });

/* ---------- მთავარი ციკლი ---------- */

function loop(ts) {
  if (!lastTs) lastTs = ts;
  var dt = ts - lastTs;
  lastTs = ts;
  if (dt > 200) dt = 200;

  if (!lobbyOpen && landList.length) {
    if (phase === "war" && !paused) {
      acc += dt * speed;
      var guard = 0;
      while (acc >= TICK_MS && guard++ < 4) {
        acc -= TICK_MS;
        simTick();
        if (phase !== "war" || paused) break;
      }
      if (acc > TICK_MS * 4) acc = 0;
    }
    render();
  }
  requestAnimationFrame(loop);
}

/* ---------- ღილაკები ---------- */

el("zIn").addEventListener("click", function () { zoomAt(cv.width / 2, cv.height / 2, 1.5); });
el("zOut").addEventListener("click", function () { zoomAt(cv.width / 2, cv.height / 2, 1 / 1.5); });
el("zReset").addEventListener("click", function () { view.z = 1; view.x = 0; view.y = 0; });

el("toolA").addEventListener("click", function () { setTool(1); });
el("toolB").addEventListener("click", function () { setTool(2); });
el("toolN").addEventListener("click", function () { setTool(0); });
el("btnRandom").addEventListener("click", randomSides);
el("btnClear").addEventListener("click", function () { clearSides(); setMsg("All countries are neutral again."); });
el("btnStart").addEventListener("click", startWar);

el("btnPause").addEventListener("click", function () {
  if (phase !== "war") return;
  paused = !paused;
  if (!paused) noFront = 0;
  updatePauseBtn();
});
[1, 2, 4, 8].forEach(function (v) {
  el("spd" + v).addEventListener("click", function () { setSpeed(v); });
});
el("btnRestart").addEventListener("click", resetToSetup);
el("btnAgain").addEventListener("click", resetToSetup);

el("btnMenu").addEventListener("click", function () {
  lobbyOpen = true;
  el("lobby").classList.remove("hidden");
  el("mainMenu").style.display = "flex";
  el("helpMenu").style.display = "none";
});

el("btnPlay").addEventListener("click", function () {
  lobbyOpen = false;
  el("lobby").classList.add("hidden");
  resetToSetup();
});
el("btnHelp").addEventListener("click", function () {
  el("mainMenu").style.display = "none";
  el("helpMenu").style.display = "flex";
});
el("btnHelpBack").addEventListener("click", function () {
  el("helpMenu").style.display = "none";
  el("mainMenu").style.display = "flex";
});

showMode();
updateSideUI();
requestAnimationFrame(loop);
loadWorld(0);
