window.onerror = function (msg, src, line) {
  var m = document.getElementById("lobbyMsg");
  if (m) m.textContent = "⚠ JS error: " + msg + " (line " + line + ")";
};

// თუ HTML-ში რომელიმე ელემენტი აკლია, კოდი არ გაჩერდება
var _stub = {
  addEventListener: function () {},
  classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
  style: {}, value: "", textContent: "", innerHTML: ""
};

/* =====================================================
   გარჩევადობა: DL = უჯრის ზომა გრადუსებში
   0.5 = ძველი (მსუბუქი), 0.25 = ორჯერ უფრო დეტალური
   ===================================================== */
var DL = 0.25;
var K = 0.5 / DL;          // გარჩევადობის კოეფიციენტი (1 = ძველი)
var KK = K * K;            // ფართობის კოეფიციენტი
var COLS = Math.round(360 / DL), ROWS = Math.round(142 / DL), LON0 = -180, LAT1 = 84;
var CELL = 2 / K, SS = 2, REACH = Math.round(5 * K), TICK_MS = 300;
var NAVY_SPEED = Math.round(3 * K), MAX_FLEETS = 36;
var ZMAX = 16;
var N = COLS * ROWS;
var NSIDES = 4;
var SIDE_NAME = ["Neutral", "SIDE A", "SIDE B", "SIDE C", "SIDE D"];
var SIDE_COL = ["#888888", "#4ea0f5", "#f05a5a", "#3fcf6a", "#f0b030"];
var SIDE_HUE = [40, 212, 2, 135, 42];
var CUSTOM_KEY = "mw_custom_v2";
var TOPO_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json",
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
];

/* =====================================================
   რეკლამა (რედაქტორის ველების განბლოკვა)
   ADS_ENABLED = false  → რეკლამის გარეშე
   ===================================================== */
var ADS_ENABLED = true;
var AD_SECONDS = 5;
var EDIT_FIELDS = ["edPop", "edGdp", "edArmy", "edTech", "edMsl", "edRange", "edAdef"];

/* =====================================================
   აქ ჩასვი შენი რეკლამის ქსელის (SDK) გამოძახება.
   თუ ეს ფუნქცია არსებობს, დემო რეკლამა აღარ გამოჩნდება.
   onReward() გამოიძახე, როცა მომხმარებელმა რეკლამა ნახა;
   onFail() — თუ დახურა ან რეკლამა ვერ ჩაიტვირთა.

   მაგალითი (Google AdSense for Games, adBreak) — მხოლოდ
   საკუთარ საიტზე და დამტკიცების შემდეგ:

   window.MW_showRewardedAd = function (onReward, onFail) {
     adBreak({
       type: "reward", name: "unlock-edit",
       beforeReward: function (showAdFn) { showAdFn(); },
       adViewed: onReward,
       adDismissed: onFail,
       adBreakDone: function (info) { if (info.breakStatus !== "viewed") onFail(); }
     });
   };
   ===================================================== */

/* =====================================================
   ქვეყნების მონაცემები: [მოსახლეობა მლნ, მშპ მლრდ $]
   (მიახლოებითი, ~2023; თამაშშივე შეგიძლია შეცვალო: ✎ EDIT)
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

/* =====================================================
   მსოფლიოს სამხედრო რეიტინგი (1 = ყველაზე ძლიერი)
   (Global Firepower-ის მიახლოებით; შეცვალე რიგი სურვილისამებრ)
   ===================================================== */
var RANK = [
  "United States of America", "Russia", "China", "India", "South Korea",
  "United Kingdom", "Japan", "Turkey", "Pakistan", "Italy",
  "France", "Brazil", "Indonesia", "Germany", "Israel",
  "Iran", "Ukraine", "Spain", "Australia", "Egypt",
  "Poland", "Taiwan", "Vietnam", "Saudi Arabia", "Thailand",
  "Algeria", "Sweden", "Canada", "Greece", "Mexico",
  "Argentina", "Netherlands", "North Korea", "Nigeria", "Colombia",
  "Bangladesh", "Philippines", "Myanmar", "Finland", "Norway",
  "Romania", "Switzerland", "Denmark", "Morocco", "South Africa",
  "Iraq", "Ethiopia", "Malaysia", "Chile", "Peru",
  "United Arab Emirates", "Venezuela", "Czechia", "Portugal", "Belgium",
  "Austria", "Uzbekistan", "Kazakhstan", "Cuba", "Syria",
  "Azerbaijan", "Jordan"
];

var ALIAS = {
  unitedstates: "unitedstatesofamerica", usa: "unitedstatesofamerica",
  russianfederation: "russia", czechrepublic: "czechia", ivorycoast: "cotedivoire",
  macedonia: "northmacedonia", drcongo: "demrepcongo",
  democraticrepublicofthecongo: "demrepcongo", republicofthecongo: "congo",
  swaziland: "eswatini", burma: "myanmar", bosniaandherzegovina: "bosniaandherz",
  centralafricanrepublic: "centralafricanrep", dominicanrepublic: "dominicanrep",
  equatorialguinea: "eqguinea", southsudan: "ssudan", westernsahara: "wsahara",
  solomonislands: "solomonis", falklandislands: "falklandis", timorleste: "timorleste",
  northerncyprus: "ncyprus"
};

function norm(s) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");
}
var LOOK = {}, LOOKMIL = {}, RANKIDX = {};
Object.keys(DATA).forEach(function (k) { LOOK[norm(k)] = DATA[k]; });
Object.keys(MIL).forEach(function (k) { LOOKMIL[norm(k)] = MIL[k]; });
RANK.forEach(function (n, i) { RANKIDX[norm(n)] = i + 1; });

// სამხედრო ძალა რეიტინგის მიხედვით (1 = 12000)
function rankPower(r) {
  if (r <= 10) return 12000 * Math.pow(0.93, r - 1);
  if (r <= 40) return 6250 * Math.pow(0.9, r - 10);
  return 265 * Math.pow(0.97, r - 40);
}

// რაკეტები: მარაგი, დაშორება (უჯრებში), საჰაერო თავდაცვა
function deriveMissiles(c) {
  c.msl0 = Math.round(Math.min(400, 4 + c.power0 * 0.02 + c.gdp * 0.01));
  c.mrange = (c.power0 >= 3000 ? 60 : (c.power0 >= 800 ? 36 : 20)) * K;
  c.adef = Math.max(0.1, Math.min(0.75, 0.15 + 0.5 * (1 - Math.exp(-c.gdppc / 25000))));
}

// მოსახლეობა → ჯარის მასა; რეიტინგი → საერთო ძალა; მშპ → ხარისხი/აღდგენა/ფლოტი
function applyStats(c) {
  var key = norm(c.name);
  if (ALIAS[key]) key = ALIAS[key];
  var d = LOOK[key], pop, gdp;
  if (d) { pop = d[0]; gdp = d[1]; }
  else { pop = Math.max(0.2, c.n0 * 0.01 / KK); gdp = pop * 3; }
  c.pop = pop;
  c.gdp = gdp;
  c.gdppc = gdp / pop * 1000;
  var techGdp = 0.5 + 0.75 * (1 - Math.exp(-c.gdppc / 30000));
  c.mil = LOOKMIL[key] || 1;
  var mpop = Math.max(25, 12 * Math.pow(pop, 0.95) * c.mil);
  var rk = RANKIDX[key] || 0;
  c.rank = rk;
  if (rk) {
    var P = rankPower(rk);
    var q = Math.max(0.6, Math.min(2.6, P / mpop));
    c.tech = q;
    c.troops0 = Math.max(25, Math.round(P / q));
    c.power0 = P;
  } else {
    var P2 = mpop * techGdp;
    c.tech = techGdp;
    if (P2 > 120) { c.troops0 = Math.round(120 / techGdp); P2 = 120; }
    else { c.troops0 = Math.round(mpop); }
    c.power0 = P2;
  }
  deriveMissiles(c);
}

// ეკონომიკიდან ავტომატური გადათვლა (რეიტინგის გარეშე)
function autoFromEconomy(c) {
  c.gdppc = c.gdp / Math.max(0.001, c.pop) * 1000;
  var techGdp = 0.5 + 0.75 * (1 - Math.exp(-c.gdppc / 30000));
  var mpop = Math.max(25, 12 * Math.pow(c.pop, 0.95) * c.mil);
  c.tech = techGdp;
  c.troops0 = Math.round(mpop);
  c.power0 = c.troops0 * c.tech;
  deriveMissiles(c);
}

/* ---------- შენახული ცვლილებები ---------- */

function loadCustomAll() {
  try {
    var s = localStorage.getItem(CUSTOM_KEY);
    return s ? JSON.parse(s) : {};
  } catch (e) { return {}; }
}
function saveCustomAll(d) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(d)); } catch (e) {}
}
function snapDef(c) {
  return { pop: c.pop, gdp: c.gdp, troops0: c.troops0, tech: c.tech, msl0: c.msl0, mrange: c.mrange, adef: c.adef };
}
// შენახვისას დაშორება კილომეტრებშია (გარჩევადობისგან დამოუკიდებელი)
function toSaved(c) {
  return {
    pop: c.pop, gdp: c.gdp, troops0: c.troops0, tech: c.tech, msl0: c.msl0,
    rangeKm: Math.round(c.mrange * 55 / K), adef: c.adef
  };
}
function validOverride(o) {
  return o && isFinite(o.pop) && isFinite(o.gdp) && isFinite(o.troops0) &&
    isFinite(o.tech) && isFinite(o.msl0) && isFinite(o.rangeKm) && isFinite(o.adef);
}
function applyOverride(c, o) {
  c.pop = o.pop;
  c.gdp = o.gdp;
  c.gdppc = c.gdp / Math.max(0.001, c.pop) * 1000;
  c.troops0 = o.troops0;
  c.tech = o.tech;
  c.msl0 = o.msl0;
  c.mrange = o.rangeKm * K / 55;
  c.adef = o.adef;
  c.power0 = c.troops0 * c.tech;
  c.edited = true;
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
function fmtPow(p) {
  var v = p / 120;
  return v < 10 ? v.toFixed(1) : String(Math.round(v));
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
var allyCount = new Int16Array(512);
var allyMat = new Uint8Array(512 * 512);
var attMat = new Uint8Array(512 * 512);
var landList = [], countries = [], tg = [], tsrc = [];
var coastCells = [], coastOf = [];

var DR = [-1, -1, -1, 0, 0, 1, 1, 1];
var DC = [-1, 0, 1, -1, 1, -1, 0, 1];

var R8 = Math.round(8 * K);
var NEAR8 = [];
(function () {
  for (var dr = -R8; dr <= R8; dr++) {
    for (var dc = -R8; dc <= R8; dc++) {
      if (dr || dc) NEAR8.push([dr, dc]);
    }
  }
  NEAR8.sort(function (a, b) { return (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]); });
})();

var cv = document.getElementById("map");
var ctx = cv.getContext("2d");
cv.width = Math.round(COLS * CELL);
cv.height = Math.round(ROWS * CELL);
var base = document.createElement("canvas");
base.width = cv.width * SS;
base.height = cv.height * SS;
var bctx = base.getContext("2d");
var dirty = true;

var view = { z: 1, x: 0, y: 0 };
var pdrag = null;

var phase = "setup";          // setup | war | over
var tool = 1;                 // 1..4 = მხარეები, 0 = ნეიტრალური, 9 = რედაქტორი
var paused = false, speed = 1, acc = 0, lastTs = 0;
var hoverK = -1, hoverCells = [];
var flashes = [], frontList = [], pending = [];
var noFront = 0, tickCount = 0, logLines = [];
var lobbyOpen = true;
var activeSides = [false, false, false, false, false];
var edK = -1;

// ფლოტი, რაკეტები და მოკავშირეები
var fleets = [], navalFx = [], arcs = [], shots = [], rockets = [];
var fleetId = 0, bfsBudget = 3, lastAidLog = -99, lastJointLog = -99, lastMslLog = {};

// რეკლამა
var adUnlocked = {};
var adBusy = false, adTimer = null;

function el(id) { return document.getElementById(id) || _stub; }
function rawEl(id) { return document.getElementById(id); }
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
  if (s >= 1 && s <= NSIDES) return "hsl(" + SIDE_HUE[s] + ",72%," + (36 + v) + "%)";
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
  tsrc = [];
  var custom = loadCustomAll();

  decodeTopo(topo).forEach(function (f) {
    if (f.name === "Antarctica" || f.name === "Fr. S. Antarctic Lands") return;
    var k = countries.length;
    var cnt = rasterize(f.rings, k);
    if (!cnt) return;
    var c = {
      name: f.name, cells: cnt, n0: cnt, sx: 0, sy: 0, sx0: 0, sy0: 0,
      army: 0, side: 0, alive: true, color: "#777", shield: 0, surge: 0, disrupt: 0,
      pop: 1, gdp: 3, gdppc: 3000, tech: 0.6, mil: 1, troops0: 25, rank: 0, power0: 10,
      msl0: 5, mrange: 20 * K, adef: 0.2, missiles: 0, edited: false, def: null
    };
    applyStats(c);
    c.def = snapDef(c);
    var saved = custom[c.name];
    if (validOverride(saved)) applyOverride(c, saved);
    countries.push(c);
    tg.push([]);
    tsrc.push([]);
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
  var lc = rawEl("lobbyMap");
  if (!lc) return;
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
  g.lineWidth = Math.max(0.5, 0.35 * CELL);
  g.strokeStyle = "rgba(0,0,0,0.65)";
  g.stroke(bp);
  g.lineWidth = Math.max(0.4, 0.25 * CELL);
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
  view.z = Math.max(1, Math.min(ZMAX, view.z));
  view.x = Math.min(0, Math.max(cv.width * (1 - view.z), view.x));
  view.y = Math.min(0, Math.max(cv.height * (1 - view.z), view.y));
}

function zoomAt(sx, sy, f) {
  var nz = Math.max(1, Math.min(ZMAX, view.z * f));
  if (nz === view.z) return;
  var wx = (sx - view.x) / view.z, wy = (sy - view.y) / view.z;
  view.z = nz;
  view.x = sx - wx * nz;
  view.y = sy - wy * nz;
  clampView();
}

/* =====================================================
   ფლოტი: ტიპები, შემადგენლობა
   CV = ავიამზიდი, DD = გამანადგურებელი,
   SS = წყალქვეშა ნავი, LS = სადესანტო გემი
   ===================================================== */

var TYPES = ["CV", "DD", "SS", "LS"];
var SHP = { CV: 90, DD: 40, SS: 30, LS: 30 };
var W_SURF = { CV: 2, DD: 1.5, LS: 3, SS: 0 };
var W_TORP = { CV: 3, DD: 2, LS: 2, SS: 0 };
var W_ANY = { CV: 1, DD: 1, LS: 1, SS: 0.3 };
var W_ASW = { SS: 1 };

function composeFleet(B, withLanding) {
  var cv0 = B >= 140 ? Math.min(3, 1 + Math.floor((B - 140) / 220)) : 0;
  var dd = Math.max(1, Math.min(8, Math.floor(B / 45)));
  var ss = B >= 60 ? Math.min(5, Math.floor(B / 70)) : 0;
  var ls = withLanding ? Math.max(1, Math.min(6, Math.floor(B / 55))) : 0;
  var ships = [], i;
  for (i = 0; i < cv0; i++) ships.push({ t: "CV", hp: SHP.CV, max: SHP.CV });
  for (i = 0; i < dd; i++) ships.push({ t: "DD", hp: SHP.DD, max: SHP.DD });
  for (i = 0; i < ss; i++) ships.push({ t: "SS", hp: SHP.SS, max: SHP.SS });
  for (i = 0; i < ls; i++) ships.push({ t: "LS", hp: SHP.LS, max: SHP.LS });
  return ships;
}

function cntType(f, t) {
  var n = 0;
  for (var i = 0; i < f.ships.length; i++) if (f.ships[i].t === t && f.ships[i].hp > 0) n++;
  return n;
}
function fleetHp(f) {
  var h = 0;
  f.ships.forEach(function (s) { if (s.hp > 0) h += s.hp; });
  return h;
}
function fleetMax(f) {
  var h = 0;
  f.ships.forEach(function (s) { h += s.max; });
  return h;
}
function fleetLabel(f) {
  var out = [];
  TYPES.forEach(function (t) {
    var n = cntType(f, t);
    if (n) out.push(t + n);
  });
  return out.join(" ");
}
function lostLabel(lost) {
  var out = [];
  TYPES.forEach(function (t) { if (lost[t]) out.push(t + lost[t]); });
  return out.length ? out.join(" ") : "nothing";
}
function fleetCell(f) { return f.path[f.pi]; }

function troopsNow(f) {
  if (!f.troops0) return 0;
  var hp = 0, mx = 0;
  f.ships.forEach(function (s) {
    if (s.t === "LS") { mx += s.max; if (s.hp > 0) hp += s.hp; }
  });
  return mx ? f.troops0 * hp / mx : 0;
}

function returnFleet(f) {
  var hf = fleetHp(f) / Math.max(1, fleetMax(f));
  countries[f.k].army += Math.round(troopsNow(f) + f.B * 0.5 * hf);
}

function pickShip(f, w) {
  var total = 0, i, s;
  for (i = 0; i < f.ships.length; i++) {
    s = f.ships[i];
    if (s.hp > 0) total += (w[s.t] || 0);
  }
  if (total <= 0) return -1;
  var r = Math.random() * total;
  for (i = 0; i < f.ships.length; i++) {
    s = f.ships[i];
    if (s.hp > 0) {
      r -= (w[s.t] || 0);
      if (r <= 0) return i;
    }
  }
  return -1;
}

function addShot(a, b, kind) {
  var ar = (a / COLS) | 0, ac = a - ar * COLS;
  var br = (b / COLS) | 0, bc = b - br * COLS;
  shots.push({
    x1: (ac + 0.5) * CELL, y1: (ar + 0.5) * CELL,
    x2: (bc + 0.5) * CELL, y2: (br + 0.5) * CELL,
    t: performance.now(), kind: kind
  });
  if (shots.length > 300) shots.splice(0, shots.length - 300);
}

/* ---------- ხატვა: ფლოტი, რაკეტები, რკალები, ეფექტები ---------- */

function drawFleets(now) {
  var lw = 1 / Math.sqrt(view.z);
  for (var n = 0; n < fleets.length; n++) {
    var f = fleets[n];
    var cur = fleetCell(f);
    var r = (cur / COLS) | 0, c = cur - r * COLS;
    var nx = f.path[Math.min(f.pi + 1, f.path.length - 1)];
    var dx = 1, dy = 0;
    if (nx !== cur) {
      var nr = (nx / COLS) | 0;
      dy = nr - r;
      dx = (nx - nr * COLS) - c;
    } else if (f.pi > 0) {
      var pv = f.path[f.pi - 1], pr = (pv / COLS) | 0;
      dy = r - pr;
      dx = c - (pv - pr * COLS);
    }
    if (f.retreat) { dx = -dx; dy = -dy; }
    var x = (c + 0.5) * CELL, y = (r + 0.5) * CELL;
    var sz = (6 + f.ships.length * 0.7) / Math.pow(view.z, 0.55);

    if (f.fight) {
      ctx.beginPath();
      ctx.arc(x, y, sz * (1.5 + 0.3 * Math.sin(now / 90)), 0, Math.PI * 2);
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
    ctx.fillStyle = SIDE_COL[f.side] || "#888";
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    if (cntType(f, "CV")) {                       // ავიამზიდი: თეთრი წრე
      ctx.beginPath();
      ctx.arc(sz * 0.05, 0, sz * 0.26, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
    }
    if (cntType(f, "LS")) {                       // სადესანტო: კვადრატი
      ctx.fillStyle = "#ffd45c";
      ctx.fillRect(-sz * 0.62, -sz * 0.16, sz * 0.3, sz * 0.32);
    }
    if (cntType(f, "SS")) {                       // წყალქვეშა: ბნელი წერტილი
      ctx.beginPath();
      ctx.arc(-sz * 0.25, 0, sz * 0.12, 0, Math.PI * 2);
      ctx.fillStyle = "#0a1a2a";
      ctx.fill();
    }
    ctx.restore();

    var hf = fleetHp(f) / Math.max(1, fleetMax(f));
    var bw = sz * 2, bh = Math.max(1.2 * lw, sz * 0.2);
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(x - bw / 2, y - sz * 1.5, bw, bh);
    ctx.fillStyle = hf > 0.6 ? "#4cc46a" : (hf > 0.3 ? "#e0b030" : "#e04646");
    ctx.fillRect(x - bw / 2, y - sz * 1.5, bw * hf, bh);
  }
}

function drawShots(now) {
  shots = shots.filter(function (s) { return now - s.t < 450; });
  shots.forEach(function (s) {
    var p = (now - s.t) / 450;
    var col = s.kind === "air" ? "255,230,80" :
      (s.kind === "torp" ? "90,200,255" : (s.kind === "asw" ? "150,255,150" : "255,150,60"));
    ctx.strokeStyle = "rgba(" + col + "," + (0.9 * (1 - p)) + ")";
    ctx.lineWidth = (s.kind === "torp" ? 1.8 : 1.2) / Math.sqrt(view.z);
    ctx.setLineDash(s.kind === "air" ? [3, 3] : (s.kind === "asw" ? [1, 3] : []));
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (s.kind === "air") {
      var px = s.x1 + (s.x2 - s.x1) * p, py = s.y1 + (s.y2 - s.y1) * p;
      ctx.beginPath();
      ctx.arc(px, py, 2.2 / Math.sqrt(view.z), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,240,120," + (1 - p * 0.5) + ")";
      ctx.fill();
    }
  });
}

// რაკეტის ტრაექტორია (რკალი)
function msPoint(m, u) {
  var dx = m.x2 - m.x1, dy = m.y2 - m.y1;
  var len = Math.sqrt(dx * dx + dy * dy);
  var mx = (m.x1 + m.x2) / 2, my = (m.y1 + m.y2) / 2 - len * 0.25;
  var a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
  return { x: a * m.x1 + b * mx + c * m.x2, y: a * m.y1 + b * my + c * m.y2 };
}

function drawRockets(now) {
  rockets = rockets.filter(function (m) { return now - m.t0 < m.dur + 200; });
  var lw = 1.6 / Math.sqrt(view.z);
  rockets.forEach(function (m) {
    var p = (now - m.t0) / m.dur;
    if (p < 0 || p > 1) return;
    if (m.ic && p > 0.62) return;
    var steps = 6, pts = [], i;
    for (i = 0; i <= steps; i++) {
      pts.push(msPoint(m, Math.max(0, p - 0.16 * (1 - i / steps))));
    }
    ctx.lineWidth = lw * 1.8;
    ctx.strokeStyle = "rgba(255,120,40,0.35)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.lineWidth = lw;
    ctx.strokeStyle = "rgba(255,230,160,0.95)";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    var h = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(h.x, h.y, 2.4 / Math.sqrt(view.z), 0, Math.PI * 2);
    ctx.fillStyle = SIDE_COL[m.side] || "#fff";
    ctx.fill();
    ctx.lineWidth = 0.8 / Math.sqrt(view.z);
    ctx.strokeStyle = "#fff";
    ctx.stroke();
  });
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
    if (p < 0) return;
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
  if (navalFx.length > 320) navalFx.splice(0, navalFx.length - 320);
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
      ctx.fillRect(c * CELL, r * CELL, CELL + 0.06, CELL + 0.06);
    }
  }

  if (phase === "war" && frontList.length) {
    ctx.fillStyle = "rgba(255,255,255," + (0.35 + 0.3 * Math.sin(now / 160)) + ")";
    for (n = 0; n < frontList.length; n++) {
      i = frontList[n];
      r = (i / COLS) | 0;
      c = i - r * COLS;
      if (((r + c) & 1) === 0) ctx.fillRect(c * CELL - 0.3, r * CELL - 0.3, CELL + 0.6, CELL + 0.6);
    }
  }

  for (n = 0; n < flashes.length; n++) {
    var age = now - flashes[n].t;
    if (age > 500) continue;
    ctx.fillStyle = "rgba(255,255,255," + (0.9 * (1 - age / 500)) + ")";
    i = flashes[n].i;
    r = (i / COLS) | 0;
    c = i - r * COLS;
    ctx.fillRect(c * CELL - 0.5, r * CELL - 0.5, CELL + 1, CELL + 1);
  }

  drawArcs(now);
  drawShots(now);
  drawRockets(now);
  drawFx(now);
  drawFleets(now);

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
      if (!ct.alive || ct.cells < 4 * KK) continue;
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

    // ფლოტის შემადგენლობა (ახლოს მიზუმებისას)
    if (view.z >= 2.2) {
      ctx.font = "bold " + Math.round(9 * scale) + "px Arial";
      for (n = 0; n < fleets.length; n++) {
        var fl = fleets[n], fc = fleetCell(fl);
        var fr = (fc / COLS) | 0, fcc = fc - fr * COLS;
        var fx = (fcc + 0.5) * CELL * view.z + view.x;
        var fy = (fr + 0.5) * CELL * view.z + view.y + 18 * scale;
        if (fx < 0 || fy < 0 || fx > cv.width || fy > cv.height) continue;
        var txt = fleetLabel(fl) + (fl.retreat ? " ↩" : "");
        ctx.lineWidth = 3 * scale;
        ctx.strokeStyle = "rgba(0,0,0,0.85)";
        ctx.strokeText(txt, fx, fy);
        ctx.fillStyle = SIDE_COL[fl.side] || "#fff";
        ctx.fillText(txt, fx, fy);
      }
    }
  }
}

/* ---------- სიმულაცია: ხმელეთი ---------- */

function rebuildTargets() {
  var k, n, i, r, c, d, s, o, oj, so;
  for (k = 0; k < tg.length; k++) { tg[k].length = 0; tsrc[k].length = 0; }
  threat.fill(0);
  allyMat.fill(0);
  attMat.fill(0);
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
            if (sj === so) {
              allyMat[o * 512 + oj] = 1;               // მოკავშირე მეზობელი
            } else if (sj !== 0) {
              tg[o].push(j);
              tsrc[o].push(i);
              threat[oj]++;
              attMat[oj * 512 + o] = 1;                 // o თავს ესხმის oj-ს
              if (frontList.length < 4000 && (n & 3) === 0) frontList.push(j);
            }
          }
          break;
        }
      }
    }
  }

  for (k = 0; k < countries.length; k++) {
    var cntA = 0;
    if (sideArr[k] !== 0 && countries[k].alive) {
      for (var m = 0; m < countries.length; m++) {
        if (allyMat[k * 512 + m] && countries[m].alive) cntA++;
      }
    }
    allyCount[k] = cntA;
  }
}

