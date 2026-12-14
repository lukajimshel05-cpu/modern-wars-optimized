var COLS = 720, ROWS = 284, DL = 0.5, LON0 = -180, LAT1 = 84;
var CELL = 2, SS = 2, REACH = 5, TICK_MS = 300;
var SHIP_SPEED = 4, MAX_SHIPS = 60;
var N = COLS * ROWS;
var TOPO_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json",
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
];

/* =====================================================
   ქვეყნების მონაცემები: [მოსახლეობა მლნ, მშპ მლრდ $]
   (მიახლოებითი, ~2023; თავისუფლად შეცვალე)
   ===================================================== */
var DATA = {
  "United States of America": [335, 27400], "China": [1412, 17800], "India": [1428, 3550],
  "Russia": [144, 2020], "Japan": [124, 4210], "Germany": [84, 4450],
  "United Kingdom": [68, 3340], "France": [68, 3030], "Italy": [59, 2250],
  "Canada": [40, 2140], "Brazil": [216, 2170], "South Korea": [52, 1710],
  "Australia": [26, 1720], "Mexico": [128, 1790], "Spain": [48, 1580],
  "Indonesia": [277, 1370], "Turkey": [85, 1110], "Netherlands": [17.6, 1120],
  "Saudi Arabia": [36, 1070], "Switzerland": [8.8, 885], "Poland": [37, 810],
  "Taiwan": [23.5, 755], "Belgium": [11.7, 630], "Argentina": [46, 640],
  "Sweden": [10.5, 590], "Ireland": [5.3, 550], "Austria": [9.1, 516],
  "Israel": [9.8, 510], "Thailand": [72, 510], "United Arab Emirates": [9.4, 510],
  "Norway": [5.5, 485], "Bangladesh": [171, 437], "Vietnam": [99, 430],
  "Malaysia": [34, 400], "Iran": [89, 400], "Egypt": [112, 400],
  "Nigeria": [224, 360], "Denmark": [5.9, 405], "South Africa": [60, 380],
  "Philippines": [117, 437], "Colombia": [52, 363], "Pakistan": [240, 340],
  "Chile": [19.6, 335], "Finland": [5.5, 300], "Romania": [19, 350],
  "Czechia": [10.9, 330], "Portugal": [10.3, 290], "New Zealand": [5.2, 250],
  "Greece": [10.4, 240], "Peru": [34, 267], "Iraq": [45, 250],
  "Kazakhstan": [20, 260], "Algeria": [45, 240], "Ukraine": [37, 180],
  "Hungary": [9.6, 210], "Kuwait": [4.3, 164], "Morocco": [37.8, 144],
  "Ethiopia": [126, 156], "Kenya": [55, 108], "Ecuador": [18, 120],
  "Dominican Rep.": [11.3, 120], "Guatemala": [17.6, 102], "Oman": [4.6, 105],
  "Slovakia": [5.4, 127], "Qatar": [2.7, 213], "Cuba": [11, 107],
  "Venezuela": [28.8, 100], "Belarus": [9.2, 72], "Uzbekistan": [36, 90],
  "Bulgaria": [6.4, 100], "Serbia": [6.7, 75], "Croatia": [3.9, 82],
  "Lithuania": [2.8, 79], "Slovenia": [2.1, 68], "Tanzania": [67, 79],
  "Ghana": [34, 76], "Côte d'Ivoire": [28, 79], "Dem. Rep. Congo": [102, 66],
  "Angola": [36, 84], "Sri Lanka": [22, 84], "Myanmar": [54, 65],
  "Uruguay": [3.4, 77], "Panama": [4.4, 83], "Costa Rica": [5.2, 86],
  "Luxembourg": [0.66, 85], "Libya": [6.9, 50], "Latvia": [1.9, 43],
  "Estonia": [1.4, 41], "Tunisia": [12, 48], "Jordan": [11.3, 51],
  "Uganda": [48, 49], "Lebanon": [5.5, 18], "Cameroon": [28, 48],
  "Bolivia": [12.4, 45], "Paraguay": [6.8, 42], "Zambia": [20.6, 28],
  "Azerbaijan": [10.4, 72], "Turkmenistan": [6.5, 55], "Georgia": [3.7, 30.5],
  "Armenia": [2.8, 24], "Syria": [22, 20], "Yemen": [34, 21],
  "Afghanistan": [41, 15], "Nepal": [30, 40], "Cambodia": [16.9, 31],
  "Laos": [7.5, 15], "Mongolia": [3.4, 19], "North Korea": [26, 18],
  "Senegal": [17.7, 31], "Mozambique": [33, 20], "Madagascar": [30, 16],
  "Zimbabwe": [16.3, 35], "Botswana": [2.6, 20], "Namibia": [2.6, 12],
  "Gabon": [2.4, 20], "Eq. Guinea": [1.7, 12], "Congo": [6, 15],
  "Sudan": [48, 30], "S. Sudan": [11, 5], "Somalia": [18, 10],
  "Chad": [18, 13], "Niger": [27, 17], "Mali": [23, 20],
  "Burkina Faso": [23, 20], "Mauritania": [4.9, 10], "Guinea": [14, 21],
  "Sierra Leone": [8.6, 4], "Liberia": [5.3, 4], "Togo": [9, 9],
  "Benin": [13.7, 19], "Malawi": [20.9, 13], "Rwanda": [14, 14],
  "Burundi": [13, 3], "Eritrea": [3.7, 2.5], "Djibouti": [1.1, 3.5],
  "Central African Rep.": [5.7, 2.6], "Lesotho": [2.3, 2], "eSwatini": [1.2, 4.7],
  "Gambia": [2.7, 2.3], "Guinea-Bissau": [2.1, 1.9], "W. Sahara": [0.6, 1],
  "Honduras": [10.5, 34], "El Salvador": [6.3, 34], "Nicaragua": [7, 17],
  "Haiti": [11.7, 20], "Jamaica": [2.8, 19], "Trinidad and Tobago": [1.4, 28],
  "Guyana": [0.8, 16], "Suriname": [0.6, 3.5], "Belize": [0.4, 3],
  "Moldova": [2.6, 17], "Albania": [2.8, 23], "North Macedonia": [1.8, 14],
  "Bosnia and Herz.": [3.2, 28], "Montenegro": [0.62, 7], "Kosovo": [1.8, 10],
  "Iceland": [0.38, 31], "Cyprus": [1.3, 32], "Kyrgyzstan": [7, 12],
  "Tajikistan": [10, 12], "Bhutan": [0.78, 2.9], "Brunei": [0.45, 15],
  "Papua New Guinea": [10.3, 31], "Fiji": [0.93, 5.5], "Solomon Is.": [0.7, 1.6],
  "Vanuatu": [0.33, 1], "Timor-Leste": [1.4, 2], "Palestine": [5.4, 17],
  "Greenland": [0.056, 3.2], "Puerto Rico": [3.2, 117], "New Caledonia": [0.29, 10],
  "Falkland Is.": [0.003, 0.3], "Somaliland": [6, 2.5], "N. Cyprus": [0.4, 4]
};

