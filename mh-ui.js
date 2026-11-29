/* =====================================================================
   mh-ui.js  —  โครงสร้าง UI หลักของ MH TCG (ไฟล์แยก ไม่แก้/ไม่ทับโค้ดเดิม)

   วิธีติดตั้ง: เพิ่มบรรทัดนี้ใน index.html "ต่อจาก" game.js
       <script src="cards.js"></script>
       <script src="synergy.js"></script>
       <script src="game.js"></script>
       <script src="mh-ui.js"></script>      <-- เพิ่มบรรทัดนี้

   ไฟล์นี้ "อ่านอย่างเดียว" จากระบบเดิม:
     CARDS (cards.js) · TT/ET/CT/CE/EI/RN/EN/CIC/ADV (synergy.js) · startGame/mkDeck (game.js)
   และใช้คลาสภาพการ์ดเดิมของเกม (.card.art.art-<key>) จึงได้ภาพเดียวกับในเกมทุกใบ

   จุดเชื่อมกับเกม (ทั้งหมดอยู่ท้ายไฟล์ ส่วน 9):
     1) ปุ่ม "ออกล่า" เรียก startGame() เดิม
     2) ใส่ปุ่ม "กลับล็อบบี้" ในหน้าจอจบเกม (#ov)
     3) (เลือกได้) ให้เกมใช้เด็คที่จัดไว้แทน mkDeck() เดิม — ปิดได้ที่ CONFIG.applyDeckToGame
        ถ้าเด็คไม่ครบ/ผิดกฎ จะเข้าเกมไม่ได้ (ปุ่มออกล่าแสดงหน้าแจ้งให้จัดเด็คก่อน)
   ระบบเหรียญ/เพชร/กาชา/คลังการ์ดเป็นข้อมูลในเครื่อง (localStorage) — ยังไม่มีเซิร์ฟเวอร์
   ===================================================================== */
(function () {
'use strict';

if (typeof CARDS === 'undefined') { console.error('[MHUI] ต้องโหลด cards.js ก่อน mh-ui.js'); return; }

/* =====================================================================
   1. CONFIG — ปรับตัวเลข/กฎได้ที่นี่ที่เดียว
   ===================================================================== */
const CONFIG = {
  saveKey: 'mhui.save.v1',
  applyDeckToGame: true,          // เกมใช้เด็คที่ผู้เล่นจัดไว้เสมอ (เด็คไม่ครบ/ผิดกฎ = เข้าเกมไม่ได้)
  deck: {
    size: 40,                     // จำนวนการ์ดในเด็ค (ต้องครบพอดี)
    copies: { common: 3, rare: 3, epic: 2, apex: 1, disaster: 1, item: 3, field: 2 }, // โควตาการ์ดซ้ำต่อใบ
    maxApex: 4,                   // Apex รวมกันได้ไม่เกิน (ในเด็ค)
    maxDisaster: 1                // Disaster รวมกันได้ไม่เกิน (ในเด็ค)
  },
  start: { name: 'นักล่า', gold: 500, gems: 3000, tickets: 50 },   // ทรัพยากรตอนเริ่มเล่นครั้งแรก
  battle: {
    defaultLevel: 'normal',
    // ระดับความยาก VS AI — ปรับตัวเลขได้ที่นี่
    //  aiMax = ระดับยูนิตสูงสุดที่ AI ลงได้ (เลือด/Cost ของ AI เท่าผู้เล่น ไม่ปรับ)
    //  win/lose = รางวัลเมื่อชนะ/แพ้ (แพ้ได้น้อยกว่าชนะ) · ยอมแพ้ = surrender (ไม่ได้อะไรเลย)
    levels: {
      easy:   { name: 'ง่าย',    icon: '🌱', desc: 'AI ลงยูนิตได้ถึงระดับ Epic เท่านั้น',          aiMax: 'epic',     win: { gold: 250, gems: 130 }, lose: { gold: 60, gems: 30 } },
      normal: { name: 'ปานกลาง', icon: '⚔',  desc: 'AI เริ่มลงยูนิตระดับ Apex ได้',                 aiMax: 'apex',     win: { gold: 550, gems: 280 }, lose: { gold: 100, gems: 50 } },
      hard:   { name: 'ยาก',     icon: '🔥', desc: 'AI ลงยูนิตระดับสูงสุด (Disaster) ได้',          aiMax: 'disaster', win: { gold: 1000, gems: 500 }, lose: { gold: 150, gems: 75 } }
    },
    friend: { win: { gold: 400, gems: 200 }, lose: { gold: 100, gems: 50 } },   // ท้าสู้เด็คเพื่อนแบบ AI คุม
    liveFriend: { win: { gold: 600, gems: 300 }, lose: { gold: 200, gems: 100 }, dailyLimit: 3 }, // PvP จริง: รับรางวัลได้ 3 เกม/วัน
    surrender: { gold: 0, gems: 0 },                 // ยอมแพ้ = ไม่ได้รางวัล
    surrenderBtnCss: 'top:calc(8px + env(safe-area-inset-top,0px));right:8px'   // ตำแหน่งปุ่มยอมแพ้ในเกม (ย้ายได้)
  },
  newbie: { pity: 50 },   // ตู้ผู้เล่นใหม่ (เฉพาะไอดีใหม่) การันตี Apex/Disaster ภายใน N ครั้ง · ปิดตู้เมื่อได้ Apex ขึ้นไป · ตั๋วเริ่มต้นดูที่ start.tickets
  shop: {
    slots: 5,                 // จำนวนการ์ดต่อวัน
    apexChance: 0.3,          // โอกาสที่แต่ละช่อง (ที่ไม่ใช่ช่อง Disaster) จะเป็น Apex แทน Epic
    disasterChance: 0.2,      // โอกาสที่วันนั้นจะมี Disaster วางขาย (มีได้ไม่เกิน 1 ใบ/วัน)
    prices: { epic: 2000, apex: 8000, disaster: 25000 }   // ราคา (เหรียญทอง) ตามระดับความหายาก
  },
  gacha: {
    // เรทออกต่อ 1 ครั้ง (รวม 100) — ไอเทมนับเป็น Common, สถานที่นับเป็น Rare
    rates: { common: 52, rare: 30, epic: 12, apex: 5, disaster: 1 },
    pity: { at: 500 },             // ครบ N ครั้งโดยไม่ได้ Apex/Disaster = ครั้งถัดไปการันตี
    tenGuarantee: 'rare',         // สุ่ม 10 ครั้งการันตีอย่างน้อยระดับนี้ 1 ใบ
    cost: { one: { ticket: 1, gems: 160 }, ten: { ticket: 10, gems: 1500 } },  // ใช้ตั๋วก่อน ไม่พอใช้เพชร
    dupeGold: { common: 10, rare: 30, epic: 80, apex: 250, disaster: 600 },    // ได้ซ้ำเกินโควตา → แปลงเป็นเหรียญ
    featured: [],                                                              // การ์ดไฮไลต์ — ว่างไว้ = ไม่มีใบไหนเรทพิเศษ (ใส่คีย์การ์ดเช่น ['fat'] เพื่อเปิดใช้)
    featuredBoost: 0.5,           // โอกาสที่ Apex/Disaster จะเป็นใบไฮไลต์ (ถ้ามีในระดับนั้น)
    bannerShow: ['kus', 'fat', 'ala'],   // การ์ดโชว์หน้าตู้ปกติ (แค่ภาพประกอบ ไม่มีผลกับเรท)
    banners: [],   // ตู้ธาตุที่เปิดให้สุ่ม — ว่าง = มีตู้ปกติตู้เดียว · เปิดแยกทีหลังได้เช่น ['f','t','w','i','d']
    lowTierMax: 'epic'            // ในตู้ธาตุ: ยูนิตธาตุอื่นยังออกได้ตั้งแต่ระดับนี้ลงไป (Apex/Disaster ออกเฉพาะธาตุของตู้)
  },
  // การ์ดที่ไม่นับเป็นการ์ดในคลัง (โทเคน/ร่างเปลี่ยน/การ์ดที่เกมสร้างเอง)
  isHidden: c => !c || c.token || c.base || c.malQurio || c.rotten ||
    c.personal || c.own || c.private ||                              // การ์ดส่วนตัวของมอนสเตอร์ (ไม่อยู่ในเด็ค/คลัง/กาชา)
    (c.k === 'f' && /ishvalda/i.test(c.n || ''))                     // สถานที่ส่วนตัวของ Shara Ishvalda (Shara Ishvalda Arena)
};

/* =====================================================================
   GOOGLE LOGIN — ใส่ค่าจาก Firebase Console ในส่วนนี้ก่อนใช้งานจริง
   Firebase Web config เป็นค่าระบุโปรเจกต์ ไม่ใช่ service-account/private key
   ===================================================================== */
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCw33xZM7gvVLu15WN9noALdF3V-txf8gs',
  authDomain: 'mh-card-game-e2f08.firebaseapp.com',
  projectId: 'mh-card-game-e2f08',
  storageBucket: 'mh-card-game-e2f08.firebasestorage.app',
  messagingSenderId: '297091686518',
  appId: '1:297091686518:web:3f66e2b98552e6872b7f57'
};
const AUTH = { profErr: '', app: null, auth: null, db: null, fs: null, user: null, ready: false, error: '', synced: false, syncErr: '', lastSync: 0 };
const PROFILE_AVATARS = [1, 2, 3, 4];
const profileAvatar = id => PROFILE_AVATARS.includes(Number(id)) ? Number(id) : 1;
const profileAvatarHTML = (id, cls='mx-avatar') => `<img class="${cls}" src="assets/profile-${profileAvatar(id)}.png" alt="รูปโปรไฟล์">`;
const LIVE = { active:false, role:null, roomId:null, roomRef:null, roomData:null, roomUnsub:null, inviteUnsub:null, incoming:[], seen:{}, lastRev:0, lastSig:'', applying:false, publishTimer:null, forcePublish:false, poller:null, ending:false };
function firebaseConfigured() {
  return !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId &&
    !/ใส่_|YOUR_|<|>/.test(Object.values(FIREBASE_CONFIG).join(' ')));
}
async function initFirebaseAuth() {
  if (!firebaseConfigured()) { AUTH.ready = true; updateGate(); return; }
  try {
    const [appSDK, authSDK, fsSDK] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js')
    ]);
    AUTH.app = appSDK.initializeApp(FIREBASE_CONFIG);
    AUTH.auth = authSDK.getAuth(AUTH.app);
    AUTH.fs = fsSDK; AUTH.db = fsSDK.getFirestore(AUTH.app);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloudPush(true); });
    try { await authSDK.getRedirectResult(AUTH.auth); }
    catch (e) { AUTH.error = authErrorText(e); }
    authSDK.onAuthStateChanged(AUTH.auth, user => {
      AUTH.user = user || null;
      AUTH.ready = true;
      AUTH.synced = false; AUTH.syncErr = '';
      renderTop(); updateGate();
      if (user) { stopLiveInvites(); cloudAttach(user); listenLiveInvites(); }
      else { stopLiveInvites(); cleanupLive(false); if (modalEl && modalEl.classList.contains('on')) openModal(authHTML()); }
    });
  } catch (e) {
    AUTH.ready = true;
    AUTH.error = authErrorText(e);
    console.error('[MHUI] Firebase init error', e);
    renderTop(); updateGate();
  }
}
function authErrorText(e) {
  const code = e && e.code || '';
  if (code.includes('unauthorized-domain')) return 'โดเมนของเกมยังไม่ได้เพิ่มใน Firebase Authorized domains';
  if (code.includes('network')) return 'เชื่อมต่ออินเทอร์เน็ตไม่ได้';
  if (code.includes('popup')) return 'การเข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่';
  return (e && e.message) ? String(e.message).slice(0, 180) : 'เกิดข้อผิดพลาดในการเชื่อมต่อ Firebase';
}
/* เบราว์เซอร์ในแอปแชต (Messenger/LINE/Instagram ฯลฯ) — Google ไม่อนุญาตให้ล็อกอินในนั้น */
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|TikTok|Snapchat|; wv\)/i.test(navigator.userAgent || '');
async function googleLogin() {
  if (IN_APP_BROWSER) { AUTH.error = 'ล็อกอิน Google ไม่ได้ในเบราว์เซอร์ของแอปแชต — กดเมนู ⋯ แล้วเลือก "เปิดในเบราว์เซอร์" (Chrome/Safari) แล้วลองใหม่'; updateGate(); return; }
  if (!firebaseConfigured() || !AUTH.auth) return toast('ยังไม่ได้ตั้งค่า Firebase — ดู FIREBASE_SETUP.txt');
  try {
    const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try { await signInWithPopup(AUTH.auth, provider); }          // popup ใช้ได้กับเกมที่โฮสต์บน GitHub Pages (redirect มักพังเมื่อโดเมนต่างจาก authDomain)
    catch (e) {
      const c = (e && e.code) || '';
      if (c.includes('popup-blocked') || c.includes('operation-not-supported')) await signInWithRedirect(AUTH.auth, provider);
      else if (!c.includes('popup-closed') && !c.includes('cancelled')) throw e;
    }
  } catch (e) { AUTH.error = authErrorText(e); updateGate(); openModal(authHTML()); }
}
async function googleLogout() {
  if (!AUTH.auth) return;
  try {
    const { signOut } = await import('https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js');
    await signOut(AUTH.auth);
    toast('ออกจากระบบแล้ว');
  } catch (e) { AUTH.error = authErrorText(e); openModal(authHTML()); }
}
/* ---- LOGIN GATE: ต้องล็อกอิน Google และโหลดข้อมูลจากคลาวด์ก่อนเข้าเกม ---- */
function buildGate() {
  const g = document.createElement('div'); g.id = 'mx-gate';
  g.innerHTML = '<div class="mx-gate-box"><div class="mx-gate-logo">⚔</div><h1>MH Card Game</h1><p id="mx-gate-msg"></p><div id="mx-gate-body"></div></div>';
  document.body.appendChild(g);
  g.addEventListener('click', e => {
    const b = e.target.closest('[data-gate]'); if (!b) return;
    playUiSfx('menu');
    if (b.dataset.gate === 'login') googleLogin();
    else if (b.dataset.gate === 'retry') {
      AUTH.error = ''; AUTH.syncErr = ''; updateGate();
      if (AUTH.user) cloudAttach(AUTH.user); else location.reload();
    } else if (b.dataset.gate === 'logout') googleLogout();
  });
  updateGate();
}
function updateGate() {
  const g = document.getElementById('mx-gate'); if (!g) return;
  if (!firebaseConfigured() || (AUTH.user && AUTH.synced)) { g.style.display = 'none'; return; }   // ยังไม่ตั้งค่า Firebase = ไม่ล็อกเกม
  g.style.display = 'flex';
  const msg = document.getElementById('mx-gate-msg'), body = document.getElementById('mx-gate-body');
  const err = t => `<p class="mx-gate-err">${esc(t)}</p>`;
  const warn = IN_APP_BROWSER ? '<div class="mx-auth-warn">⚠ ตอนนี้เปิดเกมในเบราว์เซอร์ของแอปแชต ล็อกอิน Google ไม่ได้<br>กดเมนู ⋯ มุมบน แล้วเลือก <b>เปิดในเบราว์เซอร์</b> (Chrome/Safari)</div>' : '';
  if (!AUTH.ready) { msg.textContent = 'กำลังตรวจสอบบัญชี…'; body.innerHTML = ''; }
  else if (!AUTH.auth) { msg.textContent = 'เชื่อมต่อระบบบัญชีไม่ได้'; body.innerHTML = err(AUTH.error || 'ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่') + '<button class="mx-btn" data-gate="retry">🔄 ลองใหม่</button>'; }
  else if (AUTH.user) {
    if (AUTH.syncErr) { msg.textContent = 'โหลดข้อมูลจากคลาวด์ไม่สำเร็จ'; body.innerHTML = err(AUTH.syncErr) + '<button class="mx-btn" data-gate="retry">🔄 ลองใหม่</button><button class="mx-btn alt" data-gate="logout">ออกจากระบบ</button>'; }
    else { msg.textContent = 'กำลังโหลดข้อมูลของคุณ…'; body.innerHTML = ''; }
  } else {
    msg.textContent = 'เข้าสู่ระบบด้วย Google เพื่อเริ่มเล่น · เซฟข้อมูลบนคลาวด์ย้ายเครื่องได้';
    body.innerHTML = warn + '<button class="mx-btn mx-google" data-gate="login">🌐 เข้าสู่ระบบด้วย Google</button>' + (AUTH.error ? err(AUTH.error) : '');
  }
}