// რამდენი მოკავშირე უტევს იმავე მტერს ერთდროულად
function coordOf(a, d) {
  var cnt = 0, s = sideArr[a];
  for (var m = 0; m < countries.length; m++) {
    if (m !== a && attMat[d * 512 + m] && sideArr[m] === s && countries[m].alive) cnt++;
  }
  return cnt;
}

function defBonus(dk) {
  var D = countries[dk];
  return (1 + 0.10 * Math.min(4, allyCount[dk])) * (D.shield > 0 ? 1.25 : 1);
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
  if (flashes.length > 2500 * KK) flashes.splice(0, flashes.length - 2500 * KK);

  if (D.cells <= 0) {
    D.alive = false;
    D.army = 0;
    addLog("☠ " + D.name + " was eliminated by " + A.name);
  } else if (D.cells === Math.floor(D.n0 / 2)) {
    addLog("⚠ " + D.name + " lost half of its land");
  }
}

/* ---------- სიმულაცია: რაკეტები ---------- */

function jitterEnemyCell(t0, side, rad) {
  var r0 = (t0 / COLS) | 0, c0 = t0 - r0 * COLS;
  rad = Math.max(1, Math.round(rad));
  for (var a = 0; a < 8; a++) {
    var rr = r0 + ((Math.random() * (2 * rad + 1)) | 0) - rad;
    var cc = c0 + ((Math.random() * (2 * rad + 1)) | 0) - rad;
    if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
    var j = rr * COLS + cc;
    if (land[j]) {
      var so = sideArr[owner[j]];
      if (so !== 0 && so !== side && countries[owner[j]].alive) return j;
    }
  }
  return -1;
}

// გაშვების წერტილი: ქვეყნის ყველაზე ახლო სანაპირო (ან ცენტრი)
function launchSite(k, t) {
  var A = countries[k], ports = coastOf[k];
  var cr = Math.max(0, Math.min(ROWS - 1, Math.round(A.sy / Math.max(1, A.cells))));
  var cc = Math.max(0, Math.min(COLS - 1, Math.round(A.sx / Math.max(1, A.cells))));
  var cen = cr * COLS + cc;
  var best = cen, bd = cheb(cen, t);
  for (var n = 0; n < 10 && ports.length; n++) {
    var p = ports[(Math.random() * ports.length) | 0];
    var d = cheb(p, t);
    if (d < bd) { bd = d; best = p; }
  }
  return { cell: best, d: bd };
}

function launchRocket(src, tcell, jitter, ic, side, delay, dur) {
  var sr = (src / COLS) | 0, sc = src - sr * COLS;
  var tr = (tcell / COLS) | 0, tc = tcell - tr * COLS;
  var jr = tr + (jitter ? Math.round((Math.random() * 5 - 2) * K) : 0);
  var jc = tc + (jitter ? Math.round((Math.random() * 5 - 2) * K) : 0);
  var now = performance.now();
  var m = {
    x1: (sc + 0.5) * CELL, y1: (sr + 0.5) * CELL,
    x2: (jc + 0.5) * CELL, y2: (jr + 0.5) * CELL,
    t0: now + delay, dur: dur, ic: ic, side: side
  };
  rockets.push(m);
  if (rockets.length > 260) rockets.splice(0, rockets.length - 260);
  if (ic) {
    var ip = msPoint(m, 0.62);
    navalFx.push({ x: ip.x, y: ip.y, t: m.t0 + dur * 0.62, col: "255,255,255", size: 6 });
  } else {
    navalFx.push({ x: m.x2, y: m.y2, t: m.t0 + dur, col: "255,90,40", size: 12 });
  }
}

function salvoDur(src, t) {
  var sr = (src / COLS) | 0, sc = src - sr * COLS;
  var tr = (t / COLS) | 0, tc = t - tr * COLS;
  var dist = Math.max(1, Math.sqrt((tr - sr) * (tr - sr) + (tc - sc) * (tc - sc)));
  return 500 + dist * 28 / K;
}

// მიწისზედა დარტყმა
function fireSalvo(k, src, t, n) {
  var A = countries[k], dk = owner[t];
  if (dk < 0) return;
  var D = countries[dk];
  if (!D.alive || sideArr[dk] === 0 || sideArr[dk] === sideArr[k]) return;

  var adef = Math.min(0.9, D.adef + 0.05 * Math.min(3, allyCount[dk]));
  var hitsN = 0, icpt = 0, dur = salvoDur(src, t);
  for (var i = 0; i < n; i++) {
    var ic = Math.random() < adef;
    if (ic) icpt++; else hitsN++;
    launchRocket(src, t, true, ic, A.side, i * 90, dur);
  }
  A.missiles = Math.max(0, A.missiles - n);

  var dmg = 0;
  if (hitsN) {
    dmg = hitsN * (2 + 0.004 * D.army) * (0.8 + 0.4 * Math.min(1.5, A.tech));
    D.army = Math.max(0, D.army - dmg);
    D.disrupt = 3;
  }
  if (n >= 3 && tickCount - (lastMslLog[k] === undefined ? -99 : lastMslLog[k]) > 6) {
    lastMslLog[k] = tickCount;
    addLog("🚀 " + A.name + " fired " + n + " missiles at " + D.name + ": " + hitsN + " hit, " +
      icpt + " intercepted (−" + Math.round(dmg) + "k troops)");
  }
}

function missileGround(k, n) {
  var A = countries[k], t = -1, src = -1;
  if (tg[k].length && Math.random() < 0.7) {
    var m = (Math.random() * tg[k].length) | 0;
    var t0 = tg[k][m];
    src = tsrc[k][m];
    t = jitterEnemyCell(t0, sideArr[k], Math.min(A.mrange, 10 * K));
    if (t < 0 || cheb(src, t) > A.mrange) t = t0;
  } else {
    var pool = [];
    for (var i = 0; i < countries.length; i++) {
      if (countries[i].alive && sideArr[i] !== 0 && sideArr[i] !== sideArr[k] && coastOf[i].length) pool.push(i);
    }
    for (var tries = 0; tries < 4 && pool.length; tries++) {
      var dk = pool[(Math.random() * pool.length) | 0];
      var tt = coastOf[dk][(Math.random() * coastOf[dk].length) | 0];
      var ls = launchSite(k, tt);
      if (ls.d <= A.mrange) { t = tt; src = ls.cell; break; }
    }
  }
  if (t < 0 || src < 0) return false;
  fireSalvo(k, src, t, n);
  return true;
}

// გემსაწინააღმდეგო დარტყმა
function missileShip(k, n) {
  var A = countries[k], bestF = -1, bd = 1e9, srcBest = -1;
  for (var i = 0; i < fleets.length; i++) {
    var F = fleets[i];
    if (F.side === A.side || fleetHp(F) <= 0) continue;
    var ls = launchSite(k, fleetCell(F));
    if (ls.d <= Math.min(A.mrange, 30 * K) && ls.d < bd) { bd = ls.d; bestF = i; srcBest = ls.cell; }
  }
  if (bestF < 0) return false;

  var F2 = fleets[bestF], fc = fleetCell(F2), dur = salvoDur(srcBest, fc);
  var adefF = Math.min(0.85, 0.15 + 0.12 * cntType(F2, "DD") + 0.08 * cntType(F2, "CV"));
  var hitsN = 0, icpt = 0;
  for (var j = 0; j < n; j++) {
    var ic = Math.random() < adefF;
    if (ic) icpt++;
    else {
      hitsN++;
      var si = pickShip(F2, W_SURF);
      if (si < 0) si = pickShip(F2, W_ANY);
      if (si >= 0) {
        var sp = F2.ships[si];
        sp.hp -= 28 * (0.8 + 0.4 * Math.random()) * Math.min(1.5, A.tech);
        if (sp.hp <= 0) F2.lost[sp.t]++;
      }
    }
    launchRocket(srcBest, fc, true, ic, A.side, j * 90, dur);
  }
  A.missiles = Math.max(0, A.missiles - n);
  if (n >= 2 && tickCount - (lastMslLog[k] === undefined ? -99 : lastMslLog[k]) > 6) {
    lastMslLog[k] = tickCount;
    addLog("🚀 " + A.name + " anti-ship salvo (" + n + ") at " + countries[F2.k].name + " fleet [" +
      fleetLabel(F2) + "]: " + hitsN + " hit, " + icpt + " intercepted");
  }
  return true;
}