// სამხედროობის კოეფიციენტი (ჯარი მოსახლეობასთან შედარებით)
var MIL = {
  "North Korea": 4.0, "Eritrea": 3.0, "Israel": 2.3, "Ukraine": 2.4, "Russia": 2.2,
  "South Korea": 1.8, "Iran": 1.6, "Pakistan": 1.6, "Armenia": 1.6, "Azerbaijan": 1.6,
  "United States of America": 1.5, "Turkey": 1.5, "Saudi Arabia": 1.5, "Taiwan": 1.5,
  "Greece": 1.5, "Syria": 1.5, "Vietnam": 1.4, "Poland": 1.4, "Finland": 1.4,
  "Jordan": 1.4, "Algeria": 1.4, "United Arab Emirates": 1.4, "China": 1.3, "Cuba": 1.3,
  "Egypt": 1.2, "India": 1.2, "Morocco": 1.2, "Norway": 1.2, "Kuwait": 1.2,
  "Oman": 1.2, "Qatar": 1.2
};

var ALIAS = {
  unitedstates: "unitedstatesofamerica", usa: "unitedstatesofamerica",
  russianfederation: "russia", czechrepublic: "czechia", ivorycoast: "cotedivoire",
  macedonia: "northmacedonia", drcongo: "demrepcongo",
  democraticrepublicofthecongo: "demrepcongo", republicofthecongo: "congo",
  swaziland: "eswatini", burma: "myanmar", bosniaandherzegovina: "bosniaandherz",
  centralafricanrepublic: "centralafricanrep", dominicanrepublic: "dominicanrep",
  equatorialguinea: "eqguinea", southsudan: "ssudan", westernsahara: "wsahara",
  solomonislands: "solomonis", falklandislands: "falklandis", timorleste: "timorleste",
  northerncyprus: "ncyprus", eastTimor: "timorleste"
};

