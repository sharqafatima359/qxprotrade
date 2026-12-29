const firebaseConfig = {
  apiKey: "AIzaSyBLMvqvI0kjL1HOAh-d3G9DQjraGkp9OQ4",
  authDomain: "quotex-bb15e" + ".firebaseapp.com",
  projectId: "quotex-bb15e",
  storageBucket: "quotex-bb15e" + ".firebasestorage.app",
  messagingSenderId: "378603471749",
  appId: "1:378603471749:web:87e24a099c16b7e5eafaec",
  measurementId: "G-1XC5SDX0V3"
};
if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});

const ADMIN_EMAIL = "fatima.vu.2018@gmail.com";
let currentUser = null, userData = {}, accountMode = "demo", authMode = "login";
let activeMarketCat = "ALL", depProofBase64 = "", kycIdBase64 = "", kycSelfieBase64 = "";
let selectedGatewayObj = null, selectedWithdrawMethod = "";
let expiryMode = "TIMER", selectedSec = 60, selectedClockTime = "", pendingEnabled = false, switchPctMode = false;

const DEFAULT_GATEWAYS = [
  { id: "easypaisa_p2c", name: "Easypaisa (P2C)", cat: "POPULAR", min: 10, p2p: true, tag: "P2P Order" },
  { id: "binance_pay", name: "Binance Pay", cat: "POPULAR", min: 10, p2p: false, tag: "Direct ID" },
  { id: "usdt_bep20", name: "USDT (BEP-20)", cat: "POPULAR", min: 10, p2p: false, tag: "BSC" },
  { id: "jazzcash_p2c", name: "JazzCash (P2C)", cat: "POPULAR", min: 10, p2p: true, tag: "P2P Order" },
  { id: "raast", name: "Raast", cat: "POPULAR", min: 10, p2p: true, tag: "PKR Instant" },
  { id: "usdt_trc20", name: "USDT (TRC-20)", cat: "POPULAR", min: 10, p2p: false, tag: "TRON" },
  { id: "bybit_pay", name: "Bybit Pay", cat: "POPULAR", min: 10, p2p: false, tag: "Direct ID" },
  { id: "sadapay", name: "SadaPay", cat: "EPAY", min: 10, p2p: true, tag: "PKR Wallet" },
  { id: "nayapay", name: "NayaPay", cat: "EPAY", min: 10, p2p: true, tag: "PKR Wallet" },
  { id: "easypaisa", name: "EasyPaisa Direct", cat: "EPAY", min: 10, p2p: true, tag: "PKR" },
  { id: "jazzcash", name: "JazzCash Direct", cat: "EPAY", min: 10, p2p: true, tag: "PKR" },
  { id: "bank_pk", name: "Bank Account Transfer", cat: "EPAY", min: 10, p2p: true, tag: "IBAN" },
  { id: "card_pay", name: "Visa / MasterCard", cat: "EPAY", min: 10, p2p: false, tag: "Card" },
  { id: "usdt_erc20", name: "USDT (ERC-20)", cat: "CRYPTO", min: 10, p2p: false, tag: "ETH" },
  { id: "usdt_poly", name: "USDT (Polygon)", cat: "CRYPTO", min: 10, p2p: false, tag: "MATIC" },
  { id: "usdc_erc20", name: "USDC (ERC-20)", cat: "CRYPTO", min: 10, p2p: false, tag: "USDC" },
  { id: "polygon", name: "Polygon (MATIC)", cat: "CRYPTO", min: 15, p2p: false, tag: "MATIC" },
  { id: "solana", name: "Solana (SOL)", cat: "CRYPTO", min: 15, p2p: false, tag: "SOL" },
  { id: "polkadot", name: "Polkadot (DOT)", cat: "CRYPTO", min: 15, p2p: false, tag: "DOT" },
  { id: "dogecoin", name: "Dogecoin (DOGE)", cat: "CRYPTO", min: 15, p2p: false, tag: "DOGE" },
  { id: "ripple", name: "Ripple (XRP)", cat: "CRYPTO", min: 15, p2p: false, tag: "XRP" },
  { id: "ton", name: "The Open Network (TON)", cat: "CRYPTO", min: 15, p2p: false, tag: "TON" },
  { id: "avax", name: "Avalanche (AVAX)", cat: "CRYPTO", min: 15, p2p: false, tag: "AVAX" },
  { id: "shiba", name: "Shiba Inu (ERC-20)", cat: "CRYPTO", min: 100, p2p: false, tag: "SHIB" }
];

let platformConfig = {
  pkrRate: 282.50, bonusPct: 50, yt: "", tg: "", wa: "", tt: "",
  wallets: {
    usdt_bep20: "0x23C433F4A59B9d8115B3E316A8214319C6E4e59B",
    usdt_trc20: "TS11h17e644k9A462739B5A8E91C22F4D1",
    usdt_erc20: "0x23C433F4A59B9d8115B3E316A8214319C6E4e59B"
  }
};