/* ---- CLOUD SAVE (Firestore: players/{uid}) ---- */
let cloudTimer = null;
function cloudPush(now) {
  if (!AUTH.synced || !AUTH.user || !AUTH.fs) return;
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(cloudWrite, now ? 0 : 2500);
}
async function cloudWrite() {
  if (!AUTH.synced || !AUTH.user || !AUTH.fs) return false;
  try {
    await AUTH.fs.setDoc(AUTH.fs.doc(AUTH.db, 'players', AUTH.user.uid),
      { save: JSON.stringify(S), name: AUTH.user.displayName || '', updatedAt: AUTH.fs.serverTimestamp() });
    AUTH.lastSync = Date.now(); AUTH.syncErr = '';
    profileWrite();   // โปรไฟล์สาธารณะสำหรับระบบเพื่อน (แยก ไม่กระทบการเซฟหลัก)
    return true;
  } catch (e) { AUTH.syncErr = authErrorText(e); console.warn('[MHUI] cloud save failed', e); return false; }
}
async function profileWrite() {
  if (!AUTH.user || !AUTH.fs || !S.code) return;
  try {
    await AUTH.fs.setDoc(AUTH.fs.doc(AUTH.db, 'profiles', AUTH.user.uid),
      { name: String(S.name || 'นักล่า').slice(0, 16), avatar: profileAvatar(S.avatar), code: S.code, deck: validateDeck(S.deck).ok ? S.deck.slice(0, 60) : [], showcase: S.showcase || '', updatedAt: AUTH.fs.serverTimestamp() });
    AUTH.profErr = '';
  } catch (e) { AUTH.profErr = (e && e.code) || 'error'; console.warn('[MHUI] profile write failed', e); }
}
async function cloudAttach(user) {
  if (!AUTH.fs || !AUTH.db) return;
  try {
    const snap = await AUTH.fs.getDoc(AUTH.fs.doc(AUTH.db, 'players', user.uid));
    let c = null;
    if (snap.exists()) { try { c = JSON.parse(snap.data().save); } catch (e) {} }
    try { const raw = localStorage.getItem(CONFIG.saveKey); if (raw && !localStorage.getItem(CONFIG.saveKey + '_backup')) localStorage.setItem(CONFIG.saveKey + '_backup', raw); } catch (e) {}   // กันเซฟเดิมในเครื่องหาย
    if (c && c.v === 1) { S = c; }                                   // มีเซฟบนคลาวด์ → ใช้เซฟนั้น
    else { S = defaultState(); S.deck = []; UI.gacha.banner = 'newbie'; }   // บัญชีใหม่ → เริ่มใหม่ (ตั๋วเริ่มต้น + ตู้ผู้เล่นใหม่ แจกครั้งเดียวต่อบัญชี)
    normalizeS();
    if (!S.code) { try { S.code = await genCode(); } catch (e) { S.code = randCode(); } save(); }
    AUTH.synced = true;
    await cloudWrite();
    toast(c ? '☁ โหลดข้อมูลจากคลาวด์แล้ว' : '🎉 สร้างไอดีใหม่แล้ว รับตั๋วสุ่มเริ่มต้น!');
    try { renderTop(); renderView(true); } catch (e) {}
    updateGate();
  } catch (e) {
    AUTH.syncErr = authErrorText(e); AUTH.synced = false; console.warn('[MHUI] cloud load failed', e);
    toast('โหลดข้อมูลจากคลาวด์ไม่สำเร็จ'); updateGate();
  }
  if (modalEl && modalEl.classList.contains('on')) openModal(authHTML());
}
/* อีเมลเต็มในหน้าจอ Android อาจถูกตรวจจับเป็นลิงก์ แล้วกดแล้วเด้งไป Gmail — แสดงแบบปิดบางส่วนแทน */
function maskEmail(e) {
  if (!e) return '';
  const i = String(e).indexOf('@'); if (i < 1) return '•••';
  return e.slice(0, Math.min(3, i)) + '•••@' + e.slice(i + 1, i + 2) + '•••';
}
function authHTML() {
  const u = AUTH.user;
  const configured = firebaseConfigured() && !!AUTH.auth;
  return `<div class="mx-mh"><h3>🔐 บัญชีผู้เล่น</h3><button class="mx-x" data-act="close">✕</button></div>
    ${u ? `<div class="mx-auth-profile">${profileAvatarHTML(S.avatar, 'mx-avatar mx-auth-avatar')}<div><b>${esc(S.name || u.displayName || 'ผู้เล่น')}</b><small>${esc(maskEmail(u.email))}</small><small>รหัสผู้เล่น: ${esc(u.uid)}</small></div></div>
      <p class="mx-dim-t">${AUTH.synced ? `☁ ข้อมูลเกมซิงก์กับคลาวด์แล้ว${AUTH.lastSync ? ' · ล่าสุด ' + new Date(AUTH.lastSync).toLocaleTimeString('th-TH') : ''} — เปลี่ยนเครื่องแล้วล็อกอินบัญชีเดิมได้เลย` : 'กำลังเชื่อมข้อมูลกับคลาวด์…'}</p>
      ${AUTH.syncErr ? `<p class="mx-auth-error">${esc(AUTH.syncErr)}</p>` : ''}
      <div class="mx-row"><button class="mx-btn alt" data-act="cloudsync">☁ ซิงก์ตอนนี้</button><button class="mx-btn red" data-act="logout">ออกจากระบบ</button></div>` :
      `<p class="mx-auth-intro">เข้าสู่ระบบด้วย Google เพื่อเซฟข้อมูลบนคลาวด์ (ย้ายเครื่องได้) และรับของไอดีใหม่: ตั๋วสุ่ม + ตู้ผู้เล่นใหม่ — ไอดีใหม่เริ่มต้นด้วยคลังการ์ดว่าง</p>
      ${IN_APP_BROWSER ? '<div class="mx-auth-warn">⚠ ตอนนี้เปิดเกมในเบราว์เซอร์ของแอปแชต ล็อกอิน Google ไม่ได้<br>กดเมนู ⋯ มุมบน แล้วเลือก <b>เปิดในเบราว์เซอร์</b> (Chrome/Safari)</div>' : ''}
      ${configured ? `<button class="mx-btn mx-google" data-act="login">🌐 เข้าสู่ระบบด้วย Google</button>` : `<div class="mx-auth-warn">ยังไม่ได้เชื่อม Firebase โปรเจกต์ของเกม<br>1. สร้างโปรเจกต์ Firebase และเพิ่ม Web App<br>2. เปิด Google ใน Authentication → Sign-in method<br>3. ใส่ค่า Firebase Config ในไฟล์ mh-ui.js ตามคู่มือ FIREBASE_SETUP.txt</div>`}
      ${AUTH.error ? `<p class="mx-auth-error">${esc(AUTH.error)}</p>` : ''}
      <p class="mx-dim-t">ต้องล็อกอินด้วย Google จึงจะเข้าเกมได้</p>`}`;
}

/* ข้อความในหน้าต่างกฎ — แก้คำได้ที่นี่ */
const DECK_RULE_TEXT = () => {
  const d = CONFIG.deck, cp = d.copies;
  return [
    ['📦 จำนวนการ์ด', `เด็คต้องมีการ์ด <b>${d.size} ใบพอดี</b> (ยูนิต + ไอเทม + สถานที่ รวมกัน)`],
    ['🔁 โควตาการ์ดซ้ำ', `ใบเดียวกันใส่ได้สูงสุด: Common ${cp.common} · Rare ${cp.rare} · Epic ${cp.epic} · ไอเทม ${cp.item} · สถานที่ ${cp.field} · Apex ${cp.apex} · Disaster ${cp.disaster}`],
    ['👑 ข้อจำกัด Apex', `ใส่ Apex รวมกันได้ไม่เกิน <b>${d.maxApex} ใบ</b> (ลงสนามที่ Cost 7)`],
    ['☄ ข้อจำกัด Disaster', `ใส่ Disaster ได้ไม่เกิน <b>${d.maxDisaster} ใบ</b> (Cost 10 — ลงได้เร็วสุดเทิร์น 8 และถูกบล็อกถ้าศัตรูมีคอมโบน้ำ)`],
    ['🃏 ต้องมีในคลัง', 'ใส่ได้เฉพาะการ์ดที่คุณมีในคลัง (ได้จากกาชา) และไม่เกินจำนวนที่ถือ'],
    ['⚠ เด็คไม่ครบ/ผิดกฎ', 'เข้าเกมไม่ได้ — ต้องจัดเด็คให้ครบและถูกกฎก่อนจึงจะกด "ออกล่า" ได้']
  ];
};
const HOWTO_TEXT = [
  ['🎯 เป้าหมาย', 'ลด HP ผู้เล่นฝ่ายตรงข้ามจาก 500 ให้เหลือ 0 ก่อนที่ HP ของคุณจะหมด'],
  ['🔄 ลำดับเทิร์น', 'เริ่มเทิร์น: จั่ว 1 ใบ → ได้ Cost ใหม่ = 2 + เลขเทิร์น (สูงสุด 10) → ได้ <b>3 AP</b> → ลงการ์ด / โจมตี / ย้ายตำแหน่ง → จบเทิร์น · เริ่มเกมมือ 4 ใบ ถือได้สูงสุด 8 ใบ · ผู้เล่นคนแรก <b>ห้ามโจมตีในเทิร์นแรกสุด</b>'],
  ['💰 Cost กับ AP', '<b>Cost</b> ใช้จ่ายค่าลงการ์ด (รีเซ็ตทุกเทิร์น · ถ้าศัตรูมีคอมโบน้ำ เพดาน Cost ลดลง 3) · <b>AP</b> ใช้ทำการกระทำ: โจมตี 1 AP (2 AP ถ้าติดน้ำแข็ง) · ย้ายตำแหน่ง 1 AP · จั่วการ์ดเพิ่ม 1 AP · ยูนิตหนึ่งตัวโจมตีหรือย้ายได้อย่างใดอย่างหนึ่งต่อเทิร์น · การ์ดลงสนามไม่เสีย AP'],
  ['🗺 สนาม', 'มี 5 ช่องต่อฝั่ง · แตะยูนิตของคุณแล้วแตะยูนิตศัตรูเพื่อโจมตี · ถ้าช่องตรงข้ามว่าง ยูนิตโจมตีผู้เล่นได้โดยตรง (1 AP)'],
  ['🌍 การ์ดสถานที่', 'มีได้ใบเดียวในสนาม วางใบใหม่ทับใบเก่าได้ ผลบัฟ/ดีบัฟมีผลกับยูนิต <b>ทั้งสองฝั่ง</b>'],
  ['🔗 คอมโบ', 'นับจาก "ชนิดการ์ดที่ไม่ซ้ำกัน" ในสนามฝั่งเรา (ลงตัวซ้ำได้ แต่ไม่นับเพิ่ม) — ดูรายละเอียดทั้งหมดในหน้า คอมโบ']
];
const STATUS_TEXT = [
  ['🔥', 'ไฟไหม้', 'เสีย HP ต้นเทิร์นของเจ้าของ 3 เทิร์น (ปกติ 15/เทิร์น)'],
  ['☠', 'พิษ', 'เสีย HP ต้นเทิร์นของเจ้าของ 3 เทิร์น (12 หรือ 22 ตามระดับคอมโบพิษ)'],
  ['🩸', 'เลือดไหล', 'เสีย HP ทุกครั้งที่ยูนิตนั้นใช้ AP (โจมตี/ย้าย) 3 ครั้ง (12 หรือ 25 ตามระดับคอมโบ)'],
  ['❄', 'น้ำแข็ง', 'การโจมตีของยูนิตนั้นต้องใช้ 2 AP'],
  ['⚡', 'สายฟ้า', 'ติดเครื่องหมายสายฟ้า ถ้าโดนตีซ้ำมีโอกาสสตั้น (20% หรือ 40%)'],
  ['💫', 'สตั้น', 'ยูนิตทำอะไรไม่ได้ (ข้ามการโจมตี) ในเทิร์นของเจ้าของถัดไป'],
  ['🔒', 'อัมพาต', 'ยูนิตที่อัมพาตจะไม่สามารถใช้งานพาสซีพได้'],
  ['💤', 'หลับ', 'ย้ายตำแหน่งหรือโจมตีไม่ได้ · ถูกโจมตีครั้งแรกรับดาเมจ +25% แล้วตื่นทันที'],
  ['∅', 'ถูกล้างธาตุ', 'ยูนิตไม่มีธาตุ จึงไม่นับในคอมโบและไม่ได้ผลบัฟตามธาตุ']
];
/* =====================================================================
   2. DATA ADAPTER — อ่านข้อมูลจากระบบเดิม (อ่านอย่างเดียว)
   ===================================================================== */
const g = n => { try { return window[n]; } catch (e) { return undefined; } };
const EL_NAME = Object.assign({ n: 'ไร้ธาตุ', f: 'ไฟ', w: 'น้ำ', t: 'สายฟ้า', i: 'น้ำแข็ง', p: 'พิษ', d: 'มังกร', z: 'อัมพาต', s: 'หลับ', b: 'เลือดไหล', x: 'ระเบิด' }, g('EN') || {});
const EL_ICON = Object.assign({ n: '◇', f: '🔥', w: '💧', t: '⚡', i: '❄', p: '☠', d: '🐉', z: '🔒', s: '💤', b: '🩸', x: '💥' }, g('EI') || {});
const RACE_NAME = Object.assign({ Hb: 'Herbivore', Nep: 'Neopteron', Fis: 'Fish', Amp: 'Amphibian' }, g('RN') || {});
const RACE_ICON = { ED: '🐲', FlW: '🪽', Lev: '🌊', FgW: '🦖', BrW: '🦕', FgB: '🐺', Bird: '🦅' };
const RARITY = ['common', 'rare', 'epic', 'apex', 'disaster'];
const RAR_LABEL = { common: 'Common', rare: 'Rare', epic: 'Epic', apex: 'Apex', disaster: 'Disaster', item: 'ไอเทม', field: 'สถานที่' };
const RAR_COLOR = { common: '#8a8a7a', rare: '#4f8fd0', epic: '#a05bd0', apex: '#e8b03a', disaster: '#d0452f', item: '#4f8fd0', field: '#3f9a5c' };

/* กลุ่มการ์ดสำหรับกฎเด็ค/ตัวกรอง: ยูนิต = ตามความหายาก · ไอเทม/สถานที่ = ของตัวเอง */
const groupOf = c => c.k === 'i' ? 'item' : c.k === 'f' ? 'field' : c.r;
/* ระดับสำหรับกาชา: ไอเทม = common · สถานที่ = rare */
const tierOf = c => c.k === 'i' ? 'common' : c.k === 'f' ? 'rare' : c.r;
const ALL_KEYS = Object.keys(CARDS).filter(k => !CONFIG.isHidden(CARDS[k]) && ['m', 'i', 'f'].indexOf(CARDS[k].k) >= 0);
const UNIT_KEYS = ALL_KEYS.filter(k => CARDS[k].k === 'm');
const byCostName = (a, b) => (CARDS[a].cost - CARDS[b].cost) || CARDS[a].n.localeCompare(CARDS[b].n);
const copyLimit = key => CONFIG.deck.copies[groupOf(CARDS[key])] || 3;
const elsOf = c => c.el && c.el.length ? c.el : (c.k === 'm' ? ['n'] : []);

/* =====================================================================
   3. HELPERS
   ===================================================================== */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* =====================================================================
   4. STATE (บันทึกลง localStorage)
   ===================================================================== */
let S = null;
function defaultState() {
  const owned = {};   // ไอดีใหม่ไม่มีการ์ดเลย — ต้องสุ่มกาชา/ซื้อร้านค้าก่อนจึงจะจัดเด็คได้
  return { v: 1, name: CONFIG.start.name, avatar: 1, gold: CONFIG.start.gold, gems: CONFIG.start.gems, tickets: CONFIG.start.tickets,
           owned, deck: [], pity: 0, pulls: 0, showcase: null, newbie: { pity: 0, done: false }, friends: [], code: '' };
}
function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(CONFIG.saveKey) || 'null'); } catch (e) {}
  S = s && s.v === 1 ? s : defaultState();
  normalizeS();
}
function normalizeS() {
  S.owned = S.owned || {}; S.friends = Array.isArray(S.friends) ? S.friends : []; S.code = S.code || ''; S.avatar = profileAvatar(S.avatar);
  S.deck = (S.deck || []).filter(k => CARDS[k] && ALL_KEYS.indexOf(k) >= 0 && S.owned[k]);
  Object.keys(S.owned || {}).forEach(k => { if (ALL_KEYS.indexOf(k) < 0) delete S.owned[k]; });
  if (S.newbie && !S.newbie.done) UI.gacha.banner = 'newbie';
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  ensureDaily();
  save();
}
function save() { try { localStorage.setItem(CONFIG.saveKey, JSON.stringify(S)); } catch (e) {} cloudPush(); }

/* ---- DAILY LOGIN & MISSIONS ---- */
const DAILY_MISSIONS = [
  { id: 'battle2', title: 'ออกล่าให้สำเร็จ 2 ครั้ง', desc: 'เล่นจบการต่อสู้ 2 เกม (ไม่รวมการยอมแพ้)', goal: 2, reward: 2, stat: 'battles' },
  { id: 'win1', title: 'คว้าชัยชนะ 1 ครั้ง', desc: 'ชนะการต่อสู้ในโหมดใดก็ได้', goal: 1, reward: 2, stat: 'wins' },
  { id: 'hard1', title: 'พิชิตระดับยาก', desc: 'เอาชนะ AI ในระดับยาก', goal: 1, reward: 3, stat: 'hardWins' },
  { id: 'friend1', title: 'ลงสนามกับเพื่อน', desc: 'เล่น PvP สดกับเพื่อนให้จบ 1 เกม', goal: 1, reward: 2, stat: 'friendBattles' },
  { id: 'friendWin1', title: 'ผู้ชนะในสนามมิตรภาพ', desc: 'ชนะการต่อสู้ PvP สดกับเพื่อน 1 ครั้ง', goal: 1, reward: 3, stat: 'friendWins' },
  { id: 'units5', title: 'เรียกกำลังเสริม', desc: 'ลงการ์ดยูนิตทั้งหมด 5 ใบ', goal: 5, reward: 2, stat: 'unitsPlayed' },
  { id: 'items3', title: 'ใช้เครื่องมือนักล่า', desc: 'ใช้การ์ดไอเทม 3 ใบ', goal: 3, reward: 2, stat: 'itemsUsed' },
  { id: 'attacks5', title: 'บุกโจมตี', desc: 'โจมตีด้วยยูนิตทั้งหมด 5 ครั้ง', goal: 5, reward: 2, stat: 'attacks' }
];
function localDayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function ensureDaily() {
  const today = localDayKey();
  if (!S.daily || S.daily.date !== today) {
    S.daily = { date: today, loginClaimed: false, battles: 0, wins: 0, hardWins: 0, friendBattles: 0, friendWins: 0, unitsPlayed: 0, itemsUsed: 0, attacks: 0, friendRewarded: 0, claimed: {} };
    S.tickets = (S.tickets || 0) + 1; // daily login reward
    S.daily.loginClaimed = true;
    save();
  } else {
    S.daily.battles = S.daily.battles || 0;
    S.daily.wins = S.daily.wins || 0;
    S.daily.hardWins = S.daily.hardWins || 0;
    S.daily.friendBattles = S.daily.friendBattles || 0;
    S.daily.friendWins = S.daily.friendWins || 0;
    S.daily.unitsPlayed = S.daily.unitsPlayed || 0;
    S.daily.itemsUsed = S.daily.itemsUsed || 0;
    S.daily.attacks = S.daily.attacks || 0;
    S.daily.friendRewarded = S.daily.friendRewarded || 0;
    S.daily.claimed = S.daily.claimed || {};
  }
}
function bumpDaily(stat, amount = 1) {
  ensureDaily();
  S.daily[stat] = (S.daily[stat] || 0) + amount;
  save();
  if (UI.page === 'daily') renderView(true);
}
function recordDailyBattle(result, g) {
  ensureDaily();
  if (result === 'surrender') return;
  S.daily.battles++;
  if (g && g._mxLivePvP) {
    S.daily.friendBattles++;
    if (result === 'win') S.daily.friendWins++;
  }
  if (result === 'win') {
    S.daily.wins++;
    if (g && g._mxLv === 'hard') S.daily.hardWins++;
  }
  save();
  if (UI.page === 'daily') renderView(true);
}
function dailyHTML() {
  ensureDaily();
  const d = S.daily;
  const rows = DAILY_MISSIONS.map(m => {
    const n = Math.min(d[m.stat] || 0, m.goal), done = n >= m.goal, claimed = !!d.claimed[m.id];
    return `<div class="mx-daily-item"><div class="mx-daily-top"><b>${done ? '✅' : '🎯'} ${m.title}</b><strong>🎫 ${m.reward}</strong></div><p>${m.desc}</p><div class="mx-bar"><i style="width:${n/m.goal*100}%"></i></div><div class="mx-daily-foot"><small>${n}/${m.goal} ${claimed ? '· รับรางวัลแล้ว' : ''}</small><button class="mx-btn ${done && !claimed ? '' : 'alt'}" data-act="claimdaily" data-id="${m.id}" ${!done || claimed ? 'disabled' : ''}>${claimed ? 'รับแล้ว' : 'รับตั๋ว'}</button></div></div>`;
  }).join('');
  return `<div class="mx-page-h"><h2>🎁 ล็อกอิน & ภารกิจรายวัน</h2></div>
    <section class="mx-panel"><h3>🌅 รางวัลล็อกอินประจำวัน</h3><div class="mx-daily-login"><span>🎫</span><div><b>รับตั๋วสุ่ม 1 ใบแล้ววันนี้</b><small>กลับมาอีกครั้งหลังเปลี่ยนวันเพื่อรับรางวัลใหม่</small></div><strong>✔ รับแล้ว</strong></div></section>
    <section class="mx-panel"><h3>📜 ภารกิจรายวัน</h3><p class="mx-dim-t">ภารกิจและความคืบหน้าจะรีเซ็ตทุกวันตามวันที่ในเครื่อง</p>${rows}</section>`;
}
function claimDaily(id) {
  ensureDaily();
  const m = DAILY_MISSIONS.find(x => x.id === id);
  if (!m || S.daily.claimed[id] || (S.daily[m.stat] || 0) < m.goal) return toast('ยังทำภารกิจไม่สำเร็จ');
  S.daily.claimed[id] = true; S.tickets += m.reward; save(); renderTop(); renderView(true); toast(`ได้รับตั๋วสุ่ม ${m.reward} ใบแล้ว!`);
}
function bestOwnedUnit() {
  const o = UNIT_KEYS.filter(k => S.owned[k]);
  o.sort((a, b) => RARITY.indexOf(CARDS[b].r) - RARITY.indexOf(CARDS[a].r) || CARDS[b].cost - CARDS[a].cost);
  return o[0] || UNIT_KEYS[0];
}