function norm(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
}
var LOOK = {}, LOOKMIL = {};
Object.keys(DATA).forEach(function (k) { LOOK[norm(k)] = DATA[k]; });
Object.keys(MIL).forEach(function (k) { LOOKMIL[norm(k)] = MIL[k]; });

// მოსახლეობა → ჯარი, მშპ ერთ სულზე → ჯარისკაცის ხარისხი, მშპ → აღდგენა/ფლოტი
function applyStats(c) {
  var key = norm(c.name);
  if (ALIAS[key]) key = ALIAS[key];
  var d = LOOK[key];
  var pop, gdp;
  if (d) { pop = d[0]; gdp = d[1]; }
  else { pop = Math.max(0.2, c.n0 * 0.01); gdp = pop * 3; }
  c.pop = pop;
  c.gdp = gdp;
  c.gdppc = gdp / pop * 1000;
  c.tech = 0.5 + 0.75 * (1 - Math.exp(-c.gdppc / 30000));
  c.mil = LOOKMIL[key] || 1;
  c.troops0 = Math.max(25, Math.round(12 * Math.pow(pop, 0.95) * c.mil));
}

function fmtPop(m) {
  if (m >= 1) return (m < 10 ? m.toFixed(1) : Math.round(m)) + "M";
  return Math.round(m * 1000) + "k";
}
function fmtGdp(b) {
  if (b >= 1000) return "$" + (b / 1000).toFixed(1) + "T";
  if (b >= 10) return "$" + Math.round(b) + "B";
  return "$" + b.toFixed(1) + "B";
}

var land = new Uint8Array(N);
var owner = new Int16Array(N);
var ownerInit = new Int16Array(N);
var stamp = new Int32Array(N), stampN = 0;
var vstamp = new Int32Array(N), vstampN = 0;
var prevArr = new Int32Array(N);
var queue = new Int32Array(N);
var sideArr = new Int8Array(512);
var threat = new Int32Array(512);
var landList = [], countries = [], tg = [];
var coastCells = [], coastOf = [];

var DR = [-1, -1, -1, 0, 0, 1, 1, 1];
var DC = [-1, 0, 1, -1, 1, -1, 0, 1];

var NEAR8 = [];
(function () {
  for (var dr = -8; dr <= 8; dr++) {
    for (var dc = -8; dc <= 8; dc++) {
      if (dr || dc) NEAR8.push([dr, dc]);
    }
  }
  NEAR8.sort(function (a, b) { return (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]); });
})();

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

// ფლოტი და მოკავშირეები
var ships = [], navalFx = [], arcs = [];
var shipId = 0, bfsBudget = 3, lastAidLog = -99;

function el(id) { return document.getElementById(id); }
function setMsg(t) { el("msg").textContent = t; }
function addLog(t) {
  logLines.unshift(t);
  if (logLines.length > 40) logLines.pop();
}

function maxFleets(k) { return Math.min(4, 1 + Math.floor(countries[k].gdp / 1500)); }
function armyCap(c) { return c.troops0 * 1.5 + 20; }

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
  var arcsT = topo.arcs.map(function (arc) {
    var x = 0, y = 0;
    return arc.map(function (p) {
      if (hasT) { x += p[0]; y += p[1]; return [x * sc[0] + tr[0], y * sc[1] + tr[1]]; }
      return [p[0], p[1]];
    });
  });
  function arcPts(i) { return i >= 0 ? arcsT[i] : arcsT[~i].slice().reverse(); }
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

// 180° მერიდიანის გადაკვეთის გასწორება
function unwrapRing(ring) {
  var out = [], off = 0, prev = ring[0][0];
  for (var i = 0; i < ring.length; i++) {
    var x = ring[i][0] + off;
    if (x - prev > 180) { off -= 360; x -= 360; }
    else if (x - prev < -180) { off += 360; x += 360; }
    out.push([x, ring[i][1]]);
    prev = x;
  }
  return out;
}

function wrapCopies(rings) {
  var out = [];
  rings.forEach(function (rg) {
    if (!rg.length) return;
    var u = unwrapRing(rg), mn = 1e9, mx = -1e9;
    u.forEach(function (p) {
      if (p[0] < mn) mn = p[0];
      if (p[0] > mx) mx = p[0];
    });
    out.push(u);
    if (mx > 180) out.push(u.map(function (p) { return [p[0] - 360, p[1]]; }));
    if (mn < -180) out.push(u.map(function (p) { return [p[0] + 360, p[1]]; }));
  });
  return out;
}