function missileStep() {
  for (var k = 0; k < countries.length; k++) {
    var c = countries[k];
    if (!c.alive || sideArr[k] === 0 || c.missiles < 1) continue;
    var pLaunch = c.missiles > c.msl0 * 0.3 ? 0.10 : 0.05;
    if (Math.random() > pLaunch) continue;
    var salvo = Math.min(Math.floor(c.missiles), 1 + Math.floor(c.missiles / 25) + ((Math.random() * 3) | 0), 14);
    if (salvo < 1) continue;
    var done = false;
    if (fleets.length && Math.random() < 0.4) done = missileShip(k, salvo);
    if (!done) missileGround(k, salvo);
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
  for (var i = 0; i < fleets.length; i++) if (fleets[i].k === k) n++;
  return n;
}

function spawnFleet(k, goalWater, landTarget, frac) {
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

  // ფლოტის ბიუჯეტი დამოკიდებულია ეკონომიკაზე (მშპ)
  var B = Math.round(Math.min(A.army * 0.10, 40 + A.gdp * 0.03 + A.cells * 0.2 / KK) * frac);
  if (B < 25 || A.army - B < 30) return false;

  bfsBudget--;
  var path = bfsPath(sw, goalWater);
  if (!path) return false;

  A.army -= B;
  var withL = landTarget >= 0;
  var f = {
    id: ++fleetId, k: k, side: A.side, path: path, pi: 0,
    ships: composeFleet(B, withL), troops0: withL ? B * 0.35 : 0, B: B,
    land: landTarget, fight: false, age: 0, resp: -99, retreat: false,
    opp: -1, oppK: -1, lost: { CV: 0, DD: 0, SS: 0, LS: 0 }, label0: ""
  };
  f.label0 = fleetLabel(f);
  fleets.push(f);
  return true;
}

function pickInvasion(k) {
  var side = sideArr[k], pool = [], total = 0;
  for (var i = 0; i < countries.length; i++) {
    if (countries[i].alive && sideArr[i] !== 0 && sideArr[i] !== side && coastOf[i].length) {
      var w = 1 + threat[i] * 0.5 / KK;     // მოკავშირეების მიერ უკვე თავდასხმული ქვეყნები უპირატესია
      pool.push([i, w]);
      total += w;
    }
  }
  if (!pool.length) return null;
  var r = Math.random() * total, dk = pool[0][0];
  for (var q = 0; q < pool.length; q++) {
    r -= pool[q][1];
    if (r <= 0) { dk = pool[q][0]; break; }
  }
  var t = coastOf[dk][(Math.random() * coastOf[dk].length) | 0];
  var gw = waterAdj(t);
  if (gw < 0) return null;
  return { t: t, gw: gw };
}

function navySpawn() {
  if (fleets.length >= MAX_FLEETS) return;
  for (var k = 0; k < countries.length; k++) {
    if (bfsBudget <= 0 || fleets.length >= MAX_FLEETS) return;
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
  if (fleets.length >= MAX_FLEETS) return;
  for (var n = 0; n < fleets.length && bfsBudget > 0; n++) {
    var e = fleets[n];
    if (e.land < 0) continue;
    if (tickCount - e.resp < 8) continue;
    var cur = fleetCell(e), cr = (cur / COLS) | 0, cc = cur - cr * COLS;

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
    if (bestK < 0 || fleetCount(bestK) >= maxFleets(bestK) + 2) continue;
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

function landing(f) {
  var A = countries[f.k];
  var gw = fleetCell(f);
  var t = f.land, tgt = -1;
  if (t >= 0 && land[t] && sideArr[owner[t]] !== 0 && sideArr[owner[t]] !== f.side && countries[owner[t]].alive) {
    tgt = t;
  } else {
    tgt = findEnemyLandNear(gw, f.side, Math.round(3 * K));
  }
  var troops = troopsNow(f);
  if (tgt < 0 || troops < 6) { returnFleet(f); return; }

  var tr0 = Math.round(troops);
  var label = fleetLabel(f);
  var ddN = cntType(f, "DD"), cvN = cntType(f, "CV");
  var m = Math.max(1, Math.min(15 * KK, Math.floor(troops / 14 * KK)));
  var tr = (tgt / COLS) | 0, tc = tgt - tr * COLS;
  var cand = [tgt];
  for (var q = 0; q < 24 * KK && q < NEAR8.length; q++) {
    var rr = tr + NEAR8[q][0], cc = tc + NEAR8[q][1];
    if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
    var j = rr * COLS + cc;
    if (land[j] && j !== tgt) {
      var so = sideArr[owner[j]];
      if (so !== 0 && so !== f.side) cand.push(j);
    }
  }

  var gained = 0, firstName = countries[owner[tgt]].name;
  for (var n = 0; n < cand.length && gained < m && troops > 5; n++) {
    var cell = cand[n], dk = owner[cell], D = countries[dk];
    if (!D.alive || sideArr[dk] === 0 || sideArr[dk] === f.side) continue;
    var dB = defBonus(dk);
    // ავიამზიდის საჰაერო საფარი და გამანადგურებლების საარტილერიო მხარდაჭერა
    var ratio = (troops * A.tech * (1 + 0.08 * ddN + 0.10 * cvN)) / (D.army * D.tech * 1.25 * dB + 1);
    var lossA = Math.max(0.3 / KK, 0.0045 * D.army * D.tech / KK);
    var lossD = Math.max(0.3 / KK, 0.003 * troops * A.tech / dB / KK);
    troops = Math.max(0, troops - lossA);
    D.army = Math.max(0, D.army - lossD);
    if (Math.random() < ratio / (ratio + 1)) {
      conquerSim(f.k, cell);
      gained++;
    }
  }

  var hf = fleetHp(f) / Math.max(1, fleetMax(f));
  A.army += Math.round(f.B * 0.5 * hf);

  if (gained) {
    A.army += troops * 0.7;
    addLog("🚢 " + A.name + " [" + label + "] landed " + tr0 + "k troops in " + firstName +
      " (+" + gained + " cells" + (cvN ? ", air cover" : "") + (ddN ? ", " + ddN + " DD fire support" : "") + ")");
    addFx(tgt, "255,255,255", 14);
  } else {
    addLog("✖ " + A.name + " [" + label + "] landing in " + firstName + " was repelled");
    addFx(tgt, "255,70,70", 10);
  }
}

function navyStep() {
  var n = fleets.length;
  if (!n) return;
  var i, j, pr = [], pc = [];
  for (i = 0; i < n; i++) {
    var c0 = fleetCell(fleets[i]);
    pr[i] = (c0 / COLS) | 0;
    pc[i] = c0 - pr[i] * COLS;
    fleets[i].fight = false;
    fleets[i].age++;
  }

  var hits = [];
  function hit(fi, si, d) { if (si >= 0) hits.push({ f: fi, s: si, d: d }); }
  function rnd() { return 0.7 + 0.6 * Math.random(); }

  // საზღვაო ბრძოლა: ავიაცია, არტილერია, ტორპედოები, ASW
  for (i = 0; i < n; i++) {
    var F = fleets[i], bestJ = -1, bd = 99 * K;
    for (j = 0; j < n; j++) {
      if (fleets[j].side === F.side) continue;
      var dd = Math.max(Math.abs(pr[i] - pr[j]), Math.abs(pc[i] - pc[j]));
      if (dd < bd) { bd = dd; bestJ = j; }
    }
    if (bestJ < 0 || bd > 7 * K) continue;

    var G = fleets[bestJ], q = countries[F.k].tech;
    F.fight = true;
    F.opp = G.id;
    F.oppK = G.k;
    var cF = fleetCell(F), cG = fleetCell(G);
    var cvN = cntType(F, "CV"), ddN = cntType(F, "DD"), ssN = cntType(F, "SS");
    var gDD = cntType(G, "DD"), gSS = cntType(G, "SS");

    if (cvN) {
      var aa = Math.max(0.35, 1 - 0.14 * gDD);
      for (var a = 0; a < cvN; a++) hit(bestJ, pickShip(G, W_SURF), 9 * q * aa * rnd());
      addShot(cF, cG, "air");
    }
    if (ddN && bd <= 3 * K) {
      for (var g = 0; g < ddN; g++) hit(bestJ, pickShip(G, W_ANY), 4.5 * q * rnd());
      addShot(cF, cG, "gun");
    }
    if (ssN && bd <= 2 * K && (F.age & 1) === 0) {
      for (var u = 0; u < ssN; u++) hit(bestJ, pickShip(G, W_TORP), 16 * q * rnd());
      addShot(cF, cG, "torp");
    }
    if (ddN && gSS && bd <= 4 * K) {
      var any = false;
      for (var w = 0; w < ddN; w++) {
        if (Math.random() < 0.35) { hit(bestJ, pickShip(G, W_ASW), 14 * q); any = true; }
      }
      if (any) addShot(cF, cG, "asw");
    }
  }

  // სანაპირო არტილერია
  var SR = Math.round(2 * K);
  for (i = 0; i < n; i++) {
    var Fi = fleets[i];
    if (Fi.fight) continue;
    var done = false;
    for (var dr = -SR; dr <= SR && !done; dr++) {
      for (var dc = -SR; dc <= SR && !done; dc++) {
        var rr = pr[i] + dr, cc = pc[i] + dc;
        if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
        var lc = rr * COLS + cc;
        if (!land[lc]) continue;
        var dk = owner[lc], so = sideArr[dk];
        if (so !== 0 && so !== Fi.side && countries[dk].alive) {
          var Dk = countries[dk];
          var dm = 0.003 * Dk.army * Dk.tech * (Dk.shield > 0 ? 1.2 : 1) + 0.5;
          hit(i, pickShip(Fi, W_ANY), dm * 0.5);
          hit(i, pickShip(Fi, W_SURF), dm * 0.5);
          addShot(lc, fleetCell(Fi), "gun");
          done = true;
        }
      }
    }
  }

  // დანაკარგების გამოყენება
  hits.forEach(function (h) {
    var fl = fleets[h.f], sp = fl.ships[h.s];
    if (sp.hp <= 0) return;
    sp.hp -= h.d;
    if (sp.hp <= 0) {
      fl.lost[sp.t]++;
      addFx(fleetCell(fl), "255,70,70", 9);
    }
  });

  // განადგურებული ფლოტები და უკან დახევა
  var keep = [];
  for (i = 0; i < fleets.length; i++) {
    var X = fleets[i];
    var alive = false;
    for (j = 0; j < X.ships.length; j++) if (X.ships[j].hp > 0) alive = true;

    if (!alive || !countries[X.k].alive) {
      if (countries[X.k].alive && X.B >= 60) {
        var oppLost = "";
        for (j = 0; j < fleets.length; j++) {
          if (fleets[j].id === X.opp) oppLost = " · enemy lost: " + lostLabel(fleets[j].lost);
        }
        addLog("💥 " + countries[X.k].name + " task force [" + X.label0 + "] destroyed" +
          (X.oppK >= 0 ? " by " + countries[X.oppK].name : "") +
          " · lost: " + lostLabel(X.lost) + oppLost);
      }
      addFx(fleetCell(X), "255,70,70", 14);
      continue;
    }

    var hfr = fleetHp(X) / Math.max(1, fleetMax(X));
    if (!X.retreat && hfr < 0.3 && X.fight && Math.random() < 0.35) {
      X.retreat = true;
      if (X.B >= 60) {
        addLog("↩ " + countries[X.k].name + " task force [" + fleetLabel(X) + "] retreats · lost: " + lostLabel(X.lost));
      }
    }
    keep.push(X);
  }
  fleets = keep;

  // გადაადგილება
  var out = [];
  for (i = 0; i < fleets.length; i++) {
    var sh = fleets[i];
    var last = sh.path.length - 1;

    if (sh.retreat) {
      sh.pi = Math.max(0, sh.pi - NAVY_SPEED);
      if (sh.pi === 0) { returnFleet(sh); continue; }
      out.push(sh);
      continue;
    }

    if (!sh.fight && sh.pi < last) {
      sh.pi = Math.min(last, sh.pi + NAVY_SPEED);
    }
    if (sh.pi >= last && !sh.fight) {
      if (sh.land >= 0) {
        landing(sh);
        continue;
      }
      // თავდაცვითი ფლოტი: ეძებს ახლომდებარე მტრის ფლოტს
      if (bfsBudget > 0) {
        var cu = fleetCell(sh), bestE = -1, bdd = 15 * K;
        for (j = 0; j < fleets.length; j++) {
          if (fleets[j].side === sh.side) continue;
          var d2 = cheb(cu, fleetCell(fleets[j]));
          if (d2 < bdd) { bdd = d2; bestE = j; }
        }
        if (bestE >= 0) {
          var np = bfsPath(cu, fleetCell(fleets[bestE]));
          bfsBudget--;
          if (np && np.length > 1) { sh.path = np; sh.pi = 0; }
        }
      }
      if (sh.age > 60) {
        returnFleet(sh);
        continue;
      }
    }
    if (sh.age > 500) {
      returnFleet(sh);
      continue;
    }
    out.push(sh);
  }
  fleets = out;
}

/* ---------- სიმულაცია: მოკავშირეები ---------- */

function aidStep() {
  var now = performance.now();
  for (var s = 1; s <= NSIDES; s++) {
    var needy = [], donors = [], k;
    for (k = 0; k < countries.length; k++) {
      var c = countries[k];
      if (!c.alive || c.side !== s) continue;
      if (threat[k] > 0) needy.push(k);
      else if (c.army > 150) donors.push(k);
    }
    if (!needy.length || !donors.length) continue;
    needy.sort(function (a, b) {
      var sa = threat[a] * (2 - countries[a].army / armyCap(countries[a]));
      var sb = threat[b] * (2 - countries[b].army / armyCap(countries[b]));
      return sb - sa;
    });
    donors.sort(function (a, b) { return countries[b].army - countries[a].army; });

    for (var n = 0; n < Math.min(4, needy.length); n++) {
      var X = countries[needy[n]];
      var yk = donors[Math.min(donors.length - 1, (Math.random() * 3) | 0)];
      var Y = countries[yk];
      var give = Math.min(Y.army * 0.12, 600, armyCap(X) * 1.4 - X.army);
      if (give < 3) continue;
      Y.army -= give;
      X.army += give;
      X.shield = 4;      // დროებითი თავდაცვის ფარი
      X.surge = 4;       // დროებითი შეტევის ზრდა
      arcs.push({ a: yk, b: needy[n], t: now });
      if (tickCount - lastAidLog > 12) {
        addLog("🤝 " + Y.name + " sent " + Math.round(give) + "k troops and air cover to " + X.name);
        lastAidLog = tickCount;
      }
    }
  }
}

/* ---------- სიმულაცია: ერთი ტაქტი ---------- */

function simTick() {
  tickCount++;
  bfsBudget = K > 1 ? 1 : 3;
  rebuildTargets();
  rebuildCoast();

  var total = 0, k;
  for (k = 0; k < tg.length; k++) total += tg[k].length;
  if (total === 0 && fleets.length === 0) {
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
    var steps = Math.min(6 * KK, KK * (1 + Math.floor(A.army / 600))) + (A.surge > 0 ? 2 * KK : 0);
    for (var s = 0; s < steps; s++) {
      var t = list[(Math.random() * list.length) | 0];
      var dk = owner[t];
      var D = countries[dk];
      if (dk === ak || !D.alive || sideArr[dk] === 0 || sideArr[dk] === sideArr[ak]) continue;

      var coord = coordOf(ak, dk);
      var coordB = 1 + 0.12 * Math.min(3, coord);
      var dB = defBonus(dk);
      if (coord >= 1 && tickCount - lastJointLog > 20) {
        addLog("⚔ Joint offensive: " + A.name + " + " + coord + " ally vs " + D.name);
        lastJointLog = tickCount;
      }

      var ratio = (A.army * A.tech * coordB) / (D.army * D.tech * 1.25 * dB + 1);
      var lossA = Math.max(0.2 / KK, 0.0045 * D.army * D.tech / KK);
      var lossD = Math.max(0.2 / KK, 0.003 * A.army * A.tech / dB / KK);
      A.army = Math.max(0, A.army - lossA);
      D.army = Math.max(0, D.army - lossD);
      if (Math.random() < ratio / (ratio + 1)) conquerSim(ak, t);
    }
  });

  // რაკეტები
  missileStep();

  // ფლოტი
  navySpawn();
  if (tickCount % 2 === 0) navyDefend();
  navyStep();

  // მოკავშირეების დახმარება
  if (tickCount % 2 === 0) aidStep();

  // ჯარის და რაკეტების აღდგენა
  countries.forEach(function (c) {
    if (!c.alive || c.side === 0) return;
    var regen = c.troops0 * 0.004 + c.gdp * 0.0004 + 0.1;
    if (c.disrupt > 0) { regen *= 0.5; c.disrupt--; }
    c.army = Math.min(armyCap(c), c.army + regen);
    c.missiles = Math.min(c.msl0 * 1.5 + 10, c.missiles + c.gdp * 0.00001 + 0.02);
    if (c.shield > 0) c.shield--;
    if (c.surge > 0) c.surge--;
  });

  if (pending.length) {
    repaintCells(pending);
    pending.length = 0;
  }

  // გამარჯვება: დარჩენილი მხოლოდ ერთი მხარე
  var aliveBy = [0, 0, 0, 0, 0];
  countries.forEach(function (c) { if (c.alive && c.side > 0) aliveBy[c.side]++; });
  var live = [];
  for (var sd = 1; sd <= NSIDES; sd++) {
    if (activeSides[sd] && aliveBy[sd] > 0) live.push(sd);
  }
  if (live.length <= 1) endWar(live.length ? live[0] : 0);

  if (tickCount % 3 === 0 || phase !== "war") updateSideUI();
  if (phase === "war") {
    setMsg("War in progress · tick " + tickCount + " · ⚓ " + fleets.length + " fleets · 🚀 " +
      rockets.length + " · " + speed + "x");
  }
}

function endWar(winner) {
  phase = "over";
  fleets = [];
  shots = [];
  rockets = [];
  updateSideUI();
  if (winner) {
    var st = sideStats(winner);
    el("ovTitle").textContent = SIDE_NAME[winner] + " WINS 🏆";
    el("ovTitle").style.color = SIDE_COL[winner];
    el("ovText").textContent = st.n + " countries survive · " + st.cells + " cells · " + tickCount + " ticks";
    addLog("🏆 " + SIDE_NAME[winner] + " won the war");
  } else {
    el("ovTitle").textContent = "NO WINNER";
    el("ovTitle").style.color = "#fff";
    el("ovText").textContent = "All sides were destroyed.";
  }
  el("overlay").classList.remove("hidden");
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
  var fleetsBy = {};
  fleets.forEach(function (fl) { fleetsBy[fl.k] = (fleetsBy[fl.k] || 0) + 1; });
  var html = "";
  arr.slice(0, 60).forEach(function (c) {
    var k = countries.indexOf(c);
    var amt = phase !== "setup" ? Math.round(c.army) : c.troops0;
    html += '<div class="row' + (c.alive ? "" : " dead") + '"><i style="background:' + c.color + '"></i>' +
      "<span>" + c.name + (c.edited ? " ✎" : "") + (fleetsBy[k] ? " ⚓" + fleetsBy[k] : "") +
      "</span><b>" + c.cells + "</b><em>⚔" + amt + "</em></div>";
  });
  return html || '<div class="empty">— none —</div>';
}

function updateSideUI() {
  var st = [], totCells = 0, s;
  for (s = 1; s <= NSIDES; s++) {
    st[s] = sideStats(s);
    if (st[s].tot) totCells += st[s].cells;
  }
  var chips = "", segs = "", lists = "";
  for (s = 1; s <= NSIDES; s++) {
    if (!st[s].tot) continue;
    chips += '<div class="chip" style="border-color:' + SIDE_COL[s] + '"><b style="color:' + SIDE_COL[s] + '">' +
      SIDE_NAME[s] + "</b><span>" + st[s].n + " countries · " + st[s].cells + " cells</span></div>";
    if (totCells) {
      segs += '<div style="background:' + SIDE_COL[s] + ";width:" + (st[s].cells / totCells * 100) + '%"></div>';
    }
    lists += '<h3 style="color:' + SIDE_COL[s] + '">' + SIDE_NAME[s] + '</h3><div class="lst">' + listHtml(s) + "</div>";
  }
  el("chips").innerHTML = chips || '<span class="hint">Choose a tool and click countries to form sides</span>';
  el("balance").innerHTML = segs;
  el("sideLists").innerHTML = lists || '<div class="empty">No sides yet</div>';

  var lh = "";
  logLines.slice(0, 16).forEach(function (t) { lh += "<div>" + t + "</div>"; });
  el("log").innerHTML = lh;
}

function updatePauseBtn() {
  el("btnPause").textContent = paused ? "▶ RESUME" : "⏸ PAUSE";
}

var TOOL_IDS = { 1: "toolA", 2: "toolB", 3: "toolC", 4: "toolD", 0: "toolN", 9: "toolE" };

function setTool(t) {
  tool = t;
  Object.keys(TOOL_IDS).forEach(function (key) {
    el(TOOL_IDS[key]).classList.toggle("on", +key === t);
  });
}

function toolLabel() {
  if (tool === 9) return "edit";
  return tool ? SIDE_NAME[tool] : "Neutral";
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

/* =====================================================
   რეკლამა: ფანჯარა, საკეტები, განბლოკვა
   ===================================================== */

function injectAdStyles() {
  var st = document.createElement("style");
  st.textContent =
    ".adlocked input{opacity:.55;cursor:pointer;background:#13263d!important}" +
    ".adlockbtn{margin-top:4px;padding:5px 8px;font-size:10px;font-weight:700;letter-spacing:1px;" +
    "color:#ffd45c;background:rgba(255,212,92,.1);border:1px dashed rgba(255,212,92,.6);" +
    "border-radius:6px;cursor:pointer}" +
    ".adlockbtn:hover{background:rgba(255,212,92,.25)}" +
    "#adModal{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;" +
    "background:rgba(2,6,12,.88)}" +
    "#adModal.hidden{display:none!important}" +
    ".adbox{width:420px;max-width:92%;padding:18px;background:#0e1b2c;" +
    "border:1px solid rgba(120,170,220,.35);border-radius:14px;text-align:center;color:#fff}" +
    ".adtag{font-size:11px;letter-spacing:4px;color:#9fc4ea;margin-bottom:10px}" +
    "#adSlot{min-height:200px;display:flex;align-items:center;justify-content:center;border-radius:10px;" +
    "background:linear-gradient(135deg,#1c3a5c,#2a1c4a,#1c3a5c);background-size:300% 300%;" +
    "animation:adbg 4s ease infinite}" +
    "@keyframes adbg{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}" +
    ".adfake b{display:block;font-size:20px;letter-spacing:3px;margin-bottom:6px}" +
    ".adfake span{font-size:12px;color:#c8d8ee}" +
    ".adprog{height:8px;margin:14px 0 8px;background:#2a3442;border-radius:6px;overflow:hidden}" +
    "#adBar{height:100%;width:0;background:linear-gradient(90deg,#43c466,#8fe0a0)}" +
    "#adTxt{font-size:13px;color:#ffd45c;font-weight:700;margin-bottom:12px}" +
    ".adbtns{display:flex;gap:8px;justify-content:center}" +
    ".adbtns button{padding:10px 16px;border:none;border-radius:10px;color:#fff;font-weight:700;" +
    "letter-spacing:1px;cursor:pointer}" +
    "#adClaim{background:linear-gradient(135deg,#43c466,#1f8a3d)}" +
    "#adClaim:disabled{opacity:.4;cursor:not-allowed}" +
    "#adCancel{background:linear-gradient(135deg,#3b4a5e,#27323f)}";
  document.head.appendChild(st);
}

function buildAdModal() {
  var m = document.createElement("div");
  m.id = "adModal";
  m.className = "hidden";
  m.innerHTML =
    '<div class="adbox">' +
    '<div class="adtag">ADVERTISEMENT</div>' +
    '<div id="adSlot"><div class="adfake"><b>YOUR AD HERE</b>' +
    "<span>Demo ad: connect your ad network in window.MW_showRewardedAd</span></div></div>" +
    '<div class="adprog"><div id="adBar"></div></div>' +
    '<div id="adTxt">Reward in 5s</div>' +
    '<div class="adbtns"><button id="adClaim" disabled>✔ UNLOCK</button>' +
    '<button id="adCancel">CANCEL</button></div>' +
    "</div>";
  document.body.appendChild(m);
}

// რეკლამის ჩვენება; onReward გამოიძახება, როცა მომხმარებელმა ნახა
function showRewardedAd(onReward) {
  if (!ADS_ENABLED) { onReward(); return; }
  if (adBusy) return;
  adBusy = true;
  var done = false;

  function finish(ok) {
    if (done) return;
    done = true;
    adBusy = false;
    if (adTimer) { clearInterval(adTimer); adTimer = null; }
    var mm = rawEl("adModal");
    if (mm) mm.classList.add("hidden");
    if (ok) onReward();
  }

  // რეალური რეკლამის ქსელი (თუ ჩართე)
  if (typeof window.MW_showRewardedAd === "function") {
    try {
      window.MW_showRewardedAd(function () { finish(true); }, function () { finish(false); });
      return;
    } catch (e) { /* დემო რეკლამა */ }
  }

  // დემო რეკლამა
  var m = rawEl("adModal"), bar = rawEl("adBar"), txt = rawEl("adTxt");
  var claim = rawEl("adClaim"), cancel = rawEl("adCancel");
  if (!m || !bar || !txt || !claim || !cancel) { finish(true); return; }
  claim.disabled = true;
  bar.style.width = "0%";
  txt.textContent = "Reward in " + AD_SECONDS + "s";
  m.classList.remove("hidden");
  var t0 = performance.now(), dur = AD_SECONDS * 1000;
  adTimer = setInterval(function () {
    var el2 = performance.now() - t0;
    if (el2 >= dur) {
      clearInterval(adTimer);
      adTimer = null;
      bar.style.width = "100%";
      txt.textContent = "✔ Reward ready";
      claim.disabled = false;
    } else {
      bar.style.width = (el2 / dur * 100) + "%";
      txt.textContent = "Reward in " + Math.ceil((dur - el2) / 1000) + "s";
    }
  }, 100);
  claim.onclick = function () { finish(true); };
  cancel.onclick = function () { finish(false); };
}

function setLocked(id, locked) {
  var inp = rawEl(id);
  if (!inp) return;
  inp.readOnly = locked;
  var lab = inp.parentNode;
  if (lab && lab.classList) lab.classList.toggle("adlocked", locked);
  var btn = lab && lab.querySelector ? lab.querySelector(".adlockbtn") : null;
  if (btn) btn.style.display = locked ? "" : "none";
}

function requestUnlock(id, cb) {
  if (!ADS_ENABLED || adUnlocked[id]) { if (cb) cb(); return; }
  showRewardedAd(function () {
    adUnlocked[id] = true;
    if (EDIT_FIELDS.indexOf(id) >= 0) {
      setLocked(id, false);
      var inp = rawEl(id);
      if (inp) inp.focus();
    }
    if (cb) cb();
  });
}

function resetLocks() {
  adUnlocked = {};
  EDIT_FIELDS.forEach(function (id) { setLocked(id, ADS_ENABLED); });
}

function initAdUI() {
  injectAdStyles();
  buildAdModal();
  EDIT_FIELDS.forEach(function (id) {
    var inp = rawEl(id);
    if (!inp || !inp.parentNode) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "adlockbtn";
    btn.textContent = "🔒 WATCH AD TO EDIT";
    btn.addEventListener("click", function (e) { e.preventDefault(); requestUnlock(id); });
    inp.parentNode.appendChild(btn);
    inp.addEventListener("mousedown", function (e) {
      if (inp.readOnly) { e.preventDefault(); requestUnlock(id); }
    });
    inp.addEventListener("focus", function () {
      if (inp.readOnly) { inp.blur(); requestUnlock(id); }
    });
  });
  // დაშორება ახლა კილომეტრებშია
  var rl = rawEl("edRange");
  if (rl && rl.parentNode && rl.parentNode.childNodes[0] && rl.parentNode.childNodes[0].nodeType === 3) {
    rl.parentNode.childNodes[0].nodeValue = "Missile range (km)\n";
  }
  resetLocks();
}

/* ---------- ქვეყნის რედაქტორი ---------- */

function openEditor(k) {
  if (phase !== "setup") { setMsg("Edit countries before the war starts."); return; }
  edK = k;
  var c = countries[k];
  el("edTitle").textContent = c.name + (c.edited ? " ✎" : "");
  el("edSide").value = String(c.side);
  el("edPop").value = +c.pop.toFixed(3);
  el("edGdp").value = +c.gdp.toFixed(1);
  el("edArmy").value = c.troops0;
  el("edTech").value = c.tech.toFixed(2);
  el("edMsl").value = c.msl0;
  el("edRange").value = Math.round(c.mrange * 55 / K);
  el("edAdef").value = Math.round(c.adef * 100);
  resetLocks();
  el("editor").classList.remove("hidden");
}

function closeEditor() {
  el("editor").classList.add("hidden");
  edK = -1;
}

function readNum(id) {
  var x = parseFloat(el(id).value);
  return isFinite(x) ? x : null;
}

function applyEditor() {
  if (edK < 0) return;
  var c = countries[edK];
  var pop = readNum("edPop"), gdp = readNum("edGdp"), army = readNum("edArmy");
  var tech = readNum("edTech"), msl = readNum("edMsl"), rng = readNum("edRange"), ad = readNum("edAdef");

  if (pop !== null && pop > 0) c.pop = pop;
  if (gdp !== null && gdp >= 0) c.gdp = gdp;
  c.gdppc = c.gdp / Math.max(0.001, c.pop) * 1000;
  if (army !== null && army >= 0) c.troops0 = Math.round(army);
  if (tech !== null && tech > 0) c.tech = Math.min(4, tech);
  if (msl !== null && msl >= 0) c.msl0 = Math.round(msl);
  if (rng !== null && rng >= 0) c.mrange = rng * K / 55;
  if (ad !== null) c.adef = Math.max(0, Math.min(0.95, ad / 100));
  c.power0 = c.troops0 * c.tech;
  c.edited = true;
  setSide(edK, parseInt(el("edSide").value, 10) || 0);

  var all = loadCustomAll();
  all[c.name] = toSaved(c);
  saveCustomAll(all);

  setMsg(c.name + " updated ✎");
  closeEditor();
  updateSideUI();
}

function autoEditor() {
  if (edK < 0) return;
  var c = countries[edK];
  var pop = readNum("edPop"), gdp = readNum("edGdp");
  if (pop !== null && pop > 0) c.pop = pop;
  if (gdp !== null && gdp >= 0) c.gdp = gdp;
  autoFromEconomy(c);
  el("edArmy").value = c.troops0;
  el("edTech").value = c.tech.toFixed(2);
  el("edMsl").value = c.msl0;
  el("edRange").value = Math.round(c.mrange * 55 / K);
  el("edAdef").value = Math.round(c.adef * 100);
}

function resetEditor() {
  if (edK < 0) return;
  var c = countries[edK];
  var d = c.def;
  c.pop = d.pop;
  c.gdp = d.gdp;
  c.gdppc = c.gdp / Math.max(0.001, c.pop) * 1000;
  c.troops0 = d.troops0;
  c.tech = d.tech;
  c.msl0 = d.msl0;
  c.mrange = d.mrange;
  c.adef = d.adef;
  c.power0 = c.troops0 * c.tech;
  c.edited = false;
  var all = loadCustomAll();
  delete all[c.name];
  saveCustomAll(all);
  openEditor(edK);
  updateSideUI();
}

/* ---------- თამაშის მდგომარეობა ---------- */

function clearSides() {
  countries.forEach(function (c, k) { setSide(k, 0); });
  updateSideUI();
}

function randomSides() {
  clearSides();
  var pool = [];
  countries.forEach(function (c, k) { if (c.cells > 120 * KK) pool.push(k); });
  for (var q = pool.length - 1; q > 0; q--) {
    var z = (Math.random() * (q + 1)) | 0, tmp = pool[q];
    pool[q] = pool[z];
    pool[z] = tmp;
  }
  var ns = 2 + (Math.random() < 0.5 ? 1 : 0);
  for (var n = 0; n < Math.min(12, pool.length); n++) setSide(pool[n], (n % ns) + 1);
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
    c.missiles = 0;
    c.shield = 0;
    c.surge = 0;
    c.disrupt = 0;
  });
  phase = "setup";
  paused = false;
  acc = 0;
  noFront = 0;
  tickCount = 0;
  flashes = [];
  frontList = [];
  pending = [];
  fleets = [];
  navalFx = [];
  arcs = [];
  shots = [];
  rockets = [];
  lastAidLog = -99;
  lastJointLog = -99;
  lastMslLog = {};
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
  var cnt = [0, 0, 0, 0, 0], active = 0, s;
  countries.forEach(function (c) { if (c.side > 0) cnt[c.side]++; });
  for (s = 1; s <= NSIDES; s++) {
    activeSides[s] = cnt[s] > 0;
    if (activeSides[s]) active++;
  }
  if (active < 2) {
    setMsg("Choose countries for at least two different sides.");
    return;
  }
  countries.forEach(function (c) {
    c.army = c.troops0;
    c.missiles = c.msl0;
    c.shield = 0;
    c.surge = 0;
    c.disrupt = 0;
  });
  phase = "war";
  paused = false;
  acc = 0;
  noFront = 0;
  tickCount = 0;
  fleets = [];
  navalFx = [];
  arcs = [];
  shots = [];
  rockets = [];
  lastMslLog = {};
  logLines = [];
  addLog("⚔ The war begins: " + active + " sides");
  updatePauseBtn();
  showMode();
  updateSideUI();
  setMsg("War in progress…");
}

/* ---------- მაუსი ---------- */
/* ---------- MAP INPUT: MOUSE + MOBILE TOUCH ---------- */

cv.style.touchAction = "none";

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
  var x = (p.x - view.x) / view.z;
  var y = (p.y - view.y) / view.z;

  var c = Math.floor(x / CELL);
  var r = Math.floor(y / CELL);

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
      if (owner[landList[n]] === k) {
        hoverCells.push(landList[n]);
      }
    }
  }
}

function showTip(e, i) {
  var tip = el("tip");

  if (i < 0) {
    tip.classList.add("hidden");
    return;
  }

  var C = countries[owner[i]];
  var sname = C.side ? SIDE_NAME[C.side] : "Neutral";
  var curMsl = phase === "setup" ? C.msl0 : Math.floor(C.missiles);

  var text =
    "<b>" + C.name + "</b> · " + sname +
    (C.edited ? " ✎" : "") +
    "<br>Population: " + fmtPop(C.pop) +
    " · GDP: " + fmtGdp(C.gdp) +
    "<br>Military rank: " + (C.rank ? "#" + C.rank : "—") +
    " · Power: " + fmtPow(C.power0) +
    "<br>Soldier quality: " + C.tech.toFixed(2) +
    " · Cells: " + C.cells +
    "<br>Missiles: " + curMsl +
    " · Range ~" + Math.round(C.mrange * 55 / K) +
    " km · Air def " + Math.round(C.adef * 100) + "%";

  if (phase !== "setup") {
    text += "<br>Army: " + Math.round(C.army) + "k";
  } else {
    text += "<br>Army: " + C.troops0 + "k<br>Click to " +
      (tool === 9 ? "edit" : "set as " + toolLabel());
  }

  tip.innerHTML = text;
  tip.classList.remove("hidden");

  var box = el("mapBox").getBoundingClientRect();
  var left = e.clientX - box.left + 14;
  var top = e.clientY - box.top + 14;

  if (left > box.width - 260) {
    left = e.clientX - box.left - 260;
  }

  tip.style.left = left + "px";
  tip.style.top = top + "px";
}

function onMapClick(i) {
  if (i < 0 || phase !== "setup") return;

  var k = owner[i];

  if (tool === 9) {
    openEditor(k);
    return;
  }

  setSide(k, tool);
  updateSideUI();

  setMsg(countries[k].name + " → " +
    (tool ? SIDE_NAME[tool] : "Neutral"));
}

/* MOBILE POINTER TRACKING */

var activeMapPointers = Object.create(null);
var mapGesture = null;
var ignoreMapTapUntil = 0;

function mapPointerIds() {
  return Object.keys(activeMapPointers);
}

function startMapPinch() {
  var ids = mapPointerIds();
  if (ids.length < 2) return;

  var a = activeMapPointers[ids[0]];
  var b = activeMapPointers[ids[1]];

  var dx = b.x - a.x;
  var dy = b.y - a.y;

  var rc = cv.getBoundingClientRect();

  var midClientX = (a.x + b.x) / 2;
  var midClientY = (a.y + b.y) / 2;

  var midX = (midClientX - rc.left) * cv.width / rc.width;
  var midY = (midClientY - rc.top) * cv.height / rc.height;

  mapGesture = {
    distance: Math.max(1, Math.sqrt(dx * dx + dy * dy)),
    worldX: (midX - view.x) / view.z,
    worldY: (midY - view.y) / view.z
  };

  pdrag = null;
  el("tip").classList.add("hidden");
}

/* POINTER DOWN */

cv.addEventListener("pointerdown", function (e) {
  if (!landList.length) return;

  activeMapPointers[e.pointerId] = {
    x: e.clientX,
    y: e.clientY
  };

  try {
    cv.setPointerCapture(e.pointerId);
  } catch (err) {}

  if (mapPointerIds().length >= 2) {
    startMapPinch();
    return;
  }

  pdrag = {
    pointerId: e.pointerId,
    pointerType: e.pointerType,
    cx: e.clientX,
    cy: e.clientY,
    vx: view.x,
    vy: view.y,
    moved: false,
    btn: e.button
  };
});

/* POINTER MOVE */

cv.addEventListener("pointermove", function (e) {
  if (activeMapPointers[e.pointerId]) {
    activeMapPointers[e.pointerId].x = e.clientX;
    activeMapPointers[e.pointerId].y = e.clientY;
  }

  /* TWO-FINGER ZOOM */
  if (mapGesture && mapPointerIds().length >= 2) {
    var ids = mapPointerIds();
    var a = activeMapPointers[ids[0]];
    var b = activeMapPointers[ids[1]];

    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var distance = Math.max(1, Math.sqrt(dx * dx + dy * dy));

    var rc = cv.getBoundingClientRect();

    var midClientX = (a.x + b.x) / 2;
    var midClientY = (a.y + b.y) / 2;

    var midX = (midClientX - rc.left) * cv.width / rc.width;
    var midY = (midClientY - rc.top) * cv.height / rc.height;

    var newZoom = mapGesture.distance > 0
      ? view.z * (distance / mapGesture.distance)
      : view.z;

    view.z = Math.max(1, Math.min(ZMAX, newZoom));

    view.x = midX - mapGesture.worldX * view.z;
    view.y = midY - mapGesture.worldY * view.z;

    clampView();

    el("tip").classList.add("hidden");
    return;
  }

  /* ONE-FINGER DRAG */
  if (pdrag && pdrag.pointerId === e.pointerId) {
    var dxp = e.clientX - pdrag.cx;
    var dyp = e.clientY - pdrag.cy;

    var threshold = pdrag.pointerType === "touch" ? 8 : 5;

    if (!pdrag.moved &&
        Math.sqrt(dxp * dxp + dyp * dyp) > threshold) {
      pdrag.moved = true;
    }

    if (pdrag.moved) {
      if (view.z > 1) {
        var rc2 = cv.getBoundingClientRect();

        view.x = pdrag.vx + dxp * cv.width / rc2.width;
        view.y = pdrag.vy + dyp * cv.height / rc2.height;

        clampView();
        el("tip").classList.add("hidden");
      }

      return;
    }
  }

  /* MOUSE HOVER */
  if (e.pointerType !== "touch") {
    var i = cellFromEvent(e);
    showTip(e, i);
    setHover(i >= 0 ? owner[i] : -1);
  }
});

/* POINTER UP */

cv.addEventListener("pointerup", function (e) {
  var wasPinching = !!mapGesture;

  delete activeMapPointers[e.pointerId];

  try {
    cv.releasePointerCapture(e.pointerId);
  } catch (err) {}

  if (wasPinching) {
    mapGesture = null;
    pdrag = null;
    ignoreMapTapUntil = Date.now() + 350;
    return;
  }

  var d = pdrag;

  if (!d || d.pointerId !== e.pointerId) return;

  pdrag = null;

  if (d.moved || Date.now() < ignoreMapTapUntil) return;
  if (d.btn !== 0 && d.pointerType !== "touch") return;

  onMapClick(cellFromEvent(e));
});

/* POINTER CANCEL */

cv.addEventListener("pointercancel", function (e) {
  delete activeMapPointers[e.pointerId];

  pdrag = null;
  mapGesture = null;
  ignoreMapTapUntil = Date.now() + 350;
});

/* POINTER LEAVE */

cv.addEventListener("pointerleave", function () {
  if (mapPointerIds().length) return;

  el("tip").classList.add("hidden");
  setHover(-1);
});

/* MOUSE WHEEL ZOOM */

cv.addEventListener("wheel", function (e) {
  e.preventDefault();

  if (!landList.length) return;

  var p = canvasPoint(e);

  zoomAt(
    p.x,
    p.y,
    e.deltaY < 0 ? 1.25 : 1 / 1.25
  );
}, { passive: false });

cv.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});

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
el("toolC").addEventListener("click", function () { setTool(3); });
el("toolD").addEventListener("click", function () { setTool(4); });
el("toolN").addEventListener("click", function () { setTool(0); });
el("toolE").addEventListener("click", function () { setTool(9); });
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

el("edApply").addEventListener("click", applyEditor);
el("edAuto").addEventListener("click", function () { requestUnlock("auto", autoEditor); });
el("edReset").addEventListener("click", resetEditor);
el("edClose").addEventListener("click", closeEditor);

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