/* =====================================================================
   5. DECK LOGIC
   ===================================================================== */
const deckCounts = () => { const m = {}; S.deck.forEach(k => { m[k] = (m[k] || 0) + 1; }); return m; };
const deckGroupCount = grp => S.deck.filter(k => groupOf(CARDS[k]) === grp).length;
function whyCannotAdd(key) {
  const c = CARDS[key], cnt = deckCounts()[key] || 0, grp = groupOf(c), d = CONFIG.deck;
  if (S.deck.length >= d.size) return `เด็คเต็มแล้ว (${d.size} ใบ)`;
  if (cnt >= (S.owned[key] || 0)) return 'คุณมีการ์ดใบนี้ไม่พอ';
  if (cnt >= copyLimit(key)) return `ใส่ใบนี้ได้ไม่เกิน ${copyLimit(key)} ใบ`;
  if (grp === 'apex' && deckGroupCount('apex') >= d.maxApex) return `ใส่ Apex ได้ไม่เกิน ${d.maxApex} ใบ`;
  if (grp === 'disaster' && deckGroupCount('disaster') >= d.maxDisaster) return `ใส่ Disaster ได้ไม่เกิน ${d.maxDisaster} ใบ`;
  return '';
}
function validateDeck(deck) {
  const d = CONFIG.deck, errs = [], cnt = {};
  deck.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; });
  if (deck.length !== d.size) errs.push(`ต้องมี ${d.size} ใบ (ตอนนี้ ${deck.length})`);
  Object.keys(cnt).forEach(k => {
    if (!CARDS[k]) errs.push('มีการ์ดที่ไม่รู้จัก');
    else if (cnt[k] > copyLimit(k)) errs.push(`${CARDS[k].n} เกินโควตา ${copyLimit(k)}`);
    else if (cnt[k] > (S.owned[k] || 0)) errs.push(`${CARDS[k].n} ไม่มีในคลังพอ`);
  });
  const n = grp => deck.filter(k => CARDS[k] && groupOf(CARDS[k]) === grp).length;
  if (n('apex') > d.maxApex) errs.push(`Apex เกิน ${d.maxApex} ใบ`);
  if (n('disaster') > d.maxDisaster) errs.push(`Disaster เกิน ${d.maxDisaster} ใบ`);
  return { ok: !errs.length, errs };
}
function autoFill() {
  const d = CONFIG.deck, target = { m: Math.round(d.size * .65), i: Math.round(d.size * .25), f: Math.round(d.size * .1) };
  S.deck = [];
  const owned = ALL_KEYS.filter(k => S.owned[k]);
  ['m', 'i', 'f'].forEach(kind => {
    shuf(owned.filter(k => CARDS[k].k === kind)).forEach(k => {
      let guard = 0;
      while (S.deck.filter(x => CARDS[x].k === kind).length < target[kind] && !whyCannotAdd(k) && guard++ < 6) {
        S.deck.push(k);
        if (S.deck.filter(x => x === k).length >= 2 && Math.random() < .5) break;
      }
    });
  });
  shuf(owned).forEach(k => { while (S.deck.length < d.size && !whyCannotAdd(k)) S.deck.push(k); });
  S.deck.sort(byCostName);
}

/* =====================================================================
   6. GACHA LOGIC
   ===================================================================== */
const POOL = {}; RARITY.forEach(r => { POOL[r] = ALL_KEYS.filter(k => tierOf(CARDS[k]) === r); });
/* ---- ตู้สุ่ม ----
   'all' = ตู้ปกติ: การ์ดทุกใบ (ยูนิต+ไอเทม+สถานที่) ไม่มีไฮไลต์ · เป็นตู้เดียวที่ออกยูนิตหลายธาตุ (2 ธาตุขึ้นไป)
   'f','t','w','i','d' = ตู้ธาตุ: ยูนิตธาตุของตู้ออกทุกระดับ · ยูนิตธาตุอื่น/ไอเทม/สถานที่ ออกได้ถึง Epic ลงไป
   ธาตุที่ไม่มีตู้ (ไร้ธาตุ/พิษ/อัมพาต/หลับ/เลือดไหล/ระเบิด) ถูกรวมเข้าทุกตู้ธาตุ ออกได้ทุกระดับ */
const BANNER_ELS = CONFIG.gacha.banners.filter(e => UNIT_KEYS.some(k => elsOf(CARDS[k]).length === 1 && elsOf(CARDS[k])[0] === e));
const isMultiEl = c => c.k === 'm' && elsOf(c).length >= 2;
function bannerKeys(b) {
  if (b === 'all' || b === 'newbie') return ALL_KEYS;
  const maxI = RARITY.indexOf(CONFIG.gacha.lowTierMax);
  return ALL_KEYS.filter(k => {
    const c = CARDS[k];
    if (c.k !== 'm') return true;                              // ไอเทม/สถานที่ (ระดับ Common/Rare)
    const e = elsOf(c);
    if (e.length >= 2) return false;                           // หลายธาตุ → ตู้ปกติเท่านั้น
    if (e[0] === b) return true;                               // ธาตุของตู้ → ทุกระดับ
    if (BANNER_ELS.indexOf(e[0]) < 0) return true;             // ธาตุที่ไม่มีตู้ → รวมเข้าทุกตู้ ทุกระดับ
    return RARITY.indexOf(tierOf(c)) <= maxI;                  // ธาตุอื่นที่มีตู้ → ถึง Epic ลงไปเท่านั้น
  });
}
const featOf = (b, P) => (b === 'all' || b === 'newbie') ? [] : CONFIG.gacha.featured.filter(k => CARDS[k] && bannerKeys(b).indexOf(k) >= 0);
function poolOf(b) { const ks = bannerKeys(b), o = {}; RARITY.forEach(r => { o[r] = ks.filter(k => tierOf(CARDS[k]) === r); }); return o; }
const bannerName = b => b === 'newbie' ? '🌱 ตู้ผู้เล่นใหม่' : b === 'all' ? 'ตู้ปกติ' : `ตู้ ${EL_ICON[b] || ''} ${EL_NAME[b] || b}`;
function rollTier(P) {
  const R = CONFIG.gacha.rates, av = RARITY.filter(r => P[r].length), sum = av.reduce((a, r) => a + (R[r] || 0), 0);
  let x = Math.random() * sum, acc = 0;
  for (const r of av) { acc += R[r] || 0; if (x < acc) return r; }
  return av[0] || 'common';
}
function pullOne(forceMin, banner) {
  const G = CONFIG.gacha, P = poolOf(banner || 'all');
  const nb = banner === 'newbie' && S.newbie && !S.newbie.done;        // ตู้ผู้เล่นใหม่: นับการันตีแยก
  /* ตู้ผู้เล่นใหม่: สุ่มปกติไม่มี Apex/Disaster เลย — Apex ออกเฉพาะตอนการันตีครั้งที่ N · ตู้อื่น: การันตี Disaster อย่างเดียว */
  const PR = nb ? Object.assign({}, P, { apex: [], disaster: [] }) : P;
  let tier = rollTier(PR);
  const hi = (nb ? ['apex'] : ['disaster']).filter(r => P[r].length);
  const pc = nb ? S.newbie.pity : S.pity, atP = nb ? CONFIG.newbie.pity : G.pity.at;
  if (hi.length && pc + 1 >= atP) {
    const w = hi.map(r => G.rates[r] || 0), s = w.reduce((a, b) => a + b, 0); let x = Math.random() * s;
    tier = hi[0]; for (let i = 0; i < hi.length; i++) { if (x < w[i]) { tier = hi[i]; break; } x -= w[i]; }
  }
  if (forceMin && RARITY.indexOf(tier) < RARITY.indexOf(forceMin)) tier = forceMin;
  if (!P[tier].length) {                       // ระดับนี้ไม่มีการ์ดในตู้นี้ → หาระดับที่ใกล้ที่สุด (ถ้าบังคับขั้นต่ำให้หาขึ้นก่อน)
    const i0 = RARITY.indexOf(tier), dn = [], up = [];
    for (let i = i0 - 1; i >= 0; i--) dn.push(RARITY[i]);
    for (let i = i0 + 1; i < RARITY.length; i++) up.push(RARITY[i]);
    tier = (forceMin ? up.concat(dn) : dn.concat(up)).find(r => P[r].length) || 'common';
  }
  let key = pick(P[tier]);
  const feat = featOf(banner || 'all').filter(k => P[tier].indexOf(k) >= 0);   // ตู้ปกติไม่มีไฮไลต์
  if (feat.length && Math.random() < G.featuredBoost) key = pick(feat);
  const np = (nb ? (tier === 'apex' || tier === 'disaster') : tier === 'disaster') ? 0 : pc + 1;   // ตู้ปกติ: รีเซ็ตเฉพาะเมื่อได้ Disaster (Apex ไม่รีเซ็ต)
  S.pulls++;
  if (nb) { S.newbie.pity = np; if (np === 0) S.newbie.done = true; } else S.pity = np;
  const had = S.owned[key] || 0, over = had >= copyLimit(key);
  let gold = 0;
  if (over) { gold = G.dupeGold[tier] || 10; S.gold += gold; } else S.owned[key] = had + 1;
  return { key, tier, isNew: !had, gold };
}
function doPull(n) {
  const cost = n === 10 ? CONFIG.gacha.cost.ten : CONFIG.gacha.cost.one;
  if (S.tickets >= cost.ticket) S.tickets -= cost.ticket;
  else if (S.gems >= cost.gems) S.gems -= cost.gems;
  else return toast('ตั๋วหรือเพชรไม่พอ');
  const res = [];
  if (UI.gacha.banner === 'newbie' && !(S.newbie && !S.newbie.done)) UI.gacha.banner = 'all';
  const bn = UI.gacha.banner; let snap = null;
  for (let i = 0; i < n; i++) { snap = { p: S.pity, n: S.newbie ? Object.assign({}, S.newbie) : null }; res.push(pullOne(null, bn)); }
  if (n === 10 && RARITY.indexOf(CONFIG.gacha.tenGuarantee) > 0 && !res.some(r => RARITY.indexOf(r.tier) >= RARITY.indexOf(CONFIG.gacha.tenGuarantee))) {
    // อัปเกรดใบสุดท้าย (คืนค่าที่ pullOne ใบสุดท้ายทำไว้ แล้วสุ่มใหม่แบบบังคับระดับต่ำสุด)
    const last = res.pop();
    if (last.gold) S.gold -= last.gold; else S.owned[last.key]--;
    S.pulls--; S.pity = snap.p; if (snap.n) S.newbie = snap.n;
    res.push(pullOne(CONFIG.gacha.tenGuarantee, bn));
  }
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  save(); renderTop(); renderView();
  openModal(gachaResultHTML(res), 'mx-gres');
  playUiSfx('reveal', res);
}

/* =====================================================================
   7. VIEW STATE + HTML BUILDERS
   ===================================================================== */
const UI = { gacha: { banner: 'all' }, page: 'lobby', deck: { type: 'all', rar: 'all', el: 'all', cost: 'all' }, col: { rar: 'all' }, combo: {}, rulesTab: 0 };

/* ---- การ์ด: ใช้ markup/คลาสเดียวกับมือผู้เล่นในเกม เพื่อให้ได้ภาพการ์ดเดิม ---- */
function cardHTML(key) {
  const c = CARDS[key], art = !!c.art;
  return `<div class="card ${art ? 'art art-' + key + ' ' : ''}${c.r}" data-k="${key}">` +
    `<span class="c">${c.cost}</span>` +
    (art && c.k === 'm' ? `<span class="pl">\u2694${c.atk}</span><span class="pr">\u2665${c.hp}</span>` : '') +
    `<div class="n">${esc(c.n)}</div>` +
    (c.k === 'm' ? `<div class="s"><span class="a">\u2694${c.atk}</span><span class="h">\u2665${c.hp}</span></div>` : `<div class="m">${c.k === 'f' ? 'สถานที่' : 'ไอเทม'}</div>`) +
    `</div>`;
}
function tileHTML(key, o) {
  o = o || {};
  const badge = o.count != null ? `<i class="mx-cnt">×${o.count}</i>` : '';
  const sub = o.sub ? `<i class="mx-sub">${o.sub}</i>` : '';
  const nw = o.isNew ? '<i class="mx-new">NEW</i>' : '';
  return `<div class="mx-tile ${o.locked ? 'mx-lock' : ''} ${o.dim ? 'mx-dim' : ''}" data-act="inspect" data-k="${key}">${cardHTML(key)}${badge}${nw}${sub}${o.locked ? '<b class="mx-q">?</b>' : ''}</div>`;
}
const chipHTML = (txt, color) => `<span class="mx-chip" style="--cc:${color || '#c9a24b'}">${txt}</span>`;
const elChips = c => elsOf(c).map(e => chipHTML(`${EL_ICON[e] || ''} ${EL_NAME[e] || e}`, '#7a6226')).join('');

/* ---- 1) LOBBY ---- */
function lobbyHTML() {
  const k = S.showcase, c = CARDS[k], v = validateDeck(S.deck), has = !!S.owned[k];
  const rc = RAR_COLOR[groupOf(c)];
  return `<div class="mx-lobby">
    ${has ? `<div class="mx-show" style="--rc:${rc}">
      <div class="mx-show-glow"></div>
      <div class="mx-show-card" data-act="inspect" data-k="${k}">${cardHTML(k)}</div>
      <div class="mx-show-name">${esc(c.n)}</div>
      <div class="mx-show-sub">${chipHTML(RAR_LABEL[groupOf(c)], rc)}${c.ty ? chipHTML(esc(RACE_NAME[c.ty] || c.ty), '#4a5a3a') : ''}</div>
      <button class="mx-link" data-act="pickShow">🔄 เปลี่ยนมอนสเตอร์ตั้งโชว์</button>
    </div>` : `<div class="mx-show">
      <div class="mx-empty-card">?</div>
      <div class="mx-show-name">ยังไม่มีมอนสเตอร์</div>
      <div class="mx-show-sub"><small>ไอดีใหม่ยังไม่มีการ์ดในคลัง — สุ่มกาชาเพื่อรับการ์ดใบแรก</small></div>
      <button class="mx-link" data-act="nav" data-p="gacha">✨ ไปสุ่มกาชา ›</button>
    </div>`}
    <div class="mx-battle-wrap">
      <button class="mx-battle ${v.ok ? '' : 'locked'}" data-act="battle"><span>⚔</span> ออกล่า / ต่อสู้</button>
      <div class="mx-deckline ${v.ok ? 'ok' : 'warn'}">${v.ok ? `✔ เด็คพร้อม (${S.deck.length}/${CONFIG.deck.size})` : (Object.keys(S.owned).length ? `⚠ ต้องจัดเด็คให้ครบ ${CONFIG.deck.size} ใบและถูกกฎก่อน จึงจะเข้าเกมได้` : '⚠ ยังไม่มีการ์ดในคลัง — สุ่มกาชาก่อน แล้วจึงจัดเด็คเข้าเกม')}
        <button class="mx-link" data-act="nav" data-p="deck">จัดเด็ค ›</button></div>
    </div>
    <div class="mx-tiles">
      <button class="mx-navtile mx-daily-tile" data-act="nav" data-p="daily"><b>🎁</b>ล็อกอิน & ภารกิจรายวัน</button>
      ${[['deck', '🃏', 'จัดเด็ค'], ['gacha', '✨', 'สุ่มกาชา'], ['shop', '🛒', 'ร้านค้า'], ['collection', '📖', 'คลังมอนสเตอร์'], ['combos', '🔗', 'คอมโบ']].map(t => `<button class="mx-navtile" data-act="nav" data-p="${t[0]}"><b>${t[1]}</b>${t[2]}</button>`).join('')}
    </div>
  </div>`;
}

/* ---- 2) DECK BUILDER ---- */
function deckHTML() {
  const d = CONFIG.deck, cnt = deckCounts(), v = validateDeck(S.deck), n = S.deck.length;
  const avg = n ? (S.deck.reduce((a, k) => a + CARDS[k].cost, 0) / n).toFixed(1) : '0.0';
  const comp = { m: 0, i: 0, f: 0 }; S.deck.forEach(k => comp[CARDS[k].k]++);
  const uniq = Object.keys(cnt).sort(byCostName);
  const F = UI.deck;
  let pool = ALL_KEYS.filter(k => S.owned[k]);
  if (F.type !== 'all') pool = pool.filter(k => CARDS[k].k === F.type);
  if (F.rar !== 'all') pool = pool.filter(k => groupOf(CARDS[k]) === F.rar);
  if (F.el !== 'all') pool = pool.filter(k => elsOf(CARDS[k]).indexOf(F.el) >= 0);
  if (F.cost !== 'all') pool = pool.filter(k => F.cost === '7' ? CARDS[k].cost >= 7 : CARDS[k].cost === +F.cost);
  pool.sort(byCostName);
  const seg = (name, val, label) => `<button class="mx-seg ${F[name] === val ? 'on' : ''}" data-act="filter" data-f="${name}" data-v="${val}">${label}</button>`;
  return `<div class="mx-page-h"><h2>🃏 จัดเด็ค</h2>
      <div class="mx-h-btns"><button class="mx-mini" data-act="rules" data-t="0">📜 กฎการจัดเด็ค</button><button class="mx-mini" data-act="nav" data-p="combos">🔗 คอมโบ</button></div></div>
    <section class="mx-panel">
      <div class="mx-deckstat"><div><b class="${v.ok ? 'okc' : n > d.size ? 'badc' : ''}">${n}/${d.size}</b><small>การ์ดในเด็ค</small></div>
        <div><b>${avg}</b><small>Cost เฉลี่ย</small></div>
        <div><b>${comp.m}<i>/${comp.i}/${comp.f}</i></b><small>ยูนิต/ไอเทม/สถานที่</small></div></div>
      <div class="mx-bar"><i style="width:${Math.min(100, n / d.size * 100)}%"></i></div>
      ${v.ok ? '' : `<div class="mx-warn">${esc(v.errs.slice(0, 3).join(' · '))}</div>`}
      <div class="mx-grid mx-grid-s">${uniq.length ? uniq.map(k => tileHTML(k, { count: cnt[k] })).join('') : '<div class="mx-empty">ยังไม่มีการ์ดในเด็ค — แตะการ์ดด้านล่างเพื่อเพิ่ม</div>'}</div>
      <div class="mx-row"><button class="mx-btn alt" data-act="autofill">🎲 เติมอัตโนมัติ</button><button class="mx-btn red" data-act="cleardeck">🗑 ล้างเด็ค</button></div>
    </section>
    <section class="mx-panel">
      <h3>คลังการ์ดที่มี <small>(${pool.length} ใบ)</small></h3>
      <div class="mx-seggrp">${seg('type', 'all', 'ทั้งหมด')}${seg('type', 'm', 'ยูนิต')}${seg('type', 'i', 'ไอเทม')}${seg('type', 'f', 'สถานที่')}</div>
      <div class="mx-seggrp">${seg('rar', 'all', 'ทุกระดับ')}${RARITY.map(r => seg('rar', r, RAR_LABEL[r])).join('')}</div>
      <div class="mx-seggrp">${seg('el', 'all', 'ทุกธาตุ')}${['n', 'f', 'w', 't', 'i', 'p', 'd', 'z', 's', 'b', 'x'].map(e => seg('el', e, `${EL_ICON[e]}`)).join('')}</div>
      <div class="mx-seggrp">${seg('cost', 'all', 'ทุก Cost')}${['0', '1', '2', '3', '4', '5', '6', '7'].map(c => seg('cost', c, c === '7' ? '7+' : c)).join('')}</div>
      <div class="mx-grid">${pool.length ? pool.map(k => tileHTML(k, { sub: `${cnt[k] || 0}/${Math.min(S.owned[k], copyLimit(k))}`, dim: !!whyCannotAdd(k) && !cnt[k] })).join('') : '<div class="mx-empty">ไม่พบการ์ดตามตัวกรอง</div>'}</div>
    </section>`;
}