const ASSETS = [
  { name: "EUR/USD (LIVE)", cat: "CURRENCIES", code: "EUR", inv: true, base: 1.08450, step: 0.00008, dec: 5, payout: 92 },
  { name: "GBP/USD (LIVE)", cat: "CURRENCIES", code: "GBP", inv: true, base: 1.26840, step: 0.00010, dec: 5, payout: 91 },
  { name: "USD/JPY (LIVE)", cat: "CURRENCIES", code: "JPY", inv: false, base: 154.320, step: 0.012, dec: 3, payout: 90 },
  { name: "USD/PKR (LIVE)", cat: "CURRENCIES", code: "PKR", inv: false, base: 278.65, step: 0.02, dec: 2, payout: 93 },
  { name: "USD/INR (LIVE)", cat: "CURRENCIES", code: "INR", inv: false, base: 84.45, step: 0.01, dec: 2, payout: 91 },
  { name: "USD/AED (LIVE)", cat: "CURRENCIES", code: "AED", inv: false, base: 3.6725, step: 0.0002, dec: 4, payout: 90 },
  { name: "USD/SAR (LIVE)", cat: "CURRENCIES", code: "SAR", inv: false, base: 3.7500, step: 0.0002, dec: 4, payout: 90 },
  { name: "AUD/USD (LIVE)", cat: "CURRENCIES", code: "AUD", inv: true, base: 0.65420, step: 0.00008, dec: 5, payout: 89 },
  { name: "USD/CAD (LIVE)", cat: "CURRENCIES", code: "CAD", inv: false, base: 1.38910, step: 0.00009, dec: 5, payout: 89 },
  { name: "USD/CHF (LIVE)", cat: "CURRENCIES", code: "CHF", inv: false, base: 0.88250, step: 0.00008, dec: 5, payout: 90 },
  { name: "NZD/USD (LIVE)", cat: "CURRENCIES", code: "NZD", inv: true, base: 0.59120, step: 0.00008, dec: 5, payout: 88 },
  { name: "USD/CNY (LIVE)", cat: "CURRENCIES", code: "CNY", inv: false, base: 7.2450, step: 0.0015, dec: 4, payout: 89 },
  { name: "USD/TRY (LIVE)", cat: "CURRENCIES", code: "TRY", inv: false, base: 34.850, step: 0.008, dec: 3, payout: 91 },
  { name: "USD/SGD (LIVE)", cat: "CURRENCIES", code: "SGD", inv: false, base: 1.3420, step: 0.0002, dec: 4, payout: 89 },
  { name: "USD/BDT (LIVE)", cat: "CURRENCIES", code: "BDT", inv: false, base: 119.50, step: 0.02, dec: 2, payout: 90 },
  { name: "USD/RUB (LIVE)", cat: "CURRENCIES", code: "RUB", inv: false, base: 98.40, step: 0.03, dec: 2, payout: 88 },
  { name: "USD/BRL (LIVE)", cat: "CURRENCIES", code: "BRL", inv: false, base: 5.7850, step: 0.0012, dec: 4, payout: 89 },
  { name: "USD/ZAR (LIVE)", cat: "CURRENCIES", code: "ZAR", inv: false, base: 18.120, step: 0.004, dec: 3, payout: 88 },
  { name: "USD/KRW (LIVE)", cat: "CURRENCIES", code: "KRW", inv: false, base: 1395.0, step: 0.35, dec: 1, payout: 89 },
  { name: "USD/MYR (LIVE)", cat: "CURRENCIES", code: "MYR", inv: false, base: 4.4650, step: 0.0010, dec: 4, payout: 90 },
  { name: "USD/IDR (LIVE)", cat: "CURRENCIES", code: "IDR", inv: false, base: 15850.0, step: 3.5, dec: 1, payout: 88 },
  { name: "USD/THB (LIVE)", cat: "CURRENCIES", code: "THB", inv: false, base: 34.450, step: 0.008, dec: 3, payout: 89 },
  { name: "USD/PHP (LIVE)", cat: "CURRENCIES", code: "PHP", inv: false, base: 58.65, step: 0.015, dec: 2, payout: 89 },
  { name: "USD/EGP (LIVE)", cat: "CURRENCIES", code: "EGP", inv: false, base: 49.60, step: 0.015, dec: 2, payout: 90 },
  { name: "USD/NGN (LIVE)", cat: "CURRENCIES", code: "NGN", inv: false, base: 1650.0, step: 0.5, dec: 1, payout: 89 },
  { name: "USD/MXN (LIVE)", cat: "CURRENCIES", code: "MXN", inv: false, base: 20.150, step: 0.005, dec: 3, payout: 90 },
  { name: "USD/SEK (LIVE)", cat: "CURRENCIES", code: "SEK", inv: false, base: 10.850, step: 0.003, dec: 3, payout: 88 },
  { name: "USD/NOK (LIVE)", cat: "CURRENCIES", code: "NOK", inv: false, base: 11.020, step: 0.003, dec: 3, payout: 88 },
  { name: "USD/PLN (LIVE)", cat: "CURRENCIES", code: "PLN", inv: false, base: 4.0550, step: 0.0010, dec: 4, payout: 89 },
  { name: "USD/HKD (LIVE)", cat: "CURRENCIES", code: "HKD", inv: false, base: 7.7820, step: 0.0005, dec: 4, payout: 88 },
  { name: "USD/QAR (LIVE)", cat: "CURRENCIES", code: "QAR", inv: false, base: 3.6400, step: 0.0002, dec: 4, payout: 90 },
  { name: "USD/KWD (LIVE)", cat: "CURRENCIES", code: "KWD", inv: false, base: 0.3075, step: 0.0001, dec: 4, payout: 91 },
  { name: "USD/OMR (LIVE)", cat: "CURRENCIES", code: "OMR", inv: false, base: 0.3845, step: 0.0001, dec: 4, payout: 90 },
  { name: "USD/BHD (LIVE)", cat: "CURRENCIES", code: "BHD", inv: false, base: 0.3770, step: 0.0001, dec: 4, payout: 90 },
  { name: "USD/JOD (LIVE)", cat: "CURRENCIES", code: "JOD", inv: false, base: 0.7090, step: 0.0002, dec: 4, payout: 89 },
  { name: "USD/LKR (LIVE)", cat: "CURRENCIES", code: "LKR", inv: false, base: 292.50, step: 0.08, dec: 2, payout: 89 },
  { name: "USD/NPR (LIVE)", cat: "CURRENCIES", code: "NPR", inv: false, base: 135.10, step: 0.04, dec: 2, payout: 89 },
  { name: "USD/VND (LIVE)", cat: "CURRENCIES", code: "VND", inv: false, base: 25400.0, step: 5.0, dec: 0, payout: 89 },
  { name: "USD/TWD (LIVE)", cat: "CURRENCIES", code: "TWD", inv: false, base: 32.450, step: 0.008, dec: 3, payout: 89 },
  { name: "USD/DKK (LIVE)", cat: "CURRENCIES", code: "DKK", inv: false, base: 6.8850, step: 0.0015, dec: 4, payout: 88 },
  { name: "USD/CZK (LIVE)", cat: "CURRENCIES", code: "CZK", inv: false, base: 23.650, step: 0.006, dec: 3, payout: 89 },
  { name: "USD/HUF (LIVE)", cat: "CURRENCIES", code: "HUF", inv: false, base: 382.50, step: 0.12, dec: 2, payout: 88 },
  { name: "USD/RON (LIVE)", cat: "CURRENCIES", code: "RON", inv: false, base: 4.5850, step: 0.0010, dec: 4, payout: 88 },
  { name: "USD/UAH (LIVE)", cat: "CURRENCIES", code: "UAH", inv: false, base: 41.350, step: 0.010, dec: 3, payout: 88 },
  { name: "USD/KZT (LIVE)", cat: "CURRENCIES", code: "KZT", inv: false, base: 495.0, step: 0.15, dec: 2, payout: 89 },
  { name: "USD/AZN (LIVE)", cat: "CURRENCIES", code: "AZN", inv: false, base: 1.7000, step: 0.0003, dec: 4, payout: 89 },
  { name: "USD/GEL (LIVE)", cat: "CURRENCIES", code: "GEL", inv: false, base: 2.7450, step: 0.0006, dec: 4, payout: 89 },
  { name: "USD/MAD (LIVE)", cat: "CURRENCIES", code: "MAD", inv: false, base: 9.950, step: 0.002, dec: 3, payout: 89 },
  { name: "USD/KES (LIVE)", cat: "CURRENCIES", code: "KES", inv: false, base: 129.20, step: 0.03, dec: 2, payout: 89 },
  { name: "USD/GHS (LIVE)", cat: "CURRENCIES", code: "GHS", inv: false, base: 15.850, step: 0.004, dec: 3, payout: 89 },
  { name: "USD/ARS (LIVE)", cat: "CURRENCIES", code: "ARS", inv: false, base: 1015.0, step: 0.35, dec: 1, payout: 88 },
  { name: "USD/CLP (LIVE)", cat: "CURRENCIES", code: "CLP", inv: false, base: 975.0, step: 0.30, dec: 1, payout: 88 },
  { name: "USD/COP (LIVE)", cat: "CURRENCIES", code: "COP", inv: false, base: 4380.0, step: 1.2, dec: 1, payout: 88 },
    ,{ name: "USD/PEN (LIVE)", cat: "CURRENCIES", code: "PEN", inv: false, base: 3.7650, step: 0.0008, dec: 4, payout: 89 },
  { name: "USD/ILS (LIVE)", cat: "CURRENCIES", code: "ILS", inv: false, base: 3.6850, step: 0.0008, dec: 4, payout: 89 },
  { name: "GBP/JPY (LIVE)", cat: "CURRENCIES", base: 195.820, step: 0.018, dec: 3, payout: 92 },
  { name: "EUR/JPY (LIVE)", cat: "CURRENCIES", base: 167.450, step: 0.015, dec: 3, payout: 91 },
  { name: "EUR/GBP (LIVE)", cat: "CURRENCIES", base: 0.85480, step: 0.00007, dec: 5, payout: 90 },
  { name: "AUD/JPY (LIVE)", cat: "CURRENCIES", base: 100.950, step: 0.012, dec: 3, payout: 90 },
  { name: "CAD/JPY (LIVE)", cat: "CURRENCIES", base: 111.120, step: 0.012, dec: 3, payout: 89 },
  { name: "Bitcoin BTC/USD (LIVE)", cat: "CRYPTO", binance: "BTCUSDT", base: 94250.0, step: 8.5, dec: 2, payout: 94 },
  { name: "Ethereum ETH/USD (LIVE)", cat: "CRYPTO", binance: "ETHUSDT", base: 3380.50, step: 0.85, dec: 2, payout: 92 },
  { name: "Solana SOL/USD (LIVE)", cat: "CRYPTO", binance: "SOLUSDT", base: 218.40, step: 0.15, dec: 2, payout: 91 },
  { name: "BNB/USD (LIVE)", cat: "CRYPTO", binance: "BNBUSDT", base: 645.20, step: 0.25, dec: 2, payout: 90 },
  { name: "Ripple XRP/USD (LIVE)", cat: "CRYPTO", binance: "XRPUSDT", base: 2.4500, step: 0.0012, dec: 4, payout: 91 },
  { name: "TRON TRX/USD (LIVE)", cat: "CRYPTO", binance: "TRXUSDT", base: 0.2450, step: 0.0002, dec: 4, payout: 90 },
  { name: "Dogecoin DOGE/USD (LIVE)", cat: "CRYPTO", binance: "DOGEUSDT", base: 0.3850, step: 0.0003, dec: 4, payout: 91 },
  { name: "Cardano ADA/USD (LIVE)", cat: "CRYPTO", binance: "ADAUSDT", base: 1.0520, step: 0.0008, dec: 4, payout: 90 },
  { name: "Avalanche AVAX/USD (LIVE)", cat: "CRYPTO", binance: "AVAXUSDT", base: 44.80, step: 0.04, dec: 2, payout: 90 },
  { name: "Toncoin TON/USD (LIVE)", cat: "CRYPTO", binance: "TONUSDT", base: 6.150, step: 0.005, dec: 3, payout: 91 },
  { name: "Chainlink LINK/USD (LIVE)", cat: "CRYPTO", binance: "LINKUSDT", base: 24.50, step: 0.02, dec: 2, payout: 90 },
  { name: "Polygon POL/USD (LIVE)", cat: "CRYPTO", binance: "POLUSDT", base: 0.5620, step: 0.0005, dec: 4, payout: 89 },
  { name: "Polkadot DOT/USD (LIVE)", cat: "CRYPTO", binance: "DOTUSDT", base: 8.450, step: 0.007, dec: 3, payout: 90 },
  { name: "Litecoin LTC/USD (LIVE)", cat: "CRYPTO", binance: "LTCUSDT", base: 108.50, step: 0.09, dec: 2, payout: 90 },
  { name: "Shiba Inu SHIB/USD (LIVE)", cat: "CRYPTO", binance: "SHIBUSDT", base: 0.000024, step: 0.000001, dec: 6, payout: 91 },
  { name: "Pepe PEPE/USD (LIVE)", cat: "CRYPTO", binance: "PEPEUSDT", base: 0.000019, step: 0.000001, dec: 6, payout: 92 },
  { name: "Sui SUI/USD (LIVE)", cat: "CRYPTO", binance: "SUIUSDT", base: 4.150, step: 0.004, dec: 3, payout: 91 },
  { name: "Cosmos ATOM/USD (LIVE)", cat: "CRYPTO", binance: "ATOMUSDT", base: 8.950, step: 0.008, dec: 3, payout: 89 },
  { name: "Uniswap UNI/USD (LIVE)", cat: "CRYPTO", binance: "UNIUSDT", base: 14.80, step: 0.015, dec: 2, payout: 90 },
  { name: "Near Protocol NEAR/USD (LIVE)", cat: "CRYPTO", binance: "NEARUSDT", base: 6.750, step: 0.006, dec: 3, payout: 90 },
  { name: "Gold XAU/USD (LIVE)", cat: "COMMODITIES", base: 2684.50, step: 0.45, dec: 2, payout: 93 },
  { name: "Silver XAG/USD (LIVE)", cat: "COMMODITIES", base: 31.420, step: 0.018, dec: 3, payout: 90 },
  { name: "Crude Oil WTI (OTC)", cat: "COMMODITIES", base: 70.45, step: 0.05, dec: 2, payout: 91 },
  { name: "Brent Oil UK (OTC)", cat: "COMMODITIES", base: 74.10, step: 0.05, dec: 2, payout: 90 },
  { name: "Natural Gas (OTC)", cat: "COMMODITIES", base: 3.180, step: 0.004, dec: 3, payout: 89 },
  { name: "Copper (OTC)", cat: "COMMODITIES", base: 4.125, step: 0.004, dec: 3, payout: 88 },
  { name: "EUR/USD (OTC)", cat: "CURRENCIES", base: 1.08450, step: 0.00012, dec: 5, payout: 92 },
  { name: "GBP/USD (OTC)", cat: "CURRENCIES", base: 1.26840, step: 0.00015, dec: 5, payout: 91 },
  { name: "USD/JPY (OTC)", cat: "CURRENCIES", base: 154.320, step: 0.018, dec: 3, payout: 90 },
  { name: "GBP/JPY (OTC)", cat: "CURRENCIES", base: 195.820, step: 0.025, dec: 3, payout: 92 },
  { name: "EUR/JPY (OTC)", cat: "CURRENCIES", base: 167.450, step: 0.022, dec: 3, payout: 91 },
  { name: "AUD/JPY (OTC)", cat: "CURRENCIES", base: 100.950, step: 0.018, dec: 3, payout: 90 },
  { name: "USD/PKR (OTC)", cat: "CURRENCIES", base: 278.65, step: 0.04, dec: 2, payout: 93 },
  { name: "USD/INR (OTC)", cat: "CURRENCIES", base: 84.45, step: 0.02, dec: 2, payout: 92 },
  { name: "USD/AED (OTC)", cat: "CURRENCIES", base: 3.6725, step: 0.0004, dec: 4, payout: 91 },
  { name: "USD/SAR (OTC)", cat: "CURRENCIES", base: 3.7500, step: 0.0004, dec: 4, payout: 91 },
  { name: "Bitcoin (OTC)", cat: "CRYPTO", base: 94250.0, step: 18.5, dec: 2, payout: 94 },
  { name: "Ethereum (OTC)", cat: "CRYPTO", base: 3380.50, step: 1.45, dec: 2, payout: 92 },
  { name: "Solana (OTC)", cat: "CRYPTO", base: 218.40, step: 0.35, dec: 2, payout: 91 },
  { name: "NASDAQ 100 (OTC)", cat: "STOCKS", base: 21140.0, step: 4.5, dec: 2, payout: 92 },
  { name: "S&P 500 (OTC)", cat: "STOCKS", base: 5985.0, step: 1.2, dec: 2, payout: 91 },
  { name: "Dow Jones (OTC)", cat: "STOCKS", base: 43850.0, step: 6.5, dec: 2, payout: 90 },
  { name: "Apple Inc (OTC)", cat: "STOCKS", base: 229.40, step: 0.18, dec: 2, payout: 89 },
  { name: "Tesla Inc (OTC)", cat: "STOCKS", base: 342.80, step: 0.45, dec: 2, payout: 92 },
  { name: "Microsoft (OTC)", cat: "STOCKS", base: 425.60, step: 0.30, dec: 2, payout: 90 },
  { name: "Amazon (OTC)", cat: "STOCKS", base: 208.90, step: 0.22, dec: 2, payout: 90 },
  { name: "NVIDIA Corp (OTC)", cat: "STOCKS", base: 141.50, step: 0.25, dec: 2, payout: 93 },
  { name: "Meta Platforms (OTC)", cat: "STOCKS", base: 585.20, step: 0.45, dec: 2, payout: 91 }
];