initAdUI();
showMode();
updateSideUI();
requestAnimationFrame(loop);
loadWorld(0);
/* =====================================================
   SCENARIO SELECTOR PATCH
   ჩასვი ძველი JS-ის ბოლოში, loadWorld(0);-ის ქვემოთ.
   ===================================================== */


 var MW_HISTORICAL_MAPS = {
  1910: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1914.geojson",
  1942: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1938.geojson"
};

var MW_SELECTED_SCENARIO = 2026;
var MW_SCENARIO_MENU = null;

function mwMakeScenarioMenu() {
  if (MW_SCENARIO_MENU) return MW_SCENARIO_MENU;

  var main = rawEl("mainMenu");
  if (!main || !main.parentNode) return null;

  var style = document.createElement("style");
  style.id = "mwScenarioStyles";
 style.textContent =
  "#mwScenarioMenu{display:none;box-sizing:border-box;width:min(440px,92vw);padding:24px;" +
  "border:1px solid rgba(70,230,140,.42);border-radius:18px;" +
  "background:linear-gradient(145deg,rgba(8,48,35,.98),rgba(5,25,24,.98));" +
  "color:#f2fff7;text-align:center;flex-direction:column;gap:13px;" +
  "box-shadow:0 18px 55px rgba(0,0,0,.48),0 0 30px rgba(40,210,120,.16)}" +
  "#mwScenarioMenu .mw-sc-title{font-size:23px;font-weight:900;letter-spacing:3px;" +
  "color:#55f29a;text-shadow:0 0 16px rgba(55,240,140,.25);margin-bottom:4px}" +
  "#mwScenarioMenu .mw-sc-sub{font-size:11px;letter-spacing:2px;color:#a4d9bc;margin-bottom:10px}" +
  "#mwScenarioMenu button{width:100%;padding:14px 16px;border:1px solid rgba(100,255,160,.28);" +
  "border-radius:11px;background:linear-gradient(135deg,#20bd70,#087b4c);color:#fff;" +
  "font-weight:900;letter-spacing:1.5px;cursor:pointer;" +
  "box-shadow:0 5px 16px rgba(0,180,90,.16);transition:all .18s}" +
  "#mwScenarioMenu button:hover{filter:brightness(1.2);transform:translateY(-2px);" +
  "box-shadow:0 8px 22px rgba(0,220,110,.28)}" +
  "#mwScenarioMenu button:disabled{opacity:.55;cursor:wait;transform:none}" +
  "#mwScenarioMenu .mw-sc-back{background:linear-gradient(135deg,#263e35,#172b27);" +
  "border-color:rgba(150,210,170,.2);color:#c9e8d5;box-shadow:none}" +
  "#mwScenarioStatus{min-height:18px;font-size:12px;color:#a4f5be;font-weight:700}";

  document.head.appendChild(style);

  var box = document.createElement("div");
  box.id = "mwScenarioMenu";
  box.innerHTML =
    '<div class="mw-sc-title">CHOOSE SCENARIO</div>' +
    '<div class="mw-sc-sub">SELECT THE WORLD MAP ERA</div>' +
    '<button type="button" data-scenario="1910">1910</button>' +
    '<button type="button" data-scenario="1942">1942</button>' +
    '<button type="button" data-scenario="2026">2026</button>' +
    '<div id="mwScenarioStatus"></div>' +
    '<button type="button" class="mw-sc-back" id="mwScenarioBack">BACK</button>';

  main.parentNode.insertBefore(box, main.nextSibling);

  box.querySelectorAll("button[data-scenario]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      mwChooseScenario(parseInt(btn.getAttribute("data-scenario"), 10));
    });
  });

  box.querySelector("#mwScenarioBack").addEventListener("click", function () {
    box.style.display = "none";
    main.style.display = "flex";

    var lm = rawEl("lobbyMsg");
    if (lm) lm.textContent = countries.length + " countries ready.";
  });

  MW_SCENARIO_MENU = box;
  return box;
}

function mwScenarioStatus(message) {
  var s = rawEl("mwScenarioStatus");
  if (s) s.textContent = message || "";

  var lm = rawEl("lobbyMsg");
  if (lm && message) lm.textContent = message;
}

function mwSetScenarioButtonsDisabled(disabled) {
  if (!MW_SCENARIO_MENU) return;

  MW_SCENARIO_MENU.querySelectorAll("button[data-scenario]").forEach(function (b) {
    b.disabled = !!disabled;
  });

  var back = rawEl("mwScenarioBack");
  if (back) back.disabled = !!disabled;
}

function mwEnterSelectedScenario() {
  if (MW_SCENARIO_MENU) MW_SCENARIO_MENU.style.display = "none";

  var main = rawEl("mainMenu");
  if (main) main.style.display = "none";

  var help = rawEl("helpMenu");
  if (help) help.style.display = "none";

  lobbyOpen = false;
  el("lobby").classList.add("hidden");
  resetToSetup();
}

function mwDecodeHistoricalGeoJSON(data) {
  var out = [];

  (data.features || []).forEach(function (feature) {
    if (!feature || !feature.geometry) return;

    var geom = feature.geometry;
    var props = feature.properties || {};
    var name = props.NAME || props.name || props.ADMIN || props.NAME_EN;

    if (!name) return;

    var rings = [];

    if (geom.type === "Polygon") {
      (geom.coordinates || []).forEach(function (ring) {
        rings.push(ring);
      });
    } else if (geom.type === "MultiPolygon") {
      (geom.coordinates || []).forEach(function (poly) {
        (poly || []).forEach(function (ring) {
          rings.push(ring);
        });
      });
    } else {
      return;
    }

    if (!rings.length) return;

    // SUBJECTO identifies the authority controlling a historical region.
    var controller = props.SUBJECTO || "";

    if (norm(String(controller)) === norm(String(name))) {
      controller = "";
    }

    out.push({
      name: String(name),
      rings: rings,
      controllerName: String(controller || "")
    });
  });

  return out;
}

var MW_HIST_CONTROLLER_ALIASES = {
  britain: "unitedkingdom",
  greatbritain: "unitedkingdom",
  british: "unitedkingdom",
  britishempire: "unitedkingdom",
  unitedkingdomofgreatbritainandireland: "unitedkingdom",
  uk: "unitedkingdom",
  unitedstates: "unitedstatesofamerica",
  usa: "unitedstatesofamerica",
  empireofjapan: "japan",
  japaneseempire: "japan",
  japan: "empireofjapan",
  russianempire: "russia",
  ussr: "sovietunion",
  sovietunion: "ussr"
};

function mwResolveController(name, byName) {
  if (!name) return -1;

  var key = norm(String(name));

  if (byName[key] !== undefined) {
    return byName[key];
  }

  var alias = MW_HIST_CONTROLLER_ALIASES[key];

  if (alias && byName[alias] !== undefined) {
    return byName[alias];
  }

  return -1;
}

function mwBuildHistoricalWorld(data) {
  land.fill(0);
  owner.fill(-1);

  countries = [];
  tg = [];
  tsrc = [];

  var custom = loadCustomAll();
  var feats = mwDecodeHistoricalGeoJSON(data);

  feats.forEach(function (f) {
    if (countries.length >= 500) return;

    if (
      f.name === "Antarctica" ||
      f.name === "Fr. S. Antarctic Lands"
    ) return;

    var k = countries.length;
    var cnt = rasterize(f.rings, k);

    if (!cnt) return;

    var c = {
      name: f.name,
      controllerName: f.controllerName || "",
      controllerIndex: -1,

      cells: cnt,
      n0: cnt,
      sx: 0,
      sy: 0,
      sx0: 0,
      sy0: 0,

      army: 0,
      side: 0,
      alive: true,
      color: "#777",
      shield: 0,
      surge: 0,
      disrupt: 0,

      pop: 1,
      gdp: 3,
      gdppc: 3000,
      tech: 0.6,
      mil: 1,
      troops0: 25,
      rank: 0,
      power0: 10,

      msl0: 5,
      mrange: 20 * K,
      adef: 0.2,
      missiles: 0,
      edited: false,
      def: null
    };

    applyStats(c);
    c.def = snapDef(c);

    var saved = custom[c.name];
    if (validOverride(saved)) {
      applyOverride(c, saved);
    }

    countries.push(c);
    tg.push([]);
    tsrc.push([]);
  });

  // მოძებნე მთავარი ქვეყნები.
  var byName = Object.create(null);

  countries.forEach(function (c, k) {
    byName[norm(c.name)] = k;
  });

  // თითოეულ დამოკიდებულ რეგიონს მიაბი მაკონტროლებელი ქვეყანა.
  countries.forEach(function (c, k) {
    var controller = mwResolveController(c.controllerName, byName);

    if (controller >= 0 && controller !== k) {
      c.controllerIndex = controller;
    }
  });

  landList = [];
  coastCells = [];

  for (var i = 0; i < N; i++) {
    if (!land[i]) continue;

    landList.push(i);

    var o = owner[i];
    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    countries[o].sx += col;
    countries[o].sy += r;

    var coastal =
      (r > 0 && !land[i - COLS]) ||
      (r < ROWS - 1 && !land[i + COLS]) ||
      (col > 0 && !land[i - 1]) ||
      (col < COLS - 1 && !land[i + 1]);

    if (coastal) coastCells.push(i);
  }

  coastOf = countries.map(function () {
    return [];
  });

  countries.forEach(function (c, k) {
    c.sx0 = c.sx;
    c.sy0 = c.sy;

    sideArr[k] = 0;
    c.color = colorFor(k, 0);
  });

  ownerInit.set(owner);
  dirty = true;
}

// პუპეტის არჩევისას ავტომატურად აირჩევა მთავარი ქვეყანა.
// მთავარი ქვეყნის არჩევისას მასთან დაკავშირებული რეგიონებიც მიჰყვება.
setSide = function (k, s) {
  if (!countries[k]) return;

  var controller = countries[k].controllerIndex;

  if (controller !== undefined && controller >= 0) {
    k = controller;
  }

  function applyOne(index) {
    countries[index].side = s;
    sideArr[index] = s;
    countries[index].color = colorFor(index, s);
  }

  applyOne(k);

  countries.forEach(function (c, index) {
    if (c.controllerIndex === k) {
      applyOne(index);
    }
  });

  dirty = true;
};

function mwLoadHistoricalScenario(year) {
  var url = MW_HISTORICAL_MAPS[year];
  if (!url) return;

  mwSetScenarioButtonsDisabled(true);
  mwScenarioStatus("Loading " + year + " historical map...");

  fetch(url)
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      return response.json();
    })
    .then(function (data) {
      if (!data || !Array.isArray(data.features) || !data.features.length) {
        throw new Error("Historical map data is empty");
      }

      setTimeout(function () {
        try {
          mwBuildHistoricalWorld(data);

          MW_SELECTED_SCENARIO = year;

          drawBase();
          dirty = false;
          paintLobbyMap();

          mwScenarioStatus(
            "Loaded " + countries.length + " historical regions."
          );

          mwEnterSelectedScenario();

        } catch (err) {
          console.error("Historical map build failed:", err);

          mwScenarioStatus(
            "Could not build the historical map: " + err.message
          );

          mwSetScenarioButtonsDisabled(false);
        }
      }, 30);
    })
    .catch(function (err) {
      console.error("Historical map loading failed:", err);

      mwScenarioStatus(
        "Could not load the historical map. Check your internet and try again."
      );

      mwSetScenarioButtonsDisabled(false);
    });
}

function mwLoadModernScenario(index) {
  if (index >= TOPO_URLS.length) {
    mwScenarioStatus(
      "Could not load the modern world map. Check your internet and try again."
    );

    mwSetScenarioButtonsDisabled(false);
    return;
  }

  fetch(TOPO_URLS[index])
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }

      return response.json();
    })
    .then(function (topo) {
      setTimeout(function () {
        try {
          // Uses the original modern TopoJSON world-map builder.
          buildWorld(topo);

          MW_SELECTED_SCENARIO = 2026;

          drawBase();
          dirty = false;
          paintLobbyMap();

          mwScenarioStatus(
            "Modern map loaded: " + countries.length + " countries."
          );

          mwEnterSelectedScenario();

        } catch (err) {
          console.error("Modern map build failed:", err);

          mwScenarioStatus("Could not build the modern world map.");
          mwSetScenarioButtonsDisabled(false);
        }
      }, 30);
    })
    .catch(function () {
      mwLoadModernScenario(index + 1);
    });
}

function mwChooseScenario(year) {
  if (year === 1910 || year === 1942) {
    mwLoadHistoricalScenario(year);
  } else if (year === 2026) {
    mwSetScenarioButtonsDisabled(true);
    mwScenarioStatus("Loading modern world map...");
    mwLoadModernScenario(0);
  }
}

// ძველი ღილაკის დიზაინი რჩება; იცვლება მხოლოდ მისი click ფუნქცია.
function mwReplaceClickHandler(id, handler) {
  var oldButton = rawEl(id);

  if (!oldButton || !oldButton.parentNode) {
    return null;
  }

  var newButton = oldButton.cloneNode(true);
  oldButton.parentNode.replaceChild(newButton, oldButton);

  newButton.addEventListener("click", handler);
  return newButton;
}

mwMakeScenarioMenu();

mwReplaceClickHandler("btnPlay", function () {
  lobbyOpen = true;

  el("lobby").classList.remove("hidden");

  var main = rawEl("mainMenu");
  if (main) main.style.display = "none";

  var help = rawEl("helpMenu");
  if (help) help.style.display = "none";

  if (MW_SCENARIO_MENU) {
    MW_SCENARIO_MENU.style.display = "flex";
  }

  mwScenarioStatus("Choose a scenario.");
  mwSetScenarioButtonsDisabled(false);
});

// Random sides აირჩევს მთავარ ქვეყნებს.
// მათზე დამოკიდებული რეგიონები იმავე მხარეს გადავლენ.
mwReplaceClickHandler("btnRandom", function () {
  clearSides();

  var pool = [];

  countries.forEach(function (c, k) {
    if (
      (c.controllerIndex === undefined || c.controllerIndex < 0) &&
      c.cells > 120 * KK
    ) {
      pool.push(k);
    }
  });

  for (var q = pool.length - 1; q > 0; q--) {
    var z = (Math.random() * (q + 1)) | 0;
    var tmp = pool[q];

    pool[q] = pool[z];
    pool[z] = tmp;
  }

  var ns = 2 + (Math.random() < 0.5 ? 1 : 0);

  for (var n = 0; n < Math.min(12, pool.length); n++) {
    setSide(pool[n], (n % ns) + 1);
  }

  updateSideUI();

  setMsg(
    "Random sides assigned. Dependent regions follow their controlling country."
  );
});
/* ==========================================
   HISTORICAL MILITARY BALANCE FIX — 1942
   ========================================== */

var MW_HISTORICAL_YEAR = 2026;

// ძველი სტატისტიკის ფუნქციის შენახვა
var MW_originalApplyStats = applyStats;

applyStats = function (c) {
  MW_originalApplyStats(c);

  if (MW_HISTORICAL_YEAR !== 1942) return;

  var name = norm(c.name);

  var isUSSR = [
    "ussr",
    "sovietunion",
    "unionofsovietsocialistrepublics",
    "sovietunionussr",
    "russia"
  ].indexOf(name) !== -1;

  var isPoland = name === "poland";

  if (isUSSR) {
    c.pop = 190;
    c.gdp = 500;
    c.gdppc = c.gdp / c.pop * 1000;
    c.mil = 2.0;

    c.rank = 1;
    c.troops0 = 9000;
    c.tech = 1.75;
    c.power0 = c.troops0 * c.tech;

    deriveMissiles(c);
  }

  if (isPoland) {
    c.pop = 35;
    c.gdp = 100;
    c.gdppc = c.gdp / c.pop * 1000;
    c.mil = 1.0;

    c.rank = 15;
    c.troops0 = 1100;
    c.tech = 1.05;
    c.power0 = c.troops0 * c.tech;

    deriveMissiles(c);
  }
};

// ისტორიული სცენარის არჩევისას წელი წინასწარ მიეთითოს
var MW_oldHistoricalLoader = mwLoadHistoricalScenario;

mwLoadHistoricalScenario = function (year) {
  MW_HISTORICAL_YEAR = year;
  MW_oldHistoricalLoader(year);
};

// თანამედროვე რუკაზე ისტორიული ბალანსი არ გამოიყენება
var MW_oldModernLoader = mwLoadModernScenario;

mwLoadModernScenario = function (index) {
  MW_HISTORICAL_YEAR = 2026;
  MW_oldModernLoader(index);
};
/* =====================================================
   MEDIEVAL SCENARIOS UPDATE
   1092 SELJUK
   1121 DIDGORI
   1259 MONGOL
   1683 OTTOMAN
   ===================================================== */

var MW_MEDIEVAL_ACTIVE = false;
var MW_MEDIEVAL_YEAR = 2026;

if (typeof MW_HISTORICAL_YEAR === "undefined") {
  var MW_HISTORICAL_YEAR = 2026;
}

/* ---------- HISTORICAL MAP DATA ---------- */

MW_HISTORICAL_MAPS = {
  1092: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1100.geojson",
  1121: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1100.geojson",
  1259: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1279.geojson",
  1683: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1700.geojson",

  1910: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1914.geojson",
  1942: "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_1938.geojson"
};

/* ---------- SCENARIO BUTTONS ---------- */

if (!MW_SCENARIO_MENU && typeof mwMakeScenarioMenu === "function") {
  MW_SCENARIO_MENU = mwMakeScenarioMenu();
}

if (MW_SCENARIO_MENU) {
  var medievalButtons = [
    [1092, "1092 — SELJUK EMPIRE"],
    [1121, "1121 — BATTLE OF DIDGORI"],
    [1259, "1259 — MONGOL EMPIRE"],
    [1683, "1683 — OTTOMAN EMPIRE"]
  ];

  var firstButton = MW_SCENARIO_MENU.querySelector(
    'button[data-scenario="1910"]'
  );

  medievalButtons.forEach(function (item) {
    var year = item[0];

    if (MW_SCENARIO_MENU.querySelector(
      'button[data-scenario="' + year + '"]'
    )) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-scenario", String(year));
    btn.textContent = item[1];

    btn.addEventListener("click", function () {
      mwChooseScenario(year);
    });

    if (firstButton) {
      MW_SCENARIO_MENU.insertBefore(btn, firstButton);
    } else {
      MW_SCENARIO_MENU.appendChild(btn);
    }
  });
}

/* ---------- MEDIEVAL COUNTRY PRESETS ---------- */

var MW_MEDIEVAL_PRESETS = {
  default: {
    army: 250,
    organization: 1.0,
    morale: 65,
    command: 60,
    treasury: 100,
    food: 85,
    trade: 45,
    agriculture: 55
  },

  seljuk: {
    army: 1300,
    organization: 1.15,
    morale: 78,
    command: 76,
    treasury: 180,
    food: 130,
    trade: 78,
    agriculture: 75
  },

  georgia: {
    army: 600,
    organization: 2.0,
    morale: 95,
    command: 95,
    treasury: 115,
    food: 90,
    trade: 65,
    agriculture: 70
  },

  mongol: {
    army: 1000,
    organization: 1.35,
    morale: 85,
    command: 84,
    treasury: 150,
    food: 110,
    trade: 70,
    agriculture: 60
  },

  ottoman: {
    army: 1200,
    organization: 1.2,
    morale: 80,
    command: 78,
    treasury: 180,
    food: 130,
    trade: 75,
    agriculture: 80
  }
};

function mwMedievalPresetFor(c) {
  var n = norm(c.name);

  if (MW_MEDIEVAL_YEAR === 1121) {
    if (
      n === "kingdomofgeorgia" ||
      n === "georgia"
    ) return MW_MEDIEVAL_PRESETS.georgia;

    if (
      n === "seljukempire" ||
      n === "emirateoftiflis"
    ) return MW_MEDIEVAL_PRESETS.seljuk;
  }

  if (n === "seljukempire") {
    return MW_MEDIEVAL_PRESETS.seljuk;
  }

  if (
    n === "greatkhanate" ||
    n === "ilkhanate" ||
    n === "chagataikhanate" ||
    n === "khanateofthegoldenhorde" ||
    n === "mongolempire"
  ) {
    return MW_MEDIEVAL_PRESETS.mongol;
  }

  if (n === "ottomanempire") {
    return MW_MEDIEVAL_PRESETS.ottoman;
  }

  return MW_MEDIEVAL_PRESETS.default;
}

function mwUpdateMedievalQuality(c) {
  c.tech = c.organization *
    (0.55 + c.command / 200 + c.morale / 300);

  c.tech = Math.max(0.5, Math.min(3, c.tech));
  c.power0 = c.troops0 * c.tech;
}

/* ---------- REMOVE MODERN STATS ---------- */

var MW_previousApplyStats = applyStats;

applyStats = function (c) {
  MW_previousApplyStats(c);

  if (!MW_MEDIEVAL_ACTIVE) return;

  var p = mwMedievalPresetFor(c);

  // Medieval scenarios do not use modern population or GDP.
  c.pop = 0;
  c.gdp = 0;
  c.gdppc = 0;
  c.rank = 0;
  c.mil = 1;

  // Fixed abstract game values, not calculated from map size.
  c.troops0 = p.army;
  c.organization = p.organization;
  c.morale = p.morale;
  c.command = p.command;

  c.treasury = p.treasury;
  c.food = p.food;
  c.trade = p.trade;
  c.agriculture = p.agriculture;

  c.msl0 = 0;
  c.mrange = 0;
  c.adef = 0;
  c.missiles = 0;

  mwUpdateMedievalQuality(c);

  c._mwInitial = {
    treasury: c.treasury,
    food: c.food,
    morale: c.morale
  };
};

/* ---------- PRESET HISTORICAL SIDES ---------- */

function mwAssignNames(names, side) {
  var wanted = names.map(norm);

  countries.forEach(function (c, k) {
    if (wanted.indexOf(norm(c.name)) >= 0) {
      setSide(k, side);
    }
  });
}


 function mwPrepareScenarioSides() {
  if (!MW_MEDIEVAL_ACTIVE) return;

  if (MW_MEDIEVAL_YEAR === 1092) {
    mwAssignNames(["Seljuk Empire"], 1);
  }

  if (MW_MEDIEVAL_YEAR === 1121) {
    mwAssignNames(["Kingdom of Georgia", "Georgia"], 1);
    mwAssignNames(["Seljuk Empire", "Emirate of Tiflis"], 2);
  }

  if (MW_MEDIEVAL_YEAR === 1259) {
    mwAssignNames([
      "Great Khanate",
      "Ilkhanate",
      "Chagatai Khanate",
      "Khanate of the Golden Horde",
      "Mongol Empire"
    ], 1);
  }

  if (MW_MEDIEVAL_YEAR === 1683) {
    mwAssignNames(["Ottoman Empire"], 1);
  }

  updateSideUI();
}
/* ---------- CONNECT MEDIEVAL MODE TO MAP BUILDER ---------- */

var MW_previousHistoricalBuilder = mwBuildHistoricalWorld;

mwBuildHistoricalWorld = function (data) {
  MW_previousHistoricalBuilder(data);

  if (MW_MEDIEVAL_ACTIVE) {
    mwPrepareScenarioSides();
  }
};

/* ---------- MEDIEVAL ECONOMY ---------- */

function mwResetMedievalEconomy() {
  if (!MW_MEDIEVAL_ACTIVE) return;

  countries.forEach(function (c) {
    if (!c._mwInitial) return;

    c.treasury = c._mwInitial.treasury;
    c.food = c._mwInitial.food;
    c.morale = c._mwInitial.morale;

    c.missiles = 0;
    c.msl0 = 0;

    mwUpdateMedievalQuality(c);
  });
}

var MW_previousSimTick = simTick;

simTick = function () {
  MW_previousSimTick();

  if (!MW_MEDIEVAL_ACTIVE || phase !== "war") return;

  countries.forEach(function (c) {
    if (!c.alive || c.side === 0) return;

    var army = Math.max(0, c.army || 0);

    // Trade and farming provide income.
    var income =
      c.trade * 0.002 +
      c.agriculture * 0.002;

    // Abstract upkeep.
    var upkeep = army * 0.00008;

    c.treasury = Math.max(
      0,
      c.treasury + income - upkeep
    );

    c.food = Math.max(
      0,
      Math.min(
        200,
        c.food + c.agriculture * 0.003 - army * 0.00025
      )
    );

    // Morale changes according to food availability.
    if (c.food < 20) {
      c.morale = Math.max(10, c.morale - 0.25);
    } else if (c.food > 65) {
      c.morale = Math.min(100, c.morale + 0.05);
    }

    mwUpdateMedievalQuality(c);
  });

  updateSideUI();
};

/* ---------- HIDE MODERN NAVAL AND MISSILE SYSTEMS ---------- */

var MW_oldMissileStep = missileStep;
missileStep = function () {
  if (MW_MEDIEVAL_ACTIVE) return;
  MW_oldMissileStep();
};

var MW_oldNavySpawn = navySpawn;
navySpawn = function () {
  if (MW_MEDIEVAL_ACTIVE) return;
  MW_oldNavySpawn();
};

var MW_oldNavyDefend = navyDefend;
navyDefend = function () {
  if (MW_MEDIEVAL_ACTIVE) return;
  MW_oldNavyDefend();
};

var MW_oldNavyStep = navyStep;
navyStep = function () {
  if (MW_MEDIEVAL_ACTIVE) return;
  MW_oldNavyStep();
};

/* ---------- MEDIEVAL COUNTRY INFORMATION ---------- */

var MW_oldShowTip = showTip;