/* ---- 3) GACHA ---- */
function gachaHTML() {
  if (UI.gacha.banner === 'newbie' && !(S.newbie && !S.newbie.done)) UI.gacha.banner = 'all';
  const G = CONFIG.gacha, bn = UI.gacha.banner, P = poolOf(bn), nbOn = !!(S.newbie && !S.newbie.done), isNb = bn === 'newbie';
  const total = bannerKeys(bn).length;
  const featIn = featOf(bn);
  const ownEl = k => elsOf(CARDS[k]).indexOf(bn) >= 0;
  const hiList = [].concat(P.disaster, P.apex, P.epic).filter(ownEl).sort((a, b) => CARDS[b].cost - CARDS[a].cost);
  const show = isNb ? P.apex.slice(0, 3) : bn === 'all' ? G.bannerShow.filter(k => CARDS[k]) : (featIn.length ? featIn : hiList).slice(0, 3);
  const c1 = G.cost.one, c10 = G.cost.ten, pity = isNb ? S.newbie.pity : S.pity, at = isNb ? CONFIG.newbie.pity : G.pity.at;
  const lbl = c => `🎫${c.ticket} หรือ 💎${fmt(c.gems)}`;
  const seg = (v, label) => `<button class="mx-seg ${bn === v ? 'on' : ''}" data-act="banner" data-v="${v}">${label}</button>`;
  const sub = isNb ? `ตู้สำหรับผู้เล่นใหม่ · ไม่มี Disaster · Apex การันตีที่ครั้งที่ ${at} เท่านั้น (ในช่องโชว์) · ตู้ปิดเมื่อได้ Apex` : bn === 'all'
    ? `การ์ดครบทุกใบ ${total} ใบ · ไม่มีใบไหนเรทพิเศษ`
    : `ธาตุ${esc(EL_NAME[bn] || bn)} ออกทุกระดับ · ธาตุอื่นออกได้ถึง ${RAR_LABEL[G.lowTierMax]} · ${total} ใบในตู้`;
  return `<div class="mx-page-h"><h2>✨ สุ่มกาชา</h2><div class="mx-h-btns"><button class="mx-mini" data-act="rates">📊 ดูเรทการออก</button></div></div>
    ${(BANNER_ELS.length || nbOn) ? `<div class="mx-seggrp">${nbOn ? seg('newbie', '🌱 ตู้ผู้เล่นใหม่') : ''}${seg('all', '🎴 ตู้ปกติ')}${BANNER_ELS.map(e => seg(e, `${EL_ICON[e] || ''} ${EL_NAME[e] || e}`)).join('')}</div>` : ''}
    <section class="mx-banner">
      <div class="mx-banner-t">${bannerName(bn)}</div>
      <div class="mx-banner-s">${sub}</div>
      ${show.length ? `<div class="mx-banner-cards">${show.map(k => tileHTML(k)).join('')}</div>` : ''}
    </section>
    <section class="mx-panel">
      <div class="mx-pity"><span>ตัวนับการันตี</span><b>${pity}/${at}</b></div>
      <div class="mx-bar gold"><i style="width:${Math.min(100, pity / at * 100)}%"></i></div>
      <small class="mx-dim-t">${isNb ? `ครั้งที่ ${at} การันตี Apex 1 ใบ (ก่อนหน้านี้ไม่ออก Apex/Disaster) · ตัวนับแยกจากตู้ปกติ` : `ครบ ${at} ครั้งโดยไม่ได้ Disaster ครั้งถัดไปการันตี Disaster (ถ้าตู้นี้มี) · ได้ Apex ไม่รีเซ็ตตัวนับ`} · สุ่ม 10 ครั้งการันตี ${RAR_LABEL[G.tenGuarantee]} ขึ้นไป 1 ใบ</small>
      <div class="mx-pullrow">
        <button class="mx-pull" data-act="pull" data-n="1"><b>สุ่ม ×1</b><small>${lbl(c1)}</small></button>
        <button class="mx-pull big" data-act="pull" data-n="10"><b>สุ่ม ×10</b><small>${lbl(c10)}</small></button>
      </div>
      <small class="mx-dim-t">สุ่มทั้งหมด ${S.pulls} ครั้ง · ได้ซ้ำเกินโควตาจะแปลงเป็นเหรียญ 🪙</small>
    </section>`;
}
function gachaResultHTML(res) {
  return `<div class="mx-mh"><h3>ผลการสุ่ม</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-grid mx-grid-s mx-reveal">${res.map((r, i) => `<div style="animation-delay:${i * 110}ms" class="mx-rv t-${r.tier}">${tileHTML(r.key, { isNew: r.isNew, sub: r.gold ? `ซ้ำ +🪙${r.gold}` : '' })}</div>`).join('')}</div>
    <div class="mx-row"><button class="mx-btn" data-act="close">ตกลง</button></div>`;
}
function ratesHTML() {
  const G = CONFIG.gacha, bn = UI.gacha.banner, P0 = poolOf(bn), isNb = bn === 'newbie', P = isNb ? Object.assign({}, P0, { apex: [], disaster: [] }) : P0;
  const sum = RARITY.filter(r => P[r].length).reduce((a, r) => a + (G.rates[r] || 0), 0) || 1;
  const pct = r => { if (isNb && r === 'apex') return `ครั้งที่ ${CONFIG.newbie.pity} เท่านั้น`; if (!P[r].length) return '—'; const v = (G.rates[r] || 0) / sum * 100; return (Math.round(v * 10) / 10) + '%'; };
  const feat = featOf(bn);
  return `<div class="mx-mh"><h3>📊 เรทการออก · ${bannerName(bn)}</h3><button class="mx-x" data-act="close">✕</button></div>
    <table class="mx-tbl"><tr><th>ระดับ</th><th>โอกาส</th><th>จำนวนใบ</th></tr>
    ${RARITY.map(r => `<tr><td><span style="color:${RAR_COLOR[r]}">●</span> ${RAR_LABEL[r]}</td><td>${pct(r)}</td><td>${P0[r].length}</td></tr>`).join('')}</table>
    <ul class="mx-ul">${(bn === 'all' || bn === 'newbie') ? '<li>ตู้นี้มีการ์ดทุกใบ</li><li>ไอเทมนับเป็นระดับ Common · สถานที่นับเป็นระดับ Rare</li>' : `<li>ตู้นี้: มอนสเตอร์ธาตุ${esc(EL_NAME[bn] || bn)} ออกทุกระดับ · ยูนิตธาตุอื่น ไอเทม และสถานที่ ออกได้ถึงระดับ ${RAR_LABEL[G.lowTierMax]} ลงไป · ไม่มียูนิตหลายธาตุ (หาได้จากตู้ปกติเท่านั้น)</li><li>ธาตุที่ไม่มีตู้ของตัวเอง (ไร้ธาตุ พิษ อัมพาต หลับ เลือดไหล ระเบิด) รวมอยู่ในทุกตู้ธาตุ</li>`}
      <li>${bn === 'newbie' ? `การันตี: ครั้งที่ ${CONFIG.newbie.pity} ได้ Apex 1 ใบ · ไม่มี Disaster ในตู้นี้ · ตู้ปิดเมื่อได้ Apex` : `การันตี: ครบ ${G.pity.at} ครั้งโดยไม่ได้ Disaster ครั้งถัดไปได้ Disaster แน่นอน (ถ้าตู้นี้มี) · ได้ Apex ไม่รีเซ็ตตัวนับ`}</li>
      <li>สุ่ม 10 ครั้ง ได้ ${RAR_LABEL[G.tenGuarantee]} ขึ้นไปอย่างน้อย 1 ใบ</li>
      ${feat.length ? `<li>ใบไฮไลต์ (${feat.map(k => esc(CARDS[k].n)).join(', ')}) มีโอกาสออกเพิ่ม ${Math.round(G.featuredBoost * 100)}% เมื่อออกระดับเดียวกัน</li>` : ''}
      <li>ได้ซ้ำเกินโควตา: ${RARITY.map(r => `${RAR_LABEL[r]} +${G.dupeGold[r]}🪙`).join(' · ')}</li></ul>
    <div class="mx-row"><button class="mx-btn" data-act="close">ปิด</button></div>`;
}

/* ---- 4) COLLECTION ---- */
function collectionHTML() {
  const F = UI.col, own = k => !!S.owned[k];
  const groups = ['common', 'rare', 'epic', 'apex', 'disaster', 'item', 'field'];
  const keysOf = grp => ALL_KEYS.filter(k => groupOf(CARDS[k]) === grp).sort(byCostName);
  const total = ALL_KEYS.length, got = ALL_KEYS.filter(own).length;
  return `<div class="mx-page-h"><h2>📖 คลังมอนสเตอร์</h2></div>
    <section class="mx-panel">
      <div class="mx-pity"><span>ความคืบหน้าการสะสม</span><b>${got}/${total} (${Math.round(got / total * 100)}%)</b></div>
      <div class="mx-bar gold"><i style="width:${got / total * 100}%"></i></div>
      <div class="mx-progs">${groups.map(grp => { const ks = keysOf(grp), o = ks.filter(own).length; return `<div class="mx-prog"><span style="color:${RAR_COLOR[grp]}">${RAR_LABEL[grp]}</span><div class="mx-bar sm"><i style="width:${ks.length ? o / ks.length * 100 : 0}%;background:${RAR_COLOR[grp]}"></i></div><small>${o}/${ks.length}</small></div>`; }).join('')}</div>
      <div class="mx-seggrp"><button class="mx-seg ${F.rar === 'all' ? 'on' : ''}" data-act="colfilter" data-v="all">ทั้งหมด</button>${groups.map(grp => `<button class="mx-seg ${F.rar === grp ? 'on' : ''}" data-act="colfilter" data-v="${grp}">${RAR_LABEL[grp]}</button>`).join('')}</div>
    </section>
    ${groups.filter(grp => F.rar === 'all' || F.rar === grp).map(grp => { const ks = keysOf(grp); return ks.length ? `<section class="mx-panel"><h3 style="color:${RAR_COLOR[grp]}">${RAR_LABEL[grp]} <small>${ks.filter(own).length}/${ks.length}</small></h3>
      <div class="mx-grid">${ks.map(k => tileHTML(k, { locked: !own(k), count: S.owned[k] > 1 ? S.owned[k] : null })).join('')}</div></section>` : ''; }).join('')}`;
}

/* ---- 5) RULES MODAL ---- */
function rulesHTML() {
  const t = UI.rulesTab, tabBtn = (i, l) => `<button class="mx-tab ${t === i ? 'on' : ''}" data-act="rules" data-t="${i}">${l}</button>`;
  const dl = a => a.map(r => `<div class="mx-rule"><b>${r[0]}</b><p>${r[1]}</p></div>`).join('');
  const body = t === 0
    ? dl(DECK_RULE_TEXT())
    : dl(HOWTO_TEXT) + `<div class="mx-rule"><b>🧪 สถานะผิดปกติ</b></div>` + STATUS_TEXT.map(s => `<div class="mx-stat"><span>${s[0]}</span><div><b>${s[1]}</b><p>${s[2]}</p></div></div>`).join('');
  return `<div class="mx-mh"><h3>📜 กฎ & วิธีเล่น</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-tabs">${tabBtn(0, 'กฎการจัดเด็ค')}${tabBtn(1, 'วิธีการเล่น')}</div><div class="mx-rules-body">${body}</div>`;
}

/* ---- 6) COMBO CODEX (ดึงจาก CT/CE/TT/ET ของ synergy.js) ---- */
function comboEntry(kind, key) {
  const th = (kind === 'r' ? g('CT') : g('CE')) || {}, tx = (kind === 'r' ? g('TT') : g('ET')) || {};
  const cic = g('CIC'), img = cic && cic[kind] && cic[kind][key];
  const name = kind === 'r' ? (RACE_NAME[key] || key) : (EL_NAME[key] || key);
  const glyph = kind === 'r' ? (RACE_ICON[key] || '⬢') : (EL_ICON[key] || '◇');
  const icon = typeof img === 'string' && img.length > 20 ? `<img src="${img}" alt="">` : `<span>${glyph}</span>`;
  const t = th[key] || [], texts = tx[key] || [];
  const mons = UNIT_KEYS.filter(k => kind === 'r' ? CARDS[k].ty === key : elsOf(CARDS[k]).indexOf(key) >= 0).sort(byCostName);
  const id = kind + key, open = !!UI.combo[id];
  const tiers = t.length ? t.map((n, i) => `<div class="mx-tier"><i>ระดับ ${i + 1}</i><div><b>มียูนิตชนิดไม่ซ้ำกัน ≥ ${n} ตัว</b><p>${esc(texts[i + 1] || '—')}</p></div></div>`).join('') : '<div class="mx-tier"><div><b>ยังไม่มีคอมโบ</b><p>ธาตุ/สถานะนี้ยังไม่มีเอฟเฟกต์คอมโบในเกม</p></div></div>';
  return `<div class="mx-combo ${open ? 'open' : ''}"><button class="mx-combo-h" data-act="combo" data-id="${id}"><span class="mx-cic">${icon}</span><b>${esc(name)}</b><small>${t.length ? t.length + ' ระดับ' : 'ไม่มีคอมโบ'} · ${mons.length} ตัว</small><i>${open ? '▴' : '▾'}</i></button>
    ${open ? `<div class="mx-combo-b">${tiers}<div class="mx-mons">${mons.map(k => `<button class="mx-mon ${S.owned[k] ? '' : 'off'}" data-act="inspect" data-k="${k}">${esc(CARDS[k].n)}</button>`).join('')}</div></div>` : ''}</div>`;
}
function combosHTML() {
  const CT = g('CT') || {}, CE = g('CE') || {}, ADV = g('ADV');
  let cycle = '';
  if (ADV) { const seq = []; let e = 'f'; for (let i = 0; i < 5 && seq.indexOf(e) < 0; i++) { seq.push(e); e = ADV[e]; } cycle = seq.map(x => `${EL_ICON[x]} ${EL_NAME[x]}`).join(' › ') + ` › ${EL_ICON[seq[0]]}`; }
  const els = Object.keys(CE).filter(e => e !== 'x'); /* ระเบิด (x) ยังไม่มีคอมโบ — ซ่อนไว้ก่อน */
  return `<div class="mx-page-h"><h2>🔗 คอมโบ & ซินเนอร์จี</h2><div class="mx-h-btns"><button class="mx-mini" data-act="rules" data-t="1">❓ วิธีเล่น</button></div></div>
    <section class="mx-panel"><small class="mx-dim-t">คอมโบนับจาก "ชนิดการ์ดที่ไม่ซ้ำกัน" ในสนามฝั่งเรา · แตะหัวข้อเพื่อดูเงื่อนไข เอฟเฟกต์ และรายชื่อมอนสเตอร์</small>
      ${cycle ? `<div class="mx-cycle">วงจรธาตุ (ชนะ ›): ${cycle}<br><small>มังกรไม่มีแพ้ชนะกับธาตุอื่น แต่มังกรตีมังกรจะ "WEAK"</small></div>` : ''}</section>
    <section class="mx-panel"><h3>🧬 คอมโบตามเผ่า</h3>${Object.keys(CT).map(k => comboEntry('r', k)).join('')}</section>
    <section class="mx-panel"><h3>🔥 คอมโบตามธาตุ/สถานะ</h3>${els.map(k => comboEntry('e', k)).join('')}</section>`;
}

/* ---- INSPECTOR ---- */
function inspectHTML(key) {
  const c = CARDS[key], own = S.owned[key] || 0, inDeck = deckCounts()[key] || 0, grp = groupOf(c);
  const locked = !own;
  const why = whyCannotAdd(key);
  return `<div class="mx-mh"><h3>${locked ? '???' : esc(c.n)}</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-insp ${locked ? 'mx-lock' : ''}"><div class="mx-insp-card">${cardHTML(key)}</div>
      <div class="mx-insp-info">
        <div class="mx-chips">${chipHTML(RAR_LABEL[grp], RAR_COLOR[grp])}${chipHTML('Cost ' + c.cost, '#7a6226')}${c.ty ? chipHTML(esc(RACE_NAME[c.ty] || c.ty), '#4a5a3a') : ''}${locked ? '' : elChips(c)}</div>
        ${c.k === 'm' && !locked ? `<div class="mx-stats"><span>⚔ ATK <b>${c.atk}</b></span><span>♥ HP <b>${c.hp}</b></span></div>` : ''}
        <p class="mx-desc">${locked ? 'ยังไม่ได้ปลดล็อก — สุ่มกาชาเพื่อรับการ์ดใบนี้' : esc(c.d || '')}</p>
        <div class="mx-own">ในคลัง: <b>${own}</b> · ในเด็ค: <b>${inDeck}</b> · โควตาต่อเด็ค: ${copyLimit(key)}</div>
      </div></div>
    <div class="mx-row">
      ${locked ? '' : `<button class="mx-btn alt" data-act="rem" data-k="${key}" ${inDeck ? '' : 'disabled'}>− เอาออก</button><button class="mx-btn" data-act="add" data-k="${key}" ${why ? 'disabled' : ''}>+ เพิ่มเข้าเด็ค</button>`}
    </div>
    ${!locked && why ? `<div class="mx-warn">${esc(why)}</div>` : ''}
    <div class="mx-row"><button class="mx-mini" data-act="rules" data-t="0">📜 กฎการจัดเด็ค</button><button class="mx-mini" data-act="nav" data-p="combos">🔗 คอมโบ</button></div>`;
}
function pickShowHTML() {
  const ks = UNIT_KEYS.filter(k => S.owned[k]).sort((a, b) => RARITY.indexOf(CARDS[b].r) - RARITY.indexOf(CARDS[a].r) || byCostName(a, b));
  return `<div class="mx-mh"><h3>เลือกมอนสเตอร์ตั้งโชว์</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-grid">${ks.map(k => `<div class="mx-tile" data-act="setshow" data-k="${k}">${cardHTML(k)}</div>`).join('')}</div>`;
}
function settingsHTML() {
  return `<div class="mx-mh"><h3>⚙ ตั้งค่าโปรไฟล์</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-profile-current">${profileAvatarHTML(S.avatar, 'mx-avatar mx-avatar-large')}<div><b>รูปโปรไฟล์ปัจจุบัน</b><small>เลือกรูปที่ต้องการใช้</small></div></div>
    <div class="mx-avatar-grid">${PROFILE_AVATARS.map(id => `<button class="mx-avatar-option ${profileAvatar(S.avatar) === id ? 'on' : ''}" data-act="pickavatar" data-avatar="${id}" aria-label="เลือกรูปโปรไฟล์ ${id}">${profileAvatarHTML(id, 'mx-avatar')}<span>${profileAvatar(S.avatar) === id ? '✓ เลือกอยู่' : 'เลือก'}</span></button>`).join('')}</div>
    <label class="mx-fld">ชื่อผู้เล่น<input id="mx-name" maxlength="16" value="${esc(S.name)}"></label>
    <div class="mx-row"><button class="mx-btn" data-act="savesettings">บันทึกชื่อ</button></div>`;
}