let currentAsset = ASSETS[0], currentPrice = currentAsset.base, displayPrice = currentAsset.base;
function switchAuthTab(mode) {
  authMode = mode;
  document.getElementById('tabSignIn').style.background = mode === 'login' ? '#2196f3' : '#141926';
  document.getElementById('tabSignIn').style.color = mode === 'login' ? '#fff' : '#8c96ad';
  document.getElementById('tabSignUp').style.background = mode === 'reg' ? '#2196f3' : '#141926';
  document.getElementById('tabSignUp').style.color = mode === 'reg' ? '#fff' : '#8c96ad';
  document.getElementById('authSubmitBtn').innerText = mode === 'login' ? 'Sign In →' : 'Create Account →';
}

function handleAuth() {
  let e = document.getElementById('authEmail').value.trim();
  let p = document.getElementById('authPass').value.trim();
  let ref = document.getElementById('authRef').value.trim();
  if (!e || p.length < 6) return alert("Enter valid email & 6+ char password");
  if (authMode === 'login') {
    auth.signInWithEmailAndPassword(e, p).catch(err => alert(err.message));
  } else {
    auth.createUserWithEmailAndPassword(e, p).then(res => {
      db.collection('users').doc(res.user.uid).set({
        email: e, balance: 0, demoBalance: 10000, verified: true, banned: false,
        refCode: "QX" + Math.floor(100000 + Math.random() * 900000),
        referredBy: ref || "", createdAt: new Date().toISOString()
      });
    }).catch(err => alert(err.message));
  }
}

function loginWithGoogle() {
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(err => alert(err.message));
}

function doLogout() {
  localStorage.removeItem('qx_session_exp');
  auth.signOut().then(() => location.reload());
}
auth.onAuthStateChanged(async user => {
  if (!user) {
    document.getElementById('authScreen').style.display = 'flex';
    document.getElementById('mainApp').style.display = 'none';
    return;
  }
  currentUser = user;
  localStorage.setItem('qx_session_exp', String(Date.now() + 6 * 3600 * 1000));
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';

  let docRef = db.collection('users').doc(user.uid);
  let snap = await docRef.get();
  if (!snap.exists) {
    await docRef.set({
      email: user.email, balance: 0, demoBalance: 10000, verified: true, banned: false,
      refCode: "QX" + Math.floor(100000 + Math.random() * 900000), createdAt: new Date().toISOString()
    });
  }

  docRef.onSnapshot(d => {
    if (!d.exists) return;
    userData = d.data();
    if (userData.banned && user.email !== ADMIN_EMAIL) {
      alert("Your account has been suspended by Admin.");
      doLogout();
      return;
    }
    updateTopBalances();
    document.getElementById('profEmail').innerText = user.email;
    document.getElementById('profUidShort').innerText = user.uid.slice(0, 7).toUpperCase();
    document.getElementById('myRefCode').innerText = userData.refCode || "QX1000";
    if (userData.nickname) document.getElementById('profNick').value = userData.nickname;
    if (userData.firstName) document.getElementById('profFirst').value = userData.firstName;
    if (userData.lastName) document.getElementById('profLast').value = userData.lastName;
    if (userData.dob) document.getElementById('profDob').value = userData.dob;
    if (userData.country) document.getElementById('profCountry').value = userData.country;
  });

  if (user.email === ADMIN_EMAIL) document.getElementById('adminMoreCard').style.display = 'flex';
  loadGlobalConfig();
  loadUserSupportChat();
  renderTournaments();
  initChartCandles();
});

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  let el = document.getElementById(id);
  if (el) el.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  let navMap = { trade: 'nav_trade', helpPage: 'nav_helpPage', profile: 'nav_profile', tournamentsScreen: 'nav_tournamentsScreen', moreScreen: 'nav_moreScreen' };
  if (navMap[id] && document.getElementById(navMap[id])) document.getElementById(navMap[id]).classList.add('active');
  if (id === 'market') renderMarketList();
  if (id === 'analyticsScreen') renderAnalytics();
  if (id === 'topScreen') renderTopTraders();
  if (id === 'signalsScreen') renderSignals();
  if (id === 'paymentsScreen') renderPaymentsHistory();
}

function toggleAcctMenu() {
  let m = document.getElementById('acctDropdown');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}

function setAccountMode(mode) {
  accountMode = mode;
  document.getElementById('acctDropdown').style.display = 'none';
  document.getElementById('acctModeLabel').innerText = mode === 'demo' ? 'DEMO' : 'LIVE';
  document.getElementById('acctModeLabel').style.color = mode === 'demo' ? '#F0B90B' : '#0faf59';
  document.getElementById('acctModeIcon').innerHTML = mode === 'demo'
    ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="#F0B90B"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z"/></svg>'
    : '<svg width="16" height="16" viewBox="0 0 24 24" fill="#0faf59"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
  updateTopBalances();
  drawQxChart();
}

function updateTopBalances() {
  let demo = Number(userData.demoBalance ?? 10000);
  let live = Number(userData.balance ?? 0);
  document.getElementById('dropDemoBal').innerText = demo.toFixed(2);
  document.getElementById('dropLiveBal').innerText = live.toFixed(2);
  document.getElementById('topBalance').innerText = (accountMode === 'demo' ? demo : live).toFixed(2);
}

function refillDemo() {
  db.collection('users').doc(currentUser.uid).update({ demoBalance: 10000 });
  alert("Demo balance refilled to $10,000.00!");
}

async function syncRealMarketRates() {
  try {
    let r = await fetch('https://er-api.com');
    let j = await r.json();
    if (j && j.rates) {
      ASSETS.forEach(a => { if (a.code && j.rates[a.code]) a.base = a.inv ? (1 / j.rates[a.code]) : j.rates[a.code]; });
    }
    let b = await fetch('https://binance.com');
    let bj = await b.json();
    if (Array.isArray(bj)) {
      let map = {};
      bj.forEach(x => map[x.symbol] = parseFloat(x.price));
      ASSETS.forEach(a => { if (a.binance && map[a.binance]) a.base = map[a.binance]; });
    }
  } catch (e) {}
}
syncRealMarketRates();
setInterval(syncRealMarketRates, 30000);