showTip = function (e, i) {
  if (!MW_MEDIEVAL_ACTIVE) {
    MW_oldShowTip(e, i);
    return;
  }

  var tip = el("tip");

  if (i < 0) {
    tip.classList.add("hidden");
    return;
  }

  var c = countries[owner[i]];

  var army = phase === "setup"
    ? c.troops0
    : Math.round(c.army);

  tip.innerHTML =
    "<b>" + c.name + "</b>" +
    "<br>🪙 Treasury: " + Math.round(c.treasury) +
    "<br>🌾 Food: " + Math.round(c.food) +
    "<br>Trade: " + Math.round(c.trade) +
    " · Agriculture: " + Math.round(c.agriculture) +
    "<br>Morale: " + Math.round(c.morale) +
    " · Leadership: " + Math.round(c.command) +
    "<br>Army: " + army + "k";

  tip.classList.remove("hidden");

  var box = el("mapBox").getBoundingClientRect();
  var left = e.clientX - box.left + 14;
  var top = e.clientY - box.top + 14;

  if (left > box.width - 260) {
    left = e.clientX - box.left - 260;
  }

  tip.style.left = left + "px";
  tip.style.top = top + "px";
};

/* ---------- MEDIEVAL COUNTRY LIST ---------- */

var MW_oldListHtml = listHtml;

listHtml = function (s) {
  if (!MW_MEDIEVAL_ACTIVE) {
    return MW_oldListHtml(s);
  }

  var arr = countries.filter(function (c) {
    return c.side === s;
  });

  arr.sort(function (a, b) {
    return b.troops0 - a.troops0;
  });

  var html = "";

  arr.slice(0, 60).forEach(function (c) {
    var k = countries.indexOf(c);
    var army = phase !== "setup"
      ? Math.round(c.army)
      : c.troops0;

    html +=
      '<div class="row' + (c.alive ? "" : " dead") + '">' +
      '<i style="background:' + c.color + '"></i>' +
      "<span>" + c.name +
      " · 🪙" + Math.round(c.treasury) +
      " · 🌾" + Math.round(c.food) +
      "</span>" +
      "<b>" + c.cells + "</b>" +
      "<em>⚔" + army + "</em>" +
      "</div>";
  });

  return html || '<div class="empty">— none —</div>';
};

/* ---------- DISABLE MODERN EDITOR IN MEDIEVAL MODE ---------- */

var MW_oldOpenEditor = openEditor;

openEditor = function (k) {
  if (MW_MEDIEVAL_ACTIVE) {
    setMsg(
      "Medieval scenario: manage treasury, food, trade and morale."
    );
    return;
  }

  MW_oldOpenEditor(k);
};

/* ---------- SCENARIO SELECTOR ---------- */

mwChooseScenario = function (year) {
  MW_SELECTED_SCENARIO = year;
  MW_MEDIEVAL_YEAR = year;
  MW_HISTORICAL_YEAR = year;

  MW_MEDIEVAL_ACTIVE =
    year === 1092 ||
    year === 1121 ||
    year === 1259 ||
    year === 1683;

  mwSetScenarioButtonsDisabled(true);

  if (year === 2026) {
    MW_MEDIEVAL_ACTIVE = false;
    mwScenarioStatus("Loading modern world map...");
    mwLoadModernScenario(0);
    return;
  }

  if (
    year === 1910 ||
    year === 1942 ||
    MW_MEDIEVAL_ACTIVE
  ) {
    mwScenarioStatus("Loading " + year + " historical map...");
    mwLoadHistoricalScenario(year);
    return;
  }

  mwSetScenarioButtonsDisabled(false);
};

/* ---------- INITIAL STATE ---------- */

if (MW_MEDIEVAL_ACTIVE) {
  mwResetMedievalEconomy();
}
/* =====================================================
   1683 OTTOMAN MAP FIX
   ===================================================== */

var MW_OTTOMAN_ZONES_URL =
  "https://raw.githubusercontent.com/padisahlaratlasi/padisahlar-atlasi-data/main/zones.geojson";

var MW_OTTOMAN_CHANGES_URL =
  "https://raw.githubusercontent.com/padisahlaratlasi/padisahlar-atlasi-data/main/territorial_changes.csv";


function mwParseCSV(text) {
  var rows = [];
  var row = [];
  var field = "";
  var quoted = false;

  for (var i = 0; i < text.length; i++) {
    var ch = text.charAt(i);

    if (ch === '"' && quoted && text.charAt(i + 1) === '"') {
      field += '"';
      i++;
    } else if (ch === '"') {
      quoted = !quoted;
    } else if (ch === "," && !quoted) {
      row.push(field);
      field = "";
    } else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && text.charAt(i + 1) === "\n") i++;

      row.push(field);

      if (row.some(function (v) { return v !== ""; })) {
        rows.push(row);
      }

      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    if (row.some(function (v) { return v !== ""; })) rows.push(row);
  }

  return rows;
}


function mwBuildOttoman1683Data(baseMap, zonesData, changesText) {
  if (!baseMap || !Array.isArray(baseMap.features)) {
    throw new Error("Invalid 1700 background map.");
  }

  if (!zonesData || !Array.isArray(zonesData.features)) {
    throw new Error("Invalid Ottoman regions data.");
  }

  var rows = mwParseCSV(changesText);

  if (rows.length < 2) {
    throw new Error("Ottoman territory history is empty.");
  }

  var headers = rows[0].map(function (v) {
    return String(v).trim();
  });

  var colYear = headers.indexOf("year");
  var colChange = headers.indexOf("change");
  var colZone = headers.indexOf("zone_id");

  if (colYear < 0 || colChange < 0 || colZone < 0) {
    throw new Error("Historical CSV columns are missing.");
  }

  // Determine which regions belonged to the empire in 1683.
  var latest = Object.create(null);

  for (var r = 1; r < rows.length; r++) {
    var record = rows[r];

    var year = parseInt(record[colYear], 10);
    var zoneId = String(record[colZone] || "").trim();
    var change = String(record[colChange] || "").trim().toLowerCase();

    if (!zoneId || !isFinite(year) || year > 1683) continue;
    if (change !== "gain" && change !== "loss") continue;

    if (!latest[zoneId] || year >= latest[zoneId].year) {
      latest[zoneId] = {
        year: year,
        change: change
      };
    }
  }

  var ottomanPolygons = [];
  var selectedZoneCount = 0;

  zonesData.features.forEach(function (feature) {
    if (!feature || !feature.geometry) return;

    var props = feature.properties || {};
    var id = String(props.id || props.zone_id || "").trim();
    var state = latest[id];

    if (!id || !state || state.change !== "gain") return;

    var geom = feature.geometry;

    if (geom.type === "MultiPolygon") {
      (geom.coordinates || []).forEach(function (polygon) {
        if (polygon && polygon.length) {
          ottomanPolygons.push(polygon);
        }
      });

      selectedZoneCount++;

    } else if (geom.type === "Polygon") {
      if (geom.coordinates && geom.coordinates.length) {
        ottomanPolygons.push(geom.coordinates);
        selectedZoneCount++;
      }
    }
  });

  if (!ottomanPolygons.length) {
    throw new Error("No Ottoman regions found for 1683.");
  }

  // Remove the incomplete Ottoman shape from the old background map.
  var otherFeatures = baseMap.features.filter(function (feature) {
    var p = feature && feature.properties ? feature.properties : {};

    var name =
      p.NAME ||
      p.name ||
      p.ADMIN ||
      p.NAME_EN ||
      p.SOVEREIGNT ||
      "";

    return norm(String(name)).indexOf("ottoman") === -1;
  });

  // Place the reconstructed Ottoman territory first,
  // so it has priority where map layers overlap.
  otherFeatures.unshift({
    type: "Feature",

    properties: {
      NAME: "Ottoman Empire",
      NAME_EN: "Ottoman Empire",
      SOURCE: "Atlas of the Sultans — 1683"
    },

    geometry: {
      type: "MultiPolygon",
      coordinates: ottomanPolygons
    }
  });

  return {
    type: "FeatureCollection",
    features: otherFeatures,
    mwOttomanZoneCount: selectedZoneCount
  };
}


// Keep every other historical year using its previous loader.
var MW_previousHistoricalLoaderBeforeOttomanFix =
  mwLoadHistoricalScenario;


// Replace only the 1683 loading path.
mwLoadHistoricalScenario = function (year) {

  if (year !== 1683) {
    MW_previousHistoricalLoaderBeforeOttomanFix(year);
    return;
  }

  MW_HISTORICAL_YEAR = 1683;

  mwSetScenarioButtonsDisabled(true);

  mwScenarioStatus(
    "Loading reconstructed Ottoman Empire map for 1683..."
  );

  var baseUrl = MW_HISTORICAL_MAPS[1683];

  Promise.all([

    fetch(baseUrl).then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load background map.");
      }
      return response.json();
    }),

    fetch(MW_OTTOMAN_ZONES_URL).then(function (response) {
  if (!response.ok) {
    throw new Error("Could not load Ottoman regions.");
  }
  return response.json();
}),
    fetch(MW_OTTOMAN_CHANGES_URL).then(function (response) {
      if (!response.ok) {
       throw new Error("Could not load Ottoman history.");
      }
      return response.text();
    })

  ]).then(function (parts) {

    var combined = mwBuildOttoman1683Data(
      parts[0],
      parts[1],
      parts[2]
    );

    setTimeout(function () {

      try {
        mwBuildHistoricalWorld(combined);

        MW_SELECTED_SCENARIO = 1683;

        drawBase();
        dirty = false;
        paintLobbyMap();

        mwScenarioStatus(
          "1683 map loaded · " +
          combined.mwOttomanZoneCount +
          " Ottoman regions assembled."
        );

        mwEnterSelectedScenario();

        addLog(
          "1683 map data: Atlas of the Sultans (CC BY 4.0)."
        );

        updateSideUI();

      } catch (err) {
        console.error("1683 map build failed:", err);

        mwScenarioStatus(
          "Could not build the 1683 map: " + err.message
        );

        mwSetScenarioButtonsDisabled(false);
      }

    }, 30);

  }).catch(function (err) {

    console.error("1683 map loading failed:", err);

    mwScenarioStatus(
      "Could not load the 1683 map. Check internet and retry."
    );

    mwSetScenarioButtonsDisabled(false);
  });
};
/* =====================================================
   HISTORICAL MAP LAND COVERAGE FIX
   Fills missing land areas without adding modern borders.
   ===================================================== */

var MW_PHYSICAL_LAND_CELLS = [];

// Save the complete modern land shape when the modern map loads.
var MW_buildWorldBeforeLandMask = buildWorld;

buildWorld = function (topo) {
  MW_buildWorldBeforeLandMask(topo);

  MW_PHYSICAL_LAND_CELLS = [];

  for (var i = 0; i < N; i++) {
    if (land[i]) {
      MW_PHYSICAL_LAND_CELLS.push(i);
    }
  }
};

// Draw missing physical land underneath the historical map.
var MW_drawBaseBeforeLandMask = drawBase;

drawBase = function () {
  MW_drawBaseBeforeLandMask();

  if (!MW_PHYSICAL_LAND_CELLS.length) return;

  var g = bctx;

  g.setTransform(SS, 0, 0, SS, 0, 0);
  g.fillStyle = "#68705b";

  for (var n = 0; n < MW_PHYSICAL_LAND_CELLS.length; n++) {
    var i = MW_PHYSICAL_LAND_CELLS[n];

    // Do not cover any historical country.
    if (land[i]) continue;

    var r = (i / COLS) | 0;
    var c = i - r * COLS;

    g.fillRect(
      c * CELL,
      r * CELL,
      CELL,
      CELL
    );
  }

  // Redraw historical borders on top.
  var bp = new Path2D();
  var cp = new Path2D();

  for (var j = 0; j < landList.length; j++) {
    edgeSegs(landList[j], bp, cp);
  }

  strokePaths(g, bp, cp);
};/* =====================================================
   EXACT SOLDIER COUNT DISPLAY + DIDGORI ARMY FIX
   Internal simulation stays in thousands.
   Every visible army number shows actual soldiers.
   ===================================================== */

// 1 internal unit = 1,000 soldiers
function mwExactArmyNumber(value) {
  var soldiers = Math.max(0, Math.round((Number(value) || 0) * 1000));
  return soldiers.toLocaleString("en-US");
}

/* ---------- DIDGORI: 1121 ARMY NUMBERS ---------- */

var MW_exactPrepareSidesOriginal = mwPrepareScenarioSides;

mwPrepareScenarioSides = function () {
  MW_exactPrepareSidesOriginal();

  if (MW_MEDIEVAL_YEAR !== 1121) return;

  var georgia = null;
  var seljuk = null;
  var tiflis = null;

  countries.forEach(function (c) {
    var n = norm(c.name);

    if (n === "georgia" || n === "kingdomofgeorgia") {
      georgia = c;
    }

    if (n === "seljukempire") {
      seljuk = c;
    }

    if (n === "emirateoftiflis") {
      tiflis = c;
    }
  });

  function setHistoricalArmy(c, amount) {
    if (!c) return;

    c.troops0 = amount;
    c.power0 = c.troops0 * c.tech;
    c.def = snapDef(c);
  }

  // Georgia: 60,000
  setHistoricalArmy(georgia, 60);

  // Seljuk coalition: total 350,000.
  // If Tiflis is a separate map region, divide the total:
  // Seljuk Empire: 320,000
  // Emirate of Tiflis: 30,000
  if (seljuk && tiflis) {
    setHistoricalArmy(seljuk, 320);
    setHistoricalArmy(tiflis, 30);
  } else if (seljuk) {
    setHistoricalArmy(seljuk, 350);
  } else if (tiflis) {
    setHistoricalArmy(tiflis, 350);
  }

  updateSideUI();
};

/* ---------- COUNTRY TOOLTIP ---------- */

var MW_exactShowTipOriginal = showTip;

showTip = function (e, i) {
  MW_exactShowTipOriginal(e, i);

  if (i < 0) return;

  var tip = rawEl("tip");
  if (!tip) return;

  tip.innerHTML = tip.innerHTML.replace(
    /Army:\s*([\d,]+(?:\.\d+)?)k\b/g,
    function (match, value) {
      return "Army: " + mwExactArmyNumber(
        Number(value.replace(/,/g, ""))
      );
    }
  );
};

/* ---------- COUNTRY LIST ---------- */

var MW_exactListHtmlOriginal = listHtml;

listHtml = function (s) {
  var html = MW_exactListHtmlOriginal(s);

  return html.replace(
    /(<em>⚔)(-?\d+(?:\.\d+)?)(<\/em>)/g,
    function (match, before, value, after) {
      return before + mwExactArmyNumber(value) + after;
    }
  );
};

/* ---------- EVENT LOG NUMBERS ---------- */

var MW_exactAddLogOriginal = addLog;

addLog = function (message) {
  if (typeof message === "string") {
    message = message.replace(
      /([−-]?)(\d+(?:\.\d+)?)k\b/g,
      function (match, sign, value) {
        return sign + mwExactArmyNumber(value);
      }
    );
  }

  MW_exactAddLogOriginal(message);
};

/* ---------- COUNTRY EDITOR ---------- */

// Show the full soldier count in the editor.
var MW_exactOpenEditorOriginal = openEditor;

openEditor = function (k) {
  MW_exactOpenEditorOriginal(k);

  if (!MW_MEDIEVAL_ACTIVE && edK >= 0) {
    var input = rawEl("edArmy");

    if (input) {
      input.value = String(
        Math.round(countries[edK].troops0 * 1000)
      );
    }
  }
};

// Keep the editor's automatically calculated number consistent.
var MW_exactAutoEditorOriginal = autoEditor;

autoEditor = function () {
  MW_exactAutoEditorOriginal();

  if (!MW_MEDIEVAL_ACTIVE && edK >= 0) {
    var input = rawEl("edArmy");

    if (input) {
      input.value = String(
        Math.round(countries[edK].troops0 * 1000)
      );
    }
  }
};

// Convert the displayed full number back to internal thousands
// before the original Apply button handler runs.
var MW_exactApplyButton = rawEl("edApply");

if (MW_exactApplyButton) {
  MW_exactApplyButton.addEventListener("click", function () {
    if (MW_MEDIEVAL_ACTIVE || edK < 0) return;

    var input = rawEl("edArmy");
    if (!input) return;

    var value = parseFloat(input.value);

    if (isFinite(value)) {
      input.value = String(value / 1000);
    }
  }, true);
}
/* =====================================================
   LIVE ARMY NUMBERS NEAR FRONTLINES — ALL SCENARIOS
   ===================================================== */