/* =====================================================================
   8. SHELL: ROOT / TOPBAR / NAV / MODAL / ROUTER / EVENTS
   ===================================================================== */
/* ---- SHOP: ร้านค้าแลกการ์ดยูนิตด้วยเหรียญ (Epic ขึ้นไป · สุ่มใหม่ทุกวัน) ---- */
function seededRng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function ensureShop() {
  const day = localDayKey();
  if (S.shop && S.shop.date === day && Array.isArray(S.shop.items) && S.shop.items.length) return;
  const C = CONFIG.shop, rng = seededRng('mhshop:' + day);   // วันเดียวกัน = สินค้าชุดเดียวกัน (รีโหลดไม่เปลี่ยน)
  const pool = { epic: [], apex: [], disaster: [] };
  UNIT_KEYS.forEach(k => { const r = CARDS[k].r; if (pool[r]) pool[r].push(k); });
  const used = [], keys = [];
  const take = arr => { const a = arr.filter(k => used.indexOf(k) < 0); if (!a.length) return null; const k = a[Math.floor(rng() * a.length)]; used.push(k); return k; };
  if (pool.disaster.length && rng() < C.disasterChance) { const k = take(pool.disaster); if (k) keys.push(k); }
  while (keys.length < C.slots) {
    const k = take(rng() < C.apexChance ? pool.apex : pool.epic) || take(pool.epic) || take(pool.apex);
    if (!k) break; keys.push(k);
  }
  keys.sort((a, b) => RARITY.indexOf(CARDS[b].r) - RARITY.indexOf(CARDS[a].r) || byCostName(a, b));
  S.shop = { date: day, items: keys.map(k => ({ k, sold: false })) };
  save();
}
const shopPrice = k => CONFIG.shop.prices[CARDS[k].r] || 99999;
function shopState(it) {
  if (it.sold) return 'sold';
  if ((S.owned[it.k] || 0) >= copyLimit(it.k)) return 'max';
  return S.gold >= shopPrice(it.k) ? 'ok' : 'poor';
}
function shopBtnHTML(i, it) {
  const st = shopState(it), c = CARDS[it.k];
  const lbl = st === 'sold' ? 'ซื้อแล้ว' : st === 'max' ? 'ครบโควตา' : `🪙 ${fmt(shopPrice(it.k))}`;
  return `<button class="mx-btn ${st === 'poor' ? 'red' : ''}" data-act="shopbuy" data-i="${i}" ${st === 'sold' || st === 'max' ? 'disabled' : ''}>${lbl}</button>`;
}
function shopHTML() {
  ensureShop();
  const items = S.shop.items, hasDis = items.some(it => CARDS[it.k].r === 'disaster');
  return `<div class="mx-page-h"><h2>🛒 ร้านค้า</h2></div>
    <section class="mx-panel"><h3>🪙 ใช้เหรียญทองแลกการ์ดยูนิต</h3>
      <small>มีเฉพาะยูนิตระดับ Epic ขึ้นไป · สินค้าเปลี่ยนใหม่ทุกวัน 00:00 · ซื้อได้ช่องละ 1 ใบ และไม่เกินโควตาของการ์ดใบนั้น</small>
      <div class="mx-shop-price">${['epic', 'apex', 'disaster'].map(r => chipHTML(`${RAR_LABEL[r]} 🪙${fmt(CONFIG.shop.prices[r])}`, RAR_COLOR[r])).join('')}</div>
      ${hasDis ? '<div class="mx-shop-hot">⭐ วันนี้มีการ์ดระดับสูงสุด (Disaster) วางขาย!</div>' : ''}</section>
    <div class="mx-grid mx-shop-grid">${items.map((it, i) => `<div class="mx-shopitem t-${CARDS[it.k].r} ${it.sold ? 'sold' : ''}">
      <div class="mx-tile" data-act="shopview" data-i="${i}">${cardHTML(it.k)}${it.sold ? '<i class="mx-new" style="background:#2c5a3a">ซื้อแล้ว</i>' : ''}</div>
      ${chipHTML(RAR_LABEL[CARDS[it.k].r], RAR_COLOR[CARDS[it.k].r])}${shopBtnHTML(i, it)}</div>`).join('')}</div>`;
}
function shopInspectHTML(i) {
  const it = S.shop.items[i]; if (!it) return '';
  const c = CARDS[it.k], own = S.owned[it.k] || 0;
  return `<div class="mx-mh"><h3>${esc(c.n)}</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-insp"><div class="mx-insp-card">${cardHTML(it.k)}</div><div class="mx-insp-info">
      <div class="mx-chips">${chipHTML(RAR_LABEL[c.r], RAR_COLOR[c.r])}${chipHTML('Cost ' + c.cost, '#7a6226')}${c.ty ? chipHTML(esc(RACE_NAME[c.ty] || c.ty), '#4a5a3a') : ''}${elChips(c)}</div>
      <div class="mx-stats"><span>⚔ ATK <b>${c.atk}</b></span><span>♥ HP <b>${c.hp}</b></span></div>
      <p class="mx-desc">${esc(c.d || '')}</p>
      <div class="mx-own">ในคลัง: <b>${own}</b> · โควตาต่อเด็ค: ${copyLimit(it.k)}</div></div></div>
    <div class="mx-row">${shopBtnHTML(i, it)}</div>`;
}
function buyShop(i) {
  ensureShop();
  const it = S.shop.items[i]; if (!it) return;
  const st = shopState(it);
  if (st === 'sold') return toast('ซื้อไปแล้ว');
  if (st === 'max') return toast('มีการ์ดใบนี้ครบโควตาแล้ว');
  if (st === 'poor') return toast('เหรียญทองไม่พอ');
  S.gold -= shopPrice(it.k); S.owned[it.k] = (S.owned[it.k] || 0) + 1; it.sold = true;
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  save(); renderTop(); renderView(true); closeModal(); toast(`ซื้อ ${CARDS[it.k].n} แล้ว!`);
}

let root, viewEl, topEl, modalEl, toastTimer;
const PAGES = { lobby: lobbyHTML, daily: dailyHTML, deck: deckHTML, gacha: gachaHTML, shop: shopHTML, collection: collectionHTML, combos: combosHTML };
const NAV = [['lobby', '🏠', 'ล็อบบี้'], ['daily', '🎁', 'รายวัน'], ['deck', '🃏', 'จัดเด็ค'], ['gacha', '✨', 'สุ่ม'], ['shop', '🛒', 'ร้านค้า'], ['collection', '📖', 'คลัง'], ['combos', '🔗', 'คอมโบ'], ['rules', '❓', 'คู่มือ']];

function renderTop() {
  const u = AUTH.user;
  topEl.innerHTML = `<button class="mx-profile-top" data-act="settings" aria-label="ตั้งค่ารูปโปรไฟล์">${profileAvatarHTML(S.avatar, 'mx-avatar mx-avatar-top')}<span class="mx-name">${esc(S.name)}</span></button>
    <div class="mx-res"><span title="เหรียญทอง">🪙 ${fmt(S.gold)}</span><span title="เพชร">💎 ${fmt(S.gems)}</span><span title="ตั๋วสุ่ม">🎫 ${fmt(S.tickets)}</span></div>
    <button class="mx-auth-pill ${u ? 'signed' : ''}" data-act="auth">${u ? '✓ Google' : '🔐 ล็อกอิน'}</button>
    <button class="mx-gear" data-act="settings" aria-label="ตั้งค่า">⚙</button>`;
}
function renderNav() {
  $('#mx-nav', root).innerHTML = NAV.map(n => `<button class="${UI.page === n[0] ? 'on' : ''}" data-act="${n[0] === 'rules' ? 'rules' : 'nav'}" data-p="${n[0]}" data-t="0"><b>${n[1]}</b>${n[2]}</button>`).join('');
}
function renderView(keepScroll) {
  const y = keepScroll ? viewEl.scrollTop : 0;
  viewEl.innerHTML = `<div class="mx-pg">${PAGES[UI.page]()}</div>`;
  viewEl.scrollTop = y;
  renderNav();
}
function go(p) { UI.page = p; closeModal(); renderView(); }
function openModal(html, cls) {
  modalEl.innerHTML = `<div class="mx-sheet ${cls || ''}">${html}</div>`;
  modalEl.classList.add('on');
}
function closeModal() { modalEl.classList.remove('on'); modalEl.innerHTML = ''; }
function toast(msg) {
  const t = $('#mx-toast', root); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 1900);
}

/* ---- เสียง UI: สร้างด้วย Web Audio ไม่ต้องเพิ่มไฟล์เสียงแยก ---- */
let uiAudioCtx = null;
function uiSfxKind(action, el) {
  if (action === 'pull') return 'pull';
  if (action === 'add') return 'deckAdd';
  if (action === 'rem' || action === 'cleardeck' || action === 'autofill') return 'deckChange';
  if (['inspect','shopview','setshow','pickShow'].includes(action)) return 'card';
  if (['nav','banner','filter','colfilter','combo','rules','modeAI','modeFriend','modeBack','pickDiff'].includes(action)) return 'menu';
  if (['battle','claimdaily','shopbuy','pickDiff','liveStart','challenge','liveChallenge','liveJoin','savesettings','cloudsync','login','logout'].includes(action)) return 'confirm';
  return 'tap';
}
function playUiSfx(kind, results) {
  try {
    const ACtx = window.AudioContext || window.webkitAudioContext;
    if (!ACtx) return;
    if (!uiAudioCtx) uiAudioCtx = new ACtx();
    if (uiAudioCtx.state === 'suspended') uiAudioCtx.resume().catch(() => {});
    const ctx = uiAudioCtx, now = ctx.currentTime;
    const tone = (freq, start, duration, volume, wave, endFreq) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = wave || 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + start + duration);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(volume, now + start + Math.min(0.012, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + start); osc.stop(now + start + duration + 0.02);
    };
    const noise = (start, duration, volume, cutoff) => {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = buffer; filter.type = 'highpass'; filter.frequency.value = cutoff;
      gain.gain.setValueAtTime(volume, now + start);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
      source.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      source.start(now + start);
    };
    if (kind === 'pull') {
      noise(0, 0.22, 0.025, 900);
      tone(180, 0, 0.22, 0.055, 'sawtooth', 620);
      tone(360, 0.08, 0.20, 0.035, 'sine', 980);
      tone(720, 0.19, 0.14, 0.022, 'triangle', 1180);
      return;
    }
    if (kind === 'reveal') {
      const tiers = ['common','rare','epic','apex','disaster'];
      const rank = Math.max(0, ...((results || []).map(x => tiers.indexOf(x.tier))));
      const base = [480,560,660,790,940][rank] || 480;
      tone(base * 0.72, 0, 0.20, 0.045, 'sine', base);
      tone(base, 0.09, 0.22, 0.052, 'triangle', base * 1.25);
      tone(base * 1.5, 0.19, 0.30, 0.038, 'sine', base * 1.75);
      if (rank >= 2) {
        noise(0.18, 0.20, 0.018, 2400);
        tone(base * 2, 0.30, 0.38, 0.032, 'triangle', base * 2.2);
      }
      return;
    }
    if (kind === 'deckAdd') {
      noise(0, 0.075, 0.018, 1800);
      tone(430, 0, 0.075, 0.045, 'triangle', 690);
      tone(880, 0.055, 0.10, 0.032, 'sine', 1120);
      return;
    }
    if (kind === 'deckChange') {
      tone(600, 0, 0.07, 0.035, 'triangle', 420);
      tone(360, 0.045, 0.09, 0.028, 'sine', 260);
      return;
    }
    if (kind === 'card') {
      noise(0, 0.055, 0.012, 2200);
      tone(520, 0, 0.065, 0.045, 'triangle', 760);
      tone(880, 0.045, 0.075, 0.025, 'sine', 660);
      return;
    }
    if (kind === 'menu') {
      tone(520, 0, 0.055, 0.035, 'sine', 620);
      tone(760, 0.045, 0.075, 0.028, 'triangle', 900);
      return;
    }
    if (kind === 'confirm') {
      tone(420, 0, 0.075, 0.04, 'sine', 560);
      tone(700, 0.065, 0.11, 0.035, 'triangle', 920);
      return;
    }
    tone(680, 0, 0.045, 0.032, 'sine', 470);
  } catch (e) { /* เสียงเป็นส่วนเสริม ไม่ให้ขัดขวางการทำงานของ UI */ }
}
function showRules(tab) { UI.rulesTab = +tab || 0; openModal(rulesHTML(), 'mx-rules'); }

/* ---- เลือกโหมด / ระดับความยาก ---- */
function modeHTML() {
  const B = CONFIG.battle, rw = r => `🪙${r.gold} 💎${r.gems}`;
  return `<div class="mx-mh"><h3>⚔ เลือกโหมดเล่น</h3><button class="mx-x" data-act="close">✕</button></div>
    <button class="mx-mode" data-act="modeAI"><b>🤖</b><span><strong>เล่นคนเดียว (VS AI)</strong><small>ต่อสู้กับ AI · เลือกระดับความยากได้</small></span></button>
    <button class="mx-mode" data-act="modeFriend"><b>👥</b><span><strong>เล่นกับเพื่อน</strong><small>เพิ่มเพื่อนด้วยรหัส · ท้าสู้เด็คเพื่อน (AI คุม) หรือชวนสู้สดผ่านอินเทอร์เน็ต</small><small class="mx-rw">🤖 เด็คเพื่อน ชนะ ${rw(B.friend.win)} · แพ้ ${rw(B.friend.lose)}</small><small class="mx-rw">⚔ PvP สด ชนะ ${rw(B.liveFriend.win)} · แพ้ ${rw(B.liveFriend.lose)}</small><small class="mx-rw">รับรางวัลโหมดเพื่อนได้ ${B.liveFriend.dailyLimit} เกม/วัน</small></span></button>`;
}
function diffHTML() {
  const B = CONFIG.battle, rw = r => `🪙${r.gold} 💎${r.gems}`;
  return `<div class="mx-mh"><h3>🤖 เลือกระดับความยาก</h3><button class="mx-x" data-act="close">✕</button></div>
    ${Object.keys(B.levels).map(k => { const L = B.levels[k];
      return `<button class="mx-mode mx-lv ${k === lastLevel ? 'last' : ''}" data-act="pickDiff" data-lv="${k}"><b>${L.icon}</b>
        <span><strong>${esc(L.name)}</strong><small>${esc(L.desc)}</small>
        <small class="mx-rw">🏆 ชนะ ${rw(L.win)} · 💔 แพ้ ${rw(L.lose)}</small></span></button>`; }).join('')}
    <div class="mx-dim-t">ยอมแพ้กลางเกม = ไม่ได้เหรียญและเพชรเลย</div>
    <div class="mx-row"><button class="mx-btn alt" data-act="modeBack">‹ กลับ</button></div>`;
}

/* ---- FRIENDS: เพิ่มเพื่อนด้วยรหัส + ท้าสู้เด็คเพื่อน (Firestore: profiles/{uid}) ---- */
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
async function genCode() {
  for (let i = 0; i < 5; i++) {
    const c = randCode();
    const snap = await AUTH.fs.getDocs(AUTH.fs.query(AUTH.fs.collection(AUTH.db, 'profiles'), AUTH.fs.where('code', '==', c), AUTH.fs.limit(1)));
    if (snap.empty) return c;
  }
  return randCode();
}
function friendErr(e) {
  const c = (e && e.code) || '';
  if (c.includes('permission')) return 'ยังใช้ระบบเพื่อนไม่ได้ — ต้องตั้งกฎ Firestore สำหรับ profiles ก่อน';
  return authErrorText(e);
}
function friendsHTML() {
  const rows = S.friends.map(f => `<div class="mx-frow">${profileAvatarHTML(f.avatar, 'mx-avatar mx-friend-avatar')}<div><b>${esc(f.name)}</b><small> #${esc(f.code)}</small></div>
      <div class="mx-frow-b"><button class="mx-btn" data-act="liveChallenge" data-uid="${esc(f.uid)}">⚔ ชวนสู้สด</button><button class="mx-btn alt" data-act="rmfriend" data-uid="${esc(f.uid)}">✕</button></div></div>`).join('');
  const incoming = LIVE.incoming.map(r => `<div class="mx-frow"><div><b>⚔ ${esc(r.hostName || 'เพื่อน')} ชวนเล่นสด</b><small> ห้อง ${esc(r.code || '')}</small></div><button class="mx-btn" data-act="liveJoin" data-room="${esc(r.id)}">เข้าร่วม</button></div>`).join('');
  return `<div class="mx-mh"><h3>👥 เล่นกับเพื่อน</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-fmy">รหัสเพื่อนของคุณ<div class="mx-code">${esc(S.code || '…')}</div>
      <button class="mx-btn alt" data-act="copycode">📋 คัดลอกรหัส</button></div>
    ${incoming ? `<h4 style="margin:12px 0 6px;color:#f2cf7c">คำชวนเล่นสด</h4><div class="mx-flist">${incoming}</div>` : ''}
    <div class="mx-fadd"><input id="mx-fcode" maxlength="6" placeholder="ใส่รหัสเพื่อน 6 ตัว" autocomplete="off" autocapitalize="characters"><button class="mx-btn" data-act="addfriend">เพิ่มเพื่อน</button></div>
    <div class="mx-flist">${rows || '<p class="mx-dim-t">ยังไม่มีเพื่อน — ส่งรหัสของคุณให้เพื่อน แล้วใส่รหัสเพื่อนด้านบน</p>'}</div>
    <p class="mx-dim-t">⚔ ชวนสู้สด = ทั้งสองคนเล่นเองแบบผลัดเทิร์นผ่านอินเทอร์เน็ต เพื่อนต้องออนไลน์และกดเข้าร่วมห้องก่อนเริ่มเกม</p>
    ${AUTH.profErr ? `<p class="mx-auth-error">โปรไฟล์ยังอัปโหลดไม่ได้ (${esc(AUTH.profErr)}) — เพื่อนจะยังเห็นคุณไม่ได้จนกว่าจะตั้งกฎ Firestore</p>` : ''}`;
}
async function addFriend() {
  const inp = document.getElementById('mx-fcode'), code = (inp && inp.value || '').trim().toUpperCase();
  if (code.length !== 6) return toast('รหัสเพื่อนมี 6 ตัวอักษร');
  if (code === S.code) return toast('นี่คือรหัสของคุณเอง');
  if (S.friends.some(f => f.code === code)) return toast('เพิ่มเพื่อนคนนี้แล้ว');
  if (S.friends.length >= 30) return toast('รายชื่อเพื่อนเต็มแล้ว (30 คน)');
  try {
    const snap = await AUTH.fs.getDocs(AUTH.fs.query(AUTH.fs.collection(AUTH.db, 'profiles'), AUTH.fs.where('code', '==', code), AUTH.fs.limit(1)));
    if (snap.empty) return toast('ไม่พบรหัสนี้');
    const d = snap.docs[0];
    S.friends.push({ uid: d.id, code, name: String(d.data().name || 'ผู้เล่น').slice(0, 16), avatar: profileAvatar(d.data().avatar) });
    save(); openModal(friendsHTML()); toast('เพิ่มเพื่อนแล้ว');
  } catch (e) { toast(friendErr(e)); }
}
async function challengeFriend(uid) {
  if (!validateDeck(S.deck).ok) { openModal(needDeckHTML()); return; }
  toast('กำลังโหลดเด็คของเพื่อน…');
  try {
    const snap = await AUTH.fs.getDoc(AUTH.fs.doc(AUTH.db, 'profiles', uid));
    if (!snap.exists()) return toast('ไม่พบข้อมูลเพื่อน');
    const d = snap.data(), deck = (d.deck || []).filter(k => CARDS[k] && ALL_KEYS.indexOf(k) >= 0);
    if (deck.length < CONFIG.deck.size) return toast('เด็คของเพื่อนยังไม่พร้อม (ยังจัดเด็คไม่ครบ)');
    const f = S.friends.find(x => x.uid === uid); if (f) { f.name = String(d.name || f.name).slice(0, 16); f.avatar = profileAvatar(d.avatar || f.avatar); save(); }
    startBattle(null, { uid, name: String(d.name || 'เพื่อน').slice(0, 16), deck: deck.slice(0, CONFIG.deck.size) });
  } catch (e) { toast(friendErr(e)); }
}

