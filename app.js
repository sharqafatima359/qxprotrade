const firebaseConfig = {
  apiKey: "AIzaSyBLMvqvI0kjL1HOAh-d3G9DQjraGkp9OQ4",
    authDomain: "quotex-bb15e.firebaseapp.com",
  projectId: "quotex-bb15e",
  storageBucket: "quotex-bb15e.firebasestorage.app",
  messagingSenderId: "378603471749",
  appId: "1:378603471749:web:87e24a099c16b7e5eafaec",
  measurementId: "G-1XC5SDX0V3"
};

let auth = null, db = null, currentUserUid = null;
try {
  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
} catch (e) {}

const ADMIN_EMAIL = "fatima.vu.2018@gmail.com";
const WALLETS = {
  "USDT (BEP-20)": "0x71E1F1632d7F74CE51dBfFf39ba200f2Cf2f94C9",
  "USDT (TRC-20)": "TNjiMFL9YffhZiuQUWn9nAiAwgRNsBqpXt",
  "USDT (ERC-20)": "0x0eb506CCcFFf4967A4869b87613a31DAAAF354E4"
};

const ASSETS = [
  { name: "🇪🇺🇺🇸 EUR/USD (OTC)", cat: "CURRENCIES", base: 1.08450, step: 0.00012, dec: 5, payout: 92 },
  { name: "🇬🇧🇺🇸 GBP/USD (OTC)", cat: "CURRENCIES", base: 1.26840, step: 0.00015, dec: 5, payout: 91 },
  { name: "🇺🇸🇯🇵 USD/JPY (OTC)", cat: "CURRENCIES", base: 154.320, step: 0.018, dec: 3, payout: 90 },
  { name: "🇦🇺🇺🇸 AUD/USD (OTC)", cat: "CURRENCIES", base: 0.65420, step: 0.00011, dec: 5, payout: 89 },
  { name: "🇺🇸🇨🇦 USD/CAD (OTC)", cat: "CURRENCIES", base: 1.38910, step: 0.00013, dec: 5, payout: 88 },
  { name: "🇪🇺🇯🇵 EUR/JPY (OTC)", cat: "CURRENCIES", base: 167.450, step: 0.022, dec: 3, payout: 91 },
  { name: "🇬🇧🇯🇵 GBP/JPY (OTC)", cat: "CURRENCIES", base: 195.820, step: 0.025, dec: 3, payout: 92 },
  { name: "🇺🇸🇵🇰 USD/PKR (OTC)", cat: "CURRENCIES", base: 278.65, step: 0.04, dec: 2, payout: 93 },
  { name: "₿ Bitcoin (OTC)", cat: "CRYPTO", base: 94250.0, step: 18.5, dec: 2, payout: 94 },
  { name: "Ξ Ethereum (OTC)", cat: "CRYPTO", base: 3380.50, step: 1.45, dec: 2, payout: 92 },
  { name: "◎ Solana (OTC)", cat: "CRYPTO", base: 218.40, step: 0.25, dec: 2, payout: 91 },
  { name: "🔶 BNB (OTC)", cat: "CRYPTO", base: 645.20, step: 0.45, dec: 2, payout: 90 },
  { name: "🥇 Gold XAU/USD (OTC)", cat: "COMMODITIES", base: 2684.50, step: 0.65, dec: 2, payout: 93 },
  { name: "🥈 Silver XAG/USD (OTC)", cat: "COMMODITIES", base: 31.420, step: 0.025, dec: 3, payout: 90 },
  { name: "📈 NASDAQ 100 (OTC)", cat: "STOCKS", base: 21140.0, step: 4.5, dec: 2, payout: 92 },
  { name: "🍎 Apple Inc (OTC)", cat: "STOCKS", base: 229.40, step: 0.18, dec: 2, payout: 89 },
  { name: "🚗 Tesla Inc (OTC)", cat: "STOCKS", base: 342.80, step: 0.45, dec: 2, payout: 92 }
];

const WALLET_COINS = [
  { sym: "USDT", name: "Tether USDT", price: 1.00, icon: "💵" },
  { sym: "BTC", name: "Bitcoin", price: 94250.00, icon: "₿" },
  { sym: "ETH", name: "Ethereum", price: 3380.50, icon: "Ξ" },
  { sym: "BNB", name: "BNB Smart Chain", price: 645.20, icon: "🔶" },
  { sym: "SOL", name: "Solana", price: 218.40, icon: "◎" },
  { sym: "TRX", name: "TRON", price: 0.204, icon: "🔺" }
];

const WORD_LIST = ["alpha","bravo","crypto","delta","eagle","flame","galaxy","harbor","island","jungle","kinetic","lunar","matrix","nebula","ocean","phoenix","quantum","river","solar","titan","ultra","vector","whisper","zenith"];

let currentAsset = ASSETS[0], currentPrice = currentAsset.base, displayPrice = currentAsset.base;
let appData = { currentMode: 'demo', demoBalance: 10000, liveBalance: 0, hasDeposited: false, referralsCount: 0, referredBy: null, referralRewardPaid: false, coinBalances: { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 }, history: [] };
let authMode = 'login', marketCat = 'ALL';
let qxCandles = [], qxOpenTrades = [], qxCandleTf = '1m', qxChartType = 'CANDLES', qxCandleTick = 0;
let qxIndicators = { SMA: false, EMA: false, BB: false, RSI: false, MACD: false };
let qxDrawMode = null, qxTrendStart = null, qxDrawings = [];
let uploadedScreenshotBase64 = "", kycIdBase64 = "", kycSelfieBase64 = "";

const urlRef = new URLSearchParams(window.location.search).get('ref');
if (urlRef) localStorage.setItem('qx_ref_uid', urlRef);