function mwFormatSoldiers(value) {
  var soldiers = Math.max(0, Math.round((Number(value) || 0) * 1000));
  return String(soldiers).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

var MW_renderBeforeFrontArmyNumbers = render;

render = function () {
  MW_renderBeforeFrontArmyNumbers();

  if (phase === "setup" || !countries.length) return;

  var rect = cv.getBoundingClientRect();
  if (!rect.width) return;

  var scale = cv.width / rect.width;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold " + Math.round(10 * scale) + "px Arial";

  for (var k = 0; k < countries.length; k++) {
    var c = countries[k];

    if (!c.alive || c.side < 1 || c.side > NSIDES) continue;
    if (c.cells < 4 * KK) continue;

    // ქვეყნის ცენტრი
    var centerC = c.sx / Math.max(1, c.cells);
    var centerR = c.sy / Math.max(1, c.cells);

    // მოძებნე ამ ქვეყნის ფრონტის ხაზთან ყველაზე ახლო უჯრა
    var front = tsrc[k] || [];
    var bestCell = -1;
    var bestDist = Infinity;

    for (var n = 0; n < front.length; n++) {
      var cell = front[n];
      var r = (cell / COLS) | 0;
      var col = cell - r * COLS;

      var dx = col - centerC;
      var dy = r - centerR;
      var dist = dx * dx + dy * dy;

      if (dist < bestDist) {
        bestDist = dist;
        bestCell = cell;
      }
    }

    // თუ ფრონტი ჯერ არ არის, გამოიყენე ქვეყნის ცენტრი
    var labelC = centerC;
    var labelR = centerR;

    if (bestCell >= 0) {
      labelR = (bestCell / COLS) | 0;
      labelC = bestCell - labelR * COLS;
    }

    var x = (labelC + 0.5) * CELL * view.z + view.x;
    var y = (labelR + 0.5) * CELL * view.z + view.y;

    if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue;

    var armyText = mwFormatSoldiers(c.army);

    // მუქი ფონი, რომ რიცხვი რუკაზე კარგად გამოჩნდეს
    var width = ctx.measureText(armyText).width + 10 * scale;
    var height = 17 * scale;

    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(
      x - width / 2,
      y - height / 2,
      width,
      height
    );

    // მხარის ფერის რიცხვი
    ctx.lineWidth = 2 * scale;
    ctx.strokeStyle = "#000";
    ctx.strokeText(armyText, x, y);

    ctx.fillStyle = SIDE_COL[c.side];
    ctx.fillText(armyText, x, y);
  }

  ctx.restore();
};/* =====================================================
   LONGER AND MORE BALANCED WARS — ALL SCENARIOS
   ===================================================== */

(function () {
  if (typeof MW_previousSimTick !== "function") {
    console.error("Longer wars patch: original simulation not found.");
    return;
  }

  var source = MW_previousSimTick.toString();

  var changes = [
    [
      "var steps = Math.min(6 * KK, KK * (1 + Math.floor(A.army / 600))) + (A.surge > 0 ? 2 * KK : 0);",
      "var steps = Math.min(3 * KK, KK * (1 + Math.floor(A.army / 1200))) + (A.surge > 0 ? KK : 0);"
    ],
    [
      "var lossA = Math.max(0.2 / KK, 0.0045 * D.army * D.tech / KK);",
      "var lossA = Math.max(0.12 / KK, 0.0030 * D.army * D.tech / KK);"
    ],
    [
      "var lossD = Math.max(0.2 / KK, 0.003 * A.army * A.tech / dB / KK);",
      "var lossD = Math.max(0.12 / KK, 0.0018 * A.army * A.tech / dB / KK);"
    ],
    [
      "var ratio = (A.army * A.tech * coordB) / (D.army * D.tech * 1.25 * dB + 1);",
      "var ratio = (A.army * A.tech * coordB) / (D.army * D.tech * 1.4 * dB + 1);"
    ],
    [
      "if (Math.random() < ratio / (ratio + 1)) conquerSim(ak, t);",
      "if (Math.random() < (ratio / (ratio + 1)) * 0.75) conquerSim(ak, t);"
    ],
    [
      "var regen = c.troops0 * 0.004 + c.gdp * 0.0004 + 0.1;",
      "var regen = c.troops0 * 0.0025 + c.gdp * 0.00025 + 0.06;"
    ]
  ];

  // Check every original formula before changing anything.
  for (var i = 0; i < changes.length; i++) {
    var oldText = changes[i][0];

    if (source.indexOf(oldText) === -1) {
      console.error("Longer wars patch: formula not found:", oldText);
      return;
    }

    source = source.replace(oldText, changes[i][1]);
  }

  try {
    var updatedSimulation =
      new Function("return (" + source + ");")();

    if (typeof updatedSimulation !== "function") {
      throw new Error("Could not rebuild the simulation.");
    }

    MW_previousSimTick = updatedSimulation;

    // Original: 300ms per tick
    // New: 550ms per tick
    TICK_MS = 550;

    window.MW_LONGER_WARS_ENABLED = true;

    console.log("Longer wars enabled for all scenarios.");

  } catch (error) {
    console.error("Longer wars patch failed:", error);

    var message = rawEl("lobbyMsg");
    if (message) {
      message.textContent =
        "Could not activate longer wars: " + error.message;
    }
  }
})();
/* =====================================================
   EXTRA LONG WARS — STRONGER BALANCE PATCH
   Works with all scenarios.
   ===================================================== */

(function () {
  function rebuildFunction(fn, changes, label) {
    var source = fn.toString();

    for (var i = 0; i < changes.length; i++) {
      if (source.indexOf(changes[i][0]) === -1) {
        throw new Error(label + ": formula not found: " + i);
      }

      source = source.replace(changes[i][0], changes[i][1]);
    }

    return new Function("return (" + source + ");")();
  }

  try {
    /* ---------- LAND BATTLES ---------- */

    MW_previousSimTick = rebuildFunction(
      MW_previousSimTick,
      [
        [
          "var steps = Math.min(3 * KK, KK * (1 + Math.floor(A.army / 1200))) + (A.surge > 0 ? KK : 0);",
          "var steps = Math.max(1, Math.min(4, Math.floor(KK * (0.5 + A.army / 5000))) + (A.surge > 0 ? 1 : 0));"
        ],
        [
          "var lossA = Math.max(0.12 / KK, 0.0030 * D.army * D.tech / KK);",
          "var lossA = Math.max(0.01 / KK, 0.0012 * D.army * D.tech / KK);"
        ],
        [
          "var lossD = Math.max(0.12 / KK, 0.0018 * A.army * A.tech / dB / KK);",
          "var lossD = Math.max(0.01 / KK, 0.00075 * A.army * A.tech / dB / KK);"
        ],
        [
          "D.army * D.tech * 1.4 * dB",
          "D.army * D.tech * 1.55 * dB"
        ],
        [
          "(ratio / (ratio + 1)) * 0.75",
          "(ratio / (ratio + 1)) * 0.30"
        ],
        [
          "var regen = c.troops0 * 0.0025 + c.gdp * 0.00025 + 0.06;",
          "var regen = c.troops0 * 0.003 + c.gdp * 0.00025 + 0.08;"
        ]
      ],
      "Land battle"
    );

    /* ---------- MISSILE DAMAGE ---------- */

    fireSalvo = rebuildFunction(
      fireSalvo,
      [
        [
          "dmg = hitsN * (2 + 0.004 * D.army) * (0.8 + 0.4 * Math.min(1.5, A.tech));",
          "dmg = hitsN * (2 + 0.004 * D.army) * (0.8 + 0.4 * Math.min(1.5, A.tech)) * 0.35;"
        ]
      ],
      "Missile damage"
    );

    /* ---------- NAVAL LANDING LOSSES ---------- */

    landing = rebuildFunction(
      landing,
      [
        [
          "var lossA = Math.max(0.3 / KK, 0.0045 * D.army * D.tech / KK);",
          "var lossA = Math.max(0.05 / KK, 0.0012 * D.army * D.tech / KK);"
        ],
        [
          "var lossD = Math.max(0.3 / KK, 0.003 * troops * A.tech / dB / KK);",
          "var lossD = Math.max(0.05 / KK, 0.0008 * troops * A.tech / dB / KK);"
        ]
      ],
      "Naval landing"
    );

    /* ---------- REAL-TIME WAR SPEED ---------- */

    TICK_MS = 900;

    window.MW_LONGER_WARS_ENABLED = true;

    console.log("Extra long wars enabled successfully.");

    if (typeof setMsg === "function") {
      setMsg("Longer and more balanced wars enabled.");
    }

  } catch (error) {
    console.error("Longer wars patch error:", error);

    var message = rawEl("lobbyMsg");
    if (message) {
      message.textContent = "War balance error: " + error.message;
    }
  }
})();
/* =====================================================
   ACTIVE ARMY + RESERVE ARMY SYSTEM
   ALL SCENARIOS
   Internal values are measured in thousands.
   ===================================================== */

function mwFormatSoldiers(value) {
  var soldiers = Math.max(0, Math.round((Number(value) || 0) * 1000));
  return soldiers.toLocaleString("en-US");
}

/* ---------- COUNTRY RESERVE SIZE ---------- */

function mwReserveRatio(c) {
  // Medieval countries have smaller reserve pools.
  if (typeof MW_MEDIEVAL_ACTIVE !== "undefined" && MW_MEDIEVAL_ACTIVE) {
    return 0.85;
  }

  var population = Math.max(0.1, Number(c.pop) || 1);
  var military = Math.max(1, Number(c.mil) || 1);

  var populationBonus = Math.min(
    0.5,
    Math.log10(population + 1) * 0.16
  );

  var militaryBonus =
    military >= 2 ? 0.20 :
    military >= 1.4 ? 0.12 : 0;

  return Math.max(
    1,
    Math.min(1.8, 1 + populationBonus + militaryBonus)
  );
}

function mwInitializeCountryReserve(c) {
  if (!c) return;

  var active = Math.max(0, Number(c.troops0) || 0);

  c.reserve0 = Math.round(active * mwReserveRatio(c));
  c.reserve = c.reserve0;
  c.reserveMobilized = 0;
  c._mwLastReserveLog = -999;
}

function mwInitializeAllReserves() {
  countries.forEach(function (c) {
    mwInitializeCountryReserve(c);
  });
}

/* ---------- CONNECT TO ALL MAP BUILDERS ---------- */

// Modern map
var MW_buildWorldBeforeReserve = buildWorld;

buildWorld = function (topo) {
  var result = MW_buildWorldBeforeReserve(topo);

  mwInitializeAllReserves();

  return result;
};

// Historical maps
if (typeof mwBuildHistoricalWorld === "function") {
  var MW_historicalBuilderBeforeReserve = mwBuildHistoricalWorld;

  mwBuildHistoricalWorld = function (data) {
    var result = MW_historicalBuilderBeforeReserve(data);

    // Runs after historical army presets are applied.
    mwInitializeAllReserves();

    return result;
  };
}

/* ---------- RESET RESERVES WHEN STARTING A WAR ---------- */

var MW_startWarBeforeReserve = startWar;

startWar = function () {
  mwInitializeAllReserves();

  MW_startWarBeforeReserve();
};

/* ---------- RESET RESERVES WHEN RESTARTING ---------- */

var MW_resetBeforeReserve = resetToSetup;

resetToSetup = function () {
  MW_resetBeforeReserve();

  countries.forEach(function (c) {
    c.reserve = c.reserve0 || 0;
    c.reserveMobilized = 0;
    c._mwLastReserveLog = -999;
  });

  updateSideUI();
};

/* ---------- AUTOMATIC MOBILIZATION ---------- */

function mwMobilizeReserves() {
  if (phase !== "war") return;

  var mobilizedAny = false;

  countries.forEach(function (c) {
    if (!c.alive || c.side === 0) return;

    if (!isFinite(c.reserve)) {
      mwInitializeCountryReserve(c);
    }

    if (c.reserve <= 0 || c.troops0 <= 0) return;

    var originalArmy = Math.max(0, c.troops0);
    var currentArmy = Math.max(0, c.army);

    // Mobilization starts when active army falls below 97%.
    var activationLevel = originalArmy * 0.97;

    if (currentArmy >= activationLevel) return;

    // Reserve can reinforce active army up to 105% of its
    // original starting strength.
    var targetArmy = originalArmy * 1.05;

    var missing = Math.max(0, targetArmy - currentArmy);
    var capacity = Math.max(0, armyCap(c) - currentArmy);

    // Mobilization rate: 0.35% of original army per tick.
    var rate = Math.max(0.02, originalArmy * 0.0035);

    // Temporary disruption slows reinforcement.
    if (c.disrupt > 0) {
      rate *= 0.7;
    }

    // Medieval supply conditions affect mobilization.
    if (
      typeof MW_MEDIEVAL_ACTIVE !== "undefined" &&
      MW_MEDIEVAL_ACTIVE
    ) {
      if (c.food < 20) {
        rate *= 0.4;
      } else if (c.food < 50) {
        rate *= 0.7;
      }

      if (c.treasury < 5) {
        rate *= 0.8;
      }
    }

    var amount = Math.min(
      c.reserve,
      missing,
      capacity,
      rate
    );

    if (amount <= 0) return;

    // Move soldiers from reserve into active army.
    c.army += amount;
    c.reserve -= amount;
    c.reserveMobilized += amount;

    mobilizedAny = true;

    // Avoid filling the event log every single tick.
    if (tickCount - c._mwLastReserveLog >= 80) {
      addLog(
        "🪖 " + c.name +
        " mobilized " + mwFormatSoldiers(amount) +
        " reserve soldiers · " +
        mwFormatSoldiers(c.reserve) + " remaining"
      );

      c._mwLastReserveLog = tickCount;
    }
  });

  if (mobilizedAny && tickCount % 3 === 0) {
    updateSideUI();
  }
}

/* ---------- CONNECT RESERVES TO WAR SIMULATION ---------- */

var MW_simTickBeforeReserve = simTick;

simTick = function () {
  MW_simTickBeforeReserve();

  if (phase === "war") {
    mwMobilizeReserves();
  }
};

/* ---------- COUNTRY TOOLTIP ---------- */

var MW_showTipBeforeReserve = showTip;

showTip = function (e, i) {
  MW_showTipBeforeReserve(e, i);

  if (i < 0 || !countries.length) return;

  var c = countries[owner[i]];
  if (!c) return;

  var tip = rawEl("tip");
  if (!tip) return;

  var active = phase === "setup" ? c.troops0 : c.army;
  var reserve = phase === "setup" ? c.reserve0 : c.reserve;
  reserve = Math.max(0, reserve || 0);

  tip.innerHTML = tip.innerHTML.replace(
    /Army:\s*[^<]*/i,
    "Active soldiers: " + mwFormatSoldiers(active)
  );

  tip.innerHTML +=
    "<br>Reserve soldiers: " + mwFormatSoldiers(reserve) +
    "<br>Total available: " + mwFormatSoldiers(active + reserve);
};

/* ---------- COUNTRY LIST WITH ACTIVE + RESERVE ---------- */

var MW_listBeforeReserve = listHtml;

listHtml = function (s) {
  var arr = countries.filter(function (c) {
    return c.side === s;
  });

  if (
    typeof MW_MEDIEVAL_ACTIVE !== "undefined" &&
    MW_MEDIEVAL_ACTIVE
  ) {
    arr.sort(function (a, b) {
      return b.troops0 - a.troops0;
    });
  } else {
    arr.sort(function (a, b) {
      return b.cells - a.cells;
    });
  }

  var fleetsBy = {};

  fleets.forEach(function (fl) {
    fleetsBy[fl.k] = (fleetsBy[fl.k] || 0) + 1;
  });

  var html = "";

  arr.slice(0, 60).forEach(function (c) {
    var k = countries.indexOf(c);

    var active = phase === "setup" ? c.troops0 : c.army;
    var reserve = phase === "setup" ? c.reserve0 : c.reserve;

    var extra = "";

    if (
      typeof MW_MEDIEVAL_ACTIVE !== "undefined" &&
      MW_MEDIEVAL_ACTIVE
    ) {
      extra =
        " · 🪙" + Math.round(c.treasury || 0) +
        " · 🌾" + Math.round(c.food || 0);
    } else {
      extra =
        (c.edited ? " ✎" : "") +
        (fleetsBy[k] ? " ⚓" + fleetsBy[k] : "");
    }

    html +=
      '<div class="row' + (c.alive ? "" : " dead") + '">' +
      '<i style="background:' + c.color + '"></i>' +
      "<span>" + c.name + extra + "</span>" +
      "<b>" + c.cells + "</b>" +
      '<em>⚔ A: ' + mwFormatSoldiers(active) +
      '<small style="display:block;color:#ffd45c;font-size:9px;">' +
      'R: ' + mwFormatSoldiers(reserve) +
      "</small></em></div>";
  });

  return html || '<div class="empty">— none —</div>';
};

/* ---------- MAP LABEL POSITIONS ---------- */

var MW_reserveLabelCache = [];
var MW_reserveLabelCacheTick = -999;

function mwBuildReserveLabelCache() {
  if (MW_reserveLabelCacheTick === tickCount) return;

  MW_reserveLabelCacheTick = tickCount;
  MW_reserveLabelCache = [];

  for (var k = 0; k < countries.length; k++) {
    var c = countries[k];

    if (!c.alive || c.side < 1 || c.side > NSIDES || c.cells <= 0) {
      MW_reserveLabelCache[k] = null;
      continue;
    }

    var centerC = c.sx / Math.max(1, c.cells);
    var centerR = c.sy / Math.max(1, c.cells);

    var labelC = centerC;
    var labelR = centerR;

    var front = tsrc[k] || [];
    var bestDist = Infinity;
    var foundFront = false;

    // Find the country's closest active frontline position.
    for (var n = 0; n < front.length; n++) {
      var cell = front[n];

      var r = (cell / COLS) | 0;
      var col = cell - r * COLS;

      var dx = col - centerC;
      var dy = r - centerR;
      var dist = dx * dx + dy * dy;

      if (dist < bestDist) {
        bestDist = dist;
        labelC = col;
        labelR = r;
        foundFront = true;
      }
    }

    MW_reserveLabelCache[k] = {
      c: labelC,
      r: labelR,
      center: !foundFront
    };
  }
}

/* ---------- DRAW ACTIVE + RESERVE ON MAP ---------- */

var MW_renderBeforeReserveLabels = render;

render = function () {
  MW_renderBeforeReserveLabels();

  if (phase !== "war" && phase !== "over") return;
  if (!countries.length) return;

  var rect = cv.getBoundingClientRect();
  if (!rect.width) return;

  mwBuildReserveLabelCache();

  var scale = cv.width / rect.width;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold " + Math.max(8, Math.round(9 * scale)) + "px Arial";

  for (var k = 0; k < countries.length; k++) {
    var c = countries[k];
    var pos = MW_reserveLabelCache[k];

    if (!pos) continue;

    var x = (pos.c + 0.5) * CELL * view.z + view.x;
    var y = (pos.r + 0.5) * CELL * view.z + view.y;

    if (pos.center) {
      y += 13 * scale;
    }

    if (x < 0 || y < 0 || x > cv.width || y > cv.height) continue;

    var active = phase === "setup" ? c.troops0 : c.army;
    var reserve = phase === "setup" ? c.reserve0 : c.reserve;

    var activeText = "A: " + mwFormatSoldiers(active);
    var reserveText = "R: " + mwFormatSoldiers(reserve);

    var width = Math.max(
      ctx.measureText(activeText).width,
      ctx.measureText(reserveText).width
    ) + 12 * scale;

    var height = 23 * scale;

    // Background covers the older single-number label.
    ctx.fillStyle = "rgba(0,0,0,0.88)";
    ctx.fillRect(
      x - width / 2,
      y - height / 2,
      width,
      height
    );

    ctx.lineWidth = 2 * scale;
    ctx.strokeStyle = "#000";

    ctx.fillStyle = SIDE_COL[c.side];
    ctx.strokeText(activeText, x, y - 5 * scale);
    ctx.fillText(activeText, x, y - 5 * scale);

    ctx.fillStyle = "#ffd45c";
    ctx.strokeText(reserveText, x, y + 6 * scale);
    ctx.fillText(reserveText, x, y + 6 * scale);
  }

  ctx.restore();
};

/* ---------- INITIALIZE CURRENT MAP ---------- */

mwInitializeAllReserves();

console.log("Active Army + Reserve Army system enabled.");
/* ==========================================
   HIDE RESERVE LABEL + FASTER REINFORCEMENT
   ========================================== */

// რუკაზე დარჩეს მხოლოდ აქტიური ჯარის მაჩვენებელი.
if (typeof MW_renderBeforeReserveLabels === "function") {
  render = MW_renderBeforeReserveLabels;
}

// რეზერვის შევსება ოდნავ უფრო სწრაფად.
if (typeof mwMobilizeReserves === "function") {
  var source = mwMobilizeReserves.toString();

  if (source.indexOf("originalArmy * 0.0035") !== -1) {
    source = source.replace(
      "originalArmy * 0.0035",
      "originalArmy * 0.0045"
    );

    mwMobilizeReserves =
      new Function("return (" + source + ");")();
  }
}

console.log("Reserve hidden on map. Faster reinforcement enabled.");
/* =====================================================
   JOIN ONGOING WAR — NEUTRAL COUNTRIES
   JOIN SIDE A / B / C / D
   ALL SCENARIOS
   ===================================================== */

(function () {
  var selectedCountry = -1;

  // Popup design
  var style = document.createElement("style");

  style.textContent =
    "#mwJoinWarOverlay{" +
      "position:fixed;inset:0;z-index:99999;" +
      "display:none;align-items:center;justify-content:center;" +
      "background:rgba(0,0,0,.72);padding:15px;" +
    "}" +

    "#mwJoinWarBox{" +
      "width:min(360px,94vw);padding:22px;" +
      "background:linear-gradient(145deg,#142638,#091522);" +
      "border:1px solid rgba(100,180,220,.35);" +
      "border-radius:16px;color:#fff;" +
      "box-shadow:0 20px 60px rgba(0,0,0,.6);" +
      "font-family:Arial,sans-serif;text-align:center;" +
    "}" +

    "#mwJoinWarTitle{" +
      "font-size:20px;font-weight:900;" +
      "letter-spacing:2px;margin-bottom:8px;" +
      "color:#65caff;" +
    "}" +

    "#mwJoinWarCountry{" +
      "font-size:15px;font-weight:800;" +
      "margin-bottom:5px;color:#fff;" +
    "}" +

    "#mwJoinWarInfo{" +
      "font-size:12px;color:#a9bfd0;" +
      "margin-bottom:17px;" +
    "}" +

    ".mwJoinSideBtn{" +
      "width:100%;padding:13px;margin:5px 0;" +
      "border:1px solid rgba(255,255,255,.16);" +
      "border-radius:9px;color:white;" +
      "font-weight:900;letter-spacing:1px;" +
      "font-size:13px;cursor:pointer;" +
      "transition:.15s;" +
    "}" +

    ".mwJoinSideBtn:hover{" +
      "filter:brightness(1.25);transform:translateY(-2px);" +
    "}" +

    ".mwJoinCancel{" +
      "width:100%;padding:10px;margin-top:10px;" +
      "border:1px solid #455568;border-radius:9px;" +
      "background:#253548;color:#c7d4e0;" +
      "font-weight:800;cursor:pointer;" +
    "}";

  document.head.appendChild(style);

  // Create popup
  var overlay = document.createElement("div");
  overlay.id = "mwJoinWarOverlay";

  overlay.innerHTML =
    '<div id="mwJoinWarBox">' +
      '<div id="mwJoinWarTitle">JOIN THE WAR</div>' +
      '<div id="mwJoinWarCountry"></div>' +
      '<div id="mwJoinWarInfo"></div>' +

      '<button class="mwJoinSideBtn" data-join-side="1" ' +
        'style="background:#287dcc">JOIN SIDE A</button>' +

      '<button class="mwJoinSideBtn" data-join-side="2" ' +
        'style="background:#c74444">JOIN SIDE B</button>' +

      '<button class="mwJoinSideBtn" data-join-side="3" ' +
        'style="background:#279653">JOIN SIDE C</button>' +

      '<button class="mwJoinSideBtn" data-join-side="4" ' +
        'style="background:#c18b2c">JOIN SIDE D</button>' +

      '<button class="mwJoinCancel" id="mwJoinCancel">CANCEL</button>' +
    '</div>';

  document.body.appendChild(overlay);

  function closeJoinMenu() {
    overlay.style.display = "none";
    selectedCountry = -1;
  }

  function openJoinMenu(k) {
    var c = countries[k];

    if (!c || !c.alive || c.side !== 0) return;

    selectedCountry = k;

    var army = Math.max(0, Math.round(c.army || 0));

    rawEl("mwJoinWarCountry").textContent = c.name;

    rawEl("mwJoinWarInfo").textContent =
      "Active army: " +
      (typeof mwFormatSoldiers === "function"
        ? mwFormatSoldiers(army)
        : Math.round(army * 1000).toLocaleString("en-US")) +
      " soldiers";

    overlay.style.display = "flex";
  }

  // Close popup
  rawEl("mwJoinCancel").addEventListener(
    "click",
    closeJoinMenu
  );

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeJoinMenu();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeJoinMenu();
  });

  // Join selected side
  overlay.querySelectorAll("[data-join-side]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (phase !== "war") {
        closeJoinMenu();
        return;
      }

      var k = selectedCountry;
      var side = parseInt(
        btn.getAttribute("data-join-side"),
        10
      );

      var c = countries[k];

      if (
        k < 0 ||
        !c ||
        !c.alive ||
        c.side !== 0 ||
        side < 1 ||
        side > NSIDES
      ) {
        closeJoinMenu();
        return;
      }

      var name = c.name;

      // Keep the country's existing army.
      if (!isFinite(c.army)) {
        c.army = c.troops0 || 0;
      }

      // Initialize reserve only if it does not exist.
      if (
        typeof mwInitializeCountryReserve === "function" &&
        !isFinite(c.reserve)
      ) {
        mwInitializeCountryReserve(c);
      }

      // Add the country to the selected side.
      setSide(k, side);

      // A side can join or become active during the war.
      activeSides[side] = true;

      // Enable normal participation.
      c.alive = true;

      if (!isFinite(c.missiles)) {
        c.missiles = c.msl0 || 0;
      }

      addLog(
        "🤝 " + name + " joined " + SIDE_NAME[side] + "!"
      );

      setMsg(
        name + " joined " + SIDE_NAME[side] + "!"
      );

      updateSideUI();

      closeJoinMenu();
    });
  });

  // Intercept map clicks while war is active.
  var MW_previousOnMapClickForJoin = onMapClick;

  onMapClick = function (i) {
    if (phase !== "war") {
      MW_previousOnMapClickForJoin(i);
      return;
    }

    if (i < 0) return;

    var k = owner[i];

    if (k < 0 || !countries[k]) return;

    if (!countries[k].alive) return;

    if (countries[k].side !== 0) {
      setMsg(
        countries[k].name +
        " is already in " +
        SIDE_NAME[countries[k].side] + "."
      );
      return;
    }

    openJoinMenu(k);
  };

  console.log("Join ongoing war system enabled.");
})();
/* =====================================================
   FLAG VIEW — FULL COUNTRY TERRITORY
   National flags fill each country's actual map shape.
   All scenarios supported.
   ===================================================== */

var MW_FLAG_VIEW = false;
var MW_FLAG_IMAGES = Object.create(null);
var MW_FLAG_COUNTRY_CACHE = [];
var MW_FLAG_OWNER_SNAPSHOT = new Int16Array(N);

var MW_FLAG_OVERLAY = document.createElement("canvas");
MW_FLAG_OVERLAY.width = base.width;
MW_FLAG_OVERLAY.height = base.height;

var MW_FLAG_CTX = MW_FLAG_OVERLAY.getContext("2d");
var MW_FLAG_BUILD_TIMER = null;

/* ---------- COUNTRY NAME TO FLAG CODE ---------- */

var MW_FLAG_CODES = {
  unitedstatesofamerica:"us", unitedstates:"us", usa:"us",
  china:"cn", india:"in", russia:"ru", russianempire:"ru",
  japan:"jp", germany:"de", unitedkingdom:"gb", britain:"gb",
  greatbritain:"gb", british:"gb", britishempire:"gb",
  france:"fr", italy:"it", canada:"ca", brazil:"br",
  southkorea:"kr", australia:"au", mexico:"mx", spain:"es",
  indonesia:"id", turkey:"tr", ottomanempire:"tr",
  seljukempire:"tr", netherlands:"nl", saudiarabia:"sa",
  switzerland:"ch", poland:"pl", taiwan:"tw", belgium:"be",
  argentina:"ar", sweden:"se", ireland:"ie", austria:"at",
  austriahungary:"at", austrohungarianempire:"at",
  israel:"il", thailand:"th", unitedarabemirates:"ae",
  norway:"no", bangladesh:"bd", vietnam:"vn", malaysia:"my",
  iran:"ir", egypt:"eg", nigeria:"ng", denmark:"dk",
  southafrica:"za", philippines:"ph", colombia:"co",
  pakistan:"pk", chile:"cl", finland:"fi", romania:"ro",
  czechia:"cz", czechrepublic:"cz", portugal:"pt",
  newzealand:"nz", greece:"gr", peru:"pe", iraq:"iq",
  kazakhstan:"kz", algeria:"dz", ukraine:"ua", hungary:"hu",
  kuwait:"kw", morocco:"ma", ethiopia:"et", kenya:"ke",
  ecuador:"ec", dominicanrep:"do", dominicanrepublic:"do",
  guatemala:"gt", oman:"om", slovakia:"sk", qatar:"qa",
  cuba:"cu", venezuela:"ve", belarus:"by", uzbekistan:"uz",
  bulgaria:"bg", serbia:"rs", croatia:"hr", lithuania:"lt",
  slovenia:"si", tanzania:"tz", ghana:"gh", cotedivoire:"ci",
  ivorycoast:"ci", demrepcongo:"cd",
  democraticrepublicofthecongo:"cd", congo:"cg",
  angola:"ao", srilanka:"lk", myanmar:"mm", burma:"mm",
  uruguay:"uy", panama:"pa", costarica:"cr", luxembourg:"lu",
  libya:"ly", latvia:"lv", estonia:"ee", tunisia:"tn",
  jordan:"jo", uganda:"ug", lebanon:"lb", cameroon:"cm",
  bolivia:"bo", paraguay:"py", zambia:"zm", azerbaijan:"az",
  turkmenistan:"tm", georgia:"ge", kingdomofgeorgia:"ge",
  emirateoftiflis:"ge", armenia:"am", syria:"sy", yemen:"ye",
  afghanistan:"af", nepal:"np", cambodia:"kh", laos:"la",
  mongolia:"mn", mongolempire:"mn", greatkhanate:"mn",
  northkorea:"kp", senegal:"sn", mozambique:"mz",
  madagascar:"mg", zimbabwe:"zw", botswana:"bw",
  namibia:"na", gabon:"ga", eqguinea:"gq",
  equatorialguinea:"gq", sudan:"sd", ssudan:"ss",
  southsudan:"ss", somalia:"so", somaliland:"so",
  chad:"td", niger:"ne", mali:"ml", burkinafaso:"bf",
  mauritania:"mr", guinea:"gn", sierraleone:"sl",
  liberia:"lr", togo:"tg", benin:"bj", malawi:"mw",
  rwanda:"rw", burundi:"bi", eritrea:"er", djibouti:"dj",
  centralafricanrep:"cf", centralafricanrepublic:"cf",
  lesotho:"ls", eswatini:"sz", swaziland:"sz",
  gambia:"gm", guineabissau:"gw", wsahara:"eh",
  westernsahara:"eh", honduras:"hn", elsalvador:"sv",
  nicaragua:"ni", haiti:"ht", jamaica:"jm",
  trinidadandtobago:"tt", guyana:"gy", suriname:"sr",
  belize:"bz", moldova:"md", albania:"al",
  northmacedonia:"mk", macedonia:"mk",
  bosniaandherz:"ba", bosniaandherzegovina:"ba",
  montenegro:"me", kosovo:"xk", iceland:"is",
  cyprus:"cy", ncyprus:"cy", northerncyprus:"cy",
  kyrgyzstan:"kg", tajikistan:"tj", bhutan:"bt",
  brunei:"bn", papuanewguinea:"pg", fiji:"fj",
  solomonis:"sb", solomonislands:"sb", vanuatu:"vu",
  timorleste:"tl", palestine:"ps", greenland:"gl",
  puertorico:"pr", newcaledonia:"nc", falklandis:"fk",
  falklandislands:"fk"
};

/* ---------- LOAD FLAG IMAGE ---------- */

function mwGetFlagImage(code) {
  if (!code) return null;

  if (MW_FLAG_IMAGES[code]) {
    return MW_FLAG_IMAGES[code];
  }

  var img = new Image();

  MW_FLAG_IMAGES[code] = img;

  img.onload = function () {
    mwScheduleFlagBuild();
  };

  img.onerror = function () {
    console.warn("Flag image unavailable:", code);
  };

  img.src = "https://flagcdn.com/w320/" + code + ".png";

  return img;
}

function mwFlagCodeForCountry(c) {
  var key = norm(c.name);

  if (MW_FLAG_CODES[key]) {
    return MW_FLAG_CODES[key];
  }

  // Historical dependent territories can use their controller's flag.
  if (c.controllerIndex >= 0 && countries[c.controllerIndex]) {
    var controller = norm(countries[c.controllerIndex].name);

    if (MW_FLAG_CODES[controller]) {
      return MW_FLAG_CODES[controller];
    }
  }

  if (c.controllerName) {
    var control = norm(c.controllerName);

    if (MW_FLAG_CODES[control]) {
      return MW_FLAG_CODES[control];
    }
  }

  return null;
}

/* ---------- BUILD COUNTRY SHAPES ---------- */

function mwBuildFlagCountryCache() {
  MW_FLAG_COUNTRY_CACHE = [];

  for (var k = 0; k < countries.length; k++) {
    MW_FLAG_COUNTRY_CACHE[k] = {
      path: new Path2D(),
      minC: COLS,
      minR: ROWS,
      maxC: -1,
      maxR: -1,
      img: mwGetFlagImage(mwFlagCodeForCountry(countries[k]))
    };
  }

  // Build an exact mask from the map's country cells.
  for (var n = 0; n < landList.length; n++) {
    var i = landList[n];
    var k2 = owner[i];

    if (k2 < 0 || !MW_FLAG_COUNTRY_CACHE[k2]) continue;

    var item = MW_FLAG_COUNTRY_CACHE[k2];

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    item.path.rect(
      col * CELL,
      r * CELL,
      CELL + 0.02,
      CELL + 0.02
    );

    if (col < item.minC) item.minC = col;
    if (col > item.maxC) item.maxC = col;
    if (r < item.minR) item.minR = r;
    if (r > item.maxR) item.maxR = r;
  }

  MW_FLAG_OWNER_SNAPSHOT.set(owner);

  mwBuildFlagOverlay();
}