/* ===== LIVE PvP: เล่นกับเพื่อนแบบผลัดเทิร์นผ่าน Firestore ===== */
function liveReady() { return !!(AUTH.user && AUTH.fs && AUTH.db); }
function liveName() { return String(S.name || (AUTH.user && AUTH.user.displayName) || 'นักล่า').slice(0,16); }
function liveRoomHTML() {
  const d=LIVE.roomData||{}, host=LIVE.role==='host', ready=d.status==='ready';
  return `<div class="mx-mh"><h3>⚔ ห้องต่อสู้สด</h3><button class="mx-x" data-act="liveCancel">✕</button></div>
    <div class="mx-fmy"><div style="font-size:13px;opacity:.8">รหัสห้อง</div><div class="mx-code">${esc(d.code||'------')}</div>
    <div style="font-size:12px;opacity:.75">${host?'รหัสนี้ใช้แจ้งอ้างอิงห้อง — เพื่อนต้องกดเข้าร่วมจากคำเชิญในเกม':'เข้าร่วมห้องแล้ว กำลังรอเจ้าของห้องเริ่มเกม'}</div></div>
    <p class="mx-dim-t" style="text-align:center">${ready ? '✅ '+esc(d.guestName||'เพื่อน')+' เข้าร่วมห้องแล้ว' : host ? '⏳ กำลังรอเพื่อนเข้าร่วมห้อง…' : '⏳ รอเจ้าของห้องเริ่มเกม…'}</p>
    ${host?`<div class="mx-row"><button class="mx-btn" data-act="liveStart" ${ready?'':'disabled'}>เริ่มต่อสู้</button></div>`:''}
    <p class="mx-dim-t">เกมเป็นแบบผลัดเทิร์น ไม่ใช่การเล่นพร้อมกันในเทิร์นเดียวกัน การลงการ์ดและโจมตีจะซิงก์ไปยังอีกฝ่าย</p>`;
}
function stopLiveInvites() { if (LIVE.inviteUnsub) { try{LIVE.inviteUnsub()}catch(e){} LIVE.inviteUnsub=null; } LIVE.incoming=[]; }
function listenLiveInvites() {
  if (!liveReady() || LIVE.inviteUnsub) return;
  try {
    const q=AUTH.fs.query(AUTH.fs.collection(AUTH.db,'matches'),AUTH.fs.where('invitedUid','==',AUTH.user.uid));
    LIVE.inviteUnsub=AUTH.fs.onSnapshot(q,snap=>{
      const rows=[]; snap.forEach(doc=>{const d=doc.data();if(d.status==='waiting'&&d.hostUid!==AUTH.user.uid)rows.push(Object.assign({id:doc.id},d));});
      const old=LIVE.incoming.map(x=>x.id).join(','); LIVE.incoming=rows;
      rows.forEach(r=>{if(!LIVE.seen[r.id]){LIVE.seen[r.id]=1;toast('⚔ '+(r.hostName||'เพื่อน')+' ส่งคำชวนเล่นสดมาแล้ว');}});
      if(old!==rows.map(x=>x.id).join(',') && modalEl && modalEl.classList.contains('on') && modalEl.innerHTML.includes('เล่นกับเพื่อน')) openModal(friendsHTML());
    },e=>{console.warn('[LIVE] invite listener',e);});
  } catch(e){console.warn('[LIVE] invite listener setup',e);}
}
function liveRoomRef(id) { return AUTH.fs.doc(AUTH.db,'matches',id); }
function liveTransform(state, flip) {
  const x=JSON.parse(JSON.stringify(state));
  if(flip){const p=x.p[0];x.p[0]=x.p[1];x.p[1]=p;x.cur=1-(x.cur||0);}
  const walk=v=>{if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(walk);return;}Object.keys(v).forEach(k=>{if(k==='o'&&(v[k]===0||v[k]===1))v[k]=1-v[k];else walk(v[k]);});};
  walk(x); return x;
}
function liveCanonicalState() { const g=curG(); if(!g)return null; const state=liveTransform(g,LIVE.role==='guest'); if(Array.isArray(state.log)&&state.log.length>40)state.log=state.log.slice(-40); return state; }
function liveLocalState(state) { return liveTransform(state,LIVE.role==='guest'); }
function subscribeLiveRoom(id) {
  if(LIVE.roomUnsub){try{LIVE.roomUnsub()}catch(e){}}
  LIVE.roomId=id; LIVE.roomRef=liveRoomRef(id);
  LIVE.roomUnsub=AUTH.fs.onSnapshot(LIVE.roomRef,snap=>{
    if(!snap.exists())return;
    const d=snap.data(); LIVE.roomData=d;
    if(d.status==='ready' && LIVE.role==='host') { openModal(liveRoomHTML()); return; }
    if((d.status==='playing'||d.status==='finished')&&d.state){
      if(d.updatedBy===AUTH.user.uid){LIVE.lastRev=Math.max(LIVE.lastRev,+d.rev||0);if(curG())LIVE.lastSig=JSON.stringify(curG());return;}
      if((+d.rev||0)>LIVE.lastRev || !LIVE.active){applyLiveSnapshot(d);}
      return;
    }
    if(d.status==='abandoned' && d.abandonedBy!==AUTH.user.uid){
      const g=curG(); if(g){g.over=true;g._mxSurrenderBy=d.abandonedBy;g._mxDone=false;try{window.render()}catch(e){}}
      toast('อีกฝ่ายยอมแพ้หรือออกจากเกมแล้ว');
      setTimeout(()=>{if(g&&!g._mxDone){g._mxDone=true;showReward('win',g);const t=document.getElementById('ovt');if(t)t.textContent='ชนะ! อีกฝ่ายยอมแพ้';const ov=document.getElementById('ov');if(ov)ov.style.display='flex';}cleanupLive(false);},250);
    }
    if(d.status==='cancelled' && LIVE.active){toast('ห้องต่อสู้ถูกยกเลิก');cleanupLive(false);API.show();}
  },e=>{console.warn('[LIVE] room listener',e);toast('เชื่อมต่อห้องต่อสู้ไม่ได้: '+authErrorText(e));});
}
function applyLiveSnapshot(d) {
  if(!d.state)return;
  LIVE.active=true; LIVE.applying=true; LIVE.lastRev=+d.rev||0;
  try {
    const g=liveLocalState(d.state); g._openingDeal=false; g._openingDealShown=[];
    g._mxLv='friend'; g._mxLivePvP=true; g._mxFriend=LIVE.role==='guest'?(d.hostName||'เพื่อน'):(d.guestName||'เพื่อน');
    if(g.over)g._mxDone=false;
    window.G=g; window.sel=null; window.busy=false; window.fxq=[];
    API.hide(); clearReward(); if(typeof window.render==='function')window.render();
    LIVE.lastSig=JSON.stringify(g); if(g.over)setTimeout(()=>{LIVE.active=false;},5000);
  } catch(e){console.error('[LIVE] apply state',e);toast('โหลดสถานะเกมจากเพื่อนไม่สำเร็จ');}
  LIVE.applying=false;
}
async function createLiveRoom(uid) {
  if(!liveReady())return toast('กรุณาเข้าสู่ระบบและเชื่อมต่อ Firebase ก่อน');
  if(!validateDeck(S.deck).ok){openModal(needDeckHTML());return;}
  if(LIVE.active)return toast('คุณอยู่ในห้องต่อสู้อยู่แล้ว');
  try {
    const f=S.friends.find(x=>x.uid===uid); if(!f)return toast('ไม่พบรายชื่อเพื่อน');
    cleanupLive(false);
    const ref=AUTH.fs.doc(AUTH.fs.collection(AUTH.db,'matches'));
    const code=randCode();
    const d={code,hostUid:AUTH.user.uid,hostName:liveName(),invitedUid:uid,guestUid:'',guestName:'',guestDeck:[],status:'waiting',state:null,rev:0,turnUid:AUTH.user.uid,createdAt:Date.now(),updatedAt:Date.now()};
    await AUTH.fs.setDoc(ref,d);
    LIVE.role='host';LIVE.active=false;LIVE.lastRev=0;LIVE.lastSig='';LIVE.roomData=d;
    subscribeLiveRoom(ref.id); openModal(liveRoomHTML()); toast('ส่งคำชวนเล่นสดแล้ว');
  } catch(e){console.error('[LIVE] create room',e);toast('สร้างห้องไม่สำเร็จ: '+authErrorText(e));}
}
async function joinLiveInvite(id) {
  if(!liveReady())return toast('กรุณาเข้าสู่ระบบก่อน');
  if(!validateDeck(S.deck).ok){openModal(needDeckHTML());return;}
  try {
    const ref=liveRoomRef(id),snap=await AUTH.fs.getDoc(ref);
    if(!snap.exists())return toast('ไม่พบห้องนี้');
    const d=snap.data();
    if(d.status!=='waiting'||d.invitedUid!==AUTH.user.uid)return toast('คำเชิญนี้หมดอายุแล้ว');
    await AUTH.fs.updateDoc(ref,{guestUid:AUTH.user.uid,guestName:liveName(),guestDeck:S.deck.slice(0,CONFIG.deck.size),status:'ready',updatedAt:Date.now(),updatedBy:AUTH.user.uid});
    LIVE.role='guest';LIVE.active=false;LIVE.lastRev=0;LIVE.lastSig='';LIVE.roomData=Object.assign({},d,{guestUid:AUTH.user.uid,guestName:liveName(),status:'ready'});
    subscribeLiveRoom(id); openModal(liveRoomHTML()); toast('เข้าร่วมห้องแล้ว รอเจ้าของห้องเริ่มเกม');
  } catch(e){console.error('[LIVE] join room',e);toast('เข้าร่วมห้องไม่สำเร็จ: '+authErrorText(e));}
}
async function startLiveMatch() {
  if(LIVE.role!=='host'||!LIVE.roomId||!LIVE.roomData||LIVE.roomData.status!=='ready')return toast('เพื่อนยังไม่ได้เข้าร่วมห้อง');
  const d=LIVE.roomData;
  if(!d.guestDeck||d.guestDeck.length<CONFIG.deck.size)return toast('เด็คของเพื่อนยังไม่พร้อม');
  try {
    LIVE.active=true;LIVE.lastRev=0;LIVE.lastSig='';
    startBattle(null,{uid:d.guestUid,name:d.guestName||'เพื่อน',deck:d.guestDeck.slice(0,CONFIG.deck.size)});
    await new Promise(r=>setTimeout(r,250));
    const g=curG(); if(!g)return toast('เริ่มเกมไม่สำเร็จ');
    g._mxLivePvP=true; g._mxLv='friend';
    const state=liveCanonicalState();
    await AUTH.fs.updateDoc(LIVE.roomRef,{status:'playing',state,rev:1,turnUid:d.hostUid,updatedBy:AUTH.user.uid,updatedAt:Date.now()});
    LIVE.lastRev=1;LIVE.lastSig=JSON.stringify(g);LIVE.roomData=Object.assign({},d,{status:'playing',rev:1,turnUid:d.hostUid});
    toast('เริ่มการต่อสู้สดแล้ว!');
  } catch(e){console.error('[LIVE] start match',e);LIVE.active=false;toast('เริ่มเกมออนไลน์ไม่สำเร็จ: '+authErrorText(e));}
}
function scheduleLivePublish(force) {
  if(!LIVE.active||LIVE.applying||!curG())return;
  if(force)LIVE.forcePublish=true;
  clearTimeout(LIVE.publishTimer);
  LIVE.publishTimer=setTimeout(()=>publishLiveState(LIVE.forcePublish),100);
}
async function publishLiveState(force) {
  const g=curG(); if(!LIVE.active||LIVE.applying||!g||!LIVE.roomRef)return;
  if(g.cur!==0&&!force&&!g.over)return;
  const localSig=JSON.stringify(g); if(localSig===LIVE.lastSig&&!force)return;
  const state=liveCanonicalState(),uid=AUTH.user&&AUTH.user.uid;
  if(!state||!uid)return;
  try {
    let wrote=false;
    await AUTH.fs.runTransaction(AUTH.db,async tx=>{
      const snap=await tx.get(LIVE.roomRef); if(!snap.exists())throw new Error('ไม่พบห้อง');
      const d=snap.data();
      if(d.status!=='playing')return;
      if(d.turnUid!==uid&&!g.over) return;
      const nextUid=state.cur===0?d.hostUid:d.guestUid;
      const rev=(+d.rev||0)+1;
      tx.update(LIVE.roomRef,{state,rev,turnUid:nextUid,updatedBy:uid,updatedAt:Date.now(),status:g.over?'finished':'playing'});
      LIVE.lastRev=rev; LIVE.roomData=Object.assign({},d,{state,rev,turnUid:nextUid,status:g.over?'finished':'playing'}); wrote=true;
    });
    if(wrote){LIVE.lastSig=localSig;if(g.over){LIVE.forcePublish=false;setTimeout(()=>{LIVE.active=false;},5000);}}
  } catch(e){console.warn('[LIVE] publish failed',e);if((e.code||'').includes('permission'))toast('บันทึกเกมสดไม่ได้ — ตรวจสอบ Firestore Rules สำหรับ matches');}
  LIVE.forcePublish=false;
}
function endLiveTurn() {
  const g=curG(); if(!LIVE.active||!g||g.over||g.cur!==0||LIVE.ending||(g.eng||0)>0)return;
  LIVE.ending=true;
  try{window.sel=null;window.endStun(0);window.beginTurn(1);window.busy=false;window.render();scheduleLivePublish(true);}
  catch(e){console.error('[LIVE] end turn',e);}
  setTimeout(()=>{LIVE.ending=false;},250);
}
async function abandonLiveMatch() {
  if(!LIVE.active||!LIVE.roomRef||!AUTH.user)return;
  const d=LIVE.roomData||{};
  try{await AUTH.fs.updateDoc(LIVE.roomRef,{status:'abandoned',abandonedBy:AUTH.user.uid,winnerUid:LIVE.role==='host'?d.guestUid:d.hostUid,updatedBy:AUTH.user.uid,updatedAt:Date.now()});}catch(e){console.warn('[LIVE] abandon',e);}
}
function cleanupLive(cancel) {
  if(cancel&&LIVE.roomRef&&LIVE.roomData&&LIVE.roomData.status!=='playing')AUTH.fs.updateDoc(LIVE.roomRef,{status:'cancelled',updatedAt:Date.now()}).catch(()=>{});
  if(LIVE.roomUnsub){try{LIVE.roomUnsub()}catch(e){}LIVE.roomUnsub=null;}
  clearTimeout(LIVE.publishTimer);LIVE.active=false;LIVE.role=null;LIVE.roomId=null;LIVE.roomRef=null;LIVE.roomData=null;LIVE.lastRev=0;LIVE.lastSig='';LIVE.forcePublish=false;
}
function installLiveGameHooks() {
  try {
    if(typeof window.render==='function'&&!window.render.__livePvp){const old=window.render;const wrapped=function(){const r=old.apply(this,arguments);if(LIVE.active&&!LIVE.applying)scheduleLivePublish(false);return r;};wrapped.__livePvp=1;window.render=wrapped;}
    document.addEventListener('click',ev=>{
      if(!LIVE.active)return;
      const yes=ev.target.closest('#ewyes');
      if(yes){ev.preventDefault();ev.stopImmediatePropagation();const w=document.getElementById('ew');if(w)w.classList.remove('on');endLiveTurn();return;}
      const end=ev.target.closest('#end');
      if(end&&curG()&&curG().cur===0&&curG().ap<=0){ev.preventDefault();ev.stopImmediatePropagation();endLiveTurn();}
    },true);
    if(!LIVE.poller)LIVE.poller=setInterval(()=>{const g=curG();if(!LIVE.active||LIVE.applying||!g)return;if(g.cur===0||g.over){const sig=JSON.stringify(g);if(sig!==LIVE.lastSig)scheduleLivePublish(false);}},500);
  } catch(e){console.warn('[LIVE] game hooks',e);}
}

function needDeckHTML() {
  const v = validateDeck(S.deck), er = v.errs.slice(0, 3).map(e => `<li>${esc(e)}</li>`).join('');
  return `<div class="mx-mh"><h3>🃏 ยังเข้าเกมไม่ได้</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc">ต้องจัดเด็คในคลังให้ครบ <b>${CONFIG.deck.size} ใบ</b> และถูกกฎก่อน จึงจะเริ่มเล่นได้</p>
    <ul class="mx-ul">${er}</ul>
    <div class="mx-row">${Object.keys(S.owned).length ? '' : '<button class="mx-btn alt" data-act="nav" data-p="gacha">✨ ไปสุ่มกาชา</button>'}<button class="mx-btn" data-act="nav" data-p="deck">ไปจัดเด็ค</button></div>`;
}