function setAuthTab(mode) {
  authMode = mode;
  document.getElementById('tabLoginBtn').style.background = mode === 'login' ? '#F0B90B' : '#1e2638';
  document.getElementById('tabLoginBtn').style.color = mode === 'login' ? '#0d111a' : 'white';
  document.getElementById('tabRegBtn').style.background = mode === 'reg' ? '#F0B90B' : '#1e2638';
  document.getElementById('tabRegBtn').style.color = mode === 'reg' ? '#0d111a' : 'white';
  document.getElementById('authSubmitBtn').innerText = mode === 'login' ? 'Sign In →' : 'Create Account →';
}

async function handleAuthSubmit() {
  let email = document.getElementById('authEmail').value.trim(), pass = document.getElementById('authPass').value;
  if (!email || pass.length < 6) { alert("Enter valid email and password (min 6 chars)."); return; }
  try {
    if (authMode === 'reg') {
      let cred = await auth.createUserWithEmailAndPassword(email, pass);
      await cred.user.sendEmailVerification();
      alert("Verification link sent to " + email + "! Verify your email and Sign In.");
      setAuthTab('login');
    } else {
      let cred = await auth.signInWithEmailAndPassword(email, pass);
      enterApp(cred.user);
    }
  } catch (e) { alert(e.message); }
}
async function loginWithGoogle() {
  try {
    await auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());
  } catch (e) { alert(e.message); }
}
if (auth) auth.onAuthStateChanged(u => { if (u) enterApp(u); });

async function enterApp(user) {
  currentUserUid = user.uid;
  let email = user.email || "trader@qxprotrade.com";
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';
  document.getElementById('profEmail').innerText = email;
  document.getElementById('refLinkInput').value = window.location.origin + "/?ref=" + currentUserUid;

  if (db) {
    let ref = db.collection('users').doc(currentUserUid), snap = await ref.get();
    if (snap.exists) appData = Object.assign(appData, snap.data());
    else {
      appData.referredBy = localStorage.getItem('qx_ref_uid') || null;
      await ref.set({ email: email, liveBalance: 0, demoBalance: 10000, hasDeposited: false, referralsCount: 0, referredBy: appData.referredBy, totalFeesEarned: 0, coinBalances: { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 }, history: [] });
    }
  }

  if (email.trim().toLowerCase() === ADMIN_EMAIL) {
    document.getElementById('adminNavBtn').style.display = 'flex';
    document.getElementById('secretAdminBox').style.display = 'block';
    loadAdminData();
  }
  updateBal(); renderHistory(); renderMarketList(); initQxCandles(); startSmoothEngine();
}

function logoutUser() { if (auth) auth.signOut(); location.reload(); }

function saveState() {
  if (db && currentUserUid) {
    db.collection('users').doc(currentUserUid).set({
      liveBalance: appData.liveBalance, demoBalance: appData.demoBalance,
      hasDeposited: appData.hasDeposited || false, referralsCount: appData.referralsCount || 0,
      referralRewardPaid: appData.referralRewardPaid || false, coinBalances: appData.coinBalances || {},
      history: appData.history || []
    }, { merge: true });
  }
}

function updateBal() {
  let isLive = (appData.currentMode === 'live');
  document.getElementById('topAccMode').innerText = isLive ? 'LIVE ACCOUNT ⌄' : 'DEMO ACCOUNT ⌄';
  document.getElementById('topAccMode').style.color = isLive ? '#0faf59' : '#ffab00';
  document.getElementById('topAccBal').innerText = '$' + (isLive ? appData.liveBalance : appData.demoBalance).toFixed(2);
  document.getElementById('dropLiveBal').innerText = '$' + appData.liveBalance.toFixed(2);
  document.getElementById('dropDemoBal').innerText = '$' + appData.demoBalance.toFixed(2);
  document.getElementById('profRefCount').innerText = appData.referralsCount || 0;

  let unlocked = (appData.hasDeposited === true || appData.liveBalance > 0);
  document.getElementById('refLockedMsg').style.display = unlocked ? 'none' : 'block';
  document.getElementById('refUnlockedBox').style.display = unlocked ? 'block' : 'none';
  updatePayout();
}

function toggleAccountSwitch() { let b = document.getElementById('accSwitchBox'); b.style.display = b.style.display === 'block' ? 'none' : 'block'; }
function switchAccount(m) { appData.currentMode = m; document.getElementById('accSwitchBox').style.display = 'none'; updateBal(); }
function refillDemo() { appData.demoBalance = 10000; saveState(); updateBal(); alert("Demo balance refilled to $10,000.00!"); }

function show(secId) {
  ['trade', 'market', 'qxWallet', 'deposit', 'withdraw', 'profile', 'adminPanel'].forEach(id => {
    let el = document.getElementById(id);
    if (el) el.style.display = (id === secId) ? 'block' : 'none';
  });
  if (secId === 'qxWallet') renderPrivateWalletUI();
  if (secId === 'adminPanel') loadAdminData();
}

function changeAmt(d) { let inp = document.getElementById('amt'); inp.value = Math.max(1, (parseFloat(inp.value) || 1) + d); updatePayout(); }
function updatePayout() { let amt = parseFloat(document.getElementById('amt').value) || 0; document.getElementById('payoutDisplay').innerText = (amt * (1 + currentAsset.payout / 100)).toFixed(2); }

function getLocalPrivateWallet() {
  let raw = localStorage.getItem('qx_private_wallet_' + (currentUserUid || 'guest'));
  return raw ? JSON.parse(raw) : null;
}