/* ---------- DRAW FLAGS INSIDE COUNTRY BORDERS ---------- */

function mwBuildFlagOverlay() {
  MW_FLAG_OVERLAY.width = base.width;
  MW_FLAG_OVERLAY.height = base.height;

  MW_FLAG_CTX = MW_FLAG_OVERLAY.getContext("2d");

  MW_FLAG_CTX.setTransform(SS, 0, 0, SS, 0, 0);

  for (var k = 0; k < MW_FLAG_COUNTRY_CACHE.length; k++) {
    var item = MW_FLAG_COUNTRY_CACHE[k];

    if (
      !item ||
      !item.img ||
      !item.img.complete ||
      !item.img.naturalWidth ||
      item.maxC < 0
    ) continue;

    var x = item.minC * CELL;
    var y = item.minR * CELL;

    var w = (item.maxC - item.minC + 1) * CELL;
    var h = (item.maxR - item.minR + 1) * CELL;

    MW_FLAG_CTX.save();

    // Clip the flag to the exact shape of the country.
    MW_FLAG_CTX.clip(item.path);

    MW_FLAG_CTX.drawImage(
      item.img,
      x,
      y,
      w,
      h
    );

    MW_FLAG_CTX.restore();
  }

  if (MW_FLAG_VIEW) {
    dirty = true;
  }
}

/* ---------- REBUILD WHEN FLAGS FINISH LOADING ---------- */

function mwScheduleFlagBuild() {
  if (MW_FLAG_BUILD_TIMER) {
    clearTimeout(MW_FLAG_BUILD_TIMER);
  }

  MW_FLAG_BUILD_TIMER = setTimeout(function () {
    MW_FLAG_BUILD_TIMER = null;

    if (MW_FLAG_VIEW) {
      mwBuildFlagCountryCache();
    }
  }, 250);
}

/* ---------- DRAW FLAG OVER THE NORMAL MAP ---------- */

var MW_drawBaseBeforeFlagView = drawBase;

drawBase = function () {
  MW_drawBaseBeforeFlagView();

  if (!MW_FLAG_VIEW) return;

  bctx.save();
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.drawImage(MW_FLAG_OVERLAY, 0, 0);
  bctx.restore();
};

/* ---------- UPDATE FLAGS AFTER TERRITORY CHANGES ---------- */

function mwRebuildFlagCountry(k) {
  if (k < 0 || k >= countries.length) return;

  var item = MW_FLAG_COUNTRY_CACHE[k];
  if (!item) return;

  item.path = new Path2D();

  item.minC = COLS;
  item.minR = ROWS;
  item.maxC = -1;
  item.maxR = -1;

  for (var n = 0; n < landList.length; n++) {
    var i = landList[n];

    if (owner[i] !== k) continue;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    item.path.rect(
      col * CELL,
      r * CELL,
      CELL + 0.02,
      CELL + 0.02
    );

    item.minC = Math.min(item.minC, col);
    item.maxC = Math.max(item.maxC, col);
    item.minR = Math.min(item.minR, r);
    item.maxR = Math.max(item.maxR, r);
  }
}

function mwUpdateFlagTerritoryCells(list) {
  if (!MW_FLAG_VIEW || !list || !list.length) return;

  var affected = Object.create(null);

  for (var n = 0; n < list.length; n++) {
    var i = list[n];

    var oldOwner = MW_FLAG_OWNER_SNAPSHOT[i];
    var newOwner = owner[i];

    if (oldOwner === newOwner) continue;

    if (oldOwner >= 0) affected[oldOwner] = true;
    if (newOwner >= 0) affected[newOwner] = true;

    MW_FLAG_OWNER_SNAPSHOT[i] = newOwner;
  }

  Object.keys(affected).forEach(function (k) {
    mwRebuildFlagCountry(Number(k));
  });

  if (Object.keys(affected).length) {
    mwBuildFlagOverlay();
  }
}

var MW_repaintBeforeFlagView = repaintCells;

repaintCells = function (list) {
  MW_repaintBeforeFlagView(list);

  if (!MW_FLAG_VIEW) return;

  mwUpdateFlagTerritoryCells(list);

  bctx.save();
  bctx.setTransform(1, 0, 0, 1, 0, 0);
  bctx.drawImage(MW_FLAG_OVERLAY, 0, 0);
  bctx.restore();
};

/* ---------- MAP BUILDERS ---------- */

var MW_buildWorldBeforeFlagView = buildWorld;

buildWorld = function (topo) {
  var result = MW_buildWorldBeforeFlagView(topo);

  mwBuildFlagCountryCache();

  return result;
};

var MW_buildHistoricalBeforeFlagView = mwBuildHistoricalWorld;

mwBuildHistoricalWorld = function (data) {
  var result = MW_buildHistoricalBeforeFlagView(data);

  mwBuildFlagCountryCache();

  return result;
};

/* ---------- RESET MAP ---------- */

var MW_resetBeforeFlagView = resetToSetup;

resetToSetup = function () {
  var result = MW_resetBeforeFlagView();

  if (MW_FLAG_VIEW) {
    mwBuildFlagCountryCache();
  }

  return result;
};

/* ---------- FLAG VIEW BUTTON ---------- */

(function () {
  var host = rawEl("mapBox") || document.body;

  if (host !== document.body) {
    var position = window.getComputedStyle(host).position;

    if (position === "static") {
      host.style.position = "relative";
    }
  }

  var button = document.createElement("button");

  button.id = "mwFlagViewButton";
  button.type = "button";
  button.textContent = "🏳 FLAG VIEW: OFF";

  button.style.cssText =
    "position:" + (host === document.body ? "fixed" : "absolute") + ";" +
    "top:10px;left:10px;z-index:150;" +
    "padding:10px 14px;" +
    "border:1px solid rgba(255,255,255,.3);" +
    "border-radius:9px;" +
    "background:linear-gradient(135deg,#263d52,#101d2b);" +
    "color:#fff;font-size:11px;font-weight:900;" +
    "letter-spacing:1px;cursor:pointer;" +
    "box-shadow:0 5px 15px rgba(0,0,0,.4);";

  button.addEventListener("click", function () {
    MW_FLAG_VIEW = !MW_FLAG_VIEW;

    button.textContent = MW_FLAG_VIEW
      ? "🏳 FLAG VIEW: ON"
      : "🏳 FLAG VIEW: OFF";

    button.style.background = MW_FLAG_VIEW
      ? "linear-gradient(135deg,#16864d,#075b38)"
      : "linear-gradient(135deg,#263d52,#101d2b)";

    if (MW_FLAG_VIEW) {
      mwBuildFlagCountryCache();
    }

    dirty = true;
    drawBase();
    dirty = false;
  });

  host.appendChild(button);
})();

console.log("Full territory Flag View system installed.");
/* =====================================================
   FLAG VIEW IN LOBBY — FIX
   ===================================================== */

var MW_lobbyFlagRefreshTimer = null;

function mwRefreshBothFlagMaps() {
  if (!landList.length) return;

  drawBase();
  dirty = false;

  // Update lobby preview
  paintLobbyMap();

  // Synchronize both buttons
  var gameBtn = rawEl("mwFlagViewButton");
  var lobbyBtn = rawEl("mwLobbyFlagViewButton");

  [gameBtn, lobbyBtn].forEach(function (btn) {
    if (!btn) return;

    btn.textContent = MW_FLAG_VIEW
      ? "🏳 FLAG VIEW: ON"
      : "🏳 FLAG VIEW: OFF";

    btn.style.background = MW_FLAG_VIEW
      ? "linear-gradient(135deg,#16864d,#075b38)"
      : "linear-gradient(135deg,#263d52,#101d2b)";
  });
}

// Create a separate button inside the lobby map.
(function () {
  var map = rawEl("lobbyMap");
  if (!map || !map.parentElement) return;

  var host = map.parentElement;

  if (getComputedStyle(host).position === "static") {
    host.style.position = "relative";
  }

  var btn = document.createElement("button");
  btn.id = "mwLobbyFlagViewButton";
  btn.type = "button";

  btn.style.cssText =
    "position:absolute;top:10px;left:10px;z-index:1000;" +
    "padding:10px 14px;border:1px solid rgba(255,255,255,.3);" +
    "border-radius:9px;color:white;font-size:11px;font-weight:900;" +
    "letter-spacing:1px;cursor:pointer;" +
    "box-shadow:0 5px 15px rgba(0,0,0,.4);";

  btn.addEventListener("click", function () {
    MW_FLAG_VIEW = !MW_FLAG_VIEW;

    if (MW_FLAG_VIEW) {
      mwBuildFlagCountryCache();
    }

    mwRefreshBothFlagMaps();
  });

  host.appendChild(btn);
  mwRefreshBothFlagMaps();
})();

// Existing gameplay button also refreshes the lobby preview.
var MW_gameFlagButton = rawEl("mwFlagViewButton");

if (MW_gameFlagButton) {
  MW_gameFlagButton.addEventListener("click", function () {
    setTimeout(mwRefreshBothFlagMaps, 50);
  });
}

// Refresh lobby after flag images finish loading.
var MW_previousFlagSchedule = mwScheduleFlagBuild;

mwScheduleFlagBuild = function () {
  MW_previousFlagSchedule();

  if (MW_lobbyFlagRefreshTimer) {
    clearTimeout(MW_lobbyFlagRefreshTimer);
  }

  MW_lobbyFlagRefreshTimer = setTimeout(function () {
    if (!MW_FLAG_VIEW) return;

    mwBuildFlagCountryCache();
    mwRefreshBothFlagMaps();
  }, 900);
};

// Initial synchronization.
mwRefreshBothFlagMaps();
/* =====================================================
   FLAG VIEW PERFORMANCE FIX
   Update only conquered cells instead of the whole map.
   ===================================================== */

(function () {
  if (
    typeof MW_FLAG_VIEW === "undefined" ||
    typeof MW_FLAG_OVERLAY === "undefined" ||
    typeof MW_FLAG_COUNTRY_CACHE === "undefined"
  ) {
    console.warn("Flag performance fix: FLAG VIEW not found.");
    return;
  }

  var FAST_SS = SS;
  var FAST_CELL = CELL;
  var FAST_STAMPS = new Int32Array(N);
  var FAST_STAMP_ID = 0;

  // Draw the flag texture of one map cell.
  function mwFastDrawFlagCell(i) {
    if (i < 0 || i >= N || !land[i]) return;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    var px = col * FAST_CELL * FAST_SS;
    var py = r * FAST_CELL * FAST_SS;
    var size = Math.ceil(FAST_CELL * FAST_SS) + 1;

    var g = MW_FLAG_CTX;

    // Remove the previous owner's flag from this cell.
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(px, py, size, size);
    g.restore();

    var k = owner[i];
    var item = MW_FLAG_COUNTRY_CACHE[k];

    if (!item || !item.img ||
        !item.img.complete || !item.img.naturalWidth ||
        item.maxC < item.minC || item.maxR < item.minR) {
      return;
    }

    var img = item.img;

    // Preserve the flag's position relative to its country.
    var bw = Math.max(1, item.maxC - item.minC + 1);
    var bh = Math.max(1, item.maxR - item.minR + 1);

    var u = Math.max(0, Math.min(0.999, (col + 0.5 - item.minC) / bw));
    var v = Math.max(0, Math.min(0.999, (r + 0.5 - item.minR) / bh));

    var sx = Math.floor(u * img.naturalWidth);
    var sy = Math.floor(v * img.naturalHeight);

    var sw = Math.max(1, Math.ceil(img.naturalWidth / bw));
    var sh = Math.max(1, Math.ceil(img.naturalHeight / bh));

    sw = Math.min(sw, img.naturalWidth - sx);
    sh = Math.min(sh, img.naturalHeight - sy);

    g.save();
    g.setTransform(FAST_SS, 0, 0, FAST_SS, 0, 0);
    g.imageSmoothingEnabled = true;

    g.drawImage(
      img,
      sx, sy, sw, sh,
      col * FAST_CELL,
      r * FAST_CELL,
      FAST_CELL + 0.02,
      FAST_CELL + 0.02
    );

    g.restore();
  }

  // Update only cells whose owner changed.
  function mwFastUpdateFlags(list) {
    for (var n = 0; n < list.length; n++) {
      var i = list[n];

      if (i < 0 || i >= N) continue;

      var previous = MW_FLAG_OWNER_SNAPSHOT[i];
      var current = owner[i];

      if (previous === current) continue;

      MW_FLAG_OWNER_SNAPSHOT[i] = current;
      mwFastDrawFlagCell(i);
    }
  }

  // Keep the original local terrain and border repainting.
  var originalLocalRepaint = MW_repaintBeforeFlagView;

  repaintCells = function (list) {
    originalLocalRepaint(list);

    if (!MW_FLAG_VIEW || !list || !list.length) return;

    mwFastUpdateFlags(list);

    // Restore flag overlay only around changed cells.
    FAST_STAMP_ID++;

    var g = bctx;

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    for (var n = 0; n < list.length; n++) {
      var i = list[n];

      var r = (i / COLS) | 0;
      var col = i - r * COLS;

      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          var rr = r + dr;
          var cc = col + dc;

          if (
            rr < 0 || rr >= ROWS ||
            cc < 0 || cc >= COLS
          ) continue;

          var j = rr * COLS + cc;

          if (!land[j] || FAST_STAMPS[j] === FAST_STAMP_ID) {
            continue;
          }

          FAST_STAMPS[j] = FAST_STAMP_ID;

          var x = Math.floor(cc * FAST_CELL * FAST_SS);
          var y = Math.floor(rr * FAST_CELL * FAST_SS);
          var w = Math.ceil(FAST_CELL * FAST_SS) + 1;
          var h = Math.ceil(FAST_CELL * FAST_SS) + 1;

          g.drawImage(
            MW_FLAG_OVERLAY,
            x, y, w, h,
            x, y, w, h
          );
        }
      }
    }

    g.restore();
  };

  // Release large Path2D objects after the initial flag rendering.
  var originalFlagBuild = mwBuildFlagOverlay;

  mwBuildFlagOverlay = function () {
    originalFlagBuild();

    for (var k = 0; k < MW_FLAG_COUNTRY_CACHE.length; k++) {
      var item = MW_FLAG_COUNTRY_CACHE[k];

      if (item) item.path = null;
    }
  };

  console.log("FLAG VIEW optimized: local cell updates enabled.");
})();
/* =====================================================
   FLAG VIEW — FINAL MAP REBUILD AFTER WAR
   ===================================================== */

var MW_originalEndWarFlagFix = endWar;

endWar = function (winner) {
  MW_originalEndWarFlagFix(winner);

  if (!MW_FLAG_VIEW) return;

  requestAnimationFrame(function () {
    try {
      // Rebuild country shapes using final ownership.
      mwBuildFlagCountryCache();

      // Redraw the complete flag map.
      drawBase();
      dirty = false;

      // Update the lobby preview too.
      paintLobbyMap();

      console.log("Final flag map rebuilt successfully.");

    } catch (error) {
      console.error("Final flag map rebuild failed:", error);
    }
  });
};
/* =====================================================
   OCCUPIED TERRITORY VISUAL MARKER — FLAG VIEW
   Captured land gets dark tint + diagonal white stripes.
   ===================================================== */

(function () {
  if (
    typeof MW_FLAG_VIEW === "undefined" ||
    typeof MW_FLAG_OVERLAY === "undefined" ||
    typeof MW_FLAG_COUNTRY_CACHE === "undefined" ||
    typeof MW_FLAG_OWNER_SNAPSHOT === "undefined"
  ) {
    console.warn("Occupied territory: FLAG VIEW system not found.");
    return;
  }

  function mwOccupiedCell(i) {
    return land[i] && owner[i] !== ownerInit[i];
  }

  // Draw the occupation pattern over one map cell.
  function mwDrawOccupiedPattern(i) {
    if (!mwOccupiedCell(i)) return;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    var x = Math.floor(col * CELL * SS);
    var y = Math.floor(r * CELL * SS);
    var w = Math.ceil(CELL * SS);
    var h = Math.ceil(CELL * SS);

    var g = MW_FLAG_CTX;

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    // Darken occupied territory.
    g.fillStyle = "rgba(0,0,0,0.32)";
    g.fillRect(x, y, w, h);

    // White diagonal occupation stripe.
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x + w, y);

    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 1.2;
    g.stroke();

    g.restore();
  }

  // Rebuild the flag image for a changed cell.
  function mwRefreshOccupiedFlagCell(i) {
    if (i < 0 || i >= N || !land[i]) return;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    var x = Math.floor(col * CELL * SS);
    var y = Math.floor(r * CELL * SS);
    var w = Math.ceil(CELL * SS) + 1;
    var h = Math.ceil(CELL * SS) + 1;

    var g = MW_FLAG_CTX;

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    // Clear old occupation marking.
    g.clearRect(x, y, w, h);

    var k = owner[i];
    var item = MW_FLAG_COUNTRY_CACHE[k];

    if (
      item &&
      item.img &&
      item.img.complete &&
      item.img.naturalWidth &&
      item.maxC >= item.minC &&
      item.maxR >= item.minR
    ) {
      var img = item.img;

      var bw = Math.max(1, item.maxC - item.minC + 1);
      var bh = Math.max(1, item.maxR - item.minR + 1);

      var u = Math.max(0, Math.min(0.999,
        (col + 0.5 - item.minC) / bw
      ));

      var v = Math.max(0, Math.min(0.999,
        (r + 0.5 - item.minR) / bh
      ));

      var sx = Math.floor(u * img.naturalWidth);
      var sy = Math.floor(v * img.naturalHeight);

      var sw = Math.max(1, Math.ceil(img.naturalWidth / bw));
      var sh = Math.max(1, Math.ceil(img.naturalHeight / bh));

      sw = Math.min(sw, img.naturalWidth - sx);
      sh = Math.min(sh, img.naturalHeight - sy);

      g.drawImage(
        img,
        sx, sy, sw, sh,
        x, y, w, h
      );
    }

    g.restore();

    // Add stripes only if the current owner differs
    // from the original map owner.
    mwDrawOccupiedPattern(i);

    // Update the visible map cell.
    bctx.save();
    bctx.setTransform(1, 0, 0, 1, 0, 0);

    bctx.drawImage(
      MW_FLAG_OVERLAY,
      x, y, w, h,
      x, y, w, h
    );

    bctx.restore();
  }

  // Add occupation markers after the complete flag map is built.
  var MW_occupiedOriginalFlagBuilder = mwBuildFlagOverlay;

  mwBuildFlagOverlay = function () {
    MW_occupiedOriginalFlagBuilder();

    if (!MW_FLAG_VIEW) return;

    for (var n = 0; n < landList.length; n++) {
      mwDrawOccupiedPattern(landList[n]);
    }
  };

  // Update occupation marking only on changed territory.
  var MW_occupiedOriginalRepaint = repaintCells;

  repaintCells = function (list) {
    MW_occupiedOriginalRepaint(list);

    if (!MW_FLAG_VIEW || !list || !list.length) return;

    for (var n = 0; n < list.length; n++) {
      mwRefreshOccupiedFlagCell(list[n]);
    }
  };

  console.log("Occupied territory flag markers enabled.");
})();
/* =====================================================
   RESTORE ORIGINAL FLAGS BEFORE EVERY NEW WAR
   Keeps conquered territories visible after war ends.
   Restores original ownership when a new war begins.
   ===================================================== */

(function () {

  function mwRestoreOriginalTerritories() {
    if (!countries.length || !landList.length) return;

    // Restore original ownership of every map cell.
    owner.set(ownerInit);

    // Restore each country's original territory statistics.
    countries.forEach(function (c, k) {
      c.cells = c.n0;
      c.sx = c.sx0;
      c.sy = c.sy0;
      c.alive = true;

      c.army = 0;
      c.missiles = 0;
      c.shield = 0;
      c.surge = 0;
      c.disrupt = 0;

      sideArr[k] = c.side || 0;
    });

    // Clear old frontline data.
    for (var k = 0; k < tg.length; k++) {
      tg[k].length = 0;
      tsrc[k].length = 0;
    }

    threat.fill(0);
    allyMat.fill(0);
    attMat.fill(0);
    allyCount.fill(0);

    frontList.length = 0;
    pending.length = 0;
    flashes.length = 0;

    // Rebuild original national flags and remove occupation marks.
    if (
      typeof MW_FLAG_VIEW !== "undefined" &&
      MW_FLAG_VIEW &&
      typeof mwBuildFlagCountryCache === "function"
    ) {
      mwBuildFlagCountryCache();
    }

    // Redraw map and lobby preview.
    drawBase();
    dirty = false;
    paintLobbyMap();

    updateSideUI();

    console.log("Original territories and flags restored.");
  }

  // Restore when the player presses RESTART / AGAIN.
  var MW_previousResetForOriginalFlags = resetToSetup;

  resetToSetup = function () {
    var result = MW_previousResetForOriginalFlags();

    mwRestoreOriginalTerritories();

    return result;
  };

  // Also guarantee original territories before a new war starts.
  var MW_previousStartForOriginalFlags = startWar;

  startWar = function () {
    mwRestoreOriginalTerritories();

    MW_previousStartForOriginalFlags();
  };

})();/* =====================================================
   OCCUPIED TERRITORY VISUAL MARKER — FLAG VIEW
   Captured land gets dark tint + diagonal white stripes.
   ===================================================== */

(function () {
  if (
    typeof MW_FLAG_VIEW === "undefined" ||
    typeof MW_FLAG_OVERLAY === "undefined" ||
    typeof MW_FLAG_COUNTRY_CACHE === "undefined" ||
    typeof MW_FLAG_OWNER_SNAPSHOT === "undefined"
  ) {
    console.warn("Occupied territory: FLAG VIEW system not found.");
    return;
  }

  function mwOccupiedCell(i) {
    return land[i] && owner[i] !== ownerInit[i];
  }

  // Draw the occupation pattern over one map cell.
  function mwDrawOccupiedPattern(i) {
    if (!mwOccupiedCell(i)) return;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    var x = Math.floor(col * CELL * SS);
    var y = Math.floor(r * CELL * SS);
    var w = Math.ceil(CELL * SS);
    var h = Math.ceil(CELL * SS);

    var g = MW_FLAG_CTX;

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    // Darken occupied territory.
    g.fillStyle = "rgba(0,0,0,0.32)";
    g.fillRect(x, y, w, h);

    // White diagonal occupation stripe.
    g.beginPath();
    g.moveTo(x, y + h);
    g.lineTo(x + w, y);

    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 1.2;
    g.stroke();

    g.restore();
  }

  // Rebuild the flag image for a changed cell.
  function mwRefreshOccupiedFlagCell(i) {
    if (i < 0 || i >= N || !land[i]) return;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    var x = Math.floor(col * CELL * SS);
    var y = Math.floor(r * CELL * SS);
    var w = Math.ceil(CELL * SS) + 1;
    var h = Math.ceil(CELL * SS) + 1;

    var g = MW_FLAG_CTX;

    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);

    // Clear old occupation marking.
    g.clearRect(x, y, w, h);

    var k = owner[i];
    var item = MW_FLAG_COUNTRY_CACHE[k];

    if (
      item &&
      item.img &&
      item.img.complete &&
      item.img.naturalWidth &&
      item.maxC >= item.minC &&
      item.maxR >= item.minR
    ) {
      var img = item.img;

      var bw = Math.max(1, item.maxC - item.minC + 1);
      var bh = Math.max(1, item.maxR - item.minR + 1);

      var u = Math.max(0, Math.min(0.999,
        (col + 0.5 - item.minC) / bw
      ));

      var v = Math.max(0, Math.min(0.999,
        (r + 0.5 - item.minR) / bh
      ));

      var sx = Math.floor(u * img.naturalWidth);
      var sy = Math.floor(v * img.naturalHeight);

      var sw = Math.max(1, Math.ceil(img.naturalWidth / bw));
      var sh = Math.max(1, Math.ceil(img.naturalHeight / bh));

      sw = Math.min(sw, img.naturalWidth - sx);
      sh = Math.min(sh, img.naturalHeight - sy);

      g.drawImage(
        img,
        sx, sy, sw, sh,
        x, y, w, h
      );
    }

    g.restore();

    // Add stripes only if the current owner differs
    // from the original map owner.
    mwDrawOccupiedPattern(i);

    // Update the visible map cell.
    bctx.save();
    bctx.setTransform(1, 0, 0, 1, 0, 0);

    bctx.drawImage(
      MW_FLAG_OVERLAY,
      x, y, w, h,
      x, y, w, h
    );

    bctx.restore();
  }

  // Add occupation markers after the complete flag map is built.
  var MW_occupiedOriginalFlagBuilder = mwBuildFlagOverlay;

  mwBuildFlagOverlay = function () {
    MW_occupiedOriginalFlagBuilder();

    if (!MW_FLAG_VIEW) return;

    for (var n = 0; n < landList.length; n++) {
      mwDrawOccupiedPattern(landList[n]);
    }
  };

  // Update occupation marking only on changed territory.
  var MW_occupiedOriginalRepaint = repaintCells;

  repaintCells = function (list) {
    MW_occupiedOriginalRepaint(list);

    if (!MW_FLAG_VIEW || !list || !list.length) return;

    for (var n = 0; n < list.length; n++) {
      mwRefreshOccupiedFlagCell(list[n]);
    }
  };

  console.log("Occupied territory flag markers enabled.");
})();/* =====================================================
   FORCE RESTORE ORIGINAL FLAGS BEFORE NEW WAR
   Fixes old button event listeners.
   ===================================================== */