function rasterize(rings, k) {
  rings = wrapCopies(rings);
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
    var c = {
      name: f.name, cells: cnt, n0: cnt, sx: 0, sy: 0, sx0: 0, sy0: 0,
      army: 0, side: 0, alive: true, color: "#777",
      pop: 1, gdp: 3, gdppc: 3000, tech: 0.6, mil: 1, troops0: 25
    };
    applyStats(c);
    countries.push(c);
    tg.push([]);
  });

  landList = [];
  coastCells = [];
  for (var i = 0; i < N; i++) {
    if (!land[i]) continue;
    landList.push(i);
    var o = owner[i], r = (i / COLS) | 0, c = i - r * COLS;
    countries[o].sx += c;
    countries[o].sy += r;
    var coastal =
      (r > 0 && !land[i - COLS]) || (r < ROWS - 1 && !land[i + COLS]) ||
      (c > 0 && !land[i - 1]) || (c < COLS - 1 && !land[i + 1]);
    if (coastal) coastCells.push(i);
  }
  coastOf = countries.map(function () { return []; });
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

/* ---------- ხატვა: ფლოტი, რკალები, ეფექტები ---------- */

function drawShips(now) {
  var sz = 8 / Math.pow(view.z, 0.55);
  var lw = 1 / Math.sqrt(view.z);
  for (var n = 0; n < ships.length; n++) {
    var s = ships[n];
    var cur = s.path[s.pi];
    var r = (cur / COLS) | 0, c = cur - r * COLS;
    var nx = s.path[Math.min(s.pi + 1, s.path.length - 1)];
    var dx = 1, dy = 0;
    if (nx !== cur) {
      var nr = (nx / COLS) | 0;
      dy = nr - r;
      dx = (nx - nr * COLS) - c;
    } else if (s.pi > 0) {
      var pv = s.path[s.pi - 1], pr = (pv / COLS) | 0;
      dy = r - pr;
      dx = c - (pv - pr * COLS);
    }
    var x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;

    if (s.fight) {
      ctx.beginPath();
      ctx.arc(x, y, sz * (1.4 + 0.3 * Math.sin(now / 90)), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,120,40,0.9)";
      ctx.lineWidth = 1.5 * lw;
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath();
    ctx.moveTo(sz, 0);
    ctx.lineTo(-sz * 0.7, sz * 0.6);
    ctx.lineTo(-sz * 0.35, 0);
    ctx.lineTo(-sz * 0.7, -sz * 0.6);
    ctx.closePath();
    ctx.fillStyle = s.side === 1 ? "#4ea0f5" : "#f05a5a";
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.restore();
  }
}

function drawArcs(now) {
  arcs = arcs.filter(function (a) { return now - a.t < 1600; });
  arcs.forEach(function (a) {
    var A = countries[a.a], B = countries[a.b];
    if (!A.cells || !B.cells) return;
    var x1 = (A.sx / A.cells + 0.5) * CELL, y1 = (A.sy / A.cells + 0.5) * CELL;
    var x2 = (B.sx / B.cells + 0.5) * CELL, y2 = (B.sy / B.cells + 0.5) * CELL;
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2 - Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) * 0.25;
    var f = (now - a.t) / 1600;
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.6 / Math.sqrt(view.z);
    ctx.strokeStyle = "rgba(90,255,150," + (0.9 * (1 - f)) + ")";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    var px = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * mx + f * f * x2;
    var py = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * my + f * f * y2;
    ctx.beginPath();
    ctx.arc(px, py, 3 / Math.sqrt(view.z), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(150,255,190," + (1 - f * 0.6) + ")";
    ctx.fill();
  });
}

function drawFx(now) {
  navalFx = navalFx.filter(function (f) { return now - f.t < 700; });
  navalFx.forEach(function (f) {
    var p = (now - f.t) / 700;
    ctx.beginPath();
    ctx.arc(f.x, f.y, (2 + f.size * p) / Math.pow(view.z, 0.4), 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(" + f.col + "," + (0.9 * (1 - p)) + ")";
    ctx.lineWidth = 1.6 / Math.sqrt(view.z);
    ctx.stroke();
  });
}

function addFx(cell, col, size) {
  var r = (cell / COLS) | 0, c = cell - r * COLS;
  navalFx.push({ x: (c + 0.5) * CELL, y: (r + 0.5) * CELL, t: performance.now(), col: col, size: size });
  if (navalFx.length > 220) navalFx.splice(0, navalFx.length - 220);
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

  drawArcs(now);
  drawFx(now);
  drawShips(now);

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

/* ---------- სიმულაცია: ხმელეთი ---------- */

function rebuildTargets() {
  var k, n, i, r, c, d, s, o, oj, so;
  for (k = 0; k < tg.length; k++) tg[k].length = 0;
  threat.fill(0);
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
              threat[oj]++;
              if (frontList.length < 3000 && (n & 3) === 0) frontList.push(j);
            }
          }
          break;
        }
      }
    }
  }
}