function act(a, d, el) {
  switch (a) {
    case 'nav': go(d.p); break;
    case 'claimdaily': claimDaily(d.id); break;
    case 'shopview': ensureShop(); openModal(shopInspectHTML(+d.i)); break;
    case 'shopbuy': buyShop(+d.i); break;
    case 'close': closeModal(); break;
    case 'battle': openModal(validateDeck(S.deck).ok ? modeHTML() : needDeckHTML()); break;
    case 'modeAI': openModal(diffHTML()); break;
    case 'modeFriend': openModal(friendsHTML()); break;
    case 'addfriend': addFriend(); break;
    case 'challenge': challengeFriend(d.uid); break;
    case 'liveChallenge': createLiveRoom(d.uid); break;
    case 'liveJoin': joinLiveInvite(d.room); break;
    case 'liveStart': startLiveMatch(); break;
    case 'liveCancel': cleanupLive(true); openModal(friendsHTML()); break;
    case 'rmfriend': S.friends = S.friends.filter(f => f.uid !== d.uid); save(); openModal(friendsHTML()); break;
    case 'copycode': try { navigator.clipboard.writeText(S.code).then(() => toast('คัดลอกรหัสแล้ว'), () => toast('รหัสของคุณ: ' + S.code)); } catch (e) { toast('รหัสของคุณ: ' + S.code); } break;
    case 'modeBack': openModal(modeHTML()); break;
    case 'pickDiff': startBattle(d.lv); break;
    case 'inspect': if (d.k) openModal(inspectHTML(d.k)); break;
    case 'add': { const w = whyCannotAdd(d.k); if (w) return toast(w); S.deck.push(d.k); S.deck.sort(byCostName); save(); renderView(true); openModal(inspectHTML(d.k)); break; }
    case 'rem': { const i = S.deck.lastIndexOf(d.k); if (i >= 0) S.deck.splice(i, 1); save(); renderView(true); openModal(inspectHTML(d.k)); break; }
    case 'filter': UI.deck[d.f] = d.v; renderView(true); break;
    case 'colfilter': UI.col.rar = d.v; renderView(true); break;
    case 'autofill': autoFill(); save(); renderView(true); toast('เติมเด็คอัตโนมัติแล้ว'); break;
    case 'cleardeck': S.deck = []; save(); renderView(true); break;
    case 'banner': UI.gacha.banner = d.v; renderView(true); break;
    case 'pull': doPull(+d.n); break;
    case 'rates': openModal(ratesHTML()); break;
    case 'rules': showRules(d.t); break;
    case 'combo': UI.combo[d.id] = !UI.combo[d.id]; renderView(true); break;
    case 'pickShow': openModal(pickShowHTML()); break;
    case 'setshow': S.showcase = d.k; save(); closeModal(); renderView(true); break;
    case 'settings': openModal(settingsHTML()); break;
    case 'pickavatar': { const id = Number(d.avatar); if (!PROFILE_AVATARS.includes(id)) break; S.avatar = id; save(); openModal(settingsHTML()); renderTop(); toast('เปลี่ยนรูปโปรไฟล์แล้ว'); break; }
    case 'auth': openModal(authHTML()); break;
    case 'login': googleLogin(); break;
    case 'logout': googleLogout(); break;
    case 'cloudsync': cloudWrite().then(ok => { toast(ok ? '☁ ซิงก์แล้ว' : 'ซิงก์ไม่สำเร็จ'); if (modalEl && modalEl.classList.contains('on')) openModal(authHTML()); }); break;
    case 'savesettings': {
      const nm = ($('#mx-name', root).value || '').trim(); if (nm) S.name = nm.slice(0, 16);
      save(); renderTop(); closeModal(); toast('บันทึกแล้ว'); break; }
  }
}

/* =====================================================================
   9. BOOT + จุดเชื่อมกับเกมเดิม
   ===================================================================== */
const CSS = `
#mhx{position:fixed;inset:0;z-index:200;display:none;flex-direction:column;color:#e8e2cf;font:14px/1.4 system-ui,'Noto Sans Thai',sans-serif;
 background:radial-gradient(ellipse at 50% -10%,#2a3a1f 0,#0f140b 55%,#070806 100%);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
#mhx.on{display:flex}
#mhx *{box-sizing:border-box}
#mhx button{flex:none;background:none;border:0;border-radius:0;padding:0;margin:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#mhx button:disabled{opacity:.4;cursor:default}
#mhx h2,#mhx h3,#mhx p{margin:0}
#mhx small{opacity:.75}
/* top bar */
#mx-top{display:flex;align-items:center;gap:8px;padding:8px 10px;background:linear-gradient(#1b2415,#10150c);border-bottom:1px solid #7a6226}
.mx-name{font-weight:700;color:#c9a24b;max-width:34%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mhx .mx-profile-top{display:flex;align-items:center;gap:7px;min-width:0;text-align:left}
#mhx .mx-avatar{display:block;object-fit:contain;flex:none;background:#080a08;border:1px solid #b18b42;border-radius:50%;box-shadow:0 2px 8px #0009}
#mhx .mx-avatar-top{width:38px;height:38px}
#mhx .mx-profile-top .mx-name{max-width:120px}
#mhx .mx-avatar-large{width:76px;height:76px}
.mx-profile-current{display:flex;align-items:center;gap:12px;padding:10px;background:#0005;border:1px solid #7a622688;border-radius:10px;margin:8px 0 12px}
.mx-profile-current div{display:flex;flex-direction:column;gap:4px}
.mx-profile-current small{opacity:.7}
.mx-avatar-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:14px}
#mhx .mx-avatar-option{display:flex;flex-direction:column;align-items:center;gap:5px;padding:8px 3px;border:1px solid #7a622688;border-radius:10px;background:#0005;min-width:0}
#mhx .mx-avatar-option .mx-avatar{width:100%;max-width:74px;aspect-ratio:1}
#mhx .mx-avatar-option span{font-size:10px;opacity:.8}
#mhx .mx-avatar-option.on{border:2px solid #f0cf72;background:#c9a24b22;box-shadow:0 0 12px #c9a24b55}
#mhx .mx-auth-avatar{width:56px;height:56px}
#mhx .mx-friend-avatar{width:38px;height:38px}
.mx-res{display:flex;gap:10px;margin-left:auto;font-weight:700;font-size:13px}
.mx-res span{background:#0008;border:1px solid #7a622688;border-radius:12px;padding:2px 8px;white-space:nowrap}
.mx-gear{font-size:20px!important;color:#c9a24b!important}
#mhx .mx-auth-pill{padding:5px 8px;border:1px solid #c9a24b;border-radius:14px;background:#0007;color:#f0cf72;font-size:11px;font-weight:800;white-space:nowrap}
#mhx .mx-auth-pill.signed{border-color:#6eaa70;color:#a7e5a2}
.mx-auth-intro{font-size:13px;line-height:1.65;margin:4px 0 12px!important}
.mx-auth-warn{padding:10px;border:1px solid #a87935;border-radius:8px;background:#352512;color:#f5d69a;font-size:12px;line-height:1.7;margin:10px 0}
.mx-auth-error{color:#ff9c8b;font-size:12px;margin-top:10px!important;overflow-wrap:anywhere}
.mx-auth-profile{display:flex;align-items:center;gap:12px;padding:10px;background:#0005;border:1px solid #6eaa7066;border-radius:10px;margin-bottom:10px}
.mx-auth-profile img,.mx-auth-profile>span{width:48px;height:48px;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:#27321e;font-size:24px}
.mx-auth-profile div{min-width:0;display:flex;flex-direction:column;gap:3px;overflow-wrap:anywhere}
.mx-auth-profile small{font-size:11px}
#mhx .mx-google{width:100%;margin:8px 0 10px;background:linear-gradient(#f4f0e8,#d8d0c1);color:#202018}
/* view */
#mx-view{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
.mx-pg{padding:12px 12px 20px;max-width:720px;margin:0 auto;animation:mxin .25s ease-out}
@keyframes mxin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.mx-page-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.mx-page-h h2{font-size:18px;color:#c9a24b;letter-spacing:.3px}
.mx-h-btns{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.mx-panel{background:linear-gradient(#171d11,#10150c);border:1px solid #7a622666;border-radius:10px;padding:10px;margin-bottom:12px;box-shadow:0 2px 10px #0008}
.mx-panel h3{font-size:14px;color:#c9a24b;margin-bottom:8px}
.mx-empty{grid-column:1/-1;opacity:.6;text-align:center;padding:16px 4px}
/* buttons */
#mhx .mx-btn{flex:1;background:linear-gradient(#c9a24b,#7a6226);color:#111;font-weight:800;border-radius:8px;padding:10px 12px;text-align:center}
#mhx .mx-btn.alt{background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf}
#mhx .mx-btn.red{background:linear-gradient(#a8402c,#6e2418);color:#fff}
#mhx .mx-mini{background:#1f4a2e;border:1px solid #7a6226;border-radius:14px;padding:5px 10px;font-size:12px;font-weight:700}
#mhx .mx-link{color:#c9a24b;text-decoration:underline;font-size:12px;padding:2px 4px}
.mx-row{display:flex;gap:8px;margin-top:10px}
.mx-warn{margin-top:8px;padding:6px 8px;border:1px solid #c0462f;background:#c0462f22;border-radius:6px;font-size:12px;color:#f3b4a6}
.mx-dim-t{display:block;opacity:.65;margin-top:6px;font-size:11px}
.mx-chip{display:inline-block;padding:1px 8px;margin:2px 3px 2px 0;border-radius:10px;font-size:11px;font-weight:700;border:1px solid var(--cc);color:#f2ecd8;background:#0006}
.mx-bar{height:8px;border-radius:5px;background:#0009;border:1px solid #7a622666;overflow:hidden;margin:6px 0}
.mx-bar i{display:block;height:100%;background:linear-gradient(90deg,#2e9b4f,#8fe08f);transition:width .4s}
.mx-bar.gold i{background:linear-gradient(90deg,#7a6226,#f0cf72)}
.mx-bar.sm{height:6px;margin:0}
/* nav */
#mx-nav{display:flex;background:linear-gradient(#10150c,#070806);border-top:1px solid #7a6226}
#mx-nav button{flex:1;padding:7px 2px 8px;font-size:11px;opacity:.7;display:flex;flex-direction:column;align-items:center;gap:1px}
#mx-nav button b{font-size:19px;font-weight:400}
#mx-nav button.on{opacity:1;color:#c9a24b;background:linear-gradient(#c9a24b22,transparent);box-shadow:inset 0 2px 0 #c9a24b}
/* cards (ใช้คลาส .card/.art-* ของเกมเดิม — ปรับเฉพาะขนาดภายใน #mhx) */
#mhx .card{flex:none;width:100%;height:auto;aspect-ratio:965/1630;margin:0;cursor:pointer}
#mhx .card .c{pointer-events:none}
.mx-tile{position:relative;min-width:0}
.mx-tile .mx-cnt,.mx-tile .mx-sub{position:absolute;right:2px;bottom:2px;font-style:normal;font-size:11px;font-weight:800;background:#000b;border:1px solid #c9a24b;border-radius:8px;padding:0 5px;color:#f0cf72;z-index:4}
.mx-tile .mx-sub{left:2px;right:auto;bottom:auto;top:2px;font-size:10px;border-color:#7a6226;color:#e8e2cf}
.mx-tile .mx-new{position:absolute;left:2px;top:2px;font-style:normal;font-size:10px;font-weight:900;background:#d0452f;color:#fff;border-radius:6px;padding:0 5px;z-index:4;animation:mxpulse 1s infinite alternate}
@keyframes mxpulse{to{transform:scale(1.15)}}
.mx-dim{opacity:.45}
.mx-lock .card{filter:grayscale(1) brightness(.16);opacity:.75}
.mx-lock .card .c,.mx-lock .card .pl,.mx-lock .card .pr,.mx-lock .card .n,.mx-lock .card .s{visibility:hidden}
.mx-q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;color:#8a8a7a;z-index:4;pointer-events:none}
.mx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(74px,1fr));gap:7px}
.mx-grid-s{grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px;margin-top:8px}
/* lobby */
.mx-show{position:relative;display:flex;flex-direction:column;align-items:center;padding:14px 0 6px;--rc:#c9a24b}
.mx-show-glow{position:absolute;top:8%;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,var(--rc) 0,transparent 68%);opacity:.32;animation:mxglow 3.2s ease-in-out infinite alternate}
@keyframes mxglow{to{transform:scale(1.15);opacity:.5}}
.mx-show-card{position:relative;width:min(46vw,190px);filter:drop-shadow(0 8px 18px #000c);animation:mxfloat 4s ease-in-out infinite;cursor:pointer}
#mhx .mx-show-card .card{font-size:calc(min(46vw,190px)*.13)}
#mhx .mx-show-card .card.art .pl,#mhx .mx-show-card .card.art .pr{font-size:calc(min(46vw,190px)*.12)}
@keyframes mxfloat{50%{transform:translateY(-7px)}}
.mx-empty-card{position:relative;width:min(46vw,190px);aspect-ratio:965/1630;max-height:300px;display:flex;align-items:center;justify-content:center;font-size:64px;color:#c9a24b;border:2px dashed #7a6226;border-radius:12px;background:#0006;opacity:.7}
.mx-show-name{margin-top:12px;font-size:20px;font-weight:800;color:#f0cf72;text-shadow:0 2px 6px #000}
.mx-show-sub{margin-top:2px}
.mx-battle-wrap{text-align:center;margin:8px 0 14px}
#mhx .mx-battle{width:100%;max-width:340px;padding:16px 10px;font-size:22px;font-weight:900;letter-spacing:.5px;color:#1a0d05;border-radius:14px;background:linear-gradient(#f0b24a,#c0462f);border:2px solid #f0cf72;box-shadow:0 0 0 2px #000,0 6px 20px #c0462f77;animation:mxbat 1.8s ease-in-out infinite alternate}
@keyframes mxbat{to{box-shadow:0 0 0 2px #000,0 6px 30px #f0b24a99}}
.mx-battle span{margin-right:6px}
.mx-battle.locked{filter:grayscale(.85);opacity:.75;animation:none!important}
.mx-deckline{margin-top:8px;font-size:12px}
.mx-deckline.ok{color:#8fe08f}.mx-deckline.warn{color:#f3b4a6}
.mx-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#mhx .mx-navtile{background:linear-gradient(#1c2616,#10150c);border:1px solid #7a6226;border-radius:10px;padding:12px 6px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:2px}
.mx-navtile b{font-size:26px;font-weight:400}
/* deck */
.mx-deckstat{display:flex;justify-content:space-around;text-align:center}
.mx-deckstat b{font-size:20px;color:#f0cf72;display:block}
.mx-deckstat b i{font-style:normal;font-size:13px;opacity:.8}
.mx-deckstat .okc{color:#8fe08f}.mx-deckstat .badc{color:#f3b4a6}
.mx-deckstat small{font-size:10px}
.mx-seggrp{display:flex;gap:5px;overflow-x:auto;padding:3px 0;margin-bottom:4px;scrollbar-width:none}
.mx-seggrp::-webkit-scrollbar{display:none}
#mhx .mx-seg{flex:none;padding:4px 10px;border-radius:14px;border:1px solid #7a622688;background:#0007;font-size:12px;white-space:nowrap}
#mhx .mx-seg.on{background:linear-gradient(#c9a24b,#7a6226);color:#111;font-weight:800}
/* gacha */
.mx-banner{border-radius:12px;padding:12px;margin-bottom:12px;border:1px solid #c9a24b;background:radial-gradient(circle at 50% 0,#5a3a1c,#1c1208);box-shadow:0 0 20px #c9a24b44}
.mx-banner-t{font-size:18px;font-weight:900;color:#f0cf72;text-align:center}
.mx-banner-s{font-size:12px;text-align:center;opacity:.85;margin-bottom:8px}
.mx-banner-cards{display:flex;justify-content:center;gap:10px}
.mx-banner-cards .mx-tile{width:28%;max-width:110px}
.mx-pity{display:flex;justify-content:space-between;font-size:13px}
.mx-pity b{color:#f0cf72}
.mx-pullrow{display:flex;gap:10px;margin-top:12px}
#mhx .mx-pull{flex:1;padding:12px 6px;border-radius:12px;background:linear-gradient(#2c5a3a,#1f4a2e);border:1px solid #7a6226;display:flex;flex-direction:column;gap:2px}
#mhx .mx-pull.big{background:linear-gradient(#f0b24a,#b8701f);color:#1a0d05;border:2px solid #f0cf72}
.mx-pull b{font-size:16px}.mx-pull small{font-size:11px}
.mx-reveal .mx-rv{animation:mxflip .5s ease-out both}
@keyframes mxflip{from{opacity:0;transform:rotateY(90deg) scale(.7)}to{opacity:1;transform:none}}
.mx-rv.t-apex .mx-tile,.mx-rv.t-disaster .mx-tile{filter:drop-shadow(0 0 8px #f0cf72)}
.mx-tbl{width:100%;border-collapse:collapse;margin-bottom:8px}
.mx-tbl th,.mx-tbl td{padding:5px 6px;border-bottom:1px solid #7a622644;text-align:left}
.mx-ul{margin:6px 0 0;padding-left:18px;font-size:12px;opacity:.9}
/* collection */
.mx-progs{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;margin:8px 0}
.mx-prog{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;font-size:11px}
/* friends */
#mhx .mx-fmy{text-align:center;padding:10px;border:1px solid #7a6226;border-radius:10px;background:#0006;margin-bottom:10px}
#mhx .mx-code{font:800 30px/1.3 ui-monospace,Menlo,monospace;letter-spacing:6px;color:#f0cf72;margin:2px 0 6px;user-select:all}
#mhx .mx-fadd{display:flex;gap:8px;margin-bottom:10px}
#mhx .mx-fadd input{flex:1;min-width:0;padding:10px;border-radius:8px;border:1px solid #7a6226;background:#0a0d07;color:#e8e2cf;font:700 16px ui-monospace,Menlo,monospace;letter-spacing:3px;text-transform:uppercase}
#mhx .mx-fadd .mx-btn,#mhx .mx-frow .mx-btn,#mhx .mx-fmy .mx-btn{padding:9px 12px;font-size:13px}
#mhx .mx-flist{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}
#mhx .mx-frow{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:linear-gradient(#1c2616,#10150c);border:1px solid #4a5a3a}
#mhx .mx-frow-b{display:flex;gap:6px}
/* login gate */
#mx-gate{display:none;position:fixed;inset:0;z-index:9999;align-items:center;justify-content:center;padding:24px;background:radial-gradient(ellipse at 50% 20%,#2a3320,#0b0f08 70%);font-family:system-ui,'Noto Sans Thai',sans-serif;color:#e8e2cf;text-align:center}
.mx-gate-box{width:min(92vw,360px);display:flex;flex-direction:column;align-items:stretch;gap:10px}
.mx-gate-logo{font-size:56px;line-height:1}
.mx-gate-box h1{margin:0;font-size:26px;color:#f0cf72;letter-spacing:.5px}
.mx-gate-box p{margin:0 0 6px;font-size:14px;line-height:1.7;opacity:.9}
#mx-gate-body{display:flex;flex-direction:column;gap:10px}
#mx-gate .mx-btn{width:100%;padding:12px;border-radius:10px;border:1px solid #c9a24b;background:linear-gradient(#e0b862,#b88a35);color:#1a1405;font:800 15px inherit}
#mx-gate .mx-btn.alt{background:#1c2616;color:#f0cf72}
#mx-gate .mx-google{background:linear-gradient(#f4f0e8,#d8d0c1);color:#202018;border-color:#d8d0c1}
.mx-gate-err{color:#ff9c8b;font-size:12.5px;overflow-wrap:anywhere}
#mx-gate .mx-auth-warn{padding:10px;border:1px solid #a87935;border-radius:8px;background:#352512;color:#f5d69a;font-size:12.5px;line-height:1.7}
/* shop */
.mx-shop-grid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px 10px}
.mx-shopitem{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.mx-shopitem .mx-tile{width:100%}
#mhx .mx-shopitem .mx-btn{width:100%;flex:none;padding:7px 4px;font-size:13px}
.mx-shopitem.t-apex .mx-tile{filter:drop-shadow(0 0 6px #e8b03a99)}
.mx-shopitem.t-disaster .mx-tile{filter:drop-shadow(0 0 10px #d0452f)}
.mx-shopitem.sold{opacity:.55}
.mx-shop-price{margin-top:6px}
.mx-shop-hot{margin-top:8px;padding:6px 8px;border-radius:6px;border:1px solid #d0452f;background:#d0452f22;color:#f3b4a6;font-weight:700;font-size:12.5px}
/* daily missions */
.mx-daily-tile{grid-column:1/-1;border-color:#c9a24b!important;background:linear-gradient(110deg,#3a2b12,#171d11)!important}
.mx-daily-item{padding:9px 0;border-bottom:1px solid #7a622644}.mx-daily-item:last-child{border-bottom:0}
.mx-daily-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.mx-daily-top b{color:#f0cf72;font-size:13px}.mx-daily-top strong{color:#f0cf72;white-space:nowrap}
.mx-daily-item p{font-size:11.5px;opacity:.8;margin-top:3px!important}.mx-daily-foot{display:flex;align-items:center;justify-content:space-between;gap:10px}.mx-daily-foot .mx-btn{padding:6px 12px;max-width:110px;font-size:12px}
.mx-daily-login{display:flex;align-items:center;gap:10px}.mx-daily-login>span{font-size:28px}.mx-daily-login div{flex:1;display:flex;flex-direction:column}.mx-daily-login b{color:#8fe08f;font-size:13px}.mx-daily-login small{font-size:11px}.mx-daily-login>strong{font-size:12px;color:#8fe08f}
/* modal */
#mx-modal{position:absolute;inset:0;z-index:5;display:none;align-items:flex-end;justify-content:center;background:#000a}
#mx-modal.on{display:flex}
.mx-sheet{width:100%;max-width:560px;max-height:88%;overflow-y:auto;background:linear-gradient(#1a2214,#0e120a);border:1px solid #c9a24b;border-bottom:0;border-radius:16px 16px 0 0;padding:12px 12px 18px;animation:mxup .22s ease-out}
@keyframes mxup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.mx-mh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.mx-mh h3{font-size:16px;color:#f0cf72}
#mhx .mx-x{font-size:18px;width:30px;height:30px;border-radius:50%;background:#0008;border:1px solid #7a6226}
.mx-insp{display:flex;gap:12px}
.mx-insp-card{flex:0 0 38%;max-width:170px}
.mx-insp-info{flex:1;min-width:0}
.mx-stats{display:flex;gap:12px;margin:4px 0;font-weight:700}
.mx-stats b{color:#f0cf72}
.mx-desc{font-size:12px;line-height:1.5;margin:6px 0;opacity:.95}
.mx-own{font-size:12px;opacity:.85}
.mx-tabs{display:flex;gap:6px;margin-bottom:8px}
#mhx .mx-tab{flex:1;padding:8px;border-radius:8px;background:#0007;border:1px solid #7a622688;font-weight:700}
#mhx .mx-tab.on{background:linear-gradient(#c9a24b,#7a6226);color:#111}
.mx-rule{margin-bottom:9px}.mx-rule b{color:#f0cf72;font-size:13px}.mx-rule p{font-size:12.5px;line-height:1.55;opacity:.95;margin-top:2px}
.mx-stat{display:flex;gap:10px;align-items:flex-start;margin-bottom:7px;font-size:12.5px}
.mx-stat>span{font-size:22px;width:30px;text-align:center}.mx-stat b{color:#f0cf72}
.mx-fld{display:block;font-size:12px;margin-bottom:10px}
.mx-fld input{display:block;width:100%;margin-top:4px;padding:9px;border-radius:8px;border:1px solid #7a6226;background:#0009;color:#e8e2cf;font:inherit}
.mx-chk{display:flex;gap:8px;align-items:center;font-size:13px}
/* combos */
.mx-cycle{margin-top:8px;padding:8px;border-radius:8px;background:#0006;border:1px dashed #7a6226;font-size:12.5px;line-height:1.6}
.mx-combo{border:1px solid #7a622655;border-radius:8px;margin-bottom:7px;background:#0a0d07;overflow:hidden}
#mhx .mx-combo-h{width:100%;display:flex;align-items:center;gap:9px;padding:8px 10px;text-align:left}
.mx-combo.open .mx-combo-h{background:#c9a24b1a}
.mx-cic{width:34px;height:34px;border-radius:50%;background:#0009;border:1px solid #c9a24b;display:flex;align-items:center;justify-content:center;font-size:19px;overflow:hidden;flex:none}
.mx-cic img{width:100%;height:100%;object-fit:cover}
.mx-combo-h b{font-size:14px}.mx-combo-h small{margin-left:auto;font-size:11px}.mx-combo-h i{font-style:normal;color:#c9a24b}
.mx-combo-b{padding:4px 10px 10px}
.mx-tier{display:flex;gap:9px;margin:7px 0;font-size:12.5px}
.mx-tier>i{flex:none;font-style:normal;font-size:10px;font-weight:800;background:#c9a24b;color:#111;border-radius:6px;padding:2px 6px;height:max-content}
.mx-tier b{color:#f0cf72;font-size:12px}.mx-tier p{opacity:.95;line-height:1.45}
.mx-mons{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#mhx .mx-mon{padding:3px 9px;border-radius:12px;background:#1f4a2e;border:1px solid #7a6226;font-size:11.5px}
#mhx .mx-mon.off{opacity:.45;background:#222}
#mx-toast{position:absolute;left:50%;bottom:72px;transform:translateX(-50%) translateY(10px);background:#000d;border:1px solid #c9a24b;color:#f0cf72;padding:8px 14px;border-radius:18px;font-size:13px;opacity:0;pointer-events:none;transition:.2s;z-index:9;max-width:90%;text-align:center}
#mx-toast.on{opacity:1;transform:translateX(-50%)}
/* mode select */
#mhx .mx-mode{width:100%;display:flex;align-items:center;gap:12px;text-align:left;padding:12px;margin-bottom:9px;border-radius:12px;background:linear-gradient(#1c2616,#10150c);border:1px solid #7a6226;position:relative}
#mhx .mx-mode>b{font-size:28px;font-weight:400;width:40px;text-align:center}
#mhx .mx-mode strong{display:block;font-size:16px;color:#f0cf72}
#mhx .mx-mode small{display:block;font-size:12px;opacity:.85;margin-top:2px}
#mhx .mx-mode .mx-rw{color:#8fe08f;opacity:1}
#mhx .mx-mode.last{border-color:#f0cf72;box-shadow:0 0 10px #c9a24b55}
#mhx .mx-mode:disabled{opacity:.5;filter:grayscale(.7)}
#mhx .mx-soon{position:absolute;right:10px;top:10px;font-style:normal;font-size:11px;font-weight:800;background:#c9a24b;color:#111;border-radius:10px;padding:2px 8px}
/* surrender (อยู่นอก #mhx) */
#mx-sur-btn{display:none;position:fixed;z-index:150;padding:6px 10px;border-radius:14px;border:1px solid #c0462f;background:#000a;color:#f3b4a6;font:700 12px system-ui,'Noto Sans Thai',sans-serif}
#mx-sur{display:none;position:fixed;inset:0;z-index:300;align-items:center;justify-content:center;background:#000b;font-family:system-ui,'Noto Sans Thai',sans-serif}
#mx-sur.on{display:flex}
.mx-sur-box{width:min(86vw,340px);padding:18px;border-radius:14px;text-align:center;color:#e8e2cf;background:linear-gradient(#1a2214,#0e120a);border:1px solid #c9a24b}
.mx-sur-box h3{margin:0 0 8px;color:#f0cf72;font-size:18px}
.mx-sur-box p{margin:0 0 14px;font-size:14px;line-height:1.6}
.mx-sur-box b{color:#f3b4a6}
.mx-sur-row{display:flex;gap:10px}
.mx-sur-row button{flex:1;padding:10px;border-radius:8px;border:0;font:800 14px inherit;color:#fff;background:linear-gradient(#2c5a3a,#1f4a2e)}
.mx-sur-row button#mx-sur-yes{background:linear-gradient(#a8402c,#6e2418)}
`;