function mwForceRestoreOriginalFlags() {
  if (!countries.length || !landList.length) return;

  // Restore original ownership.
  owner.set(ownerInit);

  // Restore original country territory sizes.
  countries.forEach(function (c, k) {
    c.cells = c.n0;
    c.sx = c.sx0;
    c.sy = c.sy0;
    c.alive = true;

    c.army = 0;
    c.missiles = 0;
    c.shield = 0;
    c.surge = 0;
    c.disrupt = 0;

    sideArr[k] = c.side || 0;
  });

  // Clear previous battle data.
  pending.length = 0;
  frontList.length = 0;
  flashes.length = 0;

  threat.fill(0);
  allyMat.fill(0);
  attMat.fill(0);
  allyCount.fill(0);

  for (var k = 0; k < tg.length; k++) {
    tg[k].length = 0;
    tsrc[k].length = 0;
  }

  // Rebuild original flags and remove occupation stripes.
  if (MW_FLAG_VIEW && typeof mwBuildFlagCountryCache === "function") {
    mwBuildFlagCountryCache();
  }

  drawBase();
  dirty = false;
  paintLobbyMap();
  updateSideUI();

  console.log("Original flags restored before new war.");
}

/* Capture phase runs BEFORE the original button handlers. */

["btnStart", "btnRestart", "btnAgain"].forEach(function (id) {
  var button = rawEl(id);

  if (!button || button.dataset.mwRestoreInstalled) return;

  button.dataset.mwRestoreInstalled = "1";

  button.addEventListener("click", function () {
    mwForceRestoreOriginalFlags();
  }, true);
});/* =====================================================
   KEEP PROGRESS — NEW WAR WITH OCCUPIED TERRITORIES
   ===================================================== */

(function () {

  // Prepare a new war without resetting territorial ownership.
  function mwStartNewWarKeepProgress() {
    if (phase !== "over") return;

    // Keep owner[] and ownerInit[] unchanged!
    // This preserves conquered territories and occupation markers.

    countries.forEach(function (c, k) {
      c.side = 0;
      sideArr[k] = 0;

      c.color = colorFor(k, 0);

      // Keep eliminated countries eliminated.
      c.alive = c.cells > 0;

      c.army = 0;
      c.missiles = 0;
      c.shield = 0;
      c.surge = 0;
      c.disrupt = 0;

      // Refill reserves for the next war.
      if (isFinite(c.reserve0)) {
        c.reserve = c.reserve0;
        c.reserveMobilized = 0;
      }
    });

    activeSides.fill(false);

    phase = "setup";
    paused = false;
    acc = 0;
    noFront = 0;
    tickCount = 0;

    fleets = [];
    navalFx = [];
    arcs = [];
    shots = [];
    rockets = [];
    flashes = [];
    frontList = [];
    pending = [];

    lastAidLog = -99;
    lastJointLog = -99;
    lastMslLog = {};

    threat.fill(0);
    allyMat.fill(0);
    attMat.fill(0);
    allyCount.fill(0);

    for (var k = 0; k < tg.length; k++) {
      tg[k].length = 0;
      tsrc[k].length = 0;
    }

    // Rebuild flags using the CURRENT ownership.
    if (MW_FLAG_VIEW && typeof mwBuildFlagCountryCache === "function") {
      mwBuildFlagCountryCache();
    }

    el("overlay").classList.add("hidden");

    updatePauseBtn();
    setSpeed(1);
    showMode();

    dirty = true;
    drawBase();
    dirty = false;

    paintLobbyMap();
    updateSideUI();

    setMsg(
      "Progress kept! Choose new sides and start another war."
    );

    console.log("New war setup created with occupied territories preserved.");
  }

  // Add KEEP PROGRESS underneath NEW WAR.
  var newWarButton = rawEl("btnAgain");

  if (newWarButton && newWarButton.parentNode) {

    // Give the existing button the requested label.
    newWarButton.textContent = "NEW WAR";

    var keepButton = rawEl("mwKeepProgressButton");

    if (!keepButton) {
      keepButton = document.createElement("button");

      keepButton.id = "mwKeepProgressButton";
      keepButton.type = "button";
      keepButton.textContent = "KEEP PROGRESS";

      keepButton.style.cssText =
        "display:block;width:100%;flex-basis:100%;" +
        "margin-top:10px;padding:12px 18px;" +
        "border:1px solid rgba(80,230,145,.55);" +
        "border-radius:10px;" +
        "background:linear-gradient(135deg,#20a85c,#08743c);" +
        "color:white;font-size:13px;font-weight:900;" +
        "letter-spacing:1.5px;cursor:pointer;" +
        "box-shadow:0 5px 18px rgba(20,180,90,.2);";

      newWarButton.parentNode.insertBefore(
        keepButton,
        newWarButton.nextSibling
      );

      keepButton.addEventListener(
        "click",
        mwStartNewWarKeepProgress
      );
    }
  }

  // Replace the old START WAR button to remove older
  // automatic territory-reset click handlers.
  var oldStartButton = rawEl("btnStart");

  if (oldStartButton && oldStartButton.parentNode) {

    var newStartButton = oldStartButton.cloneNode(true);

    oldStartButton.parentNode.replaceChild(
      newStartButton,
      oldStartButton
    );

    newStartButton.addEventListener("click", function () {

      if (typeof mwInitializeAllReserves === "function") {
        mwInitializeAllReserves();
      }

      // Call the original start function without the old
      // automatic territory restoration wrapper.
      if (typeof MW_startWarBeforeReserve === "function") {
        MW_startWarBeforeReserve();
      } else {
        startWar();
      }

    });
  }

  console.log("KEEP PROGRESS button installed.");

})();/* =====================================================
   KEEP PROGRESS — VICTORY REWARDS
   Winning countries gain permanent army strength
   according to the territory they captured.
   ===================================================== */

var MW_KEEP_START_OWNER = new Int16Array(N);
var MW_KEEP_START_CELLS = [];
var MW_KEEP_REWARDS = [];
var MW_KEEP_WINNER = 0;
var MW_KEEP_REWARD_READY = false;

// Save the map state immediately before each new war.
function mwSaveKeepWarSnapshot() {
  MW_KEEP_START_OWNER.set(owner);

  MW_KEEP_START_CELLS = countries.map(function (c) {
    return Math.max(1, c.cells);
  });

  MW_KEEP_REWARDS = [];
  MW_KEEP_WINNER = 0;
  MW_KEEP_REWARD_READY = false;
}

// The existing Start War button calls this function.
if (typeof MW_startWarBeforeReserve === "function") {
  var MW_keepOriginalStart = MW_startWarBeforeReserve;

  MW_startWarBeforeReserve = function () {
    mwSaveKeepWarSnapshot();
    return MW_keepOriginalStart.apply(this, arguments);
  };
}

// Calculate captured territory when the war ends.
var MW_keepOriginalEndWar = endWar;

endWar = function (winner) {
  MW_KEEP_REWARDS = [];
  MW_KEEP_WINNER = winner || 0;
  MW_KEEP_REWARD_READY = false;

  if (winner > 0 && MW_KEEP_START_CELLS.length === countries.length) {
    var captured = new Int32Array(countries.length);

    for (var n = 0; n < landList.length; n++) {
      var cell = landList[n];

      var originalOwner = MW_KEEP_START_OWNER[cell];
      var currentOwner = owner[cell];

      if (
        originalOwner !== currentOwner &&
        currentOwner >= 0 &&
        countries[currentOwner] &&
        countries[currentOwner].side === winner
      ) {
        captured[currentOwner]++;
      }
    }

    countries.forEach(function (c, k) {
      if (!c.alive || c.side !== winner) return;
      if (captured[k] <= 0) return;

      var beforeCells = Math.max(1, MW_KEEP_START_CELLS[k]);

      // 10% army growth for every 20% of starting
      // territory captured, with a maximum 50% bonus.
      var growth = Math.min(
        0.50,
        0.50 * captured[k] / beforeCells
      );

      var bonus = Math.max(
        1,
        Math.round(c.troops0 * growth)
      );

      MW_KEEP_REWARDS.push({
        countryIndex: k,
        name: c.name,
        capturedCells: captured[k],
        bonus: bonus
      });
    });

    MW_KEEP_REWARD_READY = true;
  }

  return MW_keepOriginalEndWar.apply(this, arguments);
};

// Apply rewards AFTER the existing KEEP PROGRESS handler.
var MW_keepRewardButton = rawEl("mwKeepProgressButton");

if (MW_keepRewardButton) {
  MW_keepRewardButton.addEventListener("click", function () {
    if (!MW_KEEP_REWARD_READY) return;

    var totalBonus = 0;
    var totalCaptured = 0;

    MW_KEEP_REWARDS.forEach(function (reward) {
      var c = countries[reward.countryIndex];

      if (!c) return;

      // Permanent increase to future active army.
      c.troops0 += reward.bonus;

      // Keep military strength consistent.
      c.power0 = c.troops0 * c.tech;

      // Recalculate reserve according to the new army.
      if (typeof mwInitializeCountryReserve === "function") {
        mwInitializeCountryReserve(c);
      } else {
        c.reserve0 = (c.reserve0 || 0) + reward.bonus;
        c.reserve = c.reserve0;
      }

      // Update the country's reset/editor baseline.
      if (typeof snapDef === "function") {
        c.def = snapDef(c);
      }

      totalBonus += reward.bonus;
      totalCaptured += reward.capturedCells;

      addLog(
        "🏆 " + c.name +
        " captured " + reward.capturedCells +
        " map cells · +" +
        mwFormatSoldiers(reward.bonus) +
        " permanent soldiers"
      );
    });

    MW_KEEP_REWARD_READY = false;

    updateSideUI();

    setMsg(
      "Victory rewards: +" +
      mwFormatSoldiers(totalBonus) +
      " soldiers · " +
      totalCaptured +
      " territories captured."
    );

    console.log("Victory rewards applied:", MW_KEEP_REWARDS);
  });
}

console.log("Keep Progress victory rewards enabled.");
/* =====================================================
   LIVE WAR CASUALTIES SYSTEM — ALL SCENARIOS
   Counts actual soldiers lost during battles.
   Internal army values are measured in thousands.
   ===================================================== */

// Format casualty numbers as actual soldiers.
function mwFormatCasualties(value) {
  var soldiers = Math.max(
    0,
    Math.round((Number(value) || 0) * 1000)
  );

  return soldiers.toLocaleString("en-US");
}

// Add casualties to a country.
function mwRecordCountryCasualties(country, amount) {
  if (!country) return;

  amount = Number(amount);

  if (!isFinite(amount) || amount <= 0) return;

  country.casualties =
    (Number(country.casualties) || 0) + amount;
}

/* ---------- PATCH ORIGINAL LAND BATTLES ---------- */

function mwPatchCasualtyFunction(fn, changes, label) {
  if (typeof fn !== "function") {
    console.warn("Casualties: function not found:", label);
    return fn;
  }

  var source = fn.toString();
  var changed = 0;

  changes.forEach(function (item) {
    if (source.indexOf(item[0]) >= 0) {
      source = source.replace(item[0], item[1]);
      changed++;
    }
  });

  if (!changed) {
    console.warn("Casualties: no formulas patched in", label);
    return fn;
  }

  try {
    return new Function(
      "return (" + source + ");"
    )();
  } catch (error) {
    console.error("Casualties patch failed:", label, error);
    return fn;
  }
}

// Land battle losses.
if (typeof MW_previousSimTick === "function") {
  MW_previousSimTick = mwPatchCasualtyFunction(
    MW_previousSimTick,
    [
      [
        "A.army = Math.max(0, A.army - lossA);",
        "mwRecordCountryCasualties(A, Math.min(A.army, lossA)); A.army = Math.max(0, A.army - lossA);"
      ],
      [
        "D.army = Math.max(0, D.army - lossD);",
        "mwRecordCountryCasualties(D, Math.min(D.army, lossD)); D.army = Math.max(0, D.army - lossD);"
      ]
    ],
    "Land battles"
  );
}

/* ---------- MISSILE CASUALTIES ---------- */

if (typeof fireSalvo === "function") {
  fireSalvo = mwPatchCasualtyFunction(
    fireSalvo,
    [
      [
        "D.army = Math.max(0, D.army - dmg);",
        "mwRecordCountryCasualties(D, Math.min(D.army, dmg)); D.army = Math.max(0, D.army - dmg);"
      ]
    ],
    "Missile attacks"
  );
}

/* ---------- NAVAL LANDING CASUALTIES ---------- */

if (typeof landing === "function") {
  landing = mwPatchCasualtyFunction(
    landing,
    [
      [
        "D.army = Math.max(0, D.army - lossD);",
        "mwRecordCountryCasualties(D, Math.min(D.army, lossD)); D.army = Math.max(0, D.army - lossD);"
      ],
      [
        "troops = Math.max(0, troops - lossA);",
        "mwRecordCountryCasualties(A, Math.min(troops, lossA)); troops = Math.max(0, troops - lossA);"
      ]
    ],
    "Naval battles"
  );
}

/* ---------- RESET CASUALTIES AT THE START OF EACH WAR ---------- */

var MW_simTickBeforeCasualties = simTick;

simTick = function () {
  if (phase === "war" && tickCount === 0) {
    countries.forEach(function (c) {
      c.casualties = 0;
    });
  }

  return MW_simTickBeforeCasualties.apply(this, arguments);
};

/* ---------- COUNTRY TOOLTIP ---------- */

var MW_showTipBeforeCasualties = showTip;

showTip = function (e, i) {
  MW_showTipBeforeCasualties(e, i);

  if (i < 0 || !land[i]) return;

  var k = owner[i];
  var c = countries[k];
  var tip = rawEl("tip");

  if (!c || !tip || tip.classList.contains("hidden")) return;

  tip.innerHTML +=
    "<br><span style='color:#ff8585;font-weight:800'>" +
    "☠ Casualties: " +
    mwFormatCasualties(c.casualties) +
    "</span>";
};

/* ---------- SIDE COUNTRY LIST ---------- */

var MW_listBeforeCasualties = listHtml;

listHtml = function (side) {
  var html = MW_listBeforeCasualties(side);

  countries.forEach(function (c) {
    if (c.side !== side) return;

    var marker = "<span>" + c.name;
    var start = html.indexOf(marker);

    if (start < 0) return;

    var end = html.indexOf("</em>", start);

    if (end < 0) return;

    var casualtyLine =
      '<small style="display:block;color:#ff8585;' +
      'font-size:9px;font-weight:700;">' +
      '☠ Lost: ' +
      mwFormatCasualties(c.casualties) +
      "</small>";

    html =
      html.slice(0, end) +
      casualtyLine +
      html.slice(end);
  });

  return html;
};

updateSideUI();

console.log("War casualties tracking enabled.");
/* =====================================================
   KEEP PROGRESS — PERMANENT ANNEXATION + FLAG FIX
   ===================================================== */

function mwCommitKeptTerritory() {
  if (!countries.length || !landList.length) return;

  var counts = new Int32Array(countries.length);
  var sumX = new Float64Array(countries.length);
  var sumY = new Float64Array(countries.length);

  // Count the current territory of every country.
  for (var n = 0; n < landList.length; n++) {
    var i = landList[n];
    var k = owner[i];

    if (k < 0 || k >= countries.length) continue;

    var r = (i / COLS) | 0;
    var col = i - r * COLS;

    counts[k]++;
    sumX[k] += col;
    sumY[k] += r;
  }

  // Make current ownership the new permanent baseline.
  ownerInit.set(owner);

  countries.forEach(function (c, k) {
    c.cells = counts[k];
    c.n0 = counts[k];

    c.sx = sumX[k];
    c.sy = sumY[k];

    c.sx0 = sumX[k];
    c.sy0 = sumY[k];

    c.alive = counts[k] > 0;
  });

  // Update flag ownership snapshot.
  if (typeof MW_FLAG_OWNER_SNAPSHOT !== "undefined") {
    MW_FLAG_OWNER_SNAPSHOT.set(owner);
  }

  // Clear old occupation and frontline data.
  frontList.length = 0;
  pending.length = 0;
  flashes.length = 0;

  for (var k = 0; k < tg.length; k++) {
    tg[k].length = 0;
    tsrc[k].length = 0;
  }

  threat.fill(0);
  allyMat.fill(0);
  attMat.fill(0);
  allyCount.fill(0);

  // Rebuild flags using the new country ownership.
  if (
    MW_FLAG_VIEW &&
    typeof mwBuildFlagCountryCache === "function"
  ) {
    mwBuildFlagCountryCache();
  }

  // Redraw both maps.
  dirty = true;
  drawBase();
  dirty = false;

  paintLobbyMap();
  updateSideUI();

  setMsg(
    "Progress saved! Captured territories are now permanently owned."
  );

  console.log("Kept territories annexed successfully.");
}

/* Run AFTER the existing KEEP PROGRESS click handler. */

var mwKeepCommitButton = rawEl("mwKeepProgressButton");

if (mwKeepCommitButton) {
  mwKeepCommitButton.addEventListener("click", function () {
    setTimeout(function () {
      mwCommitKeptTerritory();
    }, 100);
  });
}
/* =====================================================
   STOP WAR + WHITE PEACE
   All scenarios — permanent territorial settlement
   ===================================================== */

var MW_WAR_START_OWNER = new Int16Array(N);
var MW_WAR_START_SAVED = false;

/* ---------- SAVE MAP BEFORE WAR ---------- */

function mwSaveWarStartingTerritory() {
  MW_WAR_START_OWNER.set(owner);
  MW_WAR_START_SAVED = true;
}

// Capture the map before the START WAR button handlers.
var MW_stopWarStartButton = rawEl("btnStart");

if (MW_stopWarStartButton) {
  MW_stopWarStartButton.addEventListener("click", function () {
    if (phase !== "war") {
      mwSaveWarStartingTerritory();
    }
  }, true);
}

// Also support direct calls to startWar().
var MW_stopWarOriginalStart = startWar;

startWar = function () {
  if (phase !== "war" && !MW_WAR_START_SAVED) {
    mwSaveWarStartingTerritory();
  }

  var result = MW_stopWarOriginalStart.apply(this, arguments);
  mwUpdateWarControlButtons();

  return result;
};

/* ---------- RECOUNT TERRITORIES ---------- */

function mwRecountSettledTerritories() {
  var counts = new Int32Array(countries.length);
  var sx = new Float64Array(countries.length);
  var sy = new Float64Array(countries.length);

  for (var n = 0; n < landList.length; n++) {
    var cell = landList[n];
    var k = owner[cell];

    if (k < 0 || k >= countries.length) continue;

    var r = (cell / COLS) | 0;
    var col = cell - r * COLS;

    counts[k]++;
    sx[k] += col;
    sy[k] += r;
  }

  countries.forEach(function (c, k) {
    c.cells = counts[k];
    c.n0 = counts[k];

    c.sx = sx[k];
    c.sy = sy[k];

    c.sx0 = sx[k];
    c.sy0 = sy[k];

    c.alive = counts[k] > 0;

    if (!c.alive) {
      c.army = 0;
      c.missiles = 0;
    }

    sideArr[k] = c.side || 0;
  });

  // The settled map becomes the new permanent baseline.
  ownerInit.set(owner);
}

/* ---------- CLEAR BATTLE DATA ---------- */

function mwClearWarBattleData() {
  fleets = [];
  navalFx = [];
  arcs = [];
  shots = [];
  rockets = [];

  flashes = [];
  frontList = [];
  pending = [];

  threat.fill(0);
  allyMat.fill(0);
  attMat.fill(0);
  allyCount.fill(0);

  for (var k = 0; k < tg.length; k++) {
    tg[k].length = 0;
    tsrc[k].length = 0;
  }

  lastAidLog = -99;
  lastJointLog = -99;
  lastMslLog = {};
}

/* ---------- FINALIZE WAR ---------- */

function mwFinishWarDiplomatically(whitePeace) {
  if (phase !== "war") return;

  if (whitePeace) {
    // Return every territory to its owner at the start of this war.
    if (MW_WAR_START_SAVED) {
      owner.set(MW_WAR_START_OWNER);
    } else {
      owner.set(ownerInit);
    }
  }

  // Stop all fighting.
  phase = "over";
  paused = true;
  acc = 0;

  mwClearWarBattleData();

  // Recalculate the final map ownership.
  // This also updates the next game's starting map.
  mwRecountSettledTerritories();

  // Remove occupation stripes and rebuild national flags.
  if (
    MW_FLAG_VIEW &&
    typeof mwBuildFlagCountryCache === "function"
  ) {
    mwBuildFlagCountryCache();

    if (typeof MW_FLAG_OWNER_SNAPSHOT !== "undefined") {
      MW_FLAG_OWNER_SNAPSHOT.set(owner);
    }
  }

  dirty = true;
  drawBase();
  dirty = false;

  paintLobbyMap();

  updateSideUI();
  updatePauseBtn();
  showMode();

  // Diplomatic end screen.
  if (whitePeace) {
    el("ovTitle").textContent = "🕊 WHITE PEACE";
    el("ovTitle").style.color = "#8ee6bd";

    el("ovText").textContent =
      "All territories returned to their pre-war owners.";
  } else {
    el("ovTitle").textContent = "🛑 WAR STOPPED";
    el("ovTitle").style.color = "#f0c46b";

    el("ovText").textContent =
      "Current territorial control has been confirmed and saved.";
  }

  el("overlay").classList.remove("hidden");

  setMsg(
    whitePeace
      ? "White peace signed. Original borders restored."
      : "War stopped. Current borders saved permanently."
  );

  mwUpdateWarControlButtons();

  console.log(
    whitePeace
      ? "White peace completed."
      : "War stopped and territorial gains saved."
  );
}

/* ---------- BUTTONS ---------- */

function mwUpdateWarControlButtons() {
  var box = rawEl("mwWarDiplomacyControls");

  if (box) {
    box.style.display = phase === "war" ? "flex" : "none";
  }
}

(function () {
  var warPanel = rawEl("war");
  if (!warPanel) return;

  var controls = document.createElement("div");
  controls.id = "mwWarDiplomacyControls";

  controls.style.cssText =
    "display:none;flex-wrap:wrap;gap:8px;" +
    "width:100%;margin-top:10px;";

  var stop = document.createElement("button");
  stop.type = "button";
  stop.textContent = "🛑 STOP WAR";

  stop.style.cssText =
    "flex:1;min-width:120px;padding:11px;" +
    "border:1px solid #d8a34d;border-radius:9px;" +
    "background:linear-gradient(135deg,#a66a20,#704313);" +
    "color:#fff;font-weight:900;letter-spacing:1px;" +
    "cursor:pointer;";

  stop.addEventListener("click", function () {
    mwFinishWarDiplomatically(false);
  });

  var peace = document.createElement("button");
  peace.type = "button";
  peace.textContent = "🕊 WHITE PEACE";

  peace.style.cssText =
    "flex:1;min-width:120px;padding:11px;" +
    "border:1px solid #58c99a;border-radius:9px;" +
    "background:linear-gradient(135deg,#168b60,#075b43);" +
    "color:#fff;font-weight:900;letter-spacing:1px;" +
    "cursor:pointer;";

  peace.addEventListener("click", function () {
    mwFinishWarDiplomatically(true);
  });

  controls.appendChild(stop);
  controls.appendChild(peace);
  warPanel.appendChild(controls);

})();

mwUpdateWarControlButtons();

console.log("STOP WAR and WHITE PEACE installed.");
// FIX: SHOW STOP WAR AND WHITE PEACE BUTTONS
(function () {
  if (document.getElementById("mwDiplomaticControls")) return;

  const panel = document.createElement("div");
  panel.id = "mwDiplomaticControls";

  panel.style.cssText = `
    position: fixed;
    top: 15px;
    right: 15px;
    z-index: 999999;
    display: none;
    gap: 10px;
    padding: 10px;
    background: rgba(15, 20, 30, 0.95);
    border: 1px solid #687386;
    border-radius: 12px;
    box-shadow: 0 4px 18px #0008;
  `;

  function makeButton(id, label, color) {
    const button = document.createElement("button");
    button.id = id;
    button.textContent = label;
    button.style.cssText = `
      padding: 12px 17px;
      border: 0;
      border-radius: 8px;
      background: ${color};
      color: white;
      font-weight: bold;
      cursor: pointer;
      font-size: 13px;
    `;
    return button;
  }

  const stopBtn = makeButton(
    "mwStopWarNowBtn",
    "STOP WAR",
    "#b83232"
  );

  const peaceBtn = makeButton(
    "mwWhitePeaceNowBtn",
    "WHITE PEACE",
    "#3477bd"
  );

  panel.appendChild(stopBtn);
  panel.appendChild(peaceBtn);
  document.body.appendChild(panel);

  function updateButtons() {
    const warRunning =
      typeof phase !== "undefined" && phase === "war";

    panel.style.display = warRunning ? "flex" : "none";
  }

  stopBtn.addEventListener("click", function () {
    if (typeof mwFinishWarDiplomatically === "function") {
      mwFinishWarDiplomatically(false);
    }
    updateButtons();
  });

  peaceBtn.addEventListener("click", function () {
    if (typeof mwFinishWarDiplomatically === "function") {
      mwFinishWarDiplomatically(true);
    }
    updateButtons();
  });

  const startButton = document.getElementById("btnStart");

  if (startButton) {
    startButton.addEventListener("click", function () {
      setTimeout(updateButtons, 100);
    });
  }

  setInterval(updateButtons, 250);
  updateButtons();
})();