function createPrivateWallet() {
  let words = [];
  for (let i = 0; i < 12; i++) words.push(WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
  let hex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  localStorage.setItem('qx_private_wallet_' + (currentUserUid || 'guest'), JSON.stringify({ publicAddress: "0x" + hex, localPhrase: words.join(" ") }));
  renderPrivateWalletUI();
  alert("✅ Private Wallet Created on Your Device! Tap 'Show My 12-Word Backup Phrase' and save it safely.");
}
  let w = getLocalPrivateWallet();
function renderPrivateWalletUI() {
  let w = getLocalPrivateWallet();
  document.getElementById('walletSetupBox').style.display = w ? 'none' : 'block';
  document.getElementById('walletMainBox').style.display = w ? 'block' : 'none';
  if (!w) return;
  document.getElementById('userPublicAddr').innerText = w.publicAddress;
  if (!appData.coinBalances) appData.coinBalances = { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 };

  document.getElementById('coinPortfolioList').innerHTML = WALLET_COINS.map(c => {
    let units = (c.sym === 'USDT') ? (appData.liveBalance || 0) : (appData.coinBalances[c.sym] || 0);
    return '<div class="item" style="display:flex; justify-content:space-between; align-items:center;">' +
           '<div><b>' + c.icon + ' ' + c.sym + '</b><div style="font-size:11px; color:#8c96ad;">' + c.name + '</div></div>' +
           '<div style="text-align:right;"><b>' + units.toFixed(c.sym === 'USDT' ? 2 : 5) + ' ' + c.sym + '</b><div style="font-size:11px; color:#0faf59;">$' + (units * c.price).toFixed(2) + '</div></div></div>';
  }).join('');
}

function copyUserWalletAddr() { navigator.clipboard.writeText(document.getElementById('userPublicAddr').innerText); alert("Public Wallet Address Copied!"); }
function revealMyPhrase() {
  let w = getLocalPrivateWallet(), box = document.getElementById('myPhraseBox');
  if (!w) return;
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
  box.innerText = w.localPhrase;
}

function executeCoinSwap() {
  let fromSym = document.getElementById('swapFromCoin').value, toSym = document.getElementById('swapToCoin').value;
  let usd = parseFloat(document.getElementById('swapUsdAmt').value);
  if (fromSym === toSym) { alert("Select two different coins."); return; }
  if (isNaN(usd) || usd <= 0) { alert("Enter a valid USD amount."); return; }
  if (!appData.coinBalances) appData.coinBalances = { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 };

  let fCoin = WALLET_COINS.find(c => c.sym === fromSym), tCoin = WALLET_COINS.find(c => c.sym === toSym);
  let avail = (fromSym === 'USDT') ? appData.liveBalance : (appData.coinBalances[fromSym] || 0);
  let need = usd / fCoin.price;
  if (avail < need) { alert("Insufficient " + fromSym + " balance!"); return; }

  if (fromSym === 'USDT') appData.liveBalance -= usd; else appData.coinBalances[fromSym] -= need;
  let got = usd / tCoin.price;
  if (toSym === 'USDT') appData.liveBalance += usd; else appData.coinBalances[toSym] = (appData.coinBalances[toSym] || 0) + got;

  addHistory("WALLET SWAP", need.toFixed(4) + " " + fromSym + " → " + got.toFixed(4) + " " + toSym, "$" + usd.toFixed(2), true);
  saveState(); updateBal(); renderPrivateWalletUI();
  document.getElementById('swapUsdAmt').value = "";
  alert("✅ Swapped $" + usd.toFixed(2) + " from " + fromSym + " to " + toSym + "!");
}

function getTfSeconds(tf) {
  return { '5s': 5, '15s': 15, '30s': 30, '1m': 60, '2m': 120, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 }[tf] || 60;
}
function formatQxClock(s) {
  let h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (h > 0 ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}
function initQxCandles() {
  qxCandles = [];
  let p = currentAsset.base, mult = Math.max(1, Math.sqrt(getTfSeconds(qxCandleTf) / 15)), step = currentAsset.step * 3 * mult;
  for (let i = 0; i < 32; i++) {
    let o = p, c = o + (Math.random() - 0.48) * step;
    qxCandles.push({ o: o, c: c, h: Math.max(o, c) + Math.random() * step * 0.7, l: Math.min(o, c) - Math.random() * step * 0.7 });
    p = c;
  }
  currentPrice = p; displayPrice = p;
}
function closeAllQxMenus() { document.querySelectorAll('.qx-pop-menu').forEach(m => m.style.display = 'none'); }
function toggleQxMenu(id) { let el = document.getElementById(id), open = el.style.display === 'block'; closeAllQxMenus(); el.style.display = open ? 'none' : 'block'; }
function setCandleTf(tf) { qxCandleTf = tf; qxCandleTick = 0; document.getElementById('tfActiveBtn').innerText = tf; closeAllQxMenus(); initQxCandles(); }
function setQxChartType(t) { qxChartType = t; closeAllQxMenus(); }
function toggleQxIndicator(k, v) { qxIndicators[k] = v; }
function toggleTradesDrawer() { let d = document.getElementById('qxTradesDrawer'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; }
function startQxDraw(m) { qxDrawMode = m; qxTrendStart = null; closeAllQxMenus(); alert(m === 'HLINE' ? "Tap anywhere on the chart to place a Horizontal Line." : "Tap 2 points on the chart to draw a Trend Line."); }
function clearQxDrawings() { qxDrawings = []; qxDrawMode = null; closeAllQxMenus(); }
function handleChartCanvasClick(e) {
  if (!qxDrawMode) { closeAllQxMenus(); return; }
  let r = document.getElementById('qxChartCanvas').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (qxDrawMode === 'HLINE') { qxDrawings.push({ type: 'HLINE', yRatio: y }); qxDrawMode = null; }
  else if (qxDrawMode === 'TREND') {
    if (!qxTrendStart) qxTrendStart = { x: x, y: y };
    else { qxDrawings.push({ type: 'TREND', x1: qxTrendStart.x, y1: qxTrendStart.y, x2: x, y2: y }); qxTrendStart = null; qxDrawMode = null; }
  }
}

let smoothStarted = false;
function startSmoothEngine() {
  if (smoothStarted) return;
  smoothStarted = true;
  setInterval(() => {
    let tfSec = getTfSeconds(qxCandleTf), mult = Math.max(1, Math.sqrt(tfSec / 30));
    currentPrice += (Math.random() - 0.495) * currentAsset.step * mult;
    document.getElementById('livePriceDisplay').innerText = currentPrice.toFixed(currentAsset.dec);
    qxCandleTick++;
    let last = qxCandles[qxCandles.length - 1];
    if (qxCandleTick % tfSec === 0) { qxCandles.shift(); qxCandles.push({ o: currentPrice, c: currentPrice, h: currentPrice, l: currentPrice }); }
    else { last.c = currentPrice; if (currentPrice > last.h) last.h = currentPrice; if (currentPrice < last.l) last.l = currentPrice; }
    updateOpenTradesUI();
  }, 1000);

  function renderLoop() {
    displayPrice += (currentPrice - displayPrice) * 0.14;
    if (qxCandles.length) {
      let last = qxCandles[qxCandles.length - 1]; last.c = displayPrice;
      if (displayPrice > last.h) last.h = displayPrice; if (displayPrice < last.l) last.l = displayPrice;
    }
    drawQxChart(); requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);
}
function drawQxChart() {
  let canvas = document.getElementById('qxChartCanvas');
  if (!canvas || !qxCandles.length) return;
  let dpr = window.devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return;
  canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
  let ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  let W = rect.width, H = rect.height;

  ctx.fillStyle = '#111622'; ctx.fillRect(0, 0, W, H);
  let hasSub = (qxIndicators.RSI || qxIndicators.MACD), mainH = hasSub ? H * 0.72 : H;
  if (appData.currentMode === 'demo') { ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.font = 'bold 68px Arial'; ctx.textAlign = 'center'; ctx.fillText('DEMO', W * 0.48, mainH * 0.56); }

  ctx.strokeStyle = '#1b2232'; ctx.lineWidth = 1;
  for (let gx = 40; gx < W - 55; gx += 58) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H - 18); ctx.stroke(); }
  for (let gy = 30; gy < mainH - 12; gy += 48) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W - 55, gy); ctx.stroke(); }

  let prices = []; qxCandles.forEach(c => prices.push(c.h, c.l)); qxOpenTrades.forEach(tr => prices.push(tr.entry));
  let maxP = Math.max.apply(null, prices), minP = Math.min.apply(null, prices), pad = (maxP - minP) * 0.18 || (currentAsset.step * 5);
  maxP += pad; minP -= pad;
  const priceToY = (pr) => 22 + ((maxP - pr) / (maxP - minP)) * (mainH - 44);

  ctx.fillStyle = '#7c869e'; ctx.font = '11px Arial'; ctx.textAlign = 'left';
  for (let i = 0; i <= 4; i++) { let val = maxP - ((maxP - minP) / 4) * i; ctx.fillText(val.toFixed(currentAsset.dec), W - 52, priceToY(val) + 4); }

  let beginX = W * 0.56, endX = W * 0.72;
  ctx.save(); ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.moveTo(beginX, 14); ctx.lineTo(beginX, mainH - 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.moveTo(endX, 14); ctx.lineTo(endX, mainH - 14); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#8c96ad'; ctx.font = '10px Arial'; ctx.textAlign = 'right'; ctx.fillText('Beginning of trade', beginX - 5, 20); ctx.textAlign = 'left'; ctx.fillText('End of trade', endX + 5, 20);

  let stepX = (beginX - 18) / qxCandles.length, bodyW = Math.max(4, stepX * 0.62);
  if (qxChartType === 'AREA' || qxChartType === 'LINE') {
    ctx.beginPath(); qxCandles.forEach((c, i) => { let cx = 14 + i * stepX + stepX / 2, cy = priceToY(c.c); i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy); });
    ctx.strokeStyle = '#2196f3'; ctx.lineWidth = 2; ctx.stroke();
    if (qxChartType === 'AREA') { ctx.lineTo(14 + (qxCandles.length - 1) * stepX + stepX / 2, mainH - 14); ctx.lineTo(14 + stepX / 2, mainH - 14); ctx.closePath(); ctx.fillStyle = 'rgba(33,150,243,0.18)'; ctx.fill(); }
  } else {
    qxCandles.forEach((c, i) => {
      let cx = 14 + i * stepX + stepX / 2, isUp = c.c >= c.o, col = isUp ? '#0faf59' : '#ff3d3d';
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(cx, priceToY(c.h)); ctx.lineTo(cx, priceToY(c.l)); ctx.stroke();
      let yO = priceToY(c.o), yC = priceToY(c.c);
      if (qxChartType === 'BARS') { ctx.beginPath(); ctx.moveTo(cx - 3, yO); ctx.lineTo(cx, yO); ctx.moveTo(cx, yC); ctx.lineTo(cx + 3, yC); ctx.stroke(); }
      else ctx.fillRect(cx - bodyW / 2, Math.min(yO, yC), bodyW, Math.max(2, Math.abs(yC - yO)));
    });
  }

  if (qxIndicators.SMA) {
    ctx.beginPath(); ctx.strokeStyle = '#F0B90B'; ctx.lineWidth = 1.5;
    qxCandles.forEach((c, i) => { let sl = qxCandles.slice(Math.max(0, i - 6), i + 1), avg = sl.reduce((a, b) => a + b.c, 0) / sl.length, cx = 14 + i * stepX + stepX / 2, cy = priceToY(avg); i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy); });
    ctx.stroke();
  }
  if (qxIndicators.EMA) {
    ctx.beginPath(); ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5; let ema = qxCandles[0].c, k = 2 / 11;
    qxCandles.forEach((c, i) => { ema = c.c * k + ema * (1 - k); let cx = 14 + i * stepX + stepX / 2, cy = priceToY(ema); i === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy); });
    ctx.stroke();
  }
  if (qxIndicators.BB) {
    let up = [], lo = [];
    qxCandles.forEach((c, i) => { let sl = qxCandles.slice(Math.max(0, i - 8), i + 1), mean = sl.reduce((a, b) => a + b.c, 0) / sl.length, std = Math.sqrt(sl.reduce((a, b) => a + Math.pow(b.c - mean, 2), 0) / sl.length), cx = 14 + i * stepX + stepX / 2; up.push({ x: cx, y: priceToY(mean + std * 2) }); lo.push({ x: cx, y: priceToY(mean - std * 2) }); });
    ctx.strokeStyle = '#ab47bc'; ctx.lineWidth = 1.2;
    ctx.beginPath(); up.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
    ctx.beginPath(); lo.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
  }

  qxDrawings.forEach(d => {
    ctx.strokeStyle = '#F0B90B'; ctx.lineWidth = 1.6;
    if (d.type === 'HLINE') { ctx.beginPath(); ctx.moveTo(0, d.yRatio * H); ctx.lineTo(W - 55, d.yRatio * H); ctx.stroke(); }
    else if (d.type === 'TREND') { ctx.beginPath(); ctx.moveTo(d.x1 * W, d.y1 * H); ctx.lineTo(d.x2 * W, d.y2 * H); ctx.stroke(); }
  });

  let liveY = priceToY(displayPrice);
  ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#6c7a96'; ctx.beginPath(); ctx.moveTo(0, liveY); ctx.lineTo(W - 56, liveY); ctx.stroke(); ctx.restore();
  let tfTotal = getTfSeconds(qxCandleTf), remTotal = (tfTotal - 1) - (qxCandleTick % tfTotal);
  ctx.fillStyle = '#1c2230'; ctx.fillRect(beginX + 8, liveY - 10, 50, 20); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px Arial'; ctx.textAlign = 'center'; ctx.fillText(formatQxClock(remTotal), beginX + 33, liveY + 3);
  ctx.fillStyle = '#2196f3'; ctx.beginPath(); ctx.roundRect(W - 55, liveY - 11, 53, 22, 4); ctx.fill(); ctx.fillStyle = 'white'; ctx.font = 'bold 11px Arial'; ctx.fillText(displayPrice.toFixed(currentAsset.dec), W - 28, liveY + 4);

  qxOpenTrades.forEach(tr => {
    let ty = priceToY(tr.entry), tCol = (tr.type === 'BUY') ? '#0faf59' : '#ff3d3d';
    ctx.strokeStyle = tCol; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(beginX - 18, ty); ctx.lineTo(endX, ty); ctx.stroke();
    ctx.fillStyle = tCol; ctx.beginPath(); ctx.arc(beginX - 18, ty, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'white'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center'; ctx.fillText(tr.type === 'BUY' ? '↑' : '↓', beginX - 18, ty + 3);
    ctx.fillStyle = tCol; ctx.beginPath(); ctx.arc(beginX, ty, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'white'; ctx.lineWidth = 1.5; ctx.stroke();
  });
}

function executeTrade(type) {
  let amt = parseFloat(document.getElementById('amt').value) || 0, sec = parseInt(document.getElementById('tradeSec').value) || 60;
  let isLive = (appData.currentMode === 'live'), bal = isLive ? appData.liveBalance : appData.demoBalance;
  if (amt <= 0 || amt > bal) { alert(isLive ? "Insufficient Live balance!" : "Insufficient Demo balance!"); return; }
  if (isLive) appData.liveBalance -= amt; else appData.demoBalance -= amt;
  updateBal();

  let entry = currentPrice, payout = amt * (1 + currentAsset.payout / 100);
  let trObj = { id: Date.now() + Math.random(), pair: currentAsset.name, type: type, amt: amt, entry: entry, payout: payout, rem: sec };
  qxOpenTrades.push(trObj); updateOpenTradesUI();

  let toast = document.getElementById('qxTradeToast');
  toast.style.display = 'block'; toast.style.background = (type === 'BUY') ? '#0faf59' : '#ff3d3d';
  toast.innerText = (type === 'BUY' ? '▲ BUY' : '▼ SELL') + ' $' + amt + ' @ ' + entry.toFixed(currentAsset.dec);
  setTimeout(() => { toast.style.display = 'none'; }, 3000);

  let tInt = setInterval(() => {
    trObj.rem--; updateOpenTradesUI();
    if (trObj.rem <= 0) {
      clearInterval(tInt); qxOpenTrades = qxOpenTrades.filter(x => x.id !== trObj.id);
      let win = (type === 'BUY' && currentPrice > entry) || (type === 'SELL' && currentPrice < entry);
      if (win) {
        if (isLive) appData.liveBalance += payout; else appData.demoBalance += payout;
        document.getElementById('result').style.color = "#0faf59"; document.getElementById('result').innerText = "WIN! +$" + payout.toFixed(2);
        addHistory((isLive ? 'LIVE' : 'DEMO') + ' TRADE', currentAsset.name + ' ' + type + ' WIN', '$' + payout.toFixed(2), true);
      } else {
        document.getElementById('result').style.color = "#ff3d3d"; document.getElementById('result').innerText = "LOSS! -$" + amt.toFixed(2);
        addHistory((isLive ? 'LIVE' : 'DEMO') + ' TRADE', currentAsset.name + ' ' + type + ' LOSS', '$' + amt.toFixed(2), false);
      }
      saveState(); updateBal(); updateOpenTradesUI();
    }
  }, 1000);
}

function updateOpenTradesUI() {
  document.getElementById('openTradesBadge').innerText = qxOpenTrades.length;
  let listEl = document.getElementById('qxLiveTradesList');
  if (!qxOpenTrades.length) { listEl.innerHTML = 'No active trades right now.'; return; }
  listEl.innerHTML = qxOpenTrades.map(tr => {
    let win = (tr.type === 'BUY' && currentPrice > tr.entry) || (tr.type === 'SELL' && currentPrice < tr.entry);
    return '<div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #232b3b;"><span><b style="color:' + (tr.type === 'BUY' ? '#0faf59' : '#ff3d3d') + ';">' + (tr.type === 'BUY' ? '↑' : '↓') + ' ' + tr.pair + '</b> ($' + tr.amt + ')</span><span>⏱ ' + formatQxClock(tr.rem) + ' • <b style="color:' + (win ? '#0faf59' : '#ff3d3d') + ';">' + (win ? '+$' + tr.payout.toFixed(2) : '$0.00') + '</b></span></div>';
  }).join('');
}

function filterMarketCat(cat, btn) { marketCat = cat; document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderMarketList(); }
function renderMarketList() {
  let q = (document.getElementById('marketSearch').value || '').toLowerCase();
  document.getElementById('marketList').innerHTML = ASSETS.filter(a => (marketCat === 'ALL' || a.cat === marketCat) && a.name.toLowerCase().includes(q)).map(a =>
    '<div class="item" onclick="selectAsset(\'' + a.name + '\')" style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;"><b>' + a.name + '</b><span style="color:#0faf59; font-weight:bold;">' + a.payout + '%</span></div>'
  ).join('');
}

function selectAsset(name) {
  let f = ASSETS.find(a => a.name === name);
  if (f) { currentAsset = f; initQxCandles(); document.getElementById('activePairName').innerText = f.name; document.getElementById('activePayout').innerText = f.payout; updatePayout(); show('trade'); }
}

function updateDepositWallet() { document.getElementById('depWalletAddr').innerText = WALLETS[document.getElementById('depMethod').value]; }
function copyDepAddr() { navigator.clipboard.writeText(document.getElementById('depWalletAddr').innerText); alert("Deposit wallet address copied!"); }
function previewDepImg(inp) {
  if (!inp.files || !inp.files[0]) return;
  let r = new FileReader(); r.onload = e => { uploadedScreenshotBase64 = e.target.result; let img = document.getElementById('depPreviewImg'); img.src = uploadedScreenshotBase64; img.style.display = 'block'; }; r.readAsDataURL(inp.files[0]);
}

async function distribute20LevelReferrals(directRefUid) {
  if (!db || !directRefUid) return;
  let currentSponsor = directRefUid;
  for (let level = 1; level <= 20; level++) {
    if (!currentSponsor || currentSponsor === currentUserUid) break;
    let reward = (level === 1) ? 1.00 : 0.10;
    let refDoc = await db.collection('users').doc(currentSponsor).get();
    if (!refDoc.exists) break;
    await db.collection('users').doc(currentSponsor).update({ liveBalance: firebase.firestore.FieldValue.increment(reward), referralsCount: firebase.firestore.FieldValue.increment(1) });
    currentSponsor = refDoc.data().referredBy || null;
  }
}

async function confirmDeposit() {
  let method = document.getElementById('depMethod').value, amt = parseFloat(document.getElementById('depAmt').value), tx = document.getElementById('depTx').value.trim();
  if (isNaN(amt) || amt < 20 || amt > 50000) { alert("Deposit amount must be between $20 and $50,000."); return; }
  if (tx.length < 12) { alert("Please paste a valid Blockchain Transaction Hash (TxID)."); return; }
  if (!uploadedScreenshotBase64) { alert("Please upload your payment screenshot."); return; }

  let btn = document.getElementById('confirmDepBtn'); btn.disabled = true; btn.innerText = "🔍 Verifying Hash...";
  try {
    if (db) {
      let dup = await db.collection('deposits').where('txId', '==', tx).get();
      if (!dup.empty) { alert("Security Alert: This Transaction Hash has already been used!"); return; }
    }
    let feeUsd = parseFloat((amt * 0.0035).toFixed(2)), netUsd = parseFloat((amt - feeUsd).toFixed(2));
    if (db && currentUserUid) {
      await db.collection('deposits').add({ uid: currentUserUid, email: document.getElementById('profEmail').innerText, method: method, amount: amt, feeUsd: feeUsd, netAmount: netUsd, txId: tx, screenshot: uploadedScreenshotBase64, createdAt: new Date().toISOString() });
      await creditAdminFee(feeUsd);
    }
    appData.liveBalance += netUsd; appData.hasDeposited = true;
    addHistory('DEPOSIT', method + ' (0.35% fee)', '$' + netUsd.toFixed(2), true);
    if (appData.referredBy && !appData.referralRewardPaid) { appData.referralRewardPaid = true; await distribute20LevelReferrals(appData.referredBy); }
    saveState(); switchAccount('live');
    document.getElementById('depAmt').value = ""; document.getElementById('depTx').value = ""; document.getElementById('depPreviewImg').style.display = 'none'; uploadedScreenshotBase64 = "";
    alert("✅ Deposit Credited! +$" + netUsd.toFixed(2) + " USDT added to your Live Account."); show('trade');
  } catch (e) { alert("Error: " + e.message); }
  finally { btn.disabled = false; btn.innerText = "Verify Hash & Credit USDT"; }
}

function previewKycImg(inp, prevId, type) {
  if (!inp.files || !inp.files[0]) return;
  let r = new FileReader(); r.onload = e => { if (type === 'id') kycIdBase64 = e.target.result; else kycSelfieBase64 = e.target.result; let img = document.getElementById(prevId); img.src = e.target.result; img.style.display = 'block'; }; r.readAsDataURL(inp.files[0]);
}
async function doWithdraw() {
  let method = document.getElementById('withMethod').value, addr = document.getElementById('withAddr').value.trim(), amt = parseFloat(document.getElementById('withAmt').value), idNum = document.getElementById('kycIdNum').value.trim();
  if (!addr) { alert("Please enter your personal receiving wallet address."); return; }
  if (isNaN(amt) || amt < 50) { alert("Minimum withdrawal is $50."); return; }
  if (amt > appData.liveBalance) { alert("Insufficient Live Balance!"); return; }
  if (!idNum || !kycIdBase64 || !kycSelfieBase64) { alert("Please complete KYC (ID Number + ID Photo + Selfie with today's date)."); return; }

  let feeUsd = parseFloat((amt * 0.0035).toFixed(2)), netUsd = parseFloat((amt - feeUsd).toFixed(2));
  appData.liveBalance -= amt;
  addHistory('WITHDRAWAL', method + ' (24-48h)', '$' + amt.toFixed(2), false);

  if (db && currentUserUid) {
    await db.collection('withdrawals').add({ uid: currentUserUid, email: document.getElementById('profEmail').innerText, method: method, address: addr, amount: amt, feeUsd: feeUsd, netAmount: netUsd, kycIdNumber: idNum, kycIdPhoto: kycIdBase64, kycSelfiePhoto: kycSelfieBase64, status: 'Pending (24-48h)', createdAt: new Date().toISOString() });
    await creditAdminFee(feeUsd);
  }
  saveState(); updateBal();
  alert("✅ Withdrawal Submitted! Net Payout: $" + netUsd.toFixed(2) + " (0.35% fee). Processing time: 24 to 48 hours maximum.");
}

function copyRefLink() {
  if (!appData.hasDeposited && appData.liveBalance <= 0) { alert("Make your first deposit ($20 - $50,000) to unlock referrals!"); show('deposit'); return; }
  navigator.clipboard.writeText(document.getElementById('refLinkInput').value);
  alert("Referral Link Copied! Earn $1.00 on Level 1 + $0.10 per referral up to Level 20.");
}

function addHistory(cat, title, amtStr, isPos) {
  if (!appData.history) appData.history = [];
  let now = new Date(), tag = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  appData.history.unshift('[' + tag + '] ' + cat + ': ' + title + ' (' + (isPos ? '+' : '-') + amtStr + ')');
  renderHistory();
}

function renderHistory() {
  let el = document.getElementById('historyList'); if (!el) return;
  let items = appData.history || [];
  el.innerHTML = items.length ? items.map(h => '<div style="padding:8px 10px; margin-bottom:6px; background:#101520; border-left:3px solid ' + (h.includes('+') ? '#0faf59' : '#ff3d3d') + '; border-radius:6px; font-size:12px;">' + h + '</div>').join('') : '<div class="item" style="color:#8c96ad;">No transactions or trades yet.</div>';
}

async function creditAdminFee(fee) {
  if (!db || fee <= 0) return;
  let snap = await db.collection('users').where('email', '==', ADMIN_EMAIL).get();
  snap.forEach(d => d.ref.update({ totalFeesEarned: firebase.firestore.FieldValue.increment(fee) }));
}

function showAdmTab(id) { ['admUsers', 'admDeposits', 'admWithdraws'].forEach(t => document.getElementById(t).style.display = (t === id) ? 'block' : 'none'); }

async function loadAdminData() {
  if (!db) return;
  let uSnap = await db.collection('users').get(), uHtml = '', feeSum = 0;
  uSnap.forEach(doc => {
    let u = doc.data(), mail = u.email || doc.id;
    if (mail.toLowerCase() === ADMIN_EMAIL) feeSum += (u.totalFeesEarned || 0);
    uHtml += '<div class="item"><b>' + mail + '</b><br><span style="font-size:12px; color:#0faf59;">Live: $' + (u.liveBalance || 0).toFixed(2) + '</span> • <span style="font-size:12px; color:#ffab00;">Demo: $' + (u.demoBalance || 0).toFixed(2) + '</span>' +
             '<div style="display:flex; gap:6px; margin-top:6px;"><button onclick="adminAddUsdt(\'' + doc.id + '\',\'' + mail + '\')" style="flex:1; background:#0faf59; color:white; border:none; padding:6px; border-radius:6px; font-size:11px; font-weight:bold;">➕ Add USDT</button>' +
             '<button onclick="adminSetUsdt(\'' + doc.id + '\',\'' + mail + '\')" style="flex:1; background:#2196f3; color:white; border:none; padding:6px; border-radius:6px; font-size:11px; font-weight:bold;">✏️ Set Exact $</button></div></div>';
  });
  document.getElementById('admUsers').innerHTML = uHtml || '<div class="item">No users yet</div>';
  document.getElementById('adminTotalFees').innerText = feeSum.toFixed(2);

  let dSnap = await db.collection('deposits').get(), dHtml = '';
  dSnap.forEach(doc => {
    let d = doc.data();
    dHtml += '<div class="item"><b style="color:#0faf59;">+$' + d.amount + ' (' + d.method + ')</b><br><span style="font-size:11px;">' + d.email + ' • Tx: ' + d.txId + '</span>' + (d.screenshot ? '<br><img src="' + d.screenshot + '" style="max-width:100%; max-height:110px; border-radius:6px; margin-top:4px;">' : '') + '</div>';
  });
  document.getElementById('admDeposits').innerHTML = dHtml || '<div class="item">No deposits yet</div>';
  let wSnap = await db.collection('withdrawals').get(), wHtml = '';
  wSnap.forEach(doc => {
    let w = doc.data(), st = w.status || 'Pending (24-48h)';
    let isPaid = st.includes('Approved'), isRej = st.includes('Rejected');
    wHtml += '<div class="item" style="border-color:' + (isPaid ? '#0faf59' : (isRej ? '#ff3d3d' : '#F0B90B')) + ';"><b style="color:#ff3d3d;">-$' + w.amount + ' (Net: $' + w.netAmount + ')</b>' +
             '<span style="float:right; font-size:11px; font-weight:bold; color:' + (isPaid ? '#0faf59' : (isRej ? '#ff3d3d' : '#F0B90B')) + ';">' + st + '</span><br>' +
             '<span style="font-size:11px;">' + w.email + ' • ' + w.method + ': ' + w.address + '</span><br>' +
             '<span style="font-size:11px; color:#F0B90B;">ID: ' + w.kycIdNumber + '</span>' +
             (w.kycIdPhoto ? '<br><img src="' + w.kycIdPhoto + '" style="max-width:48%; max-height:90px; border-radius:6px; margin-top:4px;"> ' : '') +
             (w.kycSelfiePhoto ? '<img src="' + w.kycSelfiePhoto + '" style="max-width:48%; max-height:90px; border-radius:6px; margin-top:4px;">' : '') +
             ((!isPaid && !isRej) ? '<div style="display:flex; gap:6px; margin-top:8px;">' +
             '<button onclick="approveWithdraw(\'' + doc.id + '\',\'' + w.uid + '\',' + w.netAmount + ')" style="flex:1; background:#0faf59; color:white; border:none; padding:7px; border-radius:6px; font-size:11px; font-weight:bold;">✅ Approve (Paid)</button>' +
             '<button onclick="rejectWithdraw(\'' + doc.id + '\',\'' + w.uid + '\',' + w.amount + ')" style="flex:1; background:#ff3d3d; color:white; border:none; padding:7px; border-radius:6px; font-size:11px; font-weight:bold;">❌ Reject & Refund</button></div>' : '') +
             '</div>';
  });
  document.getElementById('admWithdraws').innerHTML = wHtml || '<div class="item">No withdrawals yet</div>';
}

async function adminAddUsdt(uid, email) {
  let amt = parseFloat(prompt("Enter USDT amount to add to " + email + ":"));
  if (isNaN(amt) || amt <= 0) return;
  await db.collection('users').doc(uid).update({ liveBalance: firebase.firestore.FieldValue.increment(amt) });
  alert("+$" + amt.toFixed(2) + " USDT added to " + email + "!"); loadAdminData();
}

async function adminSetUsdt(uid, email) {
  let amt = parseFloat(prompt("Enter new total Live Balance ($) for " + email + ":"));
  if (isNaN(amt) || amt < 0) return;
  await db.collection('users').doc(uid).update({ liveBalance: amt });
  alert(email + "'s Live Balance is now set to $" + amt.toFixed(2) + "!"); loadAdminData();
}
async function approveWithdraw(docId, uid, netAmt) {
  await db.collection('withdrawals').doc(docId).update({ status: '✅ Approved & Paid' });
  await db.collection('users').doc(uid).update({
    history: firebase.firestore.FieldValue.arrayUnion('✅ WITHDRAWAL APPROVED: $' + netAmt + ' USDT aapke wallet mein bhej diye gaye hain!')
  });
  alert("✅ Withdrawal Paid mark ho gaya aur user ko message chala gaya!");
  loadAdminData();
}

async function rejectWithdraw(docId, uid, fullAmt) {
  await db.collection('withdrawals').doc(docId).update({ status: '❌ Rejected (Refunded)' });
  await db.collection('users').doc(uid).update({
    liveBalance: firebase.firestore.FieldValue.increment(fullAmt),
    history: firebase.firestore.FieldValue.arrayUnion('❌ WITHDRAWAL REJECTED: $' + fullAmt + ' wapas aapke Live Balance mein add kar diye gaye hain.')
  });
  alert("❌ Withdrawal Reject aur $" + fullAmt + " wapas user ke balance mein add ho gaye!");
  loadAdminData();
}

async function sendUserSupportMsg() {
  let inp = document.getElementById('userChatInput'), msg = inp.value.trim();
  if (!msg || !db || !currentUserUid) return;
  inp.value = "";
  let email = document.getElementById('profEmail').innerText;
  await db.collection('support_chats').doc(currentUserUid).set({
    email: email,
    lastUpdated: new Date().toISOString(),
    messages: firebase.firestore.FieldValue.arrayUnion({
      sender: 'user',
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })
  }, { merge: true });
}

function listenUserChat() {
  if (!db || !currentUserUid) return;
  db.collection('support_chats').doc(currentUserUid).onSnapshot(doc => {
    let box = document.getElementById('userChatBox');
    if (!box || !doc.exists) return;
    let msgs = doc.data().messages || [];
    box.innerHTML = msgs.map(m =>
      '<div style="margin-bottom:6px; text-align:' + (m.sender === 'user' ? 'right' : 'left') + ';">' +
      '<span style="display:inline-block; padding:6px 9px; border-radius:8px; background:' + (m.sender === 'user' ? '#2196f3' : '#0faf59') + '; color:white;">' +
      '<b>' + (m.sender === 'admin' ? '🛡️ Admin: ' : '') + '</b>' + m.text +
      ' <span style="font-size:9px; opacity:0.8;">' + (m.time || '') + '</span></span></div>'
    ).join('');
    box.scrollTop = box.scrollHeight;
  });
}

async function sendAdminReply(uid) {
  let inp = document.getElementById('admReply_' + uid), msg = inp.value.trim();
  if (!msg || !db) return;
  inp.value = "";
  await db.collection('support_chats').doc(uid).set({
    lastUpdated: new Date().toISOString(),
    messages: firebase.firestore.FieldValue.arrayUnion({
      sender: 'admin',
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    })
  }, { merge: true });
}

function loadAdminChats() {
  if (!db) return;
  db.collection('support_chats').onSnapshot(snap => {
    let html = '';
    snap.forEach(doc => {
      let d = doc.data(), msgs = d.messages || [];
      let msgHtml = msgs.slice(-6).map(m =>
        '<div style="margin:4px 0; color:' + (m.sender === 'admin' ? '#0faf59' : '#fff') + ';"><b>' + (m.sender === 'admin' ? '🛡️ You: ' : '👤 User: ') + '</b>' + m.text + '</div>'
      ).join('');
      html += '<div class="item" style="border-color:#2196f3;"><b style="color:#F0B90B;">👤 ' + (d.email || doc.id) + '</b>' +
              '<div style="background:#0b0e16; padding:7px; border-radius:6px; margin:6px 0; font-size:12px;">' + (msgHtml || 'No messages') + '</div>' +
              '<div style="display:flex; gap:6px;"><input id="admReply_' + doc.id + '" type="text" placeholder="Reply to user..." style="margin:0; flex:1; padding:7px; font-size:12px;">' +
              '<button onclick="sendAdminReply(\'' + doc.id + '\')" style="background:#0faf59; color:white; border:none; padding:0 12px; border-radius:6px; font-weight:bold; font-size:12px;">Reply</button></div></div>';
    });
    let el = document.getElementById('admChats');
    if (el) el.innerHTML = html || '<div class="item">No support messages yet.</div>';
  });
}

showAdmTab = function(id) {
  ['admUsers', 'admDeposits', 'admWithdraws', 'admChats'].forEach(t => {
    let el = document.getElementById(t);
    if (el) el.style.display = (t === id) ? 'block' : 'none';
  });
  if (id === 'admChats') loadAdminChats();
};

setTimeout(() => { if (currentUserUid) listenUserChat(); }, 3000);