function rebuildCoast() {
  var k, n, i;
  for (k = 0; k < coastOf.length; k++) coastOf[k].length = 0;
  for (n = 0; n < coastCells.length; n++) {
    i = coastCells[n];
    if (sideArr[owner[i]] !== 0) coastOf[owner[i]].push(i);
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

/* ---------- სიმულაცია: ფლოტი ---------- */

function waterAdj(i) {
  var r = (i / COLS) | 0, c = i - r * COLS;
  var start = (Math.random() * 8) | 0;
  for (var q = 0; q < 8; q++) {
    var d = (start + q) & 7;
    var rr = r + DR[d], cc = c + DC[d];
    if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
    var j = rr * COLS + cc;
    if (!land[j]) return j;
  }
  return -1;
}

function bfsPath(s, g) {
  if (s === g) return [s];
  vstampN++;
  var qh = 0, qt = 0, found = false;
  queue[qt++] = s;
  vstamp[s] = vstampN;
  prevArr[s] = -1;
  while (qh < qt) {
    var cur = queue[qh++];
    var r = (cur / COLS) | 0, c = cur - r * COLS;
    for (var d = 0; d < 8; d++) {
      var rr = r + DR[d], cc = c + DC[d];
      if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
      var j = rr * COLS + cc;
      if (land[j] || vstamp[j] === vstampN) continue;
      if (DR[d] !== 0 && DC[d] !== 0) {
        if (land[r * COLS + cc] || land[rr * COLS + c]) continue;
      }
      vstamp[j] = vstampN;
      prevArr[j] = cur;
      queue[qt++] = j;
      if (j === g) { found = true; break; }
    }
    if (found) break;
  }
  if (!found) return null;
  var path = [], p = g;
  while (p !== -1) { path.push(p); p = prevArr[p]; }
  path.reverse();
  return path;
}

function cheb(a, b) {
  var ar = (a / COLS) | 0, ac = a - ar * COLS;
  var br = (b / COLS) | 0, bc = b - br * COLS;
  return Math.max(Math.abs(ar - br), Math.abs(ac - bc));
}

function fleetCount(k) {
  var n = 0;
  for (var i = 0; i < ships.length; i++) if (ships[i].k === k) n++;
  return n;
}

function spawnFleet(k, goalWater, landTarget, hpFrac) {
  if (bfsBudget <= 0 || goalWater < 0) return false;
  var A = countries[k], ports = coastOf[k];
  if (!ports.length) return false;

  var best = -1, bd = 1e9;
  for (var n = 0; n < 10; n++) {
    var p = ports[(Math.random() * ports.length) | 0];
    var d = cheb(p, goalWater);
    if (d < bd) { bd = d; best = p; }
  }
  var sw = waterAdj(best);
  if (sw < 0) return false;

  // ფლოტის ძალა დამოკიდებულია ეკონომიკაზე (მშპ)
  var power = Math.round(Math.min(A.army * 0.10, 40 + A.gdp * 0.03 + A.cells * 0.2) * hpFrac);
  if (power < 12 || A.army - power < 30) return false;

  bfsBudget--;
  var path = bfsPath(sw, goalWater);
  if (!path) return false;

  A.army -= power;
  ships.push({
    id: ++shipId, k: k, side: A.side, path: path, pi: 0,
    hp: power, hp0: power, land: landTarget, fight: false, age: 0, resp: -99
  });
  return true;
}

function pickInvasion(k) {
  var side = sideArr[k], pool = [];
  for (var i = 0; i < countries.length; i++) {
    if (countries[i].alive && sideArr[i] !== 0 && sideArr[i] !== side && coastOf[i].length) pool.push(i);
  }
  if (!pool.length) return null;
  var dk = pool[(Math.random() * pool.length) | 0];
  var t = coastOf[dk][(Math.random() * coastOf[dk].length) | 0];
  var gw = waterAdj(t);
  if (gw < 0) return null;
  return { t: t, gw: gw };
}

function navySpawn() {
  if (ships.length >= MAX_SHIPS) return;
  for (var k = 0; k < countries.length; k++) {
    if (bfsBudget <= 0 || ships.length >= MAX_SHIPS) return;
    var A = countries[k];
    if (!A.alive || sideArr[k] === 0 || !coastOf[k].length || A.army < 100) continue;
    if (fleetCount(k) >= maxFleets(k)) continue;
    var p = tg[k].length ? 0.015 : 0.08;
    p *= Math.min(2.2, 0.4 + A.gdp / 3000);
    if (Math.random() > p) continue;
    var inv = pickInvasion(k);
    if (!inv) continue;
    spawnFleet(k, inv.gw, inv.t, 0.5 + Math.random() * 0.5);
  }
}

function navyDefend() {
  if (ships.length >= MAX_SHIPS) return;
  for (var n = 0; n < ships.length && bfsBudget > 0; n++) {
    var e = ships[n];
    if (e.land < 0) continue;
    if (tickCount - e.resp < 8) continue;
    var cur = e.path[e.pi], cr = (cur / COLS) | 0, cc = cur - cr * COLS;

    var near = -1;
    for (var q = 0; q < NEAR8.length; q++) {
      var rr = cr + NEAR8[q][0], c2 = cc + NEAR8[q][1];
      if (rr < 0 || rr >= ROWS || c2 < 0 || c2 >= COLS) continue;
      var j = rr * COLS + c2;
      if (land[j]) { near = j; break; }
    }
    if (near < 0) continue;
    var vs = sideArr[owner[near]];
    if (vs === 0 || vs === e.side) continue;
    e.resp = tickCount;

    var cands = [];
    for (var k = 0; k < countries.length; k++) {
      if (countries[k].alive && sideArr[k] === vs && coastOf[k].length && countries[k].army > 100) cands.push(k);
    }
    if (!cands.length) continue;
    var bestK = -1, bestD = 1e9;
    for (var t = 0; t < 12; t++) {
      var kk = cands[(Math.random() * cands.length) | 0];
      var port = coastOf[kk][(Math.random() * coastOf[kk].length) | 0];
      var d = cheb(port, cur);
      if (d < bestD) { bestD = d; bestK = kk; }
    }
    if (bestK < 0 || fleetCount(bestK) >= maxFleets(bestK) + 1) continue;
    spawnFleet(bestK, cur, -1, 1);
  }
}

function findEnemyLandNear(cell, side, rad) {
  var r = (cell / COLS) | 0, c = cell - r * COLS;
  for (var q = 0; q < NEAR8.length; q++) {
    var dr = NEAR8[q][0], dc = NEAR8[q][1];
    if (Math.abs(dr) > rad || Math.abs(dc) > rad) continue;
    var rr = r + dr, cc = c + dc;
    if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
    var j = rr * COLS + cc;
    if (land[j]) {
      var so = sideArr[owner[j]];
      if (so !== 0 && so !== side && countries[owner[j]].alive) return j;
    }
  }
  return -1;
}

function landing(s) {
  var A = countries[s.k];
  var gw = s.path[s.path.length - 1];
  var t = s.land, tgt = -1;
  if (t >= 0 && land[t] && sideArr[owner[t]] !== 0 && sideArr[owner[t]] !== s.side && countries[owner[t]].alive) {
    tgt = t;
  } else {
    tgt = findEnemyLandNear(gw, s.side, 3);
  }
  if (tgt < 0) { A.army += s.hp; return; }

  var troops = s.hp;
  var m = Math.max(1, Math.min(15, Math.floor(troops / 14)));
  var tr = (tgt / COLS) | 0, tc = tgt - tr * COLS;
  var cand = [tgt];
  for (var q = 0; q < 24; q++) {
    var rr = tr + NEAR8[q][0], cc = tc + NEAR8[q][1];
    if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
    var j = rr * COLS + cc;
    if (land[j] && j !== tgt) {
      var so = sideArr[owner[j]];
      if (so !== 0 && so !== s.side) cand.push(j);
    }
  }

  var gained = 0, firstName = countries[owner[tgt]].name;
  for (var n = 0; n < cand.length && gained < m && troops > 5; n++) {
    var cell = cand[n], dk = owner[cell], D = countries[dk];
    if (!D.alive || sideArr[dk] === 0 || sideArr[dk] === s.side) continue;
    var ratio = (troops * A.tech) / (D.army * D.tech * 1.25 + 1);
    var lossA = Math.max(0.3, 0.0045 * D.army * D.tech);
    var lossD = Math.max(0.3, 0.003 * troops * A.tech);
    troops = Math.max(0, troops - lossA);
    D.army = Math.max(0, D.army - lossD);
    if (Math.random() < ratio / (ratio + 1)) {
      conquerSim(s.k, cell);
      gained++;
    }
  }

  if (gained) {
    A.army += troops * 0.7;
    addLog("🚢 " + A.name + " landed in " + firstName + " (+" + gained + " cells)");
    addFx(tgt, "255,255,255", 14);
  } else {
    addLog("✖ " + A.name + " landing at " + firstName + " failed");
    addFx(tgt, "255,70,70", 10);
  }
}

function navyStep() {
  var i, j, n = ships.length;
  if (!n) return;
  var pr = [], pc = [], dmg = [];
  for (i = 0; i < n; i++) {
    var cur = ships[i].path[ships[i].pi];
    pr[i] = (cur / COLS) | 0;
    pc[i] = cur - pr[i] * COLS;
    dmg[i] = 0;
    ships[i].fight = false;
    ships[i].age++;
  }

  // საზღვაო ბრძოლა
  for (i = 0; i < n; i++) {
    var best = -1, bd = 99;
    for (j = 0; j < n; j++) {
      if (ships[j].side === ships[i].side) continue;
      var d = Math.max(Math.abs(pr[i] - pr[j]), Math.abs(pc[i] - pc[j]));
      if (d <= 3 && d < bd) { bd = d; best = j; }
    }
    if (best >= 0) {
      ships[i].fight = true;
      dmg[best] += (0.12 * ships[i].hp + 2) * countries[ships[i].k].tech * (0.6 + 0.8 * Math.random());
      if (Math.random() < 0.4) {
        addFx(ships[best].path[ships[best].pi], "255,160,40", 8);
      }
    }
  }

  // სანაპირო არტილერია
  for (i = 0; i < n; i++) {
    if (ships[i].fight) continue;
    var hit = false;
    for (var dr = -2; dr <= 2 && !hit; dr++) {
      for (var dc = -2; dc <= 2 && !hit; dc++) {
        var rr = pr[i] + dr, cc = pc[i] + dc;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
        var q = rr * COLS + cc;
        if (!land[q]) continue;
        var dk = owner[q], so = sideArr[dk];
        if (so !== 0 && so !== ships[i].side && countries[dk].alive) {
          dmg[i] += 0.003 * countries[dk].army * countries[dk].tech + 0.5;
          hit = true;
        }
      }
    }
  }

  // დანაკარგები და ჩაძირვა
  var alive = [];
  for (i = 0; i < n; i++) {
    var s = ships[i];
    s.hp -= dmg[i];
    if (s.hp <= 0 || !countries[s.k].alive) {
      addFx(s.path[s.pi], "255,70,70", 14);
      if (s.hp0 >= 60 && countries[s.k].alive) addLog("💥 A fleet of " + countries[s.k].name + " was sunk");
    } else {
      alive.push(s);
    }
  }
  ships = alive;

  // გადაადგილება
  var keep = [];
  for (i = 0; i < ships.length; i++) {
    var sh = ships[i];
    var last = sh.path.length - 1;

    if (!sh.fight && sh.pi < last) {
      sh.pi = Math.min(last, sh.pi + SHIP_SPEED);
    }
    if (sh.pi >= last && !sh.fight) {
      if (sh.land >= 0) {
        landing(sh);
        continue;
      }
      // თავდაცვითი ფლოტი: ეძებს ახლომდებარე მტრის გემს
      if (bfsBudget > 0) {
        var cu = sh.path[sh.pi], bestE = -1, bdd = 15;
        for (j = 0; j < ships.length; j++) {
          if (ships[j].side === sh.side) continue;
          var dd = cheb(cu, ships[j].path[ships[j].pi]);
          if (dd < bdd) { bdd = dd; bestE = j; }
        }
        if (bestE >= 0) {
          var np = bfsPath(cu, ships[bestE].path[ships[bestE].pi]);
          bfsBudget--;
          if (np && np.length > 1) { sh.path = np; sh.pi = 0; }
        }
      }
      if (sh.age > 60) {
        countries[sh.k].army += sh.hp;
        continue;
      }
    }
    if (sh.age > 500) {
      countries[sh.k].army += sh.hp;
      continue;
    }
    keep.push(sh);
  }
  ships = keep;
}

/* ---------- სიმულაცია: მოკავშირეები ---------- */

function aidStep() {
  var now = performance.now();
  for (var s = 1; s <= 2; s++) {
    var needy = [], donors = [];
    for (var k = 0; k < countries.length; k++) {
      var c = countries[k];
      if (!c.alive || c.side !== s) continue;
      if (threat[k] > 0) needy.push(k);
      else if (c.army > 150) donors.push(k);
    }
    if (!needy.length || !donors.length) continue;
    needy.sort(function (a, b) { return threat[b] - threat[a]; });

    for (var n = 0; n < Math.min(3, needy.length); n++) {
      var X = countries[needy[n]];
      var yk = donors[(Math.random() * donors.length) | 0];
      var Y = countries[yk];
      var give = Math.min(Y.army * 0.05, 400, armyCap(X) * 1.2 - X.army);
      if (give < 3) continue;
      Y.army -= give;
      X.army += give;
      arcs.push({ a: yk, b: needy[n], t: now });
      if (tickCount - lastAidLog > 15) {
        addLog("🤝 " + Y.name + " sent aid to " + X.name);
        lastAidLog = tickCount;
      }
    }
  }
}

/* ---------- სიმულაცია: ერთი ტაქტი ---------- */

function simTick() {
  tickCount++;
  bfsBudget = 3;
  rebuildTargets();
  rebuildCoast();

  var total = 0, k;
  for (k = 0; k < tg.length; k++) total += tg[k].length;
  if (total === 0 && ships.length === 0) {
    noFront++;
    if (noFront >= 12) {
      paused = true;
      updatePauseBtn();
      setMsg("⚠ The sides cannot reach each other (landlocked or no sea route). Choose other countries.");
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

  // ფლოტი
  navySpawn();
  if (tickCount % 2 === 0) navyDefend();
  navyStep();

  // მოკავშირეების დახმარება
  if (tickCount % 3 === 0) aidStep();

  // ჯარის აღდგენა: მოსახლეობა + ეკონომიკა
  countries.forEach(function (c) {
    if (!c.alive || c.side === 0) return;
    var regen = c.troops0 * 0.004 + c.gdp * 0.0004 + 0.1;
    c.army = Math.min(armyCap(c), c.army + regen);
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
  if (phase === "war") {
    setMsg("War in progress · tick " + tickCount + " · ⚓ " + ships.length + " ships · " + speed + "x");
  }
}

function endWar(winner) {
  phase = "over";
  ships = [];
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
  var shipsBy = {};
  ships.forEach(function (sh) { shipsBy[sh.k] = (shipsBy[sh.k] || 0) + 1; });
  var html = "";
  arr.slice(0, 60).forEach(function (c) {
    var k = countries.indexOf(c);
    var amt = phase !== "setup" ? Math.round(c.army) : c.troops0;
    html += '<div class="row' + (c.alive ? "" : " dead") + '"><i style="background:' + c.color + '"></i>' +
      "<span>" + c.name + (shipsBy[k] ? " ⚓" + shipsBy[k] : "") + "</span><b>" + c.cells + "</b>" +
      "<em>⚔" + amt + "</em></div>";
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
  ships = [];
  navalFx = [];
  arcs = [];
  lastAidLog = -99;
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
  // ჯარი = მოსახლეობა × სამხედროობა
  countries.forEach(function (c) { c.army = c.troops0; });
  phase = "war";
  paused = false;
  acc = 0;
  noFront = 0;
  tickCount = 0;
  ships = [];
  navalFx = [];
  arcs = [];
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
  var text = "<b>" + C.name + "</b> · " + sname +
    "<br>Population: " + fmtPop(C.pop) + " · GDP: " + fmtGdp(C.gdp) +
    "<br>Soldier quality: " + C.tech.toFixed(2) + " · Cells: " + C.cells;
  if (phase !== "setup") text += "<br>Army: " + Math.round(C.army) + "k";
  else text += "<br>Army: " + C.troops0 + "k<br>Click to set as " +
    (tool === 1 ? "SIDE A" : tool === 2 ? "SIDE B" : "Neutral");
  tip.innerHTML = text;
  tip.classList.remove("hidden");
  var box = el("mapBox").getBoundingClientRect();
  var left = e.clientX - box.left + 14, top = e.clientY - box.top + 14;
  if (left > box.width - 230) left = e.clientX - box.left - 230;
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