function filterMarketCat(cat, btn) {
  activeMarketCat = cat;
  document.querySelectorAll('#market .tf-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderMarketList();
}

function renderMarketList() {
  let q = (document.getElementById('marketSearch').value || '').toLowerCase();
  let list = ASSETS.filter(a => (activeMarketCat === 'ALL' || a.cat === activeMarketCat) && a.name.toLowerCase().includes(q));
  document.getElementById('marketList').innerHTML = list.map(a => {
    let realIdx = ASSETS.indexOf(a);
    return `<div class="item" onclick="selectAsset(${realIdx})" style="display:flex; justify-content:space-between; align-items:center; cursor:pointer;"><div><b>${a.name}</b><div style="font-size:11px; color:#8c96ad;">${a.cat} • Live: ${a.base.toFixed(a.dec)}</div></div><span style="color:#0faf59; font-weight:bold; font-size:14px;">${a.payout}%</span></div>`;
  }).join('');
}

function selectAsset(idx) {
  currentAsset = ASSETS[idx];
  document.getElementById('activePairName').innerText = currentAsset.name;
  document.getElementById('activePayout').innerText = currentAsset.payout;
  updatePayout();
  initChartCandles();
  show('trade');
}

function changeAmt(d) {
  let el = document.getElementById('amt');
  el.value = Math.max(1, Number(el.value || 1) + d);
  updatePayout();
}

function updatePayout() {
  let amt = Number(document.getElementById('amt').value || 1);
  document.getElementById('payoutDisplay').innerText = (amt + amt * (currentAsset.payout / 100)).toFixed(2);
}

function toggleTimerTimeModal() {
  let m = document.getElementById('timerTimeModal');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
  if (m.style.display === 'block') switchExpiryMode(expiryMode);
}

function switchExpiryMode(mode) {
  expiryMode = mode;
  document.getElementById('modeBtnTimer').style.background = mode === 'TIMER' ? '#2196f3' : 'transparent';
  document.getElementById('modeBtnTimer').style.color = mode === 'TIMER' ? '#fff' : '#8c96ad';
  document.getElementById('modeBtnTime').style.background = mode === 'TIME' ? '#2196f3' : 'transparent';
  document.getElementById('modeBtnTime').style.color = mode === 'TIME' ? '#fff' : '#8c96ad';
  document.getElementById('expiryBoxLegend').innerText = mode === 'TIMER' ? 'Timer' : 'Time';
  let box = document.getElementById('expiryGridContainer');
  if (mode === 'TIMER') {
    const timers = [{ l: '00:05', s: 5 }, { l: '00:10', s: 10 }, { l: '00:15', s: 15 }, { l: '00:30', s: 30 }, { l: '01:00', s: 60 }, { l: '02:00', s: 120 }, { l: '05:00', s: 300 }, { l: '10:00', s: 600 }, { l: '15:00', s: 900 }, { l: '30:00', s: 1800 }, { l: '01:00:00', s: 3600 }, { l: '02:00:00', s: 7200 }];
    box.innerHTML = timers.map(t => `<button style="background:${selectedSec === t.s ? '#2196f3' : '#363e4f'}; color:#fff; border:none; padding:10px 4px; border-radius:6px; font-size:12px; font-weight:700;" onclick="pickTimerSlot(${t.s},'${t.l}')">${t.l}</button>`).join('');
  } else {
    let now = new Date(), slots = [];
    [1, 2, 3, 4, 5, 10, 15, 30, 45, 60, 120, 240].forEach(m => {
      let d = new Date(now.getTime() + m * 60000);
      d.setSeconds(0);
      let hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
      let secDiff = Math.max(10, Math.round((d.getTime() - Date.now()) / 1000));
      slots.push({ l: `${hh}:${mm}`, s: secDiff });
    });
    box.innerHTML = slots.map((t, i) => `<button style="background:${i === 0 ? '#2196f3' : '#363e4f'}; color:#fff; border:none; padding:10px 4px; border-radius:6px; font-size:12px; font-weight:700;" onclick="pickTimeSlot(${t.s},'${t.l}')">${t.l}</button>`).join('');
  }
}

function pickTimerSlot(sec, label) {
  selectedSec = sec;
  document.getElementById('expiryDisplayVal').innerText = label.length === 5 ? '00:' + label : label;
  document.getElementById('timerTimeModal').style.display = 'none';
}

function pickTimeSlot(sec, clockStr) {
  selectedSec = sec;
  selectedClockTime = clockStr;
  document.getElementById('expiryDisplayVal').innerText = clockStr;
  document.getElementById('timerTimeModal').style.display = 'none';
}

function setManualExpiry() {
  let v = prompt(expiryMode === 'TIMER' ? "Enter seconds (e.g. 45):" : "Enter target minutes from now (e.g. 7):");
  if (!v || isNaN(v)) return;
  if (expiryMode === 'TIMER') pickTimerSlot(Math.max(5, Number(v)), `00:${String(v).padStart(2, '0')}`);
  else {
    let d = new Date(Date.now() + Number(v) * 60000);
    pickTimeSlot(Number(v) * 60, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  }
}

function togglePendingTrade() {
  pendingEnabled = !pendingEnabled;
  document.getElementById('pendingBox').style.display = pendingEnabled ? 'block' : 'none';
  document.getElementById('pendingToggleDot').style.left = pendingEnabled ? '16px' : '2px';
  document.getElementById('pendingToggleTrack').style.background = pendingEnabled ? '#17385e' : '#2b354b';
}

function toggleSwitchPct() {
  switchPctMode = !switchPctMode;
  alert(switchPctMode ? "Switched to Percentage Mode (%)" : "Switched to Dollar Mode ($)");
}

let qxCandles = [], qxTf = '1m', qxChartStyle = 'candles';
let qxVisibleCount = 45, qxPinchDist = 0;
let activeIndicators = [], activeDrawings = [];

const ALL_DRAWINGS = ["Arc","Cross Line","Curve","Cyclic Lines","Date and Price Range","Date Range","Disjoint Channel","Extended Line","Fibonacci Fan","Fibonacci Retracement","Flat Top/Bottom","Gann Box","Horizontal line","Parallel Channel","Pitchfan","Pitchfork","Price Range","Ray","Rectangle","Trend Angle","Trend Line","Triangle","Vertical line"];
const ALL_INDICATORS = ["Alligator","Bollinger Bands","Envelopes","Fractal","Ichimoku Cloud","Keltner channel","Donchian channel","Supertrend","Moving Average","Parabolic SAR","Zig Zag","ADX","Aroon","Awesome Oscillator","Bears power","Bulls power","CCI","DeMarker","ATR","MACD","Momentum","RSI","Rate Of Change","Stochastic Oscillator","Schaff Trend Cycle","Vortex","Volume Oscillator","Williams %R"];

function initChartCandles() {
  qxCandles = [];
  let p = currentAsset.base;
  for (let i = 0; i < 120; i++) {
    let o = p;
    let c = o + (Math.random() - 0.49) * currentAsset.step * 4;
    let h = Math.max(o, c) + Math.random() * currentAsset.step * 2;
    let l = Math.min(o, c) - Math.random() * currentAsset.step * 2;
    qxCandles.push({ o, h, l, c, t: Date.now() - (120 - i) * 60000 });
    p = c;
  }
  currentPrice = p;
  displayPrice = p;
  drawQxChart();
}

function toggleQxLeftDock() {
  let d = document.getElementById('qxLeftDock');
  d.style.display = d.style.display === 'flex' ? 'none' : 'flex';
  document.getElementById('qxTfPop').style.display = 'none';
  document.getElementById('qxTypePop').style.display = 'none';
}

function toggleQxSubPop(id) {
  let el = document.getElementById(id);
  let showIt = el.style.display === 'none';
  document.getElementById('qxTfPop').style.display = 'none';
  document.getElementById('qxTypePop').style.display = 'none';
  if (showIt) el.style.display = id === 'qxTfPop' ? 'grid' : 'block';
}

function setQxTf(tf, btn) {
  qxTf = tf;
  document.getElementById('qxTfChip').innerText = tf;
  document.querySelectorAll('#qxTfPop .tf-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('qxTfPop').style.display = 'none';
  initChartCandles();
}

function setQxStyle(st) {
  qxChartStyle = st;
  document.getElementById('qxTypePop').style.display = 'none';
  drawQxChart();
}

function openQxSheet(id) {
  document.getElementById(id).style.display = 'flex';
  if (id === 'qxDrawSheet') {
    document.getElementById('qxDrawItemsList').innerHTML = ALL_DRAWINGS.map(name =>
      `<div onclick="addQxDrawing('${name}')" style="padding:13px 4px; border-bottom:1px solid #222a3c; display:flex; justify-content:space-between; cursor:pointer;"><span>${name}</span><span style="color:#8c96ad;">›</span></div>`
    ).join('');
  } else {
    document.getElementById('qxIndItemsList').innerHTML = ALL_INDICATORS.map(name => {
      let on = activeIndicators.includes(name);
      return `<div onclick="toggleQxIndicator('${name}')" style="padding:13px 4px; border-bottom:1px solid #222a3c; display:flex; justify-content:space-between; cursor:pointer;"><span>${name}</span><span style="color:${on ? '#0faf59' : '#8c96ad'}; font-weight:bold;">${on ? 'ON' : '›'}</span></div>`;
    }).join('');
  }
}

function closeQxSheet(id) { document.getElementById(id).style.display = 'none'; }
function addQxDrawing(name) { activeDrawings.push({ name, price: displayPrice }); closeQxSheet('qxDrawSheet'); drawQxChart(); }
function clearAllQxDrawings() { activeDrawings = []; closeQxSheet('qxDrawSheet'); drawQxChart(); }
function toggleQxIndicator(name) {
  if (activeIndicators.includes(name)) activeIndicators = activeIndicators.filter(x => x !== name);
  else activeIndicators.push(name);
  closeQxSheet('qxIndSheet');
  drawQxChart();
}
function clearAllQxIndicators() { activeIndicators = []; closeQxSheet('qxIndSheet'); drawQxChart(); }

function drawQxChart() {
  let canvas = document.getElementById('qxChartCanvas');
  if (!canvas || !qxCandles.length) return;
  if (!canvas.dataset.pinchReady) {
    canvas.dataset.pinchReady = '1';
    canvas.addEventListener('touchstart', e => {
      if (e.touches.length === 2) qxPinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && qxPinchDist > 0) {
        let d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (Math.abs(d - qxPinchDist) > 10) {
          let delta = d > qxPinchDist ? -3 : 3;
          qxVisibleCount = Math.max(12, Math.min(qxCandles.length, qxVisibleCount + delta));
          qxPinchDist = d; drawQxChart();
        }
      }
    }, { passive: true });
  }

  let dpr = window.devicePixelRatio || 2;
  let w = canvas.offsetWidth || 360;
  let h = canvas.offsetHeight || 355;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  let ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  ctx.fillStyle = '#141926';
  ctx.fillRect(0, 0, w, h);

  let now = new Date();
  let timeStr = now.toTimeString().slice(0, 8);
  ctx.fillStyle = '#0faf59';
  ctx.beginPath(); ctx.arc(62, 16, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd6e6'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(timeStr, 70, 20);
  ctx.fillStyle = '#6c7791'; ctx.font = '10px sans-serif';
  ctx.fillText('UTC+5', 70, 32);

  let chartW = w - 62;
  let chartH = h - 22;
  let begX = chartW * 0.56;
  let endX = chartW * 0.88;

  ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(begX, 24); ctx.lineTo(begX, chartH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(endX, 24); ctx.lineTo(endX, chartH); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#8c96ad'; ctx.font = '10px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('Beginning of trade', begX - 6, 32);
  ctx.fillText('End of trade', endX - 6, 32);

  let vis = qxCandles.slice(-qxVisibleCount);
  let minP = Math.min(...vis.map(c => c.l));
  let maxP = Math.max(...vis.map(c => c.h));
  let pad = (maxP - minP) * 0.16 || currentAsset.step * 5;
  minP -= pad; maxP += pad;
  let toY = p => chartH - ((p - minP) / (maxP - minP)) * (chartH - 42) - 10;
  let stepX = begX / vis.length;

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.fillStyle = '#8c96ad'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
  for (let i = 1; i <= 4; i++) {
    let y = (chartH / 5) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(chartW, y); ctx.stroke();
    let val = maxP - ((maxP - minP) * (y / chartH));
    ctx.fillText(val.toFixed(currentAsset.dec), chartW + 6, y + 4);
  }

  ctx.fillStyle = '#6c7791'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    let tx = (chartW / 4) * (i + 0.5);
    let dPast = new Date(now.getTime() - (3 - i) * 8 * 60000);
    ctx.fillText(dPast.toTimeString().slice(0, 5), tx, h - 6);
  }

  if (qxChartStyle === 'area') {
    ctx.beginPath();
    vis.forEach((c, i) => { let x = i * stepX + stepX / 2, y = toY(c.c); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.strokeStyle = '#2196f3'; ctx.lineWidth = 2; ctx.stroke();
  } else {
    vis.forEach((c, i) => {
      let x = i * stepX + stepX / 2;
      let up = c.c >= c.o;
      ctx.strokeStyle = up ? '#0faf59' : '#ff3d3d';
      ctx.fillStyle = up ? '#0faf59' : '#ff3d3d';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, toY(c.h)); ctx.lineTo(x, toY(c.l)); ctx.stroke();
      let bw = Math.max(2.5, stepX * 0.62);
      let top = toY(Math.max(c.o, c.c)), bot = toY(Math.min(c.o, c.c));
      if (qxChartStyle === 'bars') {
        ctx.beginPath(); ctx.moveTo(x - bw / 2, toY(c.o)); ctx.lineTo(x, toY(c.o)); ctx.moveTo(x, toY(c.c)); ctx.lineTo(x + bw / 2, toY(c.c)); ctx.stroke();
      } else {
        ctx.fillRect(x - bw / 2, top, bw, Math.max(2, bot - top));
      }
    });
  }

  if (activeIndicators.length > 0) {
    ctx.beginPath();
    vis.forEach((c, i) => {
      let slice = vis.slice(Math.max(0, i - 6), i + 1);
      let avg = slice.reduce((s, x) => s + x.c, 0) / slice.length;
      let x = i * stepX + stepX / 2, y = toY(avg);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#F0B90B'; ctx.lineWidth = 1.6; ctx.stroke();
  }

  activeDrawings.forEach(d => {
    let dy = toY(d.price);
    ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, dy); ctx.lineTo(chartW, dy); ctx.stroke();
    ctx.fillStyle = '#00e5ff'; ctx.textAlign = 'left'; ctx.fillText(d.name, 60, dy - 4);
  });
  if (typeof activeTrades !== 'undefined') {
    activeTrades.forEach(t => {
      if (t.pair !== currentAsset.name) return;
      let ty = toY(t.entryPrice);
      let isBuy = t.dir === 'BUY';
      let col = isBuy ? '#0faf59' : '#ff3d3d';
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(chartW, ty); ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(begX, ty, 4, 0, Math.PI * 2); ctx.fill();

      let remSec = Math.max(0, Math.ceil((t.end - Date.now()) / 1000));
      let labelTxt = `${isBuy ? '↑' : '↓'} $${t.amt} (${remSec}s)`;
      ctx.fillStyle = col;
      ctx.fillRect(10, ty - 11, 88, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(labelTxt, 15, ty + 3);
    });
  }
  let curY = toY(displayPrice);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, curY); ctx.lineTo(chartW, curY); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(begX, curY, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd6e6'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('00:' + String(59 - now.getSeconds()).padStart(2, '0'), begX - 8, curY - 6);
  ctx.fillStyle = '#252d3d'; ctx.fillRect(chartW + 2, curY - 9, 58, 18);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(displayPrice.toFixed(currentAsset.dec), chartW + 5, curY + 4);
}
setInterval(() => {
  if (!qxCandles.length) return;
  let last = qxCandles[qxCandles.length - 1];
  let delta = (Math.random() - 0.495) * currentAsset.step * 2.2;
  last.c += delta;
  last.h = Math.max(last.h, last.c);
  last.l = Math.min(last.l, last.c);
  displayPrice = last.c;
  let el = document.getElementById('livePriceDisplay');
  if (el) el.innerText = displayPrice.toFixed(currentAsset.dec);
  if (Date.now() - last.t > 15000) {
    qxCandles.push({ o: last.c, h: last.c, l: last.c, c: last.c, t: Date.now() });
    if (qxCandles.length > 150) qxCandles.shift();
  }
  drawQxChart();
}, 800);

let activeTrades = [], pastTrades = [];
function toggleTradesDrawer() {
  let d = document.getElementById('qxTradesDrawer');
  d.style.display = d.style.display === 'block' ? 'none' : 'block';
  renderBagLists();
}
function switchBagTab(tab) {
  document.getElementById('qxLiveTradesList').style.display = tab === 'active' ? 'block' : 'none';
  document.getElementById('qxPastTradesList').style.display = tab === 'hist' ? 'block' : 'none';
  document.getElementById('tabActiveTrades').style.borderBottom = tab === 'active' ? '2px solid #2196f3' : 'none';
  document.getElementById('tabHistTrades').style.borderBottom = tab === 'hist' ? '2px solid #2196f3' : 'none';
}

function executeTrade(dir) {
  let amt = Number(document.getElementById('amt').value || 1);
  let sec = selectedSec || 60;
  let balField = accountMode === 'demo' ? 'demoBalance' : 'balance';
  let curBal = Number(userData[balField] ?? (accountMode === 'demo' ? 10000 : 0));
  if (amt <= 0 || amt > curBal) return alert("Insufficient " + accountMode.toUpperCase() + " balance!");

  db.collection('users').doc(currentUser.uid).update({ [balField]: firebase.firestore.FieldValue.increment(-amt) });
  let entryPrice = displayPrice;
  let payout = amt + (amt * (currentAsset.payout / 100));
  let tradeObj = { id: Date.now(), pair: currentAsset.name, dir, amt, payout, entryPrice, end: Date.now() + sec * 1000, mode: accountMode };
  activeTrades.push(tradeObj);
  document.getElementById('qxBagBadge').innerText = activeTrades.length;
  document.getElementById('result').innerHTML = `<span style="color:#0faf59;">Trade Placed: ${dir} $${amt} on ${currentAsset.name}</span>`;
  renderBagLists();

  setTimeout(() => {
    activeTrades = activeTrades.filter(t => t.id !== tradeObj.id);
    document.getElementById('qxBagBadge').innerText = activeTrades.length;
    let won = (dir === 'BUY' && displayPrice > entryPrice) || (dir === 'SELL' && displayPrice < entryPrice);
    if (won) {
      db.collection('users').doc(currentUser.uid).update({ [balField]: firebase.firestore.FieldValue.increment(payout) });
      document.getElementById('result').innerHTML = `<span style="color:#0faf59;">WIN +$${payout.toFixed(2)} (${tradeObj.pair})</span>`;
    } else {
      document.getElementById('result').innerHTML = `<span style="color:#ff3d3d;">LOSS -$${amt.toFixed(2)} (${tradeObj.pair})</span>`;
    }
    pastTrades.unshift({ ...tradeObj, won, closePrice: displayPrice, date: new Date().toLocaleDateString() });
    db.collection('trades').add({ uid: currentUser.uid, email: currentUser.email, pair: tradeObj.pair, dir, amt, payout: won ? payout : 0, won, mode: accountMode, createdAt: new Date().toISOString() });
    renderBagLists();
  }, sec * 1000);
}
function renderBagLists() {
  document.getElementById('bagActiveCount').innerText = activeTrades.length;
  document.getElementById('bagHistCount').innerText = pastTrades.length;
  document.getElementById('qxLiveTradesList').innerHTML = activeTrades.length ? activeTrades.map(t =>
    `<div class="item" style="display:flex; justify-content:space-between;"><div><b>${t.pair}</b> (${t.dir})</div><div style="color:#F0B90B;">$${t.amt} → $${t.payout.toFixed(2)}</div></div>`
  ).join('') : '<div style="color:#8c96ad; text-align:center; padding:12px;">No active trades</div>';
  document.getElementById('qxPastTradesList').innerHTML = pastTrades.length ? pastTrades.slice(0, 20).map(t =>
    `<div class="item" style="display:flex; justify-content:space-between;"><div><b>${t.pair}</b> (${t.dir})<div style="font-size:10px; color:#8c96ad;">${t.date}</div></div><div style="color:${t.won ? '#0faf59' : '#ff3d3d'}; font-weight:bold;">${t.won ? '+$' + t.payout.toFixed(2) : '$0.00'}</div></div>`
  ).join('') : '<div style="color:#8c96ad; text-align:center; padding:12px;">No closed trades yet</div>';
}

function getGatewayAccountsList(gwId) {
  let raw = (platformConfig.wallets && platformConfig.wallets[gwId]) || "";
  if (Array.isArray(raw)) return raw.map(x => String(x).trim()).filter(Boolean);
  return String(raw).split('\n').map(x => x.trim()).filter(Boolean);
}

function openDepositHub() { show('deposit'); renderGatewayCards('deposit', 'POPULAR'); }
function openWithdrawHub() { show('withdraw'); renderGatewayCards('withdraw', 'POPULAR'); }

function renderGatewayCards(type, cat) {
  let prefix = type === 'deposit' ? 'depCat_' : 'withCat_';
  ['POPULAR', 'EPAY', 'CRYPTO'].forEach(c => {
    let b = document.getElementById(prefix + c);
    if (b) b.classList.toggle('active', c === cat);
  });
  let list = DEFAULT_GATEWAYS.filter(g => g.cat === cat);
  let html = list.map(g => {
    let accts = getGatewayAccountsList(g.id);
    let isActive = type === 'withdraw' ? true : accts.length > 0;
    let minVal = type === 'deposit' ? g.min : 20;
    return `<div class="pay-card ${isActive ? '' : 'maint'}" onclick="selectGateway('${type}','${g.id}',${isActive})">
      <div><div style="font-weight:800; font-size:14px;">${g.name} <span style="font-size:10px; background:#eef2f7; padding:2px 6px; border-radius:4px;">${g.tag}</span></div>
      <div style="font-size:11px; color:#5a657d; margin-top:2px;">Min. $${minVal}.00 ${g.p2p ? '• Rate: ' + platformConfig.pkrRate + ' PKR' : ''} ${accts.length > 1 ? '• ' + accts.length + ' Active Accounts' : ''}</div></div>
      <div>${isActive ? '<span style="background:#0faf59; color:#fff; font-size:10px; font-weight:bold; padding:4px 8px; border-radius:6px;">ACTIVE ›</span>' : '<span style="background:#ff9800; color:#111; font-size:10px; font-weight:bold; padding:4px 8px; border-radius:6px;">Under Maintenance</span>'}</div>
    </div>`;
  }).join('');
  document.getElementById(type === 'deposit' ? 'depositCardsContainer' : 'withdrawCardsContainer').innerHTML = html;
}

function selectGateway(type, id, isActive) {
  let g = DEFAULT_GATEWAYS.find(x => x.id === id);
  if (!isActive) return alert(g.name + " is currently Under Maintenance. Please select an Active payment method.");
  if (type === 'deposit') {
    selectedGatewayObj = g;
    let accts = getGatewayAccountsList(g.id);
    let rotKey = 'qx_rot_' + g.id;
    let lastIdx = Number(localStorage.getItem(rotKey) ?? -1);
    let nextIdx = accts.length ? (lastIdx + 1) % accts.length : 0;
    localStorage.setItem(rotKey, String(nextIdx));
    let assignedAccount = accts[nextIdx] || "";

    document.getElementById('depositFormBox').style.display = 'block';
    document.getElementById('selDepTitle').innerText = "Deposit via " + g.name;
    document.getElementById('depWalletAddr').innerText = assignedAccount;
    document.getElementById('p2pOrderBanner').style.display = g.p2p ? 'block' : 'none';
    document.getElementById('openPayAppBtn').style.display = (g.id === 'binance_pay' || g.id === 'bybit_pay') ? 'block' : 'none';
    document.getElementById('depAmt').min = g.min;
    document.getElementById('depAmt').placeholder = `Amount in USD (Min $${g.min}.00)`;
    updateDepPkrPreview();
  } else {
    selectedWithdrawMethod = g.name;
    document.getElementById('withdrawFormBox').style.display = 'block';
    document.getElementById('selWithTitle').innerText = "Withdraw via " + g.name;
  }
}

function updateDepPkrPreview() {
  let amt = Number(document.getElementById('depAmt').value || 0);
  if (selectedGatewayObj && selectedGatewayObj.p2p && amt > 0) {
    document.getElementById('depPkrHint').innerText = `Total Payable in PKR (Binance P2P Top Rate): Rs. ${(amt * platformConfig.pkrRate).toLocaleString()}`;
  } else {
    document.getElementById('depPkrHint').innerText = "";
  }
}

function copyDepAddr() { navigator.clipboard.writeText(document.getElementById('depWalletAddr').innerText); alert("Copied to clipboard!"); }
function openExternalPayApp() { if (selectedGatewayObj) window.open(selectedGatewayObj.id === 'binance_pay' ? 'https://binance.com' : 'https://bybit.com', '_blank'); }

function previewDepImg(inp) {
  if (inp.files && inp.files[0]) {
    let r = new FileReader();
    r.onload = e => { depProofBase64 = e.target.result; let im = document.getElementById('depPreview'); im.src = depProofBase64; im.style.display = 'block'; };
    r.readAsDataURL(inp.files[0]);
  }
}

async function verifyBlockchainTx(gatewayId, txId, expectedWallets) {
  try {
    let cleanTx = txId.trim();
    if (gatewayId === 'usdt_trc20') {
      let r = await fetch('https://' + 'apilist.tronscanapi' + '.com/api/transaction-info?hash=' + cleanTx);
      let j = await r.json();
      if (j && j.contractRet === 'SUCCESS') {
        let raw = JSON.stringify(j).toLowerCase();
        if (expectedWallets.some(w => w && raw.includes(w.toLowerCase()))) return { ok: true, msg: 'TRC-20 Verified on TRON Blockchain!' };
      }
      return { ok: false, msg: 'TRC-20 TxID not confirmed or wallet mismatch.' };
    }
    if (gatewayId === 'usdt_bep20' || gatewayId === 'usdt_erc20' || gatewayId === 'usdt_poly') {
      let rpcMap = {
                usdt_bep20: 'https://' + 'bsc-dataseed.binance' + '.org/',
        usdt_erc20: 'https://' + 'eth.llamarpc' + '.com',
        usdt_poly: 'https://polygon-rpc.com'
      };
      let r = await fetch(rpcMap[gatewayId], {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method: 'eth_getTransactionReceipt', params: [cleanTx], id: 1 })
      });
      let j = await r.json();
      if (j && j.result && j.result.status === '0x1') {
        let logsStr = JSON.stringify(j.result).toLowerCase();
        if (expectedWallets.some(w => w && logsStr.includes(w.toLowerCase().replace('0x', '')))) return { ok: true, msg: 'Crypto Transaction Verified On-Chain!' };
      }
      return { ok: false, msg: 'On-chain receipt pending or wallet address did not match.' };
    }
  } catch (e) {}
  return { ok: false, msg: 'Queued for Admin verification.' };
}

async function confirmDeposit() {
  if (!selectedGatewayObj) return;
  let amt = Number(document.getElementById('depAmt').value);
  let tx = document.getElementById('depTx').value.trim();
  if (amt < selectedGatewayObj.min) return alert("Minimum deposit for " + selectedGatewayObj.name + " is $" + selectedGatewayObj.min);
  if (!tx) return alert("Please enter Transaction Hash / Order ID / TID!");

  let dupSnap = await db.collection('deposits').where('txId', '==', tx).get();
  if (!dupSnap.empty) return alert("This Transaction ID / Hash has already been submitted!");

  let targetWallets = getGatewayAccountsList(selectedGatewayObj.id);
  let autoCheck = await verifyBlockchainTx(selectedGatewayObj.id, tx, targetWallets);
  let finalStatus = autoCheck.ok ? 'Approved' : 'Pending';

  await db.collection('deposits').add({
    uid: currentUser.uid, email: currentUser.email, method: selectedGatewayObj.name,
    isP2pOrder: selectedGatewayObj.p2p, pkrTotal: selectedGatewayObj.p2p ? (amt * platformConfig.pkrRate) : 0,
    amount: amt, txId: tx, proof: depProofBase64, status: finalStatus, createdAt: new Date().toISOString()
  });

  if (autoCheck.ok) {
    await db.collection('users').doc(currentUser.uid).update({ balance: firebase.firestore.FieldValue.increment(amt) });
    alert("✅ " + autoCheck.msg + " $" + amt.toFixed(2) + " credited to your Live Account automatically!");
  } else {
    alert("Deposit submitted! (" + autoCheck.msg + ") Admin will verify and credit your Live balance shortly.");
  }
  document.getElementById('depositFormBox').style.display = 'none';
}
function previewKycImg(inp, side) {
  if (inp.files && inp.files[0]) {
    let r = new FileReader();
    r.onload = e => { if (side === 'id') kycIdBase64 = e.target.result; else kycSelfieBase64 = e.target.result; };
    r.readAsDataURL(inp.files[0]);
  }
}

function doWithdraw() {
  let addr = document.getElementById('withAddr').value.trim();
  let amt = Number(document.getElementById('withAmt').value);
  let idNum = document.getElementById('kycIdNum').value.trim();
  let liveBal = Number(userData.balance || 0);
  if (amt < 20) return alert("Minimum withdrawal is $20.00");
  if (amt > liveBal) return alert("Insufficient Live Balance!");
  if (!addr || !idNum) return alert("Enter your account/wallet details and CNIC/Passport number.");
  let fee = amt * 0.0035;
  db.collection('users').doc(currentUser.uid).update({ balance: firebase.firestore.FieldValue.increment(-amt) });
  db.collection('withdrawals').add({
    uid: currentUser.uid, email: currentUser.email, method: selectedWithdrawMethod,
    address: addr, amount: amt, netAmount: amt - fee, kycId: idNum,
    idPhoto: kycIdBase64, selfiePhoto: kycSelfieBase64, status: 'Pending', createdAt: new Date().toISOString()
  }).then(() => {
    alert("Withdrawal Request Submitted! Fee: $" + fee.toFixed(2));
    document.getElementById('withdrawFormBox').style.display = 'none';
  });
}

function toggleHelpBox(id) { let el = document.getElementById(id); el.style.display = el.style.display === 'none' ? 'block' : 'none'; }

function sendUserSupportMsg() {
  let inp = document.getElementById('userChatInput');
  let msg = inp.value.trim();
  if (!msg) return;
  db.collection('supportChats').doc(currentUser.uid).set({
    uid: currentUser.uid, email: currentUser.email, updatedAt: new Date().toISOString(),
    messages: firebase.firestore.FieldValue.arrayUnion({ sender: 'user', text: msg, time: new Date().toLocaleTimeString() })
  }, { merge: true });
  inp.value = "";
}

function loadUserSupportChat() {
  db.collection('supportChats').doc(currentUser.uid).onSnapshot(d => {
    if (!d.exists) return;
    let msgs = d.data().messages || [];
    document.getElementById('userChatBox').innerHTML = msgs.map(m =>
      `<div style="margin-bottom:6px; text-align:${m.sender === 'user' ? 'right' : 'left'};"><span style="display:inline-block; padding:6px 10px; border-radius:8px; background:${m.sender === 'user' ? '#2196f3' : '#0faf59'}; color:#fff;"><b>${m.sender === 'user' ? 'You' : 'Admin'}:</b> ${m.text}</span></div>`
    ).join('');
  });
}

function saveProfileData() {
  db.collection('users').doc(currentUser.uid).update({
    nickname: document.getElementById('profNick').value,
    firstName: document.getElementById('profFirst').value,
    lastName: document.getElementById('profLast').value,
    dob: document.getElementById('profDob').value,
    country: document.getElementById('profCountry').value
  }).then(() => alert("Personal Data Saved!"));
}

function copyRefCode() {
  let link = location.origin + "?ref=" + (userData.refCode || "QX1000");
  navigator.clipboard.writeText(link);
  alert("Referral Link Copied: " + link);
}

function switchTourneyTab(t) {
  document.getElementById('tournActiveList').style.display = t === 'active' ? 'block' : 'none';
  document.getElementById('tournCompList').style.display = t === 'comp' ? 'block' : 'none';
  document.getElementById('tTabActive').style.borderBottom = t === 'active' ? '2px solid #2196f3' : 'none';
  document.getElementById('tTabComp').style.borderBottom = t === 'comp' ? '2px solid #2196f3' : 'none';
}

function renderTournaments() {
  db.collection('tournaments').onSnapshot(snap => {
    let items = [];
    snap.forEach(d => items.push({ id: d.id, ...d.data() }));
    if (!items.length) items = [{ title: "Trader of the Year 2026", prize: "$300,000", fee: "$50", dur: "1 month" }];
    document.getElementById('tournBadge').innerText = items.length;
    document.getElementById('tournActiveList').innerHTML = items.map(t =>
      `<div class="item" style="background:linear-gradient(135deg,#18243c,#141926); border-color:#2196f3;"><span style="background:#0faf59; color:#fff; font-size:10px; font-weight:bold; padding:3px 8px; border-radius:6px;">ACTIVE NOW</span><div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;"><b style="font-size:16px;">${t.title}</b><div style="text-align:right;"><span style="font-size:10px; color:#8c96ad;">PRIZE POOL</span><div style="color:#0faf59; font-weight:900; font-size:18px;">${t.prize}</div></div></div><div style="display:flex; justify-content:space-between; margin-top:10px; font-size:12px; color:#8c96ad;"><span>Entry Fee: <b style="color:#fff;">${t.fee}</b></span><span>Duration: <b style="color:#fff;">${t.dur}</b></span></div><button class="btn-blue" style="margin-top:10px;" onclick="alert('Joined ${t.title}!')">Participate Now</button></div>`
    ).join('');
  });
}

function openJoinUsModal() {
  document.getElementById('joinUsModal').style.display = 'flex';
  let links = [
    { name: "YouTube Official Channel", url: platformConfig.yt },
    { name: "Telegram Community & Signals", url: platformConfig.tg },
    { name: "WhatsApp VIP Support", url: platformConfig.wa },
    { name: "TikTok / Instagram", url: platformConfig.tt }
  ].filter(x => x.url);
  document.getElementById('joinUsLinksList').innerHTML = links.length ? links.map(l =>
    `<a href="${l.url}" target="_blank" style="display:block; background:#212838; color:#fff; text-decoration:none; padding:12px; border-radius:8px; margin-bottom:8px; font-weight:bold;">${l.name} ↗</a>`
  ).join('') : '<div style="color:#8c96ad; font-size:12px;">Official links will appear here once added by Admin.</div>';
}

function renderAnalytics() {
  let wins = pastTrades.filter(t => t.won).length;
  let rate = pastTrades.length ? Math.round((wins / pastTrades.length) * 100) : 0;
  let profit = pastTrades.reduce((s, t) => s + (t.won ? (t.payout - t.amt) : -t.amt), 0);
  document.getElementById('analyticsContent').innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; text-align:center;"><div style="background:#0e131d; padding:12px; border-radius:8px;"><span style="font-size:11px; color:#8c96ad;">Total Trades</span><div style="font-size:20px; font-weight:bold;">${pastTrades.length}</div></div><div style="background:#0e131d; padding:12px; border-radius:8px;"><span style="font-size:11px; color:#8c96ad;">Win Rate</span><div style="font-size:20px; font-weight:bold; color:#0faf59;">${rate}%</div></div><div style="background:#0e131d; padding:12px; border-radius:8px;"><span style="font-size:11px; color:#8c96ad;">Net Profit</span><div style="font-size:18px; font-weight:bold; color:#F0B90B;">$${profit.toFixed(2)}</div></div><div style="background:#0e131d; padding:12px; border-radius:8px;"><span style="font-size:11px; color:#8c96ad;">Account Tier</span><div style="font-size:16px; font-weight:bold; color:#2196f3;">VIP PRO</div></div></div>`;
}

function renderTopTraders() {
  const tops = [{ n: "Ahmad_FX", p: "+$18,420.00" }, { n: "Usman_Pro", p: "+$14,190.50" }, { n: "Sarah_Trades", p: "+$11,850.00" }, { n: "Rohan_Scalper", p: "+$9,640.20" }, { n: "Khalid_VIP", p: "+$8,110.00" }];
  document.getElementById('topTradersList').innerHTML = tops.map((t, i) => `<div class="item"><b>#${i + 1} ${t.n}</b><span style="float:right; color:#0faf59; font-weight:bold;">${t.p}</span></div>`).join('');
}

function renderSignals() {
  document.getElementById('liveSignalsList').innerHTML = ASSETS.slice(0, 12).map(a => {
    let sig = Math.random() > 0.5 ? 'BUY ↑' : 'SELL ↓';
    return `<div class="item" style="display:flex; justify-content:space-between;"><b>${a.name}</b><span style="color:${sig.includes('BUY') ? '#0faf59' : '#ff3d3d'}; font-weight:bold;">${sig} (1m)</span></div>`;
  }).join('');
}

function renderPaymentsHistory() {
  db.collection('deposits').where('uid', '==', currentUser.uid).get().then(snap => {
    let rows = [];
    snap.forEach(d => { let x = d.data(); rows.push(`<div class="item"><b>Deposit (${x.method})</b>: $${x.amount} <span style="float:right; color:#F0B90B;">${x.status}</span></div>`); });
    document.getElementById('fullHistoryList').innerHTML = rows.length ? rows.join('') : '<div class="item" style="color:#8c96ad;">No payment records yet.</div>';
  });
}

function showAdmTab(id) {
  ['admUsers', 'admDeposits', 'admWithdraws', 'admTourneys', 'admChats', 'admSettings'].forEach(t => document.getElementById(t).style.display = t === id ? 'block' : 'none');
}

function loadGlobalConfig() {
  db.collection('settings').doc('global').onSnapshot(d => {
    if (d.exists) platformConfig = { ...platformConfig, ...d.data() };
    document.getElementById('topBinanceP2pRate').innerText = Number(platformConfig.pkrRate || 282.5).toFixed(2);
    document.getElementById('bannerBonusPct').innerText = platformConfig.bonusPct || 50;
  });
}

function renderAdminAcctRow(gwId, gwName, val, idx) {
  return `<div class="gw-row-${gwId}" style="display:flex; gap:6px; align-items:center; margin-bottom:6px;">
    <input type="text" class="gw-inp-${gwId}" value="${val.replace(/"/g, '&quot;')}" placeholder="Account #${idx + 1}: Number & Account Title" style="margin:0; flex:1; padding:8px; font-size:12px;">
    <button type="button" onclick="this.parentElement.remove()" style="background:#ff3d3d; color:#fff; border:none; padding:8px 10px; border-radius:6px; font-weight:bold; font-size:12px;">✕</button>
  </div>`;
}

function addAdminGatewayRow(gwId, gwName) {
  let box = document.getElementById('gwList_' + gwId);
  let count = box.querySelectorAll('.gw-inp-' + gwId).length;
  box.insertAdjacentHTML('beforeend', renderAdminAcctRow(gwId, gwName, "", count));
}

function loadAdminData() {
  if (currentUser.email !== ADMIN_EMAIL) return;
  document.getElementById('cfgPkrRate').value = platformConfig.pkrRate || 282.5;

  document.getElementById('cfgBonus').value = platformConfig.bonusPct || 50;
  document.getElementById('cfgYt').value = platformConfig.yt || "";
  document.getElementById('cfgTg').value = platformConfig.tg || "";
  document.getElementById('cfgWa').value = platformConfig.wa || "";
  document.getElementById('cfgTt').value = platformConfig.tt || "";

  document.getElementById('adminGatewayInputsBox').innerHTML = DEFAULT_GATEWAYS.map(g => {
    let accts = getGatewayAccountsList(g.id);
    if (!accts.length) accts = [""];
    let rowsHtml = accts.map((val, idx) => renderAdminAcctRow(g.id, g.name, val, idx)).join('');
    return `<div style="background:#141926; border:1px solid #2b3446; border-radius:8px; padding:10px; margin-bottom:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <b style="font-size:12px; color:#0faf59;">${g.name} (${g.tag})</b>
        <button type="button" onclick="addAdminGatewayRow('${g.id}','${g.name}')" style="background:#2196f3; color:#fff; border:none; padding:4px 9px; border-radius:6px; font-size:11px; font-weight:bold;">+ Add Account</button>
      </div>
      <div id="gwList_${g.id}">${rowsHtml}</div>
    </div>`;
  }).join('');

  db.collection('users').get().then(snap => {
    let h = "";
    snap.forEach(doc => {
      let u = doc.data();
      let mail = u.email || ("User (" + doc.id.slice(0, 6) + ")");
      h += `<div class="item">
        <b>${mail}</b> ${u.banned ? '<span style="color:#ff3d3d;">[BANNED]</span>' : '<span style="color:#0faf59;">[ACTIVE]</span>'}
        <div style="font-size:12px; color:#F0B90B; margin:4px 0;">Live Balance: $${Number(u.balance || 0).toFixed(2)}</div>
        <div style="display:flex; gap:5px; align-items:center; margin-top:6px;">
          <input id="amt_${doc.id}" type="number" step="0.01" placeholder="Amount ($)" style="margin:0; width:95px; padding:6px 8px; font-size:12px;">
          <button onclick="adminSetExact('${doc.id}')" style="background:#2196f3; color:#fff; border:none; padding:7px 9px; border-radius:6px; font-size:11px; font-weight:bold;">Set Amount</button>
          <button onclick="adminCustomDelta('${doc.id}', 1)" style="background:#0faf59; color:#fff; border:none; padding:7px 9px; border-radius:6px; font-size:11px; font-weight:bold;">+ Add</button>
          <button onclick="adminCustomDelta('${doc.id}', -1)" style="background:#ff9800; color:#111; border:none; padding:7px 9px; border-radius:6px; font-size:11px; font-weight:bold;">- Sub</button>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:6px;">
          <button onclick="adminZero('${doc.id}')" style="background:#252d3d; color:#fff; border:none; padding:5px 8px; border-radius:6px; font-size:11px;">Set $0</button>
          <button onclick="adminToggleBan('${doc.id}', ${!u.banned})" style="background:#ff3d3d; color:#fff; border:none; padding:5px 8px; border-radius:6px; font-size:11px;">${u.banned ? 'Unban' : 'Ban User'}</button>
          <button onclick="adminDeleteUser('${doc.id}')" style="background:#551111; color:#fff; border:none; padding:5px 8px; border-radius:6px; font-size:11px;">Remove</button>
        </div>
      </div>`;
    });
    document.getElementById('admUsers').innerHTML = h;
  });

  db.collection('deposits').orderBy('createdAt', 'desc').get().then(snap => {
    let h = "";
    snap.forEach(doc => {
      let d = doc.data();
      let imgTag = d.proof ? `<img src="${d.proof}" style="max-height:90px; border-radius:6px; margin:6px 0;">` : '';
      let btnTag = d.status === 'Pending' ? `<button onclick="approveDeposit('${doc.id}','${d.uid}',${d.amount})" class="btn-primary" style="padding:6px; margin-top:4px;">Approve & Credit $${d.amount}</button>` : '';
      h += `<div class="item"><b>${d.email}</b> • ${d.method} • <b>$${d.amount}</b> ${d.pkrTotal ? '(Rs.' + d.pkrTotal + ')' : ''}<div style="font-size:11px; color:#8c96ad;">TxID: ${d.txId} • Status: ${d.status}</div>${imgTag}${btnTag}</div>`;
    });
    document.getElementById('admDeposits').innerHTML = h || '<div class="item">No deposits yet</div>';
  });

  db.collection('withdrawals').orderBy('createdAt', 'desc').get().then(snap => {
    let h = "";
    snap.forEach(doc => {
      let w = doc.data();
      let btns = w.status === 'Pending' ? `<div style="display:flex; gap:6px; margin-top:6px;"><button onclick="updateWithdraw('${doc.id}','${w.uid}',${w.amount},'Approved')" style="flex:1; background:#0faf59; color:#fff; border:none; padding:7px; border-radius:6px; font-weight:bold;">Approve (Paid)</button><button onclick="updateWithdraw('${doc.id}','${w.uid}',${w.amount},'Rejected')" style="flex:1; background:#ff3d3d; color:#fff; border:none; padding:7px; border-radius:6px; font-weight:bold;">Reject & Refund</button></div>` : '';
      h += `<div class="item"><b>${w.email}</b> • ${w.method} • <b>$${w.amount}</b><div style="font-size:11px; color:#F0B90B;">To: ${w.address} | ID: ${w.kycId}</div><div style="font-size:11px;">Status: <b>${w.status}</b></div>${btns}</div>`;
    });
    document.getElementById('admWithdraws').innerHTML = h || '<div class="item">No withdrawals yet</div>';
  });

  db.collection('tournaments').get().then(snap => {
    let h = "";
    snap.forEach(doc => {
      let t = doc.data();
      h += `<div class="item" style="display:flex; justify-content:space-between; align-items:center;"><div><b>${t.title}</b> (${t.prize})</div><button onclick="db.collection('tournaments').doc('${doc.id}').delete().then(loadAdminData)" style="background:#ff3d3d; color:#fff; border:none; padding:5px 10px; border-radius:6px;">Delete</button></div>`;
    });
    document.getElementById('admTournList').innerHTML = h;
  });

  db.collection('supportChats').get().then(snap => {
    let h = "";
    snap.forEach(doc => {
      let c = doc.data();
      let last = (c.messages || []).slice(-3).map(m => `<div><b>${m.sender}:</b> ${m.text}</div>`).join('');
      h += `<div class="item"><b>${c.email}</b><div style="font-size:11px; margin:6px 0; color:#ccc;">${last}</div><div style="display:flex; gap:6px;"><input id="rep_${doc.id}" type="text" placeholder="Reply to user..." style="margin:0; flex:1;"><button onclick="adminReplyChat('${doc.id}')" style="background:#2196f3; color:#fff; border:none; padding:0 12px; border-radius:6px;">Reply</button></div></div>`;
    });
    document.getElementById('admChats').innerHTML = h || '<div class="item">No support messages yet</div>';
  });
}

function adminSetExact(uid) {
  let val = parseFloat(document.getElementById('amt_' + uid).value);
  if (isNaN(val) || val < 0) return alert("Enter valid amount (e.g. 10 or 98)");
  db.collection('users').doc(uid).update({ balance: val }).then(() => { alert("Balance set to $" + val.toFixed(2)); loadAdminData(); });
}
function adminCustomDelta(uid, sign) {
  let val = parseFloat(document.getElementById('amt_' + uid).value);
  if (isNaN(val) || val <= 0) return alert("Enter amount first");
  db.collection('users').doc(uid).update({ balance: firebase.firestore.FieldValue.increment(val * sign) }).then(loadAdminData);
}
function adminZero(uid) { db.collection('users').doc(uid).update({ balance: 0 }).then(loadAdminData); }
function adminToggleBan(uid, state) { db.collection('users').doc(uid).update({ banned: state }).then(loadAdminData); }
function adminDeleteUser(uid) { if (confirm("Remove user permanently?")) db.collection('users').doc(uid).delete().then(loadAdminData); }
function approveDeposit(docId, uid, amt) { db.collection('deposits').doc(docId).update({ status: 'Approved' }); db.collection('users').doc(uid).update({ balance: firebase.firestore.FieldValue.increment(amt) }).then(loadAdminData); }
function updateWithdraw(docId, uid, amt, status) { db.collection('withdrawals').doc(docId).update({ status }); if (status === 'Rejected') db.collection('users').doc(uid).update({ balance: firebase.firestore.FieldValue.increment(amt) }); loadAdminData(); }

function createTournament() {
  let title = document.getElementById('newTTitle').value.trim(), prize = document.getElementById('newTPrize').value.trim(), fee = document.getElementById('newTFee').value.trim(), dur = document.getElementById('newTDur').value.trim();
  if (!title || !prize) return alert("Enter tournament title & prize pool");
  db.collection('tournaments').add({ title, prize, fee: fee || "Free", dur: dur || "7 days" }).then(() => { alert("Tournament Published!"); loadAdminData(); });
}

function adminReplyChat(uid) {
  let inp = document.getElementById('rep_' + uid);
  if (!inp.value.trim()) return;
  db.collection('supportChats').doc(uid).update({ messages: firebase.firestore.FieldValue.arrayUnion({ sender: 'Admin', text: inp.value.trim(), time: new Date().toLocaleTimeString() }) }).then(() => { inp.value = ""; loadAdminData(); });
}

function saveAppSettings() {
  let wallets = {};
  DEFAULT_GATEWAYS.forEach(g => {
    let inputs = Array.from(document.querySelectorAll('.gw-inp-' + g.id));
    let vals = inputs.map(i => i.value.trim()).filter(Boolean);
    wallets[g.id] = vals;
  });
  let payload = {
    pkrRate: Number(document.getElementById('cfgPkrRate')?.value || 282.5),
    bonusPct: Number(document.getElementById('cfgBonus')?.value || 50),
    yt: (document.getElementById('cfgYt')?.value || "").trim(),
    tg: (document.getElementById('cfgTg')?.value || "").trim(),
    wa: (document.getElementById('cfgWa')?.value || "").trim(),
    tt: (document.getElementById('cfgTt')?.value || "").trim(),
    wallets
  };
  platformConfig = { ...platformConfig, ...payload };
  localStorage.setItem('qx_platform_cfg', JSON.stringify(platformConfig));
  db.collection('settings').doc('global').set(payload, { merge: true })
    .then(() => alert("✅ All Multi-Accounts, Binance P2P Rate & Links Saved!"))
    .catch(err => alert("Save Error: " + err.message));
}