function build() {
  const st = document.createElement('style'); st.id = 'mhui-css'; st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);
  root = document.createElement('div'); root.id = 'mhx';
  root.innerHTML = '<div id="mx-top"></div><div id="mx-view"></div><div id="mx-nav"></div><div id="mx-modal"></div><div id="mx-toast"></div>';
  document.body.appendChild(root);
  topEl = $('#mx-top', root); viewEl = $('#mx-view', root); modalEl = $('#mx-modal', root);
  root.addEventListener('click', e => {
    if (e.target === modalEl) { playUiSfx('tap'); return closeModal(); }
    const t = e.target.closest('[data-act]'); if (!t || !root.contains(t)) return;
    if (t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    playUiSfx(uiSfxKind(t.dataset.act, t));
    act(t.dataset.act, t.dataset, t);
  });
}

/* ---- เชื่อมกับเกม ---- */
const API = {
  version: '1.0',
  config: CONFIG,
  show() { closeModal(); root.classList.add('on'); renderTop(); renderView(true); },
  hide() { root.classList.remove('on'); },
  getDeck() { return S.deck.slice(); },
  startBattle
};
let lastLevel = CONFIG.battle.defaultLevel, CHAL = null;   // CHAL = เด็คเพื่อนที่กำลังท้าสู้
function startBattle(lv, chal) {
  CHAL = chal || null;
  if (!validateDeck(S.deck).ok) { openModal(needDeckHTML()); return; }
  if (lv && CONFIG.battle.levels[lv]) lastLevel = lv;
  closeModal(); API.hide();
  try { if (typeof window.startGame === 'function') window.startGame(); }
  catch (e) { console.error('[MHUI] startGame error', e); API.show(); }
}
function hookGame() {
  /* (3) ให้เกมใช้เด็คของผู้เล่นแทน mkDeck() เดิม — เฉพาะฝั่งผู้เล่น (เรียกครั้งแรกใน startGame) และเฉพาะเมื่อเด็คถูกกฎ */
  try {
    if (typeof window.mkDeck === 'function' && typeof window.startGame === 'function' && !window.mkDeck.__mhui) {
      const _mk = window.mkDeck, _sg = window.startGame; let calls = 0;
      const mk = function () {
        const base = _mk.apply(this, arguments), n = calls++;
        if (n === 0 && CONFIG.applyDeckToGame && validateDeck(S.deck).ok && typeof window.shuffle === 'function') return window.shuffle(S.deck.slice());
        if (n === 1 && CHAL && CHAL.deck && typeof window.shuffle === 'function') return window.shuffle(CHAL.deck.slice());   // ฝั่ง AI ใช้เด็คของเพื่อน
        return base;
      };
      mk.__mhui = 1; window.mkDeck = mk;
      window.startGame = function () { calls = 0; return _sg.apply(this, arguments); };
    }
  } catch (e) { console.warn('[MHUI] deck hook skipped', e); }
  /* (2) ปุ่มกลับล็อบบี้ในหน้าจอจบเกม (#ov) */
  try {
    const ov = document.getElementById('ov');
    if (ov && !document.getElementById('mx-backlobby')) {
      const b = document.createElement('button'); b.id = 'mx-backlobby'; b.textContent = '🏠 กลับล็อบบี้';
      b.style.cssText = 'margin-top:4px;background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf';
      b.onclick = () => { if(LIVE.active&&!curG()?.over)abandonLiveMatch(); if(LIVE.roomRef)cleanupLive(false); ov.style.display = 'none'; API.show(); };
      ov.appendChild(b);
    }
  } catch (e) {}
}

/* ---- ระดับความยาก + รางวัลหลังจบเกม + ปุ่มยอมแพ้ ---- */
function curG() { try { return G; } catch (e) { return null; } }
function hookBattle() {
  /* ใช้ระดับความยากตอนเริ่มเกม: จำกัดระดับยูนิตที่ AI ลงได้ (เลือด/Cost AI เท่าผู้เล่น) */
  const maxIdx = lv => RARITY.indexOf((CONFIG.battle.levels[lv] || CONFIG.battle.levels.normal).aiMax);
  const aiAllowed = (key, lv) => { if (lv === 'friend') return true; const c = CARDS[key]; return !c || c.k !== 'm' || RARITY.indexOf(c.r) <= maxIdx(lv); };
  try {
    const _sg = window.startGame;
    window.startGame = function () {
      const r = _sg.apply(this, arguments);
      try {
        const g = curG();
        if (g && g.p) {
          g._mxLv = CHAL ? 'friend' : lastLevel; g._mxDone = false; g._mxFriend = CHAL ? CHAL.name : '';
          /* เอายูนิตที่เกินระดับออกจากเด็ค/มือ AI แล้วแทนด้วยการ์ดที่ลงได้ (ขนาดเด็คเท่าเดิม ไม่ให้มือค้าง) — ไม่ทำกับเด็คเพื่อน */
          if (!CHAL) {
            const P = g.p[1], ok = P.deck.concat(P.hand).filter(k => aiAllowed(k, lastLevel));
            const fix = k => aiAllowed(k, lastLevel) ? k : ok[Math.floor(Math.random() * ok.length)];
            if (ok.length) { P.deck = P.deck.map(fix); P.hand = P.hand.map(fix); }
          }
          if (typeof window.render === 'function') window.render();
        }
        clearReward();
      } catch (e) { console.warn('[MHUI] difficulty skipped', e); }
      return r;
    };
    /* กันไว้อีกชั้น: AI ไม่เลือกลงยูนิตที่เกินระดับ */
    const _ao = window.aiOk;
    if (typeof _ao === 'function') window.aiOk = function (key) {
      const g = curG();
      if (g && g._mxLv && !aiAllowed(key, g._mxLv)) return false;
      return _ao.apply(this, arguments);
    };
    if (typeof window.playCard === 'function' && !window.playCard.__mhDaily) {
      const oldPlay = window.playCard;
      const wrappedPlay = function (p, i) {
        const g = curG(), key = g && g.p && g.p[p] && g.p[p].hand[i], c = key && CARDS[key];
        const ok = oldPlay.apply(this, arguments);
        if (ok && p === 0 && g && !g.over && c) {
          if (c.k === 'm') bumpDaily('unitsPlayed');
          if (c.k === 'i' && !c.token) bumpDaily('itemsUsed');
        }
        return ok;
      };
      wrappedPlay.__mhDaily = 1; window.playCard = wrappedPlay;
    }
    ['attackUnit','attackPlayer'].forEach(function (name) {
      const oldAttack = window[name];
      if (typeof oldAttack !== 'function' || oldAttack.__mhDaily) return;
      const wrappedAttack = function (u) {
        const wasAt = !!(u && u.at), r = oldAttack.apply(this, arguments);
        if (u && u.o === 0 && !wasAt && u.at) bumpDaily('attacks');
        return r;
      };
      wrappedAttack.__mhDaily = 1; window[name] = wrappedAttack;
    });
  } catch (e) { console.warn('[MHUI] battle hook skipped', e); }

  /* ปุ่มยอมแพ้ + หน้ายืนยัน */
  const sb = document.createElement('button'); sb.id = 'mx-sur-btn'; sb.textContent = '🏳 ยอมแพ้';
  sb.style.cssText = CONFIG.battle.surrenderBtnCss; sb.onclick = () => { surDlg.classList.add('on'); };
  document.body.appendChild(sb);
  const surDlg = document.createElement('div'); surDlg.id = 'mx-sur';
  surDlg.innerHTML = `<div class="mx-sur-box"><h3>🏳 ยอมแพ้?</h3>
    <p>ถ้ายอมแพ้ตอนนี้ จะ<b>ไม่ได้รับเหรียญและเพชรเลย</b><br><small>(เผลอกดเริ่มเกม? กดยอมแพ้เพื่อกลับล็อบบี้ได้เลย)</small></p>
    <div class="mx-sur-row"><button id="mx-sur-no">สู้ต่อ</button><button id="mx-sur-yes">ยอมแพ้</button></div></div>`;
  document.body.appendChild(surDlg);
  document.getElementById('mx-sur-no').onclick = () => surDlg.classList.remove('on');
  document.getElementById('mx-sur-yes').onclick = () => {
    surDlg.classList.remove('on');
    const g = curG(); if (!g || g.over) return;
    g.over = true; g._mxDone = true;
    try { sel = null; } catch (e) {}
    if(LIVE.active){g._mxSurrenderBy=AUTH.user&&AUTH.user.uid;abandonLiveMatch();}
    const t = document.getElementById('ovt'); if (t) t.textContent = 'ยอมแพ้ 🏳';
    showReward('surrender', g);
    const ov = document.getElementById('ov'); if (ov) ov.style.display = 'flex';
  };

  /* ตรวจจบเกม → ให้รางวัล (ครั้งเดียวต่อเกม) + ซ่อน/แสดงปุ่มยอมแพ้ */
  setInterval(() => {
    const g = curG();
    sb.style.display = (g && g.p && !g.over && !root.classList.contains('on')) ? 'block' : 'none';
    if (g && g.p && g.over && !g._mxDone) { g._mxDone = true; showReward(g._mxSurrenderBy ? (g._mxSurrenderBy === (AUTH.user&&AUTH.user.uid) ? 'surrender' : 'win') : (g.p[0].hp <= 0 ? 'lose' : 'win'), g); }
  }, 250);
}
function clearReward() { const o = document.getElementById('mx-reward'); if (o) o.remove(); }
function showReward(res, g) {
  recordDailyBattle(res, g);
  const B = CONFIG.battle, isFriend = g._mxLv === 'friend';
  const L = isFriend ? Object.assign({}, B.friend, { name: (g._mxLivePvP ? 'PvP กับ ' : 'เด็คของ ') + (g._mxFriend || 'เพื่อน') }) : (B.levels[g._mxLv] || B.levels.normal);
  let r = res === 'surrender' ? B.surrender : (g._mxLivePvP ? B.liveFriend[res] : L[res]);
  let friendLimitReached = false;
  if (isFriend && res !== 'surrender') {
    ensureDaily();
    if ((S.daily.friendRewarded || 0) >= B.liveFriend.dailyLimit) {
      r = { gold: 0, gems: 0 }; friendLimitReached = true;
    } else {
      S.daily.friendRewarded = (S.daily.friendRewarded || 0) + 1;
    }
  }
  S.gold += r.gold; S.gems += r.gems; save(); try { renderTop(); } catch (e) {}
  clearReward();
  const t = document.getElementById('ovt'); if (!t) return;
  const lbl = res === 'win' ? '🏆 รางวัลชัยชนะ' : res === 'lose' ? '💔 รางวัลปลอบใจ' : '🏳 ยอมแพ้ — ไม่ได้รับรางวัล';
  const capNote = friendLimitReached ? '<small style="color:#e8b85b">รับรางวัลโหมดเพื่อนครบ ' + B.liveFriend.dailyLimit + ' เกมของวันนี้แล้ว (ยังเล่นต่อได้)</small><br>' : (isFriend && res !== 'surrender' ? '<small style="opacity:.75">รางวัลโหมดเพื่อน · เหลือโควตาวันนี้ ' + Math.max(0, B.liveFriend.dailyLimit - S.daily.friendRewarded) + ' เกม</small><br>' : '');
  const el = document.createElement('div'); el.id = 'mx-reward';
  el.style.cssText = 'margin:6px 0 10px;text-align:center;font-size:15px;line-height:1.6;color:#f0cf72';
  el.innerHTML = `${lbl}<br>` + (res === 'surrender' ? '' : `<b>🪙 +${r.gold} &nbsp; 💎 +${r.gems}</b><br>`) + capNote + `<small style="opacity:.75">ระดับ: ${esc(L.name)}</small>`;
  t.insertAdjacentElement('afterend', el);
}

function boot() {
  try { const m = document.createElement('meta'); m.name = 'format-detection'; m.content = 'telephone=no,email=no,address=no'; document.head.appendChild(m); } catch (e) {}
  load(); build(); hookGame(); installLiveGameHooks(); hookBattle(); buildGate();
  root.classList.add('on'); renderTop(); renderView();
  initFirebaseAuth();
  window.MHUI = API;
}
if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);

})();
