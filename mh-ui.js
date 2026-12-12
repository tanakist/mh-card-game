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

/* แทนที่ไอคอนซินเนอร์จี: Elder Dragon (ED), Leviathan (Lev), หลับ (s) */
(function () {
  const cic = window.CIC || (window.CIC = { r: {}, e: {} });
  cic.r = cic.r || {}; cic.e = cic.e || {};
  cic.r.ED = 'data:image/webp;base64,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';
  cic.r.Lev = 'data:image/webp;base64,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';
  cic.e.s = 'data:image/webp;base64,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';
  window.__MH_CIC_OVR = { r: { ED: cic.r.ED, Lev: cic.r.Lev }, e: { s: cic.e.s } };
})();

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
  daily: { extra: 5, pvpChance: .35 },   // ภารกิจรายวัน: เสริมกี่ใบ (1 ใบ/หมวด: play·element·tribe·mode·combo) · โอกาสมีภารกิจ PvP เพิ่ม
  hunterHp: 700,                  // เลือดบ้านของทุกฝ่าย (เดิม 500): ผู้เล่น ศัตรู/บอสด่าน และ PvP สดทั้งสองฝั่งเท่ากัน · ใช้เป็นเพดานฮีลด้วย
  start: { name: 'นักล่า', gold: 500, gems: 3000, tickets: 50 },   // ทรัพยากรตอนเริ่มเล่นครั้งแรก
  battle: {
    defaultLevel: 'normal',
    // ระดับความยาก VS AI — ปรับตัวเลขได้ที่นี่
    //  aiMax = ระดับยูนิตสูงสุดที่ AI ลงได้ (เลือด/Cost ของ AI เท่าผู้เล่น ไม่ปรับ)
    //  win/lose = รางวัลเมื่อชนะ/แพ้ (แพ้ได้น้อยกว่าชนะ) · ยอมแพ้ = surrender (ไม่ได้อะไรเลย)
    levels: {
      easy:   { name: 'ง่าย',    icon: '🌱', desc: 'AI ลงยูนิตได้ถึงระดับ Epic เท่านั้น',          aiMax: 'epic',     win: { gold: 225, gems: 115 }, lose: { gold: 50, gems: 25 } },
      normal: { name: 'ปานกลาง', icon: '⚔',  desc: 'AI เริ่มลงยูนิตระดับ Apex ได้',                 aiMax: 'apex',     win: { gold: 500, gems: 250 }, lose: { gold: 90, gems: 45 } },
      hard:   { name: 'ยาก',     icon: '🔥', desc: 'AI ลงยูนิตระดับสูงสุด (Disaster) ได้',          aiMax: 'disaster', win: { gold: 900, gems: 450 }, lose: { gold: 135, gems: 65 } }
    },
    friend: { win: { gold: 400, gems: 200 }, lose: { gold: 100, gems: 50 } },   // ท้าสู้เด็คเพื่อนแบบ AI คุม
    liveFriend: { win: { gold: 600, gems: 300 }, lose: { gold: 200, gems: 100 }, dailyLimit: 3 }, // PvP จริง: รับรางวัลได้ 3 เกม/วัน
    surrender: { gold: 0, gems: 0 },                 // ยอมแพ้ = ไม่ได้รางวัล
    surrenderBtnCss: 'top:calc(8px + env(safe-area-inset-top,0px));right:8px'   // ตำแหน่งปุ่มยอมแพ้ในเกม (ย้ายได้)
  },
  newbie: { pity: 50 },   // ตู้ผู้เล่นใหม่ (เฉพาะไอดีใหม่) การันตี Apex/Disaster ภายใน N ครั้ง · ปิดตู้เมื่อได้ Apex ขึ้นไป · ตั๋วเริ่มต้นดูที่ start.tickets
  cycle: {
    hours: 12,                    // ความยาวรอบรีเซ็ต (ชม.) — รอบเริ่ม 00:00 / 12:00 ตามเวลาเครื่อง · ใช้ร่วมกันทั้งร้านค้า/หน้าตู้/ด่าน/เรดบอส/ท้าทาย
    questBonusScale: 1,           // รางวัลผ่านด่านรอบละครั้ง = รางวัลผ่านครั้งแรก (💎🎫🪙 ไม่รวมการ์ด) × ค่านี้ · ถ้าเศรษฐกิจเฟ้อให้ลด เช่น 0.25
    cndFeatured: 2,               // จำนวนเควสต์ท้าทาย "เด่นประจำรอบ" (สุ่มหมุนทุกรอบ)
    cndFeaturedMul: 2,            // ตัวคูณรางวัลของเควสต์เด่นประจำรอบ (โบนัสรอบ + รางวัลชนะซ้ำ)
    raidStack: true,              // true = คะแนนเรดบอสทุกครั้งที่เล่นในรอบเดียวกันทบกัน · false = นับแค่ครั้งที่ดีที่สุดของรอบ
    raidFeaturedMul: 1.5          // บอสเด่นประจำรอบ (สลับ Alatreon/Fatalis ทุกรอบ) ได้รางวัลตามระดับคะแนน × ค่านี้
  },
  shop: {
    slots: 5,                 // จำนวนการ์ดต่อรอบ (12 ชม.)
    apexChance: 0.3,          // โอกาสที่แต่ละช่อง (ที่ไม่ใช่ช่อง Disaster) จะเป็น Apex แทน Epic
    disasterChance: 0.2,      // โอกาสที่รอบนั้นจะมี Disaster วางขาย (มีได้ไม่เกิน 1 ใบ/รอบ)
    prices: { epic: 2000, apex: 8000, disaster: 25000 }   // ราคา (เหรียญทอง) ตามระดับความหายาก
  },
  gacha: {
    // เรทออกต่อ 1 ครั้ง (รวม 100) — ไอเทมนับเป็น Common, สถานที่นับเป็น Rare
    // สมดุลใหม่: Apex+Disaster รวม 8% (เดิม 6%) · Epic 14% · ของพื้นฐานลดลงเล็กน้อย
    rates: { common: 51.9, rare: 30, epic: 13, apex: 5, disaster: 0.1 },   // Disaster (สูงสุด) 0.1% · Apex 5%
    ultra: { rate: 0, tribes: ['ED', 'Lev'], els: ['d', 's'] },   // ปิดเรทแยกกลุ่มพิเศษ: การ์ด Disaster ทุกใบใช้เรทพื้นฐานเท่ากัน ยกเว้นใบหน้าตู้ที่เพิ่มเรท
    pity: { at: 1000, softStart: 900, softStep: 0.8 },   // ปรับให้เข้ากับเรท Disaster 0.1%: soft pity เริ่มครั้งที่ 900 · การันตีครั้งที่ 1000   // Disaster: ตั้งแต่ครั้งที่ softStart เรทเพิ่มครั้งละ softStep% (น้ำหนัก) · ครบ 'at' ครั้ง = การันตี
    apexPity: { at: 30 },          // ครบ N ครั้งโดยไม่ได้ Apex/Disaster = ครั้งถัดไปการันตี Apex ขึ้นไป (ตัวนับแยกจากตัวนับ Disaster)
    tenGuarantee: 'epic',         // สุ่ม 10 ครั้งการันตีอย่างน้อยระดับนี้ 1 ใบ
    cost: { one: { ticket: 1, gems: 160 }, ten: { ticket: 10, gems: 1500 } },  // ใช้ตั๋วก่อน ไม่พอใช้เพชร
    dupeGold: { common: 10, rare: 30, epic: 80, apex: 250, disaster: 600 },    // ได้ซ้ำเกินโควตา → แปลงเป็นเหรียญ
    featuredSet: { apex: 2, disaster: 1 },     // หน้าตู้ต่อรอบ: Apex 2 ใบ + Disaster 1 ใบ (คัดจากยูนิตทั้งหมด หมุนเวียนทุกรอบ ไม่ซ้ำรอบก่อน)
    featuredBoost: { apex: 0.55, disaster: 0.5 },   // เมื่อสุ่มได้ระดับนั้น โอกาสที่จะเป็น "ใบหน้าตู้" (ที่เหลือสุ่มจากทั้งระดับ)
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
const hunterCap = () => Math.max(500, Math.round(+CONFIG.hunterHp || 500));   // เลือดบ้านผู้เล่น (โหมดเล่นเดี่ยว)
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
/* รูปโปรไฟล์ฝังในโค้ด (WebP 320px) — ไม่ต้องพึ่งไฟล์ assets/profile-N.png */
const PROFILE_IMG = {
  1: 'data:image/webp;base64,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',
  2: 'data:image/webp;base64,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',
  3: 'data:image/webp;base64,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',
  4: 'data:image/webp;base64,UklGRvbnAABXRUJQVlA4WAoAAAAQAAAAPwEAMwEAQUxQSKtKAAABDEZu24ZJ/v/txlLa7R4RCty2Ubrj4fEf6iG1wevR7r6QEy10zxY12FwfWRCnFArxOq/R1A8MiiI0Z3bDBGhTM3kZ4JxjMbUeSvwYwNQDB7Mfsw2DI4l2cNGmsQFOUFS1R/HWWBLL5gEONnXcauqU6zuGRoeV3OAY0cd5Lm8AsT0/39Nt7rLs4ickB+IvxyEmE1/KaikFo0IqqsgsL+bm+buQUfjGu7tg/fZfKH/Ytimyk23fVVU9s9aKC3F3IIFACE5wdwnuDsFdb1wDN+4k3Li7O9wQJIQoJAGiSIyVlWTJTJd097lt09XVPWutZOXPiIAF207c5gUKxksxqyQEdvKJR9tu1bZVLVwjJ9LIIdUSONQAIh4KYbm7QwYZ1+9N3SJ3dxd8rTl6a22O5zmzt1/aogARIQu2rbptdkCyZAnxuFwuIClpP2lt+TBHDHI5zprrreUqiLzhx103/r7bTxvNqYX5sA47nHjORWcfNKIdEXnN03BOtOGVX1UHEWAW/nDj1qJlQX73h340AArznj2gFCCan4cJoh2fqwW0xF93bNmtS68ReWpxPsNu/gM6AObc0JGINzMIolEvBAj8BhRu7U4t0odxIup0UyGql8D8i1uT16zgUfeHfChfFTF9FJEnOGOsBQrgHtEOc+ArH5i2TXMyjNPe86F9rX281oE8Ti3Xh3m0wWfwTclTf0TzuQQn+k+AotK6iMeIBLVsH486TC4ZI8PwEmKsmVjvEWhlTMk+HzdPLd2H0wY/QgaB1njIaxZGUJ8v4evAGB8vCc6o5fsIGrg0MCXj40WvEdKZNcJddJsJ3wRBoKLf2lPC3+LtPAw6LJki7mn6i3HR5hv4JV8YGH9Myhkt28VetYxROL1cw2ijDmWXgftLNobCg+S1fOcyu7CyvstDE5SMVoeSKBMfHUeivLBzIE0ME64akLgCYy2XTTajgq6DCkpeFf47uKyemrPNwteIl2V3loFtJe5xZbDHWqp/xPdvlciPntWRiY2P18grK18ext/dWHYjWK+/oAMLQcPGdvwYbTu0hTIetXv6IOKJLHzFdowKD85mun6pljgn+yYX7C2owILCJ46wLo+PJRItEc/Ye/LNxJMl9vQY8cWDFRuSyO4+jkK0sEPmhtSjO5M2kBiXzH5Ow5ZO7EpCMNaydPV0wNK3HBnEaaQMTRgbhantiWVtFjapN1ritKwVg9NVDhsYs43jpgTtjrn7EeU4a0lsh/FY3MnRgjLqWQ0bxsfHPTKmsEfPQhoVTa0ULFujMg7K2AgNVvQh7opwKUqvjiLmtRycDu05HatjSY8DbeaVYJsiTswWJGjPmJs2Cldkc5iYHskgAY1plYw7i8kNQMO1eeK8Rbgmp16PqbB+bxLkQv5naGtHoKL5nd2bjDEuPC9HQxaHcbugdcMB5Hleajsq6OyY5Ewe+TaJFCH47WEDvt+jJSChmCA6YhEK4cnkkROVU6GTXc4TrjRn3PMSkWj3fSJfVFC3d7LzcwkmOPVcGWrbLeFZEml3ez/WwLw8NPas632j30RQh2vIIze6/AVjpXmocDLz7EgmJK6V/Xc7a/zLs5LNqlFh7Vu3nbFTD2FfNyHsYOIHKMef50mk0VT5t1BbRPXVXYkEW5f7+txdQEM97kwrfpwGrwkTMOHO5DEurH35Ycfe/u6sGsQfbRIwOgAQLf/5pav3G5S3s4Uzjx6FdOCT1DZWsFbvoqEQ4K9LWq+rPcwr+W5dAV0o4JbUlBM0Jtu2Cf3NhZUZnXa99rVf6gEgUr5/afGq2nYeR2yF+YNZL54xsm18W5XifAc05rYi4mllps17aJDFCL+c1IY4Xyf7uly3DJBa4j7iKZZxuvq8NKL6AUT5Tc596y8ACKRUpesmCaL9p8VwHce6AtDzXzpxwxzRIY5LmbDYf6stU3dSxVsoaCWBWWflSfB1rq/DBYtin1a4PdXPqBV9cR4NrN5l3wdnFgFoa1/g+hQGHCoNgLopj+64f2iMw9l95LyN04yg1p/CNyb2fLoZlTzr1Pa2/bh5iIul1rgi1XK6aKueddmzPFS1VnlXrnPDLKA7ZAiEi6UjLhKP09w5nRhPu8H2sbE8dU9sus70cI+ox2V/AHHLqQzOynDG7QtzN+ICiiiMlNTJEpziZ5ComfiygQM6WtLqLrzC00tI2/dQNLEnQPGpTWLPOtHX5ep/LF9sg5jeTLPjcE+3ZSHSrIHJUsrDklVx73JGQeLiswOcR4LSTOU7JWMTXyhMHE3rulFpLogG374Y8FXc96iwcEiq9WgnKf/7GZx5lVrOE8djL5LemPgLfLOiJ+eppt0nkImsDaAn9l+neeI063tLTXyEsSpruGZPyqWptlHrOSgGJYvWaQiCDKYXLyO9UhgYH/eTSPMKavs1ZIJ8LXlW3DJgXXUZK8GG31eNSMZ9d2yNvyflWRo1sMG3zqNyaaKLvuULXB8Mp+PC4h9syXNTTM/ZUEHSE6Hmof6xZ93km9gAlyxBq+Bo8lgKNdDxkoX7WKGL+MPVTOJ6ATQxPtk9bvxZyjj34uROS4yE6rvWOVQUi0vats/VIpDG2ZOcQV6Kr8O58+J8hSWlIR6702sBjic3S4H3dk3LFY+2qXfWNKMi+BPiA8S6pLOinV5Sls9JCV5LOeYqfFR10Xy7PxPkXTaXoCaGZZWA7JEj15Qa0ZeHkJvTytERoU4hEgxW3DaU1g38OItLWPvjPotgSj63fdS1l3PKHz/D6s8C6WcUEAcWDf4Br21BJJy95VWQJiVuEdb8bwyt9UQA4/FtD7/hD0BLE6TY7ys5d5Gih00BlHaktP2BaQhEBAgsRJeInVTQj/Ugzl0d5tvw03JXhcBXh+aIhMfW1uvaAtad360HlJvpCy1Z9UjiyWaPNnoH8LW7YA9BhB1a6pgAheVuGOID/jyOHDWPsz7LXceErvox+eRutjx4Ld1VufklX2sEUqfW+5J7CYmkiKf97bVQqVy16bY2SqRdAZZTD+kJUsl44KVhjpM8OtoV5CC1lAL+ee2UrmunBk3VEVc9P0chbm4Fe1rhPeaxROj7/uy8Hjn4w4MCFzLoThjdwOpb25BgiaD7ITOUgW1MCEveuumErmwt83p0OlzSGooJVg4hYY0/UbdvntsMfakdHdMJLZgc270cFZWuIszYLRHIecWPacUHmPIKACasZUpjnHWaq4sqYzceu5dSrmQ9oqMWnGthFUDiMLHQaoAUS9UGCI2EubejfUmP9op0kMkEgZa+rB1FYu2iNN+CzE4D6WhxO87j0I5PAYfUoOuFpaHEQmvpdItKa8zdwwpkgn0GmZHaMsZIzKgivvZQS4LGQ2an/UysauQxQXTAr5Cat0cc0RowkC0FtSYl1CrUDa3Ii2vh9kobF6C3zCtrjxGCHijZ7FD4oULwHHWYgNTY8S4MVRVC24T0bA3YWo4prwym7ULWQOHjTuITkjCftSKxlpxBd5T2ZofRwT6U82jwFCiVtWGYI9uFPEvLV0GBFajHEReC9a8xRqkvxiYafLzdfq24mKD8o1ZjGmaFwiSeE3TwP/BNJrkO1iDczNwlnOhRtH94QZ00uEtQLkcPp9dEFHxspo1o/pw48+5e9au7l9E4nHvstuh6sWqzMYjYChSYSH1ba7DNhWCDfjyAKnjvJYGKSdSMMD7+PZYYb+4jeu/7v/PC86ZHQeuSnVJJrV+FOtS8NHbhSReqqHVvjcDx6MQFy/amCjoTvlZSu03thDah+l/WrI8SRJflJtCaljTamvV7Fg36P3xjVWUYAwmhYg+EVjMxklCnkWj1SySBUBp3eqDeu1Z4szt5zdh2fB3roO1Mj4AGps8Ow5VV2y2FDDK1qfBkUZWIVPkhyipZqJZK4/48XQQz9/Vlbmp4o5eykZi3Q7P9jx5t9otFSBbRlA2NpYdWdPgczxy4Bip7qCLXcDFIDS0EtaYVPurevaFhQxr4EZRSH8MEnVp3eDMdVMjRXtXwTSi0+89HkkdnY4YPnWBQyLeujFKqivkWMZQM9+CtbSqu8Y2P30a+9yt5VPkpjl0oGJY3xOXEeXP0H1VIY/zp+gjKe3zHKDQ6vQyzSGSGA48ogMeLFpJNgSAWf/6uEDkauCZDyp6kNG18M/y/gs40RmWs1Lkd9F3MWtD40HfYQkXC6nGErx2ITq8SCp/70M0qHmMd4lUS5NHt50EihBOuini4uRnm0QfPdVAjCOcHjqIc40/E7bJE+SRjVw2USpk01wlmRqifexANV8ZDBT3/8xqsBUVxMLqIm0g0szOOuMaC+hAGF1rMzpQKj4tn4etIbbgrHvBVQRNwLgB75IKjLMULsU3UAe4gXkEfp4MCmJjOv4q8ZnXGzmu6OhWNE4mrKC+es7o1FS0tRWDTqJwfqWKOC4mk6oqkl4z28TDP8bfl8m7jURjXjAyn4cvDS1qYYEdGD1u2RY/mtAK+fxPalZKuiIMWSu2i5+YdIrgmNlHtLQtQF4nunvPoBf9yLktctA4OajY7Oe8yx2JklFzrHtW9YllaUnYv6GYdLPxPqwF1gU53UPGwC1SJ5SgifIsp1O3271MbD6tpH0/z/akBp3emg9WbNxPDOL0APzOP0fm750OZZGkdHcztSYy/FyelltL3dSaiW1ETJPp7FM0vTFL8cD0nes0vnMcSErd9GZsJT/sFPAquVLdA4Zeu5DUPMeNdSPCKOjpa9CpU1ka1BKNwIlXk6CwUtYT1kcahGCRippe+L2MhYsNwEt7d3cfOa4jlYklpv/SL5wFrH8RlfuzeDLyc+HNQQQqIgWOXNw3tGnjjwRqMZznOqcc/sWjq+WuvfniBa8ohbHoC11y9G6nvCZRVIEIl8S5xS1fl/f+bodrJxqjzJ7L560ovhVn9m9xwqnoJ0tnJiGIYkUsSY5XISj2O4llzHl2HaEIvIqKuE7C6oyoU0FWIOM7KT45LzqqXr7rjkwKU3NIaQGEVyQrrPr1fJ25n25TMH8Ob2HBW9RGkq7Rjyh6oMgqRFRUTnkUVHmect5nzKVEul6tk9OZ5kHqyS6Mg26qlFJxYpfW1YUREm3yLO62kFnnadKl9LBzjVXtLNvkjsbRp1wfjIvcKfJsNgRslIWSvMnjxeShrGN8/xNJRE7TVzqzCyzGi/l8XGH9rIUETaJzAGBlOqyDyKipo8KMeZ5aKbfufbMpIL4LRSRAlO+OqN2lCwzk9Bd9kST6KFjEJeRn9B9I6JAxuubwL5eLOhMX3s9mdy5LdnNY8uWh2u1H+6rdPGiASemZCEG2954dQdqd64GUIFNI3hg0LNT7Mv/lDm2wnF/SgkxQfnqyU+HM3YjdCWsljAuDnUdbNVPTd56bviwjjeQFsU0zCWGfRaKWBVVMfO3LTjpbEq/OVq0OYhEhgNzquAagbPkwgMbdfEwxIo1t9jHFSM1xVGPj4rh9V0pXWH+uiPgqP7nX4xQ//tByAkZk1TrD17F1HGuUxyjqxuOi7l2+7+qk/ERmdyNJoB0G7LYFiYvbhhehITOvAmsTrJdYUyogwncQHrWPSb1wS9qwPwNrnJ44giRCu5Q6G05Ra9xFfXoWwPq4ZjTqsHUREt53brmrsNVmHuzc5501hD3AoKzuuwC0c2X7Gu1UkSNABSemyRahIo30/MaszxSoLcdwR2faWsjbWrDxXvTIK81rTxm/76zjASC2pThEk9aW5x5pADMmp/9JQpbN3Ho5kkHghz3OcOG1YcJDk288tJPhJMMOItqDDtowBow3eYf0B9flo+b8SiJKiK4UIUvsEdz15jDXyRIgNpkIGZUC2eG0B2dVEFp3E8j9Bg09U3LkwW4+PgQiC0hxoOQNsF3EW5Stb9xk19p5/EzSgVPauZjcSxzeuYdzLveMaO64xQvsWbyDe9pn7epGXi6XzYDzhBjlfpXRKo1yMkbqmHyUSfPNpkBk696EgVFC9EYnGRI4uh28V1QTKpBASd1GehhXw11gSbNtkXmmoYlbCM2OgdEoyP1QiInGlAh4nwTjnwstTx3cgHd0TznCS8TGpSvDGvMJWtVpp6Rt7ZZIR2nESD5InqNffRW1uyXHxoUO4EgKFguGWEj41CXtEXSMU/QTa/NyTcsz+5KjylZjfH/5RJpS+0kXcSF4j8js95kBKCYQF9EXNJNLHQ3F7S5UzovoCXs7R1noZvqiq0H0VB7Z2OisOV0bhvU1GkhBJw+64roUakwkMVD0QFKU0B1KjOYImouADn5+37bBrYu27C17S6aU+Z83X4vQ+Cn49riCa0B8ZRC5aCUgqeD+XBUO0CiC8xVo3ryKoQGP6lMspbjMZE3Toi/SBQq4GnMaXW2581NPLYRqihZ04byy7tS4afL2XFYtfY8PrHgof25OdPLotapAFVd2d9f2fDFSZQdQVmohDrA6e3YncwdJYzSVcdmP1Q52o5OWs9XRccfehAs8quGrcovP8TYmIBt5di1pcT6Kx8F4QNVzGiXkix7+D5hfdyhqLOUvpY8d8DxQLfjHcneh0h9MtvCZy1KRQzBkXdxELQv/cYtSa0PeD/S/HV31KxqN9Q7mkP13vomgoLV/wFNi/vbjneUSbfwa1cgjxxrGHBpi9pTXTlTH+29KDwiIq/Hcj8pIr094F+PXBuZSnF+HbNDs5iVRduhacahO4B+poZl8aPkvX4GrvY/zUI+5On0cDrib2QOqIXzmExWFWlfGILm3A242yLjhjbaZhSm+7k+PU47+va8hrrfeNaVuWGOsa+2MAHEt53uU3JIcwhV4PJkUysZ9ydjHRmHNs2+eBwj40fCW+aM+ozQL40a/tuXgzc1kMaffBzEsMP+2+BAeTN7E+D98nB7w8OvW8xBAS51GeWeDCWjRnhzsmtItLzDYFR0tHYJY7W2D7CJ8599FOc6yYcdu523tV9ADwSSvWawlUzMHQyKJO58RataSLQOGF5MyzHG3258yK8h3GWi2c09Mx6TD37RgST1KOx4jJ27Y9qpIrrPIcHV7rSAxCiohmfdUg7kl1kfnk6G5EtGVtEfdR/4WRUtHXFaz1IhQ3rxqrZHNNv6Qmdo4GLT6TnuKvT6re0DVbcp9gcc+GHYCf0lZ4nHNPEI24efxm1Hvnjdp269+KiHnDZ0S6DJKfSLXcG2rGwDQ29QlUP3t8Z286Cri0YmYkVbSsB9HZS/GwQmgCQ9kpca8jqzwa/kJrf5H7ZB/yHNKLr3AILQKs/uhuqsKWJZfnGNGmT6ypff3+52at/uXDKb9/+fTzr75fo7UzGxy0I2GchJi4StNKoEBrAL9d8n8UVXjqnShK/NGOBPV86rwEEg5+KKqXOqgfwrijUI8Ydvckd73f2ZRz6RpCpYDSbpsibipZIajiyhf+gawPEFmri8lSrACjXM1sy1Em0mQ8EOuUUvQFrgn2ItH1+EVgjdbSrD5sfljET57VMXz+fFDjD2UyjoUf73ZJE4W9pjGtHPP9aeiqIAtSQeH9ypwQREdPAlSDL+t8hNPuu/aeJ16b/ZP7hyOgkSetUPbBQ1hdEFxjyiSR0miliph4IxrwYkwICcHeTgqVxYkwkDKjogOdSzg07gpa3seQhkpEaP2McHEv8jzq+RLQUPClX8DfD+5SRUS057S8wIFu3g1kSpba79INoPpEwsAHZX0Kb/2jwxOsZlGwTr9ErgnRJY5Lt1tll/Qj0cjPZkjQCVdCZRGnaBY7DqG8YG2/RENRSb9YLDw5lIgqqc19GsdCN3uxbIcnYetIaqlA5NTQFBUcys6iVEqrmvD3jownFgCL2zNnOyQTKHwhGnV5EIc9TKVdUSZQeIc84VU8iTpZ8skibiPyvByNmQxZJNMswkuMMMWKgucnDZCOwVEUs3hNg1RSxv80n3z4xASorHkfjZYihespxxrf7loX6NTmSCXQoyjn0XjEKaPx75obckIwTsf5aPDl4j0dhe1rCi4S1ZlsupPottoVDSWvDKYOpyRv229lmFIjScHjALS1eGKj7vRydEhDpIOMoPmmcHvM014S+lL5avVZNx5DsZw5f6VqqPN9Zd2qCRfsCQYtCkJRUT9wTN3qYhwU1TyW6Jg9OitlYLi0RrXFGpcQeY3534iOldDpvGxfsCQWw3Oogg6OVQ9UMTyTOlMspaczaqsLUqU0PdgmopsMpVD4awP45sR1tPZLjtYywClJ6dSlKOiwSZoHKog3zsiBVas2eR62WnfmQyAG+K296Pm7VrHyVXV3zoTwiHmddvjG+NqUx3QSS5N94i2a9AK4qcePsVPWoLc0f/Vg3HqqyVKDAGaklJQuaUbh+72IGskOOvDpehgoD94hBp98jNNoIhq00T6+rIipd6pgVEknhn5aNMudbkLwaDL8pz/1tigpz/XxrEV60j1Y+WJNxUTF2QPDlydskSt/8FTQTrVAqALRSlF8uKQrXT/5mshXWutidGzcg3W/e+a7A2jQW4FMQXnIIYILuBhVgWMx48XwwLin2FR/sgW9el4w0lE9sdbi61eWTYEy3noWitKUUdQoEg9Qng6Dljqul3JXyovOMxHinVMWQaVdcYToC267b2JtQl5NYwzm6nhAqxjM7cQ9evXtPPHLCWVwS7aWYf1QKvMEjy5NSNVrjEtYpTg4iG3cJ4xneRqPet+XiMXd5aOypAhJbCWjow+pSQNjVvKoAu4h2m6ixyroWGZ7Ep2vxEfi9TIdTgNqjDaNKWGWOIYq6IlYChUDU9vQWBSUUlorm04Ijy6ohiIQmXHJnQlsKK2ULJqbeO9OJDw64FzIT1RNjcPLMkzEA+2uO5hARXuQR59H0qqT0szu3vH3oGhpXiUaandDrVPqwt68WcRO3Npwn5alkJgBwrtdyWMe7QEoGRIbHSzPHJSkxFLmh/loUxhBOfogIUZWxeK4h9BQLMrQxVFY2SI9+WvIMrmeOtcyUbYlLKuJfKWUj/nHEcvRaB5f2yl8WyVY9rBRdUqntPtOHth9Ybi6TwknI1JWpZRyyWqpgYY5c2rTMqFnu4roSFGZmqwpqBn0kqveMn7p0g0KD3NB/f7vujczYwSyjCm1jLf6CTIELGNMRzW9iTM6+DejrEZNGr9Y++Hle3Ta83tF4w/bguC7y8CUiylqayjeGDPDlIIAjSeJev7buQaKG2N0w5bEs4ZdC5kl9czOWFTdgxh5dCx8u0v1g2lbtclT36+vSz1rzuqum03g4BRRtH0zidzc22cvM8X6yR/+WIdnqBN4/JMSeuugMLkVz/ggt8G1Li7Ky9sqxPJuMcTNKCoVQ8m6Iym/4S+IFJRPDfralknBwpmGZGR6TS1eelbX+ldQq23vXvFAh3/WCWfXNeQxaf2y7Vr1B6bDRlAX61JweiksQcYeGf5zxDa/JSZsEebfHSrpeSNMbp+ZlTX49u+GNXP6ElHbs3b4pysCaDe64FVtVaaH1Xq0Z6RM+U1tKwjkwu0tDfX/oM6XsX6e0jKqXQOd3r5qhg7LTaXLBiwTpVI1AZzxEZoB25cNK9esVOeyCo9o8PfAI4MQYU0KIx5jF8I5Vd83ioYNIaaUcEAJjPWeg6D239IeWTLGGu0yczOwqjTxCDsA40jbEnUfUkAAtGMJdQq3NyRrRfp11cH9Md0pNvkxSB3XR9QT62uHdOPRqU4bTJUZBBKWJgCjDa6cjzuuLvhFGXNAiars0G6tRO84rpn7+mvF1EraRonpNQIT/nb3e3PWAMZXWWsnMxooVroXVhQntWbcox0LKGyTXsfaKd+lKpAwVjU9Uo6i1toCQ5GBhR8LvS2Slboc2JuOXulL7aBifLYpmfgfYPL5Q3i/n0OT2korPbAmtw9S6xGnfKYBqccUONVR/pq6Ob1jvvEo+PQ2Vua8IgGsBFfRPmwl6Bgok1bTtQU/UOIlS9OV8TwnGvLEmgKYJnVdunGuR/SSPz2XICa8x9PlBe9UEtHmV/0Se5oAgVF+vf9rbyr9ueS8+CTGWDXPx6vEU9z85AQae2VOjblVlHhJkKH3LIkaCg8O6kC6xG3kiZ5/cF6UsTAdiU+7Mo+o6tI/EcoUjN0kWV+cP5CERevIeUKNOvem0aa4ZdJJKqoa03hgNzYOJVFCxZbPaARLlxav4IUvWzLoV1Sy48tEK7oJr+2k/moMvFcmiAve9P6UyxF1vGg5Gsdwc6vB/60rCfKmn4eNaKdJvOQGpzehEuVQN3KAwoHkMU4Drnni8sPGbDxs+Keu9AUWLkriO+bRK7gXj9h3K5gCpnWydIFp49nQ2jT6JU1R/r+qhL4rr7P5bFRCFm3C1YOIu9wt4+hYfQkQ6UYA68Z7zpd86fX7JWgLA6NVZPAGo6tcC2Xy8GVMEZ+0JsF4jrp+DkQpZURqJzh+eFl85J44YhBLDU/bgyESV5PnmmH8IKTdBmLJL2vgNswWKI71xOl4h8jl861o0/lKPdQW/TNu/Ta6lQ7RSofYzbFGZH28U8E5I0Edt79eOSgN1V4TiKpHsRLuxejbwDTMtFkSVs+swgWdiCXDBq6wKGkf84/pWjnk4+Q6M7RrmzAn4dc7xU7sydOOy/EQCluQAiaorZ3Hd8X5vZeHqaWvSoQoAOPjeeYxslLvGrvcRTd4rS5bIi3qR5FH7RYieF1zfPjnjqJy9NPQyiriR7vUW8+1eo24N7Vo8GWhcRRXJR+KpE/iThs5or1Wui27DrFD2t7XbnmK6PUnX7cTXWjuXQJTTBK9os8Jf1VrLwWqJAI/ep/n2AGpbaRLZK/EdYY0JePHFGPyj7WGksSHrcmLM+A5KBvFp5thP6RFQeHXqnhTUK/ngpSFMfXr9Zrv48QBB7Env/T3sjWZ9m8teCLCbKV8HGqb3BU1UiVqF5vtAZGnlwWi44mehUzt0yQX0fYtqoo1OnJ0ZKBUQuRl20GrQm0kfmht5avHLoK00Hs3pCXi8quD/WOdVzp8PrR2HDtgghktsSt53lNe9Pe1kyZi9yWoGUXCUrafCJkISlxnQVmDhbVlosnfYX7b7iviCt4oK4vEJqAf2vmUi5uJOJ9OIOHS31Hhn4lXNxD2YJjhcRXY08O8HLsZrsOcc6FoKl23MbPmJl9C+l46VZFHjd+7cW4d81AY+Dql+jQ5J64dp/FJ/hbcdV4GObVlbPp4JNHQxt2dHwuAybplTi9H0lKP9ZKqD4nW3KfL37aM7RbFA6XZEbgSdlRhJOXZK/9nu8PHAAekiIDEayQSr/70B4pWBRoItBQDE+5Ph/44P9CNizsS4KJqRqgMlncmFt9x24XQsSzNowR2c1z0xpLAUZF4nuj5+Prlo4A22RaFEZRPe5RAKbtwRMRpgBNtI2jgbMC+WKnAdGnMbEM3ulQUjHG7TBs3kEcJ58CYXsXuJGKic+9QlcioLpwncSSk1VUbdwsHxhi975gG+4ww80YgNYS6EHF9Gfa9WEKrwVWtPldlDwT3ZtzWNB1y1lxraU0RtgoV7un8u9Vh2m1fGO7OGw+TcBDqL0JK3F8Cz8WtiMIxzukpF8I3+4/jA6qJ6J/F9j8KG5X11T4OIHoI15euJJI01cZMaYIBmUg8Ud5o0N9hiOmX5rfD7wraTkBZxLxq3wUKrzqyRlDf5cbHzKrSNst/jwIme04u8p5y0X4R9yUCuCgxM6d8YHNWBq927bksl0KzbGsAY9Wf7UgkniRYNSk6NJVV0o2hBpaVGsA3/d9jr+LHPQ70VLWb074ZhcQCkSPqjY+D8MMpL1t5ImOx50Fh3CTIQGp3b1TcyAxmzFF0MTr11Dj3hdCAo/v2QsVs9flrezor5zk6H342OURBF43E0gLAz68+0ipmnATPbFiN6cI5SNpnpSnEi23n6SQ0RN+7JwbwnxIPOjZQmMPbvYkGwD3aBLJloNfbYh9OmR1zjNbZjM0ER25taN9q85gg8kTli4hnGpRBSFAVZoC3d83HZMOOGVo2RQIManq7nftQi4con6cn0eDWZmLUdQVMav2k+PgfI2+3jc+cBuhErwo3bGMESQNCBx0gh5opRAFL5EY4tz3jgnr2jDnpj1BU5YBnwNITrELMYw58yVkGXLQLec5R+upi9KPgPDc1Cn9txZ6ESnQ7ZxuurWJcbM/OqzhuGpIrxQuU52NZYWi0i45iVqdwqjb/u5+uiziD8rTb79+243nqsyTIKvhTsEjJnGBWYf2V81CJjsI5LjCPJkLGc0gHrpGw5iqCM8+DctEmaDAKJkVhHxJMcI+o8p5IJyo0w3B7KlSyS+j6UzSwt9gbiWn40czWtL+SuCtuBu/94g3owIQaCEGZVSOTcwA+i6FCBp/hdmI7vxjsSLHm3T/dyLWH02tpyEiKNsXhZBF7vJKegcpc0ksy31EyVtbrhKiGoWS1RZ+6ObbbH+Ga6CnKeWzE6T1WhnGpGBi81Vri124kbNGXRgQ58I/WxBwjVZx/HOEconHAQyQIfdNlWWRSk5o5o6K/OhOzc/84qExFNsKfOML79/o6dSV+WVQHtJHG1PdQLOCiEjirouORenGxBlpVBj915pxIZFWADdpB2SfFOR24l+IKsyNzQbADoYIysDXtEpNFckn5WGqTJX0iB3it7weWsNXaIfoqScEU1ihVLOxIOaKcEPwbKJL0ShmzAu8Rt1QuUUxp6wg0sYw5b7eOdTXeJHoXP+dTRqAnQGbp8zotAW9SYvLkPXjUZvKJhliY2evEpMAx/M+aIiaxkkVVxNwOHjttK6IKfkSkfdGxO8/wj33ePog4Meq9wu7uqImA0fi/YOQ0H2J6m7bTcUPKdo+lobaOJVY/yV4fj1pRFTSq4VgxUEdLzLVHrpfaNIJjFCabvVC+qT+M6Bosva4/0ZgyfFSj+tHZ1JdRCW3+gDJlNVc2vbMNcWcHfwb+Hjj4X3+kE4Jusl+zQstQxPUJgf37uF8otQAsNkz9QGPE/zdBeK9Iy00hw7ojiV2qZICau3o7+lJoE6s3DRQntU9IW39ysWAygcQzKUW8b03DFqP0j55bAaJiVqRcHZXOuTEE7R+L+gSY4peH2yy2xYblSnWCbCqz7Gjq9wx8pfwIy2UQSBSuiPZN65plu1hZwekz+AnAbgLDBKv6MTeF9AH2PALjU9zdQ0dTK+oCO/j4GJzemF6Na6iktxSwK7t+xQZKekCznm7j575HzECDjGc2SaSxPFo5tDpoahre3JLiQUt6KwnYTYUZ71J5dW5egjMuxr5uuOj/kKtvGF9o3xIYDb7kzkDopAGp1NQtXiXvzGr3MFpZIBEIln+8yhSkcg0dFBUjgSBGYc3qjzoTL+EFx5800OHSHpbjGCC4ZnxdV2KunDwcJiybfCkh3JE8RrxiP2mW1ErJo9R1wygsQT90AZAqH/W2wob0LdtIrTcyWQsNxb0oJ/L0PxTdNV2/aftFynHHjvb/3PPqD8STEKz3wtCEYfnQaquYbWR9l0ZqRTqb3OoxKR/uiHFnVOmTFVXenTR1xbc8nm9FE+FniXMp7jDKuZw33/j8Mcqx5DnsPVxKhNV+OcqadPUCGhSQeYd63RtldYxMMzNlmjStxR80HcHIlctHUL6CHk5B6cUc/NnbOUJw3aefOmQWgsTjzriHU/imuCl5Hu2nfKB6aZSlkpaadKD2AJKQGHg2vdAAMjWb3mpN4aRYfPgI/KARkKnw/46uEb79P39vTHI0kPJvQLkJG0dWCptQjnedg+JrY/t2mwAdho1US8sYkNaRq0OPrvTJiLYsJ/E07i/yIu9i9wbmX6YMIJbQeBjy6oOOp0KMSOgrURcZgjlTH494PojPtyMiuhoyLbEtURtxWcNEyGjyx1O4IeXKYVRJj0OWV9ACusUHJQ/sdM/FHe3R+9zEIlSmiihStzHRtuoGj7xcLpZ4phYtdKrQmI+QvKUKz9GOVSqxCKbSaC4YowvRqVRl/ykjnSLwx1jBi8VoPW6LvF0DtkYoMzKn4hzs5tT2yUOJeSxHd2ZW3RNRd3kCLtoIkuWued8AbPj4PJ+jl7Og5KRoieMS8t5Nky3w9ZHfmAuphTtSn+HkcebR+S6lN99i0eNGlQ01j3hvqS3M/pVeiJI1Yg3+qR2JvQ9pGlHbN3w5be4no0+hGlNrHvsRizPeox19rTKLvmAwj0cabPtxkFae+04XcRHLf9uo0FjclpjbdrnN9c05CfuNqDjbYN71EtviEagiqHWlqnc3Ge04GLxa35wTYWRLeJ2e+2fnIdlyRvzfxJ6bOOhEOTPCSeRZ0X0B9+Hh5WLBTHazSrEomQK28TVKrMK36fP+87qiuZlLfYzx3HkABjLAx/m23Oy8pILJ9JNH5hDEgNuiSVCadyS7Yy99fv6ND6HcO29t/vVz0Saj9vPP1XJoiFvJY4JtvMboR6YUZLdUcAnNoljS37737X4aqTejlUd7BAuZHCM8ab1ZzBtIHKQQMYTosAarfoqDo++1nIwMdefD2ANLyiQ+8+huXIYf1vmIRI528HX20EiPsFcwClUalmxKjR4zIENEH2uQon8pLGOtfsYxisac1izHPnBGdnYzGKyiQ7+THSDOsBjg90rRIJNg6L2EEVIB6SZLXP//lei5ic0LwWylMajuS7SfadS8ZtlKw+d9GAgxLJXBTBDhCANPk7r1oZzV7V4L9NzOKeXTrHTgNtCjWe7/kJnKstqKqOT+SbAHSVpAwaDbo4yeIFLS+ni3T9XM6xs2/puEoCcgh6u+xqF0bMqQy8DNC6WRQI7F9kdBbNIlRs1PdoODC+n7fcNZ4qqtfoUatnskLm21KHKsvYGSVCqKhFXZlo7U9xZeR+dZ+aPnSvbaiJ6OVvclbu/ZsD4049x7nrOqAGoso2ZJBlHZPxXERsR6hEfnsVdS525fNHqsdTRrXqhtkQlpxKc0P6ashdD6QJw5hdy99WUowFAr98TZpe3joiQudm2PSYyJImvGQYgTSEyNUgRt7BtLAykF6jo42hDRQ1NK1do3lPnLgedQJiSQmP64V58Yi7c2ygdqv/nNOgP21h71z+qQxUZMDf/dkr7OkhW/xtcfPg905ESrEQud+J214gkjbwZ00vYn8AcKwagQ08YNoru3/3MGimnRLqMNFNx8XMqq6CEZvqD38uTT/qmWWuFFabye0QsQf3ey5911WQ6TzMu3nixz8TIUJY2acyqJeI5uS9SaLoKaCIWBYD3LGadGHKBGMNRkRwLOoLvgm7IBf4nxhze79GrkcOLEBI3UoQ0V/Ntjh0ibjG4RdDBtU4pHDnLiTEhXEutEzGH4kvQ2PgYgjoCopeKPoOG1gSmbcAbWRBHj6IukUTjYnrd4uCMm4UHU7g/ozKUN9CbiTC9uZOtLCNrBuFfuG2r6yrJJY2pDEkvCzSiBTrQCNWbkOH0EVR6tRW7uKWzGhlUn0lniRhvXWAgDhacoT8/BzxC8xyFwoOGOXNhU6+CaJNXe15F6j6j0K9lO198Qdkw0PJMjkHiRKqwXfnHDKEAjMTVvPYzK2HjWQlLmrcO/uvI8nQYZZHAEJC4lz+aauv0TJQGcjiHT85Sgk6UaJNyVjCLbuIEqXbNc01/5eIBywvsOKqFBQow44z8mgGPJE7RxMXCyaHoDrvAGcRu5KUjbJLj5MYLYouMj1RRsa708GgrjSjgCWpefPDsS+5Pn0R62ozGvdXxkr2WRtgrB51wwRhUzoLKR0ixhJlrSJbnsxUtQaeV429hNCVYjx4YPYsZuZRHg2RQdLxES97JKOjT4rZjGKxnT7TX9iFuDVDJOnWh1KRo5Gq1jal1rtTUJIkH2I+1sAmvFy8QqDhmfX3TLsg6PuKFJbRsxf7NOKaxltPYo776gPB30902+KQFqeb2n/VOeWcscrbb4GxMPnuZoPyh7GSbiVjacn9xhzx3cTJ6NG9LmPDOtt7abKYN+dnFvBEBmJn2mTtn27ciwbijRma9vGSmDRco48tnEdJFHLR1jhSMol6czrH5Py20Skdq5kVbDUPiSMxsnQCUKtXGJ0obQJez20SM1lMgPNIIGs8bQJQfQIyk1N2V8XGYPt7PhhdiRuCTGDTH85JQKRj2WRKYxjA4aRnA7o3eNdJJudWrBAqSn6ypN5E14vNb8GWeGQ+iPpJ6VvPXkaE0MW2vsbuUNs6Z7xbiPcjmaUII2DSOTED8hmxOkft5K+hLi3Cm2NBKrHpp+XTjrQOsrZb4jY/I3wvGWrAb9UUtYYWJMOvI03T8cR2xQR7WJoSrB+q20Vop6l3Lxs12lFQWRfJ7di1DZEAwVTt+yPTHGqcNiGMu+O4xuPi9UgpWCMEb/7UqwJdys2kXJVEjCnSzHRbxwVqToMPi9FSXz5hlIo/C98KjVb1DWox89Gx5dVYKdst5Cq8hffAUJzuiruKJIvOWRGHcekq0Qj+ZFu4EfT+x4prsFivMOCebZvIrVyG0haXzNeBJ7W5n1W1tOvf6NtIpmVDFGCRyWgFaJkVmkjVao7kbcowehAh3ObmcRwQes2Wp+A0aCi92Ibc6woNTqglCbkZgS4sQ5/xAyjG5pR+FRl6pD5dRIqXBZL6JNfKMlLnaM4gvawm4inEYEjoOMZZ5HY6FL7qmU82jPcynEIyCrYx1xd0oEZ24b8mhIIcw6YYUkS+E8B2Lu21eqdjjRzlA6WJMcxN/M0trIeRMePh4rbVKPmkhHNb0YF7R1coApdapcpAgbRtSmLzhbUw8WK5SH1YBIaizuSHm6PLPuLpKJnf1IODKnf02g/HAM0WGQ1hJw8CawP6HL7YSjOR393Tm++FfwMVXEt9MjZkIdzZVW3dmEiVYSRZNsGvEN7UK9/4NpFmEniLU/Kn6Fds/I4jW0Z0JxQ+IE3OsoFjGWYt3BuM4/FcF+SOt8VMPaOs+KsUfnoMGiWznzfoSyazL+xlmYbbequCQzzLxWhFCLQdsbLu3J6BBrqWc1nyBY3I6Ye6F4v4AziW5AMVyd3AbzWGUOGyOhUvGCXYK6L1PWOsLMo+eh3Dnjom4yKVZYDNlm33veWrGjTYWF7Rj/FNINZupsoGEyV+nu9k9QwKVED6KAD5hzQQGPLigLEUQjqugw8gQ9CZxFIsatkO6OyRsug/qFyjGXchsag62wwGN4vOezFRFgdlvaRpfT7sNUSXucFL+drA53EL1UwimUu4OLnWHSkxwaAkQ2ZPRTJfNojIqsr7Dn0ZFOoqtsA5tfA5amUNO9ja6xmzrAR/Fqx1oxiQ+InihDaYZyOXnkKt3s+BKeJPEVgureaTnaexUydYI0Qfbtl1r+QSQ4fxVn2FK3TYsZu2nvKnD6szR4BdojouOc0XXtFfI0G7YqLaFKrKKhVbBHWu70WV6KNnWaiVhiljKJQkwrWyMzoAYpjiYhaGjhihiM2sRsVFO+Jb2kjAMNV0g9OhApWDJrOa+cPOp//xN0EiVud8234wPBbChahf/0IO7MHc4+Bl6inosinE0e3eHNx+DPmdHKeqUojx5+zpaJ0JeQjQz/98pFWnS1DV0sQCoSrUK56/OQDhz7mjhCgzatIfF/61E37B9H9kk8d70wnHgaxjrnH5d/D/b7jDPOuz9Qacf55XB1GDTaQj4kXJXe5+MtVFHdo5ChyVrdgfbb2NnRiLb/Fv0jlXGO4HEGP/ECHrB53z/Cj17/pZhTSSzt+ZGDavQau51ah6v6E2eCDWiTWM/wu+QUtJq4FQ9VUgZvppGYSy0iYv8GEILX/r7Er4SfyFSsvO0+xAyCwpSNw9LAqfsS/FwxZCleTIsQMcr9GF2GGp3NdD/ZFhlxbuG8606HTEfl1tIpzQMMyutAw8rsDj1KIcAYKlxEVXSp45HIUd3qiiwVEp0VLO9DnNLMu5jWepNqnBLvYZvJBQT064Csu/Ey5WjQHaPJPnG/SzbOyugF65HJCy6FPfMVJS2MR3EnxElH03LCozshnXw5y8xMfYTtW86I0jYvw+zOoxvqNySeHqOTMi+CUYw94TUDGF2G4kMdYsqdBh9XtTCzHih0rFbS3byXKDdxNtJcB44gwekFSKdc0h5Az7793yyle9tofpcRxV+riGV5/HVxaGbdtHruQeF64u8Yibm7Emcs15U+LWcNSaIpifmTpToRp1dhTRpqTM5zTrmp0Gns1Mh87oED08Go8/J57QYXXo/ddPPOeQyQOzKakW8/G1pCXRoXK0aPQKbWv0BFgKszjFOSFW7nYb/Hguxm1azHwiLxOPVZE5lUprCYtlW+Wtd/Y6oz3Xw3p6Ln6mviIzM8BTEdOMN4dizrEuvehNrgDuIib49ckwIOLMa85C0b1LLwBaBX0eHWJDx2sHuFS8OOS6cO/2ePS6XS57+y9n8dmQWWKNaUkWiceW17Li0hJm7vFZSnPSNpKBFaYIYVj2uZpGqkOEESEziDdiXPWigiA/XhN4sa+5KXpXSfOZ1V/LiVa4O8vFY6yTVlqExCJKbxfjYvpn28VkVs8GpnmSscBpyEElCuoC0EjGEJYcBM4kjKsTZz3L2qTgZaGef2grbEKMOfvd4n7/nelO0hxAdCuRBBC3Ua8jbbYH6krQwu4r1OVDmj3u3p4bGQxI/C/TSwKSk+42A4g2upio6GCsoCaCkiOIzxcTeJTIV75J3Eb+iY8e07Wv/hKB4q+uGFsoyPO4neSqrPF/Fla3p29lPnESFCMreqPJ9VEnMT1TugIIzEKyzX5pewPHSRWOHvz0M7zg52YFnAqM/FRGPbZn0I+wT4DprhgLa11fq/wqlGRX92YUlRr7FelOm4Kdt9LxZ1iUGjBFLDWyL2p5B6miCvtrTqaHkX670uypAjIw6czRY49GEwP9M2EXU8iKhfPiPYMUlpusbvbelZMJ8sNL9G4b80oj5IZozETT0/rfrWeR+6TEpdEiLaFHK0a2Nzc430L4zCidsXtWM/kXUW5bgu7Un3J8uij6eIUybke1AZ76DQb1Voj5jF0km237lS0YG9UVfb0zvwtbGLl8LBt3R79Q8vi3Z6YPD+GJrWY0WZLKLpioRz7pOhTVizMkq3kq7aH2u3CKwwtHBMck+Wk2TH+CTLiXEWUfd/YV+ECmTZ9WoqPwZ+ch1VhU+Gd6H74JdRuYcBBYGEdGDBjbugvoclbYwy6Hep6VQ4naj3ShirEpj6jbL+gZ8Vo+pu+BY0diePfQOdXomzYQKF8yvihz8m8kSbMeR1m5959ItmUsyxNczE2YPB+EIP0EMxLGVYVvU0TKg3JSEm2wcr/NQI72tzJxlVgTLWPajk87ncd9ixkkCb2uETUEwmhsL7lKddi1qbjIY30yg6FvCEquHXQ8XD84PZLZDu/DLRWNiGvKQCnMQNJJriS3q3mQsdA/90tp71JzOXkfij8MMp1tvuJrq6aE+qpKMCmSTXDU1LhrcUItSu19wT2ajdoasgM1QlfVPhYxIe/TdBojZsRrxJ3vt4AlRicpC1RLeL91EwGm/OD1WyEEs8b3FotoDUIp7YhpRLTvjSMA0jGV3nmh44gMQ9lMvRFVZUNb6wwppg8yjrj8LXxARtm5iPZ+z0V2qpE+ygimXpXFTNguyWkrx7QKy3WPN64YaD61SXojzdDt9FkAqmGOdyynl0MpSV8Nc15jZ5F5ylgG29hzynzaXViJYTqOUqBNKm9CSesBZG2knqQziiatRnqngfMbctHexCFTTBMR45wyUxxkLF/Y4ZXfa2bnq+CGmNbZPgtEm963lQkovb2il3rUZBxynn40H7q1odE94fc4+CF3WKkObEbtrViooChW8EF/QuZEbqSpOTYvSfGAfHbaXGtFzTbJBgR8fMs/V4REa9/kSDThqNQIf/3eQjWO8iUcQN5FnPcr4WBaMbf/xZriMDfwoSVVAm0FFxZWhplFKrjOKe0uqhkQank+fZfY1s/G38C9QiXcJ4azxl5HfwUxxlUhIX0gTAKOPj9HhD8BxNDNY4hyDkDC9tu6oRuNq4jikpFakj/4/g367kUX9bctA4TZjE6jMEI4/2gsX5bR1vN9Hm/+CXcLetEdLqWUhjHAKtogPpoC+AoBDuZ4k5PY+3/nCeTiifYnN14hs/fkBT6BgVFo6nZxGLrHNxG9qIS7rNHEnMorwt5fRfK4gRNdHmIZAlPJSYEBWzgjocAmVqSmVku4l18Et3vv+TmxHlqMu1L8BX6WNWzl3irHegbOac6amClTsRvwVqB/IEvWJ/f4NGWpe7c2JVz8MhtW/Nzqam2uywKFISj9sR55x9ZH+zFaPWSvw5gog2vOeLrrH256qHYopfdL4XxTRThlPGypSYobtCsV1VgrUpD4wH6aOvOBfUdXnMcTeKNcHqjcgjCyfC19rfoom27Zg/DF869CIEbVRnd0IqJm7k527AKoha54T4Jihg1ijyONGt0MQNmI7C2EShGNsRt2i4eAvHUT5HV+I0ynlsb6gUW2WsrycvwbiMi1P9u9LZTYgxRkt8mmh3GPNmZRgOFNwXHagiZpQ6zov8ApZtTjHRcl6wvR94/rLoMrNvldEqjIV3F1COe3T/qg2Y8OgJSHfkiWoicTHR9kwkcDn8Ii5uou1eUJPg45d8suHmP+CwW06Jyf3I44KG1+mYAJjTynoqzz7/03/J3Cg1gpAQo4tRtfRxBeUY4/TN1bE7cE1onIBCQeZyYlvYiLij1heN+/06moT3vhhF/NnB0fF9C5VO7XBRkpgdGxq02qi4GlrPCvRo+EzHm7CbxrOZwuWkydHgHs9ebvCIbXtMaJOvqKB7cOEGO6McqCtllEN5oQEvN6klTkPrg2B1/+QSC61+T7xIvvPcriA7pogf2lMuPsSP9bLH2xQUdfoIUrmeVeVYgHLfhhKhLlRMp9yFjysFZ4yzwSOJiEbVZ2Fe23740d4IHWQmm4QixjbxFzexu/otHAvsWROs0tKqimW1MT6+6EqVtEm9jrmuHz1m18L8/dA6kKlqRYpcTxhGEJ4CGQaXUqt5MzsnX7ea2u922yeLwizibmpouA45nkRCcDg/Cucl5po04cHHox6HkLDp0LNjQiI11elscGLn5iVzD4qBDqv7JXOdDlz0Rx2c7/w80z9UW0joUcRNXGRW7kO039LBFtvPqOORj84GgBTblQTJLudaNMl0Glbv48omdolR+4Wx3Miz7+TNoGit0JwZIAISK3emfI9/UFAy2CVx60zQkLuunArtG6M1xzgQRo30dhC9zsd20TaU927dJeZaOeVOngtAS2UyME4QkBwrgtIstMdIBR0GVTsg3tPEzvVIvOEIpx51iBoUAGnKsaFd+6rHEN9pAVQ9XHo9gnibtncWYKS1KIftqEAm0yaEZvIUMaUveZTrYn1JGRo3DfD9NEJFv0E+Yv01INBAYnUAj/4DvNiE1jnBMZpRYfOh5310yo4bbb7PbX9Baw3sovqxRP0mSjj1le1EGPmMgXbUnfA61nht0lTmrL5UaZVZxmn0h9m+pjTLoYLmgsKapw7detTu53z5AONEpfC3I+v9vJre3ItC4nGnGyTi0nV8EB6CDcd+G5IKwmsE0dZvm33JY66voBwXyK1ekjgv2g2qXYwzSUBKVhc9OwKjgm86JW+Os+s0pMpWKtQRkkPjf4PJ/vSxa3mnP/BmE7vgP8nE8R3ImCc4Fx7R/jVQrv5E/MOIlMJTeSLasqfd6rjuRBCNfmQplDLamuPAGnQV3MS0CxC2gfcb9zzhrKv6ECNOGwe6857WlZLQkRxHJOJUdSyfsG2xsD15zeIb712LZxOkRLLw5mir5amU8Pax5xH4fUaDqSLO+u6Pup7Ny4SX84h6PA6tLMv1ADyae1iQAOgiANbsOEF3XO9hKfkorNiFhKNuJpef+B81i+9kzXibBTVdEhXIZTZbkPLEa1qfs1kxf+9OuVyOrsHyHVJiLioYnR9ahnVbOEb4LR6k/2OUXxdcG/+v/OzzkFs71kw0v3q71BLOWG5yzUAmmgz8Mahz09tvj/pMge+GZlwrmCuJvPYLTFSzUeLSA566Zt/eVtxPNlrp4Bgt9NDbtIu4nudzbJ8sb8Rc3EMrb9GoLEr9u7gkFs3glFf+rmQs/cZ6znF71WzVBu8OoBOgfHxcya3o3g9g6Zf3Hb/TALowyDIqGKm7oeeIfEykXI6eTnkLBxiSZKUoLN6QvCya+z97tr9ZBPVYegIJyuCdg9R0V2qBllh6ygeIJUBH2VH/3hRUBCBa8dUbdXE2hU3mmI+hVN3xzCt12QEU9X4SISE6WrxxJjtk8agsV2lK+eO7bRnLYIYtMVqCTYtIoBhfKbIWerSfj6ylL61FuoxTcu3MatbYn1Jn02tm0nezlCPLm9FKwVGoH005Sge/7uA4rBmZ7TK9LGjOevMeb9jLpkCVLYquHkqcPDolyXlrlaCqwWQYV0H2XYjCwIV9OxpAStlp5YQMLuwlnslCHDHqvG3SNptjnqSZpJs4VL0S0qCsHNn+jhpr2RZOfVcFFjeSQY0YyOPUbXTCGKQpnSmt3vJYFJKUtNppzBiWLYeacu/kDYqMvkiw4FZIBpCfuus657i93oNv3MSOW3gjdyGthcsqBcBsfXFF0+qKRuErnjVN15IfxOUYKJOB2mG5Bi53Zy+yFgk71NnYxL6ylsYavhYw8/Erll9bGgY5msTa/DsIVU6L0i/CfiUDuobBypvaE8/ToFWBTiVQtdLgJNYNaD/99jtpoDLpD2YeVEH02W7L4dAtF+hoYbtmVMSb7ruhGZOV5IZCd4ubAmaOZZTLfQqZZov1iXcWMxFnrtGoFw4nXuWNPY4OHFvkJDM2ULh9bXaJOPVfGTqWVZUZeA3agvnAN4ewdA3Ukv/733HpNL9fpQfMn2MXSqKEU3JVRDs/UamEtAsqJtTJxrswjPha/vuaPJHUbYVCoFJLJZc5pYAvDhy8yllFYgQrxv9wLjyxv1PFSJk4QgpXEQ17rUD+DFzRnNAhamEsKDy9drvWOj2+pZWkMGnU+NChug7yrkkw/lC9/6OQacwK/jz5u7kE1YDIDR46DsQEq5++/g+EgT9rg+YSwQ1D3oWyIu6PLLlru3nFcrTelmjPRSi6uySxwfAxb+9voEj7czl/531/fV0SpOmTZ+xj7zpdzxO9gN3Ax9K9iEZZ/JrC62u9Jc5GxZqtCr9X8hz1fhtKZ0CxrJSYcu+/QWDiWP/2vdXKgtnbw3+UZySekpLMJK3xxRDK88rfoIPS2bsmttfuU56xvk7r58TiNLgdUFlGOUgDZhR0rav97GZPhmASud6bEtCwigzuFOQxbi0NofAZ47T2g42oU9rHG7GPMzrobxR1ShYoPUllwixkd+RPwY+HPS74177EhP3GMMr1BuBr/e4H4fuJH96HCRrwBZQyWUE1Jtan0Fc9ovfQEt/0p8Rren0C++t9E60LnH4rTRGvUFLbLH8XIj8lZ7ScxKUYwg0do98W/oS+EcwlFeHhVg4RzyTIcFkPtta7iZy6Dg34jFhS25jGroBcpnPH4TZ2IbX1Y1TJHiSh6SqsOY2SGhhU+Qd8XEjeuuIXoWs3JwhcM8OZoIFvI8X3ruiqwQDGVI5vCXGWNNWReGdjEizZ1w6qM5hWuc74YagE7Qe/uClxV0TovDooUxbSAl+AIKpTpS4plELPIBKudNktktpSD1lnmJeBsU7xJ+fxNBWdKUt6V0Z1VG0qNijCiwUPXmPOFsS5s6W7PMI9tl1XBPVenJoOHuWejpQjt4IAnrsxbfbUMMlQ4SedKZfS1X6C79sKTrQOcfY0i7uk9KI52h4mwzDRoyJ9azVuBBxJFSllanRDYTR5a+v+J6kB3oTLUrpRxjotgklH0Q1+QYVicXZCkV0QmLB2BOMpeAQXrWt+TysmvG/niZR+lNMke6kG49bgsHbL/9M61MnkjeCVIrF/asoIPGNt6/+3jrG2UudfR7l3C7rQ6ISoMVWfUKI48ERvlQza94yskVmj5MlpKXLl/FY8Ydcpx2z/XWdirmgcYr1YYgj8+3+/rFaSNTaWjjCcnigDBYS+1Coo7uIyjLr8YEkb10Fmnws87qgGG68OfAnUvX9sD3ogw+s9y601MVEVG1WkmGHgHEj4fsRxr68EpFSY38lRpLg4cdukXefsHNje0QxXfIMiMOPCIXEsOi0IVZdMqaHy7juh5S3GXsNoXRxNRAPOn2SgG/ACcxzTpm9s103GWQduQoTJp1URCcEE7QsZQpazJgwXjgUwvGS6t5a6y3uCiO/2IVDERa5j1lmWXFWTdtCYfIAgshsSQbfjYRNxy2qcQ7jcfknqJX7tyOOZT3H/vtMbAVa7Fndn68CfF7BqnryxFZFwSDLEZ+chtdozjJjwEfhydtiaUSQcgijafQq+WIf+9mKCbp69JaWRKoP+q9bMJ621AsanZL/CO786dtjpTk5RCKq4Op4Pts78eQY7Xtsu9Yv2efSeE1uF6/JwjPymS8GiYgZUNda6XI7oMbTsg2k3Loj2er3juvOX4ONEIpOGydEd+D9C2P8V6mPjsWqZxnG5FPqnum/4+CQveLqGQdcOtM7EnSRgwvnlGjSWvfHQG3MKAAJflvOYFzbgkXGoVGoADbPffuzVvxxyOolfumfp20UL8LsXPpJ4QwaF53sSUdXGB/zni9UAjNTlkJhIxWYaZ46A6LeHxm5YSURdki9LqrAo43fjal5hbO0UbVS8h2LMBofLO1DOs8vhwBOfmx9fVmmT+Y+AMcYkr/vVDTu2Tn5XxIrfIm3ZlaOa+YAKW4v7szafoBiThG/Z39RBeJbwpe2Ot08LgUC6A3gzlaE7xI9DFj9z8lC7V+fMqlf3wo/3Lt+WvBbrJ/ds9xWKJdzDPBcXbM1G2fLqSdJqQEwYswAJq3wF4JdHDulgVSaHAMdjl1urNFWPjm2LZTp+DT/9y+MxYaXz5rf85AOqz1grA76uX8lp9gO7VtjXzbJIztLtWzBLJKjj+yiGSzulNl72Cgl8k2t/tyaFC/2d5pUPYMFDe7ayQtLbv/wvKGDSoNi2aEbcBRntx7KIna2A1nt/5T/PE9zfSjAa+OeRvdtnDCHBdtAN+LBN8huytlw7GZ2n8TRlnNLGBRH1un5BqDNwPpa+6szzu2QJATcLPBrh1dYkWsJfffSY+uIw9hTZuBJEXRZEJtuCYqsGuEKU9aAa3MyIUwv4ydHWCz4tp3yyCnowklkgw7coz8tpkJ4tjCVuHdYSert/edSdUwRsDJTO4Po4kXnlUBS7/Jw6ktzCXb7ikGc5ecxyT6d8/0PrilJ/2YuxcsrCgZ2T/7JlDCyX+2I0LlTGDaNwZvl3wolaUsPdLjo9bS/zn4TC14zzskVN6xMfLjpOhfOJjjpYMZgJWp/6CNpojVMNROFk8mj96uPReEj3O84Itp4FznpVuyaGRTuSFbaeFXQXZFIDZBLntN4FzoYmvvi6VoUxtP4Fa4EG2/HxmmXXwzb3iKwnsalw3/hfrI85nvVNTFX0fZ7R+hbgf5qFkTiPvPUzMOq6pBQU1g6y9qyf7X4cUuHdkl1fA9sHStnvlLO+ttlpWRSs7tei/WHNnvR8F/iIWrCzGWOsuZ98JnAOiZbM39zBacMGOZI4rcd9vKnzq4itx0HQk/FV1+tw5AUk1ufAaMAm67ptAgBWUDggJJ0AANAmAZ0BKkABNAE+NRaHQyIhDZeKrBABolsbuDAA/gA0i2Sfr3UUXh9j/ePQirz+E/uX+R/4H+I90n/b54OovKL6H/8n+U/Nb55/8L9mPcx/ZP93/5/cD/n/+B/aH11fVB+7HqF/az9vPd2/5P7ce6b+5/8X9o/8j8gf8//x//49rz/w///3Mf8x/4v///7fgL/qX+n///rxfup/1Pk8/tH/K/cf/jfIZ/R/8F/8Pz////0Af+n1AP+v7Gv8A9VfoX/F/wx/S35J9rP0X8XP2o9R/xT5d+7/2v/Of7/+8/Fz8If5P9/723lH6n/uv8V6k/x37W/m/7h/l/+3/j/an/g/dD6C/D3/C/yHsC/kP9J/03+C/eH/C++h9B/xu0V1P/G/9X/VewL7Q/Yf9p/iv85/6f9B6JP+H/jfUL85/rv+6/x/5WfYD/Jf6N/rf8L++3+B+If8j/w/8x+8PoKfVP8j/2v9d8AP8o/rn+5/wf+b/+H+n///2p/x//Z/zP+j/cD2U/nf+B/7f+P/1H7Xf/////oJ/Kv6l/t/7z/of/Z/nP///7fvA/8XuL/aP/1e53+un/O/Mr9/2Cl9kV/XbEjsTQM7gKM+f7fO4QiZf48NjmX1Qq6NLnAJMHlF0Fi8BfwLyv+JBDTjSPqbsrUJdC/zLY9endlFirfTQkkiLXfy8XBj+ujGpkcvi1EN7Z/WKtEXcWQM7YmaWzdLeOPgDuHgZes1bPbtanTbw71SpkNVU6LLlIzabEfyJQ2ZbHzAH+z0f9masZHB+f3tSC/H+rptkJ9EeUx1M+s6n/kcIySDworzOVdQKG1TOdx1MfE1hHPTGplUAseuuRZBO656+2Ob+AwwfkandvzAXN4Xui5ev+euDYhftkJLOuNHwx+5cBT84wrPT8mvJmy52bh47mqMn39Nq/BY+y9F+Un7pdmYSlnV+QirjcTk7NBx+/DcpcCQ+WBEyQQ9FtkbKk8xS4zYEWSd1MD8L+I7SqdveqVQEyKdIYeIWnn3z7keI3MDVhuPzhDb+hynEx/9qavHgfbvcVf97BPzSvNwKvEsp8RDG0/X6gu7lKv/twCxC2H2F2rWIvQ2iw62PD6DtuIFq2KYpSV9UYIwHVQ2Tp1fskdRffL64hoXB4yXx1On02W/4LEkanvLUKwqqAzb4V6piHcKnv4a5Aigjv0PLNNhe8OseP9xH7rdttoQMDXREwJH47AtQUU1XH4O2f4IfYtsHGsVG5dD19aF2TPqqLikpzMfZ/FAC+lZBWSXp2cTDMTGck1EablnOh12YAO624h88t1TzCe/wdhU+uWrdZLBWZtSrDeVBPFx4A5mdETvdoSImOlKkF5661fbNKJX5ad6m143xSD4jaOK8ifgz9bvsKykPvS0doXHs0P4Rz3guFMVsDXv3WKwG/c4Y9hyalriy3H9IhBt2PNBAhnKO4OvPT26PE+lfFYY0BlWAKiEpazWpWOnxK4MwcIj50DYep6qjNeRGEFB52m3EzlsIXZhSY4mVhPilAbyjEWgDA553xbz01UXTBDB+Mh6y+EqtAalb7kvUNK5BM04LMnVelE8T9PEPlfKv/EosuVLHSknDXUNW2FGTp9GggxYBvg2GT21jXUJ/W+u8NubTlB8/xjJQj8iBsXZQFNkFHz9ti2AYGWWif9gXZW96YpEov9A5fcnCNip3iLfTQfjT9DQEh0m6SpyFMDZ2J2pjc6gZjaFaJx/eWvDed86ol0XKDp1Cla0YH3oR6CGdasfQ3CoL1YdziYek5BTgPBKyA7yyd7tE9Im4PWZ4Aj5roah5LmOwk4bGQJXEq3K0LvOVUgrgJzdZyodnGs3dKESFmBexV6sn39BDg1Kfhd0UqIp53T0zbKnLkeiyfwhhk6Gn2iaIqwd75D4iTbhVrKqXDnfAKVRWAvUaS2g1r7is1wxo7AD8+adSQpnpUjOlit/aEUORIXodH8vQjLB4eSZoBrk25k+Zr3/KFOIogq23go0xWgDlKP++3hSLnHV2ppBuOImg9ci9lljEYUaMKqGH3AK8Eo/a7JaG5LA5eUjdufHltk9NgK2j8496sH1pDrgiD+8TLCY6RMgOCRio5jDIvl1it+5cwPQKh7qzxU8LKVfzP8KdLe/+qaHH3uIrXT2Dw3w4ZIkbFC3HgxAyC1vyrzsQ3Zn13hGO1xu/87y9MFXXXD6qcaN8nG2rc8TeLVwA9eBuW+6ic9V25mX735OSeGz7pPqTDJcYvJJ6nm9HAb1Hr1o1yxtgUQh9cdnYg0gOT6AmzR8/aHWVZ8we5JWFlO5qMukBpuv21OnZ2Uu0/zBqX7/vhTu7S8w4F/vFYzv1OahN+SAaEv89lV3E9BSPRNDAYfHwwVMZZuhliqW6uB+75y+USF0RkJqmaDk8+01NHRwLUANOiV63SADKzPoboN87xpjQ1KrWyTbQQPK12sxuJENPYIAOt/8Nzy6TzP2Vn4Y3/nbndPx4mMNQOxm0MFftBHTKHl2efya5pv+To58MpaQw1PSUU/ULOknUarMxncAxmo60tRvtS1vrRSBwpgimTsIjiI/I76TMDT1mKuKRXkQnB8H7b0lmX+IQXxFvJDK1tuwhx8GLW/S6cqaD3/ugu3wjdYD7o8lCOOLSy3u2oIPLp0XEkj3lUXrJ1OEyJ2Q4efMxXUtMQcBjT5haAWwJ+HB72R6RbKLd28KiL/CCFsHfXGkuhSsWu8oWv3Z21j8dq/bVvNTcFbO2EHtRG7wwJYRKg4T8Nfio2lMPXPbJ/i6iq1lODHmGxKw+WVu6TXqa5Czr9R8c7mCevvgBYQe8DTCbrHTzZ28EadAx0Sw0/FyEVrCKOyzHfKYm9R8FCiNpa69cM3dOY/+Zr7CyMPOWLN4tDgo3N0wOs8jV8hvspCCA/N0gNOrgpqwNQR2rLNTSLNcjfh56LCbZ7uE1z5QUmmJDGaTVHv4vLaFwbLO6nWguMkcsyOgtDQUSOHEbxzzF66eskqWKBhApQpfEGR5jy+EIc/iW7D5f2lMZbHzIGXCESOFyOBoLOhMeJ9YyaS543XzwoeFc2rBi/coTyom/1o/yPyfFEiQEd0pwbjhOfX47/joKPMgZ/LnKATKBI+UJlGIJW/oAtQMoEECbP5c5QCmZFgZ/Kd7lIHhNWPyF/mWx8x2AAD+uDhuke8QClq4kYXQkC5VYWdsbQ/Op3Wmc1aZO8WZeLnkt3QZUi4EY6E+EsoXDJPx0aNnHASww/rJZMjdyArB7zlitsP25YxvPTF91XxHX/02K6P31biJHZ7Of3khNi4dxcs1LBnW3EvEzHCh8JNZa1CGf56L4z0tAN7AucpfEEBTSsRCnKbvNtGDyjWUuty0xwZJSZhXe0ypt0d7T61dTZ0Q+jwgIcKTZ1/06NQGw0m1Y2qgYe5lPgWwsMZqrDDM2mmVDlVUiQVzw063rFPnVDHO1JISg1ZPrks0IaZd6azfBA4Ub1UN/9nijy5tu1Xcf6Q4BdaAf12HzFP+O/ttw7Mk08trWaHFfOR2BOvfaCZBe/Y24Uuwjag60fQKMSHENbKUBy3uM61CNz979bzf9o8CKS7wHD5YtzAf80GF3/NHhiAtCAEzMY4Cxi/gn0bX+6GcUgBYeispg70FGDIgosLXniwVAStjr0CKQm9E5rtBvS8j+QGTrYtAuS08v/UbEyRMweUcvZWvVhjSwyAlRAg2FQyleaFI58JF/EI0beZFCbXegEVrnN6Ky8R+B+9vsQK4yfbuyasalLTN1V6H7pm1bjc1RCVf4W0bmduDXBAdtU+ezPfgddHjsrlLtSQS1Sy7P8w9pd5ikvvGamboyZKk/UvjEz9s0PxadO/1JuBJR/jegZ77Z+dz+OhAQT/ztag1zf1ZHTaSckVsY1+JJYNpzukA1GnyqusgMhJlvGJOkBXTZGtBJw4L5Wig/inUEitqHvN7OVqlGNxuRLTZQ+l4YlmIOYnAYZEK3Yhw5X+y44lk7NR6fDWv0nNCvs83VfGuqSvtjAxWRGpsABg++2Kga6EWLCC6gLB/rILZWqtnDc4+iCMlbSS+BshOww0NRnho/up7op61ozm9MXcfnY6JOW7Z+2W9msLTgk06GwOiRn+s5TsqjbwQNJOv5OIYglCW4RX0CMdhWjOvJ7V4bu/tjdwJJ5GwqXCs0MB1q8PRMfFoyMKLdH+i9qI/A10V830ceZUwKldKO8lUjQXVlKYgmVMnmNpb44e1A1J39i16enpiNVaIB/jSPy+KBRaLcvIRYp0svFAtY4JGd0Hok0m2x7/DXgDJqzDiFONh/5HRhTpeQOgryRO6U/fX7rUzHqV9Jnn2NGfGNB8/l4KNks3AYxvfy46ypmCvgrKjLYn4thqJnurt76n8M9RHaQWhZ/S+AiYwbyN8vhOTaJ8XgZENCa6iovj91iBJbihHOYzRfq1kjqGbcwqdHP90tUheAWSBvUz5e3/CAsaKfxplOimexEL9+hKAcTkH5QFU/6t9cgafr8JDg1F8UcQbWihHLE4xv+f/jQA7y5wu9U+2YW8kvLpboFteQqeCFFkF6v07pZy33fF5yDCkKJzN/acagzbYZkl2v60XPOnDZPH++ISbn1D03phBMcYpywngprdGBekbJckz/ymy7CKezUF7T2LMvNiCA/WSKPpCYVKaqM3MIx5TsLInXc69uI8NaEIRNs/CwLzgOQqeHARdSSaOwRHjv2S252aO4Rgxohnpn3+S8EHfkX3c32dj+hm/Wdn0OGB//5K4pEKSqKqTk6NQ4/IGOD8584AdmxcKuj2sYSdFYMSIwqii1L341mUzUGWMcxuIm3Yhv58utKnIe3gP4qm1J28/e/c+dIdPUVjsRQBVqBPMdK7ifajL1wkxZ9MbwBGHHFd4V0OUYLJOzNpkZ7d8P5LWyxBWXnVRBrgbkfGCfE/BxxPKslZT30F10sibsUSXmz86A/4pUesdnqD86b1gU1l5H8rAkXV53l3JFkNaB+tXHaOK1VOCawWTzi0Ablb/017wXVsxvb4SZs63Gfk+PqCyob7imCk9HOxQiJMasJ+ouiirPDUleuAIA9T1eRrgv8YGb1sCg/y1I/5ZfWDL1bf/K+MeSyQWDeHb1aJWuh1s/kMD2z59SNn/tVxQZGEdTvuyworSvbRkc7qSJ+sAi95/7pZS/tWnlqBRp0FOdhrHFs5l4ZkM8DKSX8pQ8ow28okAPvl5taRj0j483cSXENFc88nti8Ycv+5ojxqxxvguVg3nthAvW6ROi6poNH4mzenJyrora9wR7YkgVRhMg8rAIbxLxO27l/0pGyetDdt2+11ZvNaK/4ml7+zZ7FCniejttdQiChPEKjHCAsXOlD9uT+laSyQq/+MOKBcklfSvEFbUAy+D0CkEnjzZbvmV6CYx36UeltCj/L9USrzkz4tqka1UDh4TKXuplGQ9vn4p/suEQGeBgG9njGtJ34oitd6Cb7eL6mF6VPy4hEhzkddlaoEE039f/q550ZihM4RBFqrQDHs3bNSW5ykWCY3guV0QYrnFFCaHaG8hUMr1escdZ+tmyxWNNMMMzV07nRVXteSj5n+SZUn9tXYLs0YDS8r79ryU13GhmwU7xfwBa8ER5GwXFapuuzplAToC6VW9W/OTVbXF8Z/MUcYSV93XolO0bjBOzbqKtfbopa+ZlEY8WPCry0kMcW4/ztlJWpw8QEaIFZTtpRALSzxcPZwpdcDNMXQJ5WzfKEEQ2rMA57Rl53sRbZAeJfHNeLhwN1bG6b1oBfwR0G7TvIq+gr/raxRU8ryausvc0xkz4pVQurrfaWz8ct5xwN+dvf6NirjFHyG5PkwpQICCf2zgC2EgaGq3ovFRyGVM1ia5j9n1SE9nbCNe0CB/FLm540dB3NGTLzjFy4HJ2o0Q1274yDKWGvngU1A3DCUjaZqPRrTiOWxO2dWqwj0gVQoRpcexITVBsQ/abKQKn7vGbQlo2CLEdR/9ZtLhT3/ulyhak7OLujim/D8KmCLfOQ33jk8CH+PNBb1W4WofnrvjXWQR0O+L3NTSIfwTsfIOYYo/w8kGJ/Nx4bPGlG68/1vmnV/4lkENUGxD4TyI/Y7urVp1o8NnP7QDthDxtOe6oHu/ZfI2mPdlrN68PZQY/+JUhqkFSo4eAV5P5EhAbKkmsB99XQpsuS/LaF0EUCkSDhlr71eDd35R8hMa2dXwu82lYneWBVoCUTqfAfnoJHYBk4A2cAapGK0yczlbMUq9Zvd+n2lgAyUC9/9aYJmZNCT+dE/Gw2B5n3u1WD/Ss66ADjxeiDBRXTgjAbaXm3XaadUTYMhvGZtpAPQ7MD4k3NPnjjXZLxkBO2PmJws6aKWgLZelkK1qnHSBONZrjvj43M4kLwII347stZ98xrXCeaaMc85+iQji6JoSKHUIcj2A4aohWHjmqOvv1jWGerbvA6icrsHXJjYp9LRApw79w5mYx6RvkYuXwHX2jhMEZEqUhN/6DXTiJl+G9E0kF5zbJrRGfVWg+BL3J97iz9L13I55LwTkC4GCqKswLI3VdRHgoN3yDsc/lke7PHUdsiVWm8g0pzcF7pMA9ef5JWU6opWG3xG1ZYJEpXftn99EWI2+DaHunfAKWiX7mgxknTSltaL/uAhxyC6jCjS8dj4gLGLlFeVn9orHf6XorbRopFpX8zjSM2PUdn4gE7fBuyjSFY7j2LYPIKVdjzuKycgaQL5VzGnY0NY5OS74wmj3xd5nx8LTlHGODkAIsiTOxfED9ggru7ve0IGPWIGED4NtHga0NFzdJaOKwmI4aMxnX1aNpL3QbMiQhMRksFJ+ti9X7JDyv0IXXMbcTMxRu7EPOz2xVSPmGu9Gt082FyQHCZOubx93/AkQbkqZvKvHF4N/+rqDilNSwmIxWpjs00i/zVFF2bcH8CEvPBMRX+GC3fLpQ+uAqKoYRqagIdy7aXbkbD9Hbuq35N7f1Kct/nLpPfpjFZ28nPCjQGrUHUnUbVDGh95ZDeBdvgD89atESCjsi/hpolylQxEIVcxerBBy1Hw8sEJmqzE4DJJQexm66eNT4M3//2ITrvvBaRdE03iP83ljv3iQnEaVPax0+uYhzoXCrSfKIMp52tgJPG8S5M4UPktluHQKPdf3n/yJiDvZ4b1RmLLD0MphKvDDCCjeLK5qL7eVUWtcH+pqsWMbge+tNY7aPRfkypRisk45/bCyz9uas51EZCQ7YDaiEDFbyavr2tbXRy+d1bsBsWmwYTqlax+IyMj2sxwiLXQQkZgHmQ6XdFLtoA/7Cd2xOmXxaPxsnEcfto/kUfZvaZLJ48YhPuSOzFr+f8uOu5+R4UWibYUMCtu+PFtFTKU6SfjOlstsh22/Ik4lT4mkB490YP43Vv4IVnQNZ2a3ryLx/zT01Vxc5VrRVu8rF2RjpHAZRJT7oIvvIe9d6sq7tH6W5axXTGquYs0efN5wrrbQ20AoORzyFaQbqUllWisfp70P5WqSslwd6YwMbn9lHjlW+Y1e1qUNszZfuspuiv8RAJbVKDbbEjE+h7BvcZY14rb+Vf99XnGw1s29Xd7+dOsGYfbMAFRDEkOr+3MdIui4tRJa+2Y1vHIYY3XqM7IJ+NgnhafxHCdEXUjD96yhk5W/vJlZZRMjSlyVN618iQo6UPtx/tCy1RL315hDar7O1g2MmfWRE7EkCC1wdSbxU93g4oFJGOqhp/WbQz9Hed6/O2NHpqjoMy4ZILk4z7pf11dR0GEzIoNLIh1/D+6RVLcU653mRvy7Z2ltnER3WTb6cdhdblIWZcLQpQlyxseawrAV+Wgatx6Go6Uq/peILgcMdicvR4d4QQLWx/t8vCbv9PH9hICZfr6OFj8SEeQYtUF0JnZE3tQb66XGgUCAjB0vB/ZbtYTJ3ujb33Bsg3jweGmCtfcEiWndxw3osnsuuWi5ZL1mUscjf2z8Hx9Qf0KdQb8gfv7IIkegA0YlU/4cyNBjqcSD/+HyYydjh/c7vd6CMlSfq5c6qQXlbYDOOaco5CORZfVwvGk+hotisC9+QRRiMvmdH9v9VSSlYGPBGdCz9MdkJ5cNFcf5k2BWG9vzL3Ip2briNC7Q0/ctOZhInao6iwPb4+4PLj57a1O1N/5xDtWHoBTvfkOhNdxTNinwsRESEpfzdm6iCTX33mEPEcAsad0kTuogZK3+qh/DBfAZRDHAlPnNauW2cj5MF2w91Det85m4gLCOSM2/LUtgDBY6xY83bFjrZ25ExUIAgS4EW2ntnKqls5G6UmmInPgCXIROZKybmphYU4eVhwDQYWo2nuOP5sYFm9aEBk0FwoELMjZDc/qxPV/y0fopa/RjSj1YP4c9/ODH1cWO1OqpgWBAgv325BbLe6PU9d9TlkZnvU9HXhq3x/4vIQ3HrDPzGCWHvYArlT7ZBwdwqr0DQ/ummz6t9CqSf6eHTaeP+vh3hH2i9KvS0BkQan44/eUGsnyxyIbWXKUKNeYG3z2Cg+oMH36HDqjg2N1smqhjxX7uZ+vudyAHE75LqIxruu1zb5HrJNkdXyvsnSHlEDt/ncpApvXrt32eHym5Zoz3/miR2NuiaAHXA2R+wvAbvyfe2sNZstWcmHzX7Jcrv27hulcfl9aO5yTz6YX4v/EfXCLKmaWOmX+wNajPAjVTBGrsxNoya63/9SB4B7XhvfNwmuUMuHeu+S4FyRzDbx8Tr/wDJjbPPRqqRoEZWDa98GKrxZBpFQVyYNL0QTBD50913glqfVyBRBKc9zRg++S0A8+6xtczbsvj3rGJkrKfUn40nW+WBMehH2/ENW3eyEFAl4XPrUOuOnKi1AdQfeY4OL33oKTYQ2G3yjAQabCZLglgVAuqCKz5OAizIRYf5YjVFLLWY0dwwqXPUCbur5VL0YToYPYsKGWATeCxlueYD5+ZhbJOcwv3lNOT0PICcAQ7AyAVwltYuG+fx5FaYk8HudUrs4EwkLqcMNtvLUcsbzHwu1DE7bYDnRa5rWL7j39J5Ty3wR80frEIacvLHLmTOgH3O79XUJIwz0inI+sNWryXLIqetkVYtctBCJxfvsZhIHYyUQxn1EW3i0zRlWfgzBDxY7Y3KKslmcoEllTkUTfQXHhsaqr19NFgpe+58YGAF/U160E5JnEeeVMYzmaSf0Xw39ZgXatTpeHCL5/gITLKl1qa/chy4SNbbw+GcvZiUs6WJHiCHnQ5mL/lgvDGmhOE8IhMAHJfrn42PN2rvSHfL3zRyV9cxiJYFwi/E0TcmlWTc1pY/pIye7o3e78tNzjZDqf3tR0fPPwNJPPl+7xD4Y7kvjPelfOKTASQVVvUIVxLnedEygXbEfA7ojkBrCFU33Bu+1A3F0RDPG+d52GeDoXNSs6gFMzL/Fc9RQz2Coa1EFgI63NqgEmzRueWo+odQZd9Kad+DMRTtR3f3V/NGLhIgJrUlxWgBBmThkjp+8sOQwbf7eLgy1HjPsHHteknHolljts7bHDYwPgJ835QCmCvBU2ni24+Ky2fRjHjCNuwDm8X+m+dvQ6zkAyqWNRhFgog+/ZDSSLMi2h8CKJGZmRORBF1nVAqnsyw0tj2vIZDjFHzBXy2qXH1+LUL8q6cCzvm1sTj3blT6ax+3VVB36VsOXHLEaRKLVrGyYrKpXXHhbRnyLzDN9RpNhusvJCTx3yCvN4Tjh7PL9pZ1VlQr0D+3dbnIj4nX8tPVZK+O2Lg4JLwYJkfX7y8JG4/eQ6TCCq7FB3XjlcgTBaONUonGS2Upmq1BPmEPNOJND7DhVhiQDKSNPI1/DVIpo0/P+G0dYB5HKPzqyUCcd3h3Kl8qAaDYe+sRYLkeVk4npz0DkHW3/pTOJLEz8XF/aAa90Hu0PBz/l1OwL2Jq/VaVvQtVzSPPKglyUuh3GcM8QUAmXa2mAG/klqrKcZ1fIIq09wL8RVdm7X7xI369z1AkNe9jcz6N5v/bHV245DvNNCusciQsBvD6Qr6Iz9qRpizp1Yz+ZNXqyFHgOBNv54fR0VAWySbjPTAiF0B/psXaszy0DWXQAFtXZN2CPBbecjQtWUYAEgbNoXqLvJVf35f55sszE4dn64SauKao6b2LWK+wZ6C+Qws9/3lLjm49LfuJHgEkQYylcm8EGTn1flyOlFigMoDnKwim06JpK95GT/xTR40dwVWKMPObbTDKofe5oCcb1lNBdAPzG2pMj5jmDtn/4OEcZFJnCxpP44N/oWFZ3WYGubZIaZtOmHReRUViBGMMr3y9cNldkBn0tkIDwUG/xJm921qX+PJmu1vahnv3DvWDLqn1T8JLlpTL97JNezpFSMRcdEpWWQRJz510F1xQz/cRsEWIu4DvtYA9GCo54pACtxwMNuxHwTD6VTpNqzJ0Ms/jFE1L9Ud9COf0kcobq1GHYdqVPBDBHrb0npdi+4LxOP5tshgOorSdRTZPahOGPiopZi2qdWf4HS7ohAdhpSZ1jNLdyMpewWS8GhKq+8U9bk2yNz0+cr+B+0Ng2AzjtVWhLUMJmjswshqHKQ3tJ//m0J6+mlcLjktDWfzfr/ZrBPrzMroyQ/z014Lvck28fsko0YTaDEG3uvOflOFGxBRSOko5BJ2fElnr0Q3BOWnNQdAH9YGhqU1dTCI7OT9GT6lvsNcC6e4CIuwoAT1ALD/E+ACap3oAZGVB8kBvE68qIj8TwQSrl9xUYhCVpyuSfcjVux+7N1cgqGzsob1jxeNWhLf7fa5ALorV9Ili+Hdp4n5ZElPuoR92ZarcU9aEX33oMk0TJSkZ92/BWamszMs3eCvZTQGa5NtZ6VM3ANTyacB3jmZzq/L5MY/aGXf9Qp3UrbWblBSLHH8ZM3MsjFvdWsl7ujxkESXQOd/n3eOxNUO1Q1GVhuMenmM5A5zHNNx4ITdaCpnYP1O9AC3LjU56S202Cb/avGQAju8YVbYRNPG1vwLdEEzsVrpqfAKQukI2VdqSCaWSwpYSxv28TpBC9que2DyTqYGD9yEBSoDtkgtrpAl1gM7XwBlKVGrvzLbSpKLchjS7MCZpSTiRF7ROuj4X3Mhuo1oN3KSkPR/A5MrhDu24w6n6XjAhIJFSLJUcestMoE/mxl7T1EQYNLHaJTUrJPf37U/9Jfm9B9MHChWgJFGQC89+148sADVT4Yw01nAFPB3YSMfSk07uGtKcVZFuo5qlEEHs+jbrp3MaEioSFdqh6y9OQkzKBHNq583Uz6wFEbgrQKKdzksFcABGh6wI5tTsnlDWAwYzCoz7Uyk19aUuvctJ0EUfCT4e30yTc8RFQSMv4ToX3h03cWcrkzDLz2hQpbzXSycYGkXmYKxRHgqh7CtDkzZY+Xn3fMkglptLyE2+FRPKJeJfIRAjIcFzzxzx+Q6NMn28vIi1Qf8nu9u459Me6khzl0IT+TXjBpAGmuHzHcJ3Sv6XMWKYYBmwEUrSJEARe3E6EWzoxsPGbIZNM5PJzUVUp7FHL5NyM0kOgfEEFY0feVo1EVvp5Aj1TggMvs+L1vBF+3SatE3Vhuepi3M7llhWfbeTmqjvBTVGtPKhUT3ODJ42sFCdx6imGX8OJLe86GvTS7fco85RekzwttqgpoMXekK8u1mz2dTu6SHm7GhULc8ZooXRXNO5iXhc+nNdtsnURMrqqY02AVT9VsAjfpvauTlFyxPJIAmvMJz7BrW9uDKs/1Q4DRgjhX/Y3gcm8yMM9YboprOWy6FYtordRJMGpbSgbxjl20wwp3dYMcj346XxxuT8VpohCGkP1LWVzyPBCCCXuzxbex5TTL+0SSaAFbE0Te14WUQiTNhXhUL+lpDHRZUZfYwYZO0+tuy+beUKqFXM54VONURNDfCgXaiCQSi1i3AQ+/T12ClgzGbGnr1q+dWN0wRzDME20MuSRPPBMa7hJTORIZ/D7SRObbL92dDBswmHw5gf8fsvYYyMNZvOWFRC+L9wlfZ7saZlPaRhaOT6FjWfo5Y5Ca26BERHdZNwy74P4b3H2g3TR/rqndjRGqiTQQmzD/VgS6eeDaKaYuKIKKKgJIXaT26g5dzviZCJ9uySINZBi654Ihix85QfEflrm1le/nEWE9r3pEczZnHd+cJqt/juN+TovmYkWKUTDZmH2BtoPzaRE7RA/+3QXSgUxY3L3n2yaf5f8SBTWFDBl+v98aXC3gqVpI0oJL66QelYbdwLJ5qfg7IQ/wCrnPZQ/CylIdz0zUpFmujv86vUiDXpAwUjUdMR3x3ZtGm9DEurGnIuDKm5CpOBhD1k8PoclRJvpdmzMGOVTxvJHYJW5MvwJgQXCHJByZj07WDrY1BV0AXmA4GdwofWBZv80jaQjtoUHOkhKlX8O0AJFobVs1EtfxakzProrrmpwTxeXqb79VxgyNU34oFp/p1HvBC7HkoA/slfs7Zk9idVRX/YhHevnJGJfDLTnVqk8LcyKoewXJbitMJ+4gc9ClpmQXKuhRel+/t63N2akdzbhbECn7cCEKoEM+0864r6BxOaqgXIuxD0Ks2dlcEJEtcGc6DQpOaitcVBJSPQ4gU/T8hnjMRxKjQd+c2so0DuyCULsMvaUxNkBIDFn1MGf1Jt+xgbCbgTC/oyzA7nleV0u591LaBnoXM/HITPk/w/LTLcVDe3dq901OIRFxl5enz5Ji+uy0LT4pMMDq/7XZMSckbBa6S821zFT/ZPzGA6/VeMylBAbpZR0xRxBrqyf//BrWDjkAsxjCQSKZEEfRGMMZWa77VKSUlLJzfMG2tp5NAtLDd3PvSUYHkFLUpAxd7iXA8gugOVu3dQSD+u4lt0SRXfoKfGbIrzL8EElcDWp2aMZOvp08t/XugTKVNHd9Qpw2DAq9rL/Rjdg53oGxhu2ZeYga/uu22qqjP8U74Uzp26SQwIIMZ9uRk4lYWm3RL2gg5r6YJ5ZgXiLblemWbjVpUdDJgeIHkEqJaKDU8gyLj3ra1gqTfmPkBX5pTohTwRhlZoNxqatoUvK1ag0TNZGp1TopOX3xAUWthKc1KO5e1pg4XRS86gDzT0+Y+bJGflERbPjF/EUwpIYl1qEcQAWA6Fe0kKhkptuWKQK+u2EjpYQMI/boE3Dxv4adm1RTgBgQB9FwC/PUM/VrToYsZgy86+P8jy495MHa/I6zRdqDTZ1o0arLcltmqmzvj+IwtGu0hoSJLQD7FmV68Ra1S7mv+2/GUf0S4r3ENnk+qTlCDPwAxUXd7/+TX7hH31Ss2AfZBgNVWQZWDuL8ceTup4/WgVTG0Kj7G7f2wcifiTobEZMLBeVe+bw/wKPOJI0ltTZW5OFSMEPPjqh6UQFRdmu9ppX3hXM7HdAilJo3epYfx0FtEYO7Auplwv9lS1WNdREaMTf9NYed7QyMSbT1fq/4vpIxS7vVcRdZTYt/s2RLp4OOZXH9Tc5U/sK8XVXuT00mPrXF5U+qTgCn7Hp71flzAqab62jHnppf3dHhHbHzB+kYW8IXYIhLAp3LP8OAkjg0dl9FacgUXpS2ZVkmOoXzTuGbGoabFNdpETrN0eS5JxyVhNscYqP4AiVCeOnMeFbf2nXofojKdZyXlrF5vSsWtUPAgMYL6umX3nXsDxDX9bUUzeC9wHBs0uyFmb5H5VlQOEoCuJjZbT3fa9y1oP6ZTg61tOjyIDKlpdDUk69IsTTRrUYo/MuqLfyMzko6U/dLA+GwLfskgolx5cBqJ8Ftw+ky1R2Ew4/8ZV9QF7jSFI2BpwTf7TGwoLCGkmShacU6y5C6MKA3zYrcTzvoyU8lso14MLaw37yl75sfKlNsK8yvAU2RNG21kryJe6Tk7L+RllkUGPZV5dJbV9kIwcEBvmfc2DMwLBhmgBpdnWB35t3pYJtKFmpWPuebiTzepSklHzeyGxqjSMppH4JZzOcK2w3X1VM89WMIGYPLYmW9X89t0LKM2GdniJEdmKnaHkavRAroPwTWquGiVipXstrjHeDO9QN9tkGKq8mwo/HLlDWdOMxcXPV1pwBeUP7H9U5PUITSb+pvkhWeSUyEWnhxNsSXSfN7kFlhEvLqZpIkwN7Z3cQBHAs1tc+heTORSvwDq4SgjB8Iwr9vDLCqSzOjGT/shuZy5NmWT/QIjsUxP5nv1KTCthRjfbGXOcIHnn7L0AQI7KvB59eFksST8Pp/ClL40yFyXwV8rgskwzpd7/t/zRaf5uHCaOv0OJttWVKq4rFiJnRV6aYSBzqRGVseMvn0tgI/7TIlGEEmPmzH7kr+v1yOgBhL/PzwNraBXFN1Jnmz2Odup+fzuZerEsSAHL96jCxbugEQPP8KHfOl99IR8bYzfGy+NsVC0jYRCSumkIF7TYWPqyaPkfM2le5D6uq/ttltwHtiuRKC077AVIGsNKdCNxCaXPkhMPMNIMoq2EpfJMH6J/qnU9lEm6N/Pa2k83eAlaL7uiBPzQn0zRSOhWy2OnKyHkvDjFV9/mFh6dF5zk+BTuK8W85XeItAnGkmpvTGsz2pI0Vp8RiuGhZatc0CjOQeNaHMcu5VkstAjYb9kk5DUB5OJf4SGOGfZ8Vu6rZ6UQ+Kdiwo7h1Tokx5kUPzp7XfRridPXN7EghotTf1P8Ib08roz8YEtXZQp8nWYS5/r/FRm/Oah5MiILZgIhnWuBfReTJAX9YwWFfGyg4FV2qvO/RW21QTuwadQzLyWN3FVtk3xHOY+xHlsMtHYCE6CSLDToywtMQ4oKv/eLpruM49LsZlm2cOlT+4j/fjiJFvhay4Y8iVcbehBvX/AaZJMJAqtzZs8EYa0yUKMSDyS9gWQoIEAR8aMXvVHMhvHHF2kWXzU/8yfSdoJ9tZEYyqHrCmtJ6nRkC+S7VpW6d76CmibBlD0UEynbfEcb7a/3eaB53GIp/VmHYCjY0uewW0gsIq/NdbNGgbDUeuK3pJ2IWOY7w3gH7Z/8FHszspG1ykBgPthFFswaGa9+pFY/Ey5B0FJVoncn/6fF7Yzl1XZBNO/gsQ7WO96NcGVNydhl1CDtLxRJGEafbbAVd+EnuaAaxMd300GZXu9ic9QA5wlXqLOYNx2/BfqJA4oXJmDgNqZxDbxoOtGREzVnbBFb1MifBe/wPCRLKrCZAem8F6ieqL28gC0UgawXeKTuB+mzuJKrFMd9Ubz8uQVPN6iXOiQ7SEDi36ZqKPwG4RLwAzRvcTdYe19U2aCoMFIXo/Xfz2rUBFdWbmB5BYYbPZKDesHeyTVHqt92QHLRdENaC6ehrEuUUBWrYfNXESI2oZw2x6wxMKGFlxtJwyjhSXRnSSJ8Vzd8t24FT2/rRLtgnkEJIyY5hnBJ9S1+FeeLq8b+2t6VnpjvWirVGRA/z9dp1LoOjlU7iu5bxW6zkYs1nKiIXcyz7oSVYL7v4eK7cUfDl1CIoFU4jjEC6ILPafd1Uw4nM3QzqrN5nSicdoAcbfc3E+fB9LTi+4DpvCKBPHVOSgUTYOXzkFxYtEPeS/qq4Sru6vf1fnri8+q71707DgbOUWAhHvnnNlKRReAIE6VlyNCkuzFS9kt68EPIMH61Y0puLYodElcJdUPkLuD9WzxU1P5nJC8vkTUJ2fYUN8TpqYjDArN213wn1F9TIsgl4KvE0dESapMmsy4Fg3n2Jxa8CZkfd1V8qInVdlMomKdCYAdY21+fnE6fER8VxoC9SVmCZiDQA9iEcQHg/+ztw0n6zix/xsIbMkUiP8CN+Rrk+89H3xMX6sftOtkocoXpmxoDQfyf6eo2tgcbPk7YJCzeWI75IRjkTxeULk4NTPhCDAL5+BBZsB3uASM3dhybgn9934z12g9X435ntzRMNIdvwkzyEmqa0swUxpUlXi9mH+2dIY+cY1bQASNSVvgO3EjfP0WimM/LcEwPm5a5wJTS9CVVAtzxgPrvf1LEK9wunIF14/5BC7LohMbDs65y0bjyEqZxgBWoP7UiWC4i7sk7znGo5etBVUMcnakYH/zoR5xNtMRfCY0PF+Qv7k44BOAoLdN23/dXMxjgfkm8cMBXf/oxyBSsoK3Chww8oG1DgwNeFYsESL3k/lc3tv+7DTs09vJ6F5al1zYShHNA0/EWEIN48uc+3swRZ7Q69H7Ni2Qkwo0b4irNzHnBxaiOwen+bE+Bf16kF1R2Fh/lvWI56NXjKTuQ6VHj46jC8UuGYI6vtFBJzs1bRXlxpJmi3SrJ5fpgibWeQZy3u4NcVrWcsQwt9UsgyQRTi6Cq3mJVm3TmloOTl6zcs2Zljde5MM3BPDb0nhyzbuurgaTegePjGCetr4OXu3rYGlGeyAmDpp81SAN/Eeds7cLFxNah+VTjnwzW2uIRu87LSVoc9+dIBlTeSreiHayOssRcS2pHKF5yK6WgY37GNj8dECoM7j+HFXMf2FBmgGADIIvoTnXEcObcHEL7Zl4ysQ/gehWdvIninqWP4F2uHDy+MWLHQLP5DXIMAXlthGO5Lu3cYugn4Pq5SpTV0x34Z/LAScRLIPkGuRdUmcEZwa7YhsPQnyPkwMe930g9i92cFR9nX3S7bgmPkkSRTxz1GIT89yp5F2c9OrDo0D8H8j5pYuorm7sv+hhGIRTSOFxF/FAbRrcZJGUl/QO72/5Ffv86LUTTuTG6AR7+1hx4sCJX7xln1X3/uoYG8WHa+RQ9IDNZt2fZfrClXrLq7QLNmxzn2FjOci53gUjm3LaSQjZsekAEb0/genAf/1VUWEWvV01QVaVJ24oWBKl1mS6lusLr/WOkXijecqeJsH2JXYjF0kAoTcwq8kLJqHfFb51FarISmSSf5OVo0bg4XyJaLLk3nljb83+mkeGHeH36ft8Ij3rbKygrbp8tVywuIHEbvCwoRwwqSUDMgCUkEPKogO9KeeCJZzfvi83Ku7k1pcGHHA55tC+VkOfKrA5WhFVfb1eHcA7g/3hNuLh+n98jC2I32KeUdRX/kc0+mI4TmdWk2OOQgbpHSIDfdohwPNLkh++M/e4uwkKqSKMJVq08tsNTG1VTxzyHgfkM4ZFLL8QHTCLRvE3ATQ17r28c8fFWblz0e5AT7gxu+Wfw/p3zmmuI2SbJ+vC64rzYClqzM79gJj9JUhTOiDHXpV2Ta/YNjPxrKy9ziow+KDw+Z4R6hGTlLcRIeHiUHxDgacAD7JubOcI21PLFhCw4TESKpkdEsQkkt5dvKfUNQRyMRDaBLlRO7UDAT/rYEioEGgfURyMLWm087GGPatCa3FnnX7dHy0w2Vl6LaeW2k3gH/j+IeN8J3NDLLu3iXDqos3F5Ekio+NjSQnY0JcqTzJa/NEMtx3UxT9VSKKvyj3jwQMhp23f4Eb/naKuAqF0mhBtsOQRjjBpK+GzSlrKjPxQhtGrKOAVu2tqH7RPUFI+LFMfSgY8CedZwZ8VUXtter4r5wcJ+mr9V5VWql4XiOWs0bgcFYJ8tkfLoF7Wx3dMpis9fvmsGy/GoB2GnTbOb+k10WOu/ZuwJtOLOZeX4A6Rf5wORQPeJxxDHywpvklUNUn+Y4ANrRk8hT4P9HOg3J9br18t5/3JSwtAjhJzgTZ1p6W1uyM28i2tQxK7iCvr+abFX/EO6+l8OEiUA3UuuAH6wFwrPCE4eWRkKEvZmr7vnuptNlEqEkHUHeOioCd+D6PBFUszsrX4A7m7d6+y5/YDzDGPZ5W99xUTpjf16c53NT4KMBd4Mkp0A513G6GFGpVUTPwATTxhmSmHr1bAIUVjeA1NKnuvvW7yjm/PZPRZ9G+T5RzyLk+EgXr3zBZ392U3ykqRPCVVV/90O6zKkT8GgvAevHahrEf8StpO6irw2dvizIQrkYnLGyfCv4Ou4L4Biy7jHiUrzIpMw2HvbwjLlMjRXx1597kZuhOsqtfgNaPHRGYOf6/jaWtdsTpHrRdAWpI13fwEIFL+9Mn7sX47DXQQURmdW+IBYhZkibzgc5tVK7Z/LCbVUg4NE6YGfIzRhHpMBdA7jTjvrDyZtP9nUlQU7QmwNJ7rUZt0eO4LfxvCVhzD6aPcPZLVP+Vx/A5hrBPd3SKpgQ50YZ5awLd0KQOD1+vEVLilLl2Cqz/iKvTe8pP91IBOSpy1F3uz7JTgzNqbfC0Q6R6okhpMGDwnZkmAIM1swNZUoSNoUV4RfPdYQQruCbQmdGfHfvQ1BKBGExzkrz7qkhWzcg1wOjJndGjtdcgvxRE+Rj4euoADBBCvO7w2+9nrjd2gDB2oktDKpvWZIw0J2YeCr/N5RkizVi0XxR+z4zEob3D2iCpqc0vOglRxpsYrMSaRSRXOz6zQL8zZ9oim96tpeZVLHnoydzXd7/+qeTqkGFVvB/G7nLU0edgC3fEpIcFiDRP4w1l/CbijPfY5qhiFj/oTkvFO4dQ1G1XRdluLU/SXB48E7I2bRioowG3ZGvNmZxMd+RRViasSKg0jPI7KZGmmLC5btRAQ1yaawf6o3hDmeiqv43zgLmmtoHblO60KBGnxtrBwlcN4vTRYBntNqrigZHZSqVTAXXJltzTIrZDxWqvpcYqI8lnDVZglznKIPa+R8g8YEFYClpLvlXdk1i5B7/izMaBEPy3hVyeHnw6RZjnSzN7w1ShI4i7EV4Q4FfNMErY3rPISk30SPqq+WUr1oaCDnvxnX6lJiri8YLRvN357NmHPGi7D1sbE11nqD/8l4SVKaHaI/R2uDIx29FryOAYc5DsZVvAvL9M/hnXc3N8caI+/myFeUCCsRYfHOOHDrxQ5J4kEzWYUs4aaj6mh/yU9ampM6j7UyT9AmWoj4JgqYg4UtpQFL3CiPI2BKb3n7FzxEmA8N7SjXZyeqUrz45aWW+LgS9WpaGshZ3VLexSRmLpjttwr3oCxzDpYf229mW2DjsZ2c9Uyx9QwenIw4b2oPRJfG+17Jf0pV1hh13Wl1b9WWalUuhTO2T2JT4zdIRMnZfd2hgSpgO/YJfI4Rvfx7XusbvJsWnnkNKqd5OW7FHvbgUSJoimXe0o2AAIAW4mf9+4g8JesU+CvFZag7h2R3TrLbjTrOjMAmzkYLRgFqibohBqiPWpKVNAUz/alTQ43kOErA1BypKR/+nrcofPsKTTZ37HyKc3dsU822bjB2GpnxzcNfMiA+qJ2Qu6J0vf9cOVGl+M419tg+5sOvEnjzaOEBpFENYtAkQGncavCDr8MlAbQPvXSj5jJJ9E66fQu2EBoxmtVxG9iu+3ZjhF5KKnkpA04eFSZBTQwcEoRcbsa90B5emNpu4QPZ1siJEfHe+0l2NuO+Y0CIC27F2srNbfMOMaHs8SEdcQUr/hkU/nLH4wdeK7CBMWYjOfffDipFaIbbLOu9+vAhfCa3WMk0qjD705xEu9jwixhMDpLB5Hq5xuTv0EZxqMg4h72I/kQ1Rzsc16IcIy1kSauoxzMKLjhq+Rae6FEAJMicjkkxKoEfeZZjOhkuNnHq6osdbWbx7eS/7ho+34fpZO5niFBcT3j27OfPsr2IuLioq/EM0lBokNcsnKftWM4RDAGqu/01jLvlWOJbcNBvqHdWcT5NXLUSwsX2MqPAJkUwi7cKPA+khZe4T2oU2s605So4UjzTDq4mTmGl2zHUDAbAQDrqDKLsRIvh0ZJ+s7nlIAMCd1eAs6o1S4V3H7nOCzEex8pVuJ7VK2C6kZ2m7cs+R5OOUZPTTemgHvUjLL2L8N/DjFQrzAHAF+c+p59iUCxTe8dUi9Y4pml/FcWItNeMhcmw5yl2A83sEJga3yFS7fSsw4tsY2oc7ARsFoLLPIyoRS19e80AdGcIdjgQudWZ6oPjXMzpPLJcB8CRpxx9wNz+AaU+5B/EudB/OcCmNtgiXT99tdgcjn2j5aseE4hTXeQtMakR553TBKKugVcZhsnL38L2D4/z7ZOOyoIS4s+Np9RjR/T8CN20q4BoJUdqiK8CeYVQLi8I4xH74nA8DruyfW3A5x8nogvA2ubX8HeaHP8nHP+SlONGm0AzX1eRmEL6jT0yoggOlRtGZFut8DfxWOViG7s1wa4rEglkxgufcxSTRWD0tbhYC9U3uKn5X1MaKjAmb+xPnrBxcIiSCJeT7csXls4H1cohqPhTLAhprV8DhQ8M0MAoGv76sV31emALyOV1U4D6qP0mNialxgP5LmWNCtfKFOXm9l+nWGuSBYQwrQrGX/X9EwiWSVoP9C7g+gRXmLuvpgOYQ2zTt1WQ1KfCXKQaPUZq0kxppgIHS4yH2Syrpz2lhcENPJ1J+WrDyNDhF50bSrmwhlJUFel/EP4STCxHWA7LTqxRAgeJ4OZjHO5jlx76/o9uBKtZDJHlhlkx9n7QtJniJVhqlh1oEA+83JN1HMfb7C79gfv2QrIXOIEezVeYFEu0qT0FawH71FY8iZz/otj4HBpQHUSMWtbankjBhzAGeFaTBwFixYRtt6EL3l0CgDnsdgpTm/T4c26301fY3B3VfWprnbv4VYunXed1EL7M41ayN+QPO5G1mwDEH6epbY+MezwpnaVQS6otrygnPqt0ajQa4S0CrmJWT9GKcA1OZ4KVIOV6YkL9eGW5DA7kp7Nl0JR5ew+o8GL8Fu40ro+SWZA0S4wgcJpA4Mz6bNirRs9f3mBT+cAUkLNxLUWZdOMjCf3nq5LcuhZpubeXqdRDkXO3xKyo6mUYqUYN+b49NQ8PXwxKr4s/gBsdJnXB90OAhnjz/iRwKdC+IiOJ+Omm6cyyfjN9B60rjKJNbIKCSgdY1iwo1XUVKv8UuvCSyFga3UnIcYDU0O5d7Bzp9J2jP2iR7f1c49bj4HhADESqwV/7TlcW/wwdM8ssJ/qFW/dySPbn1i/QY8qteQMZFQF2EgmhjTfaM1JfIX9UR4RjXguWDar+jIlYS0ShrP1Rz3RhZ+doWeCoLBsdyWrvxMZfo6YbSC//1irZqPJJUolUj5f8Tfeh6gybMe81XzU6uJSJ9JD82QPc4OcuCLEea38EhQspAyAuADLMjpQ3MoDyPO2h4r2LgPXTRKHKy42kNj5RdJkNoM+/VViKwaUbdmapQSV76hXTJE4DPh1cJpOqGE6558E9pc8zukj4GPPRQxs6Bv8SswnSO73qt+UuJkriTiiTW0fHe310UDIwxi0u8k2UQedqqYP4WzZZ1xG0wBvPpIm+fbtz31yByAkv6u1k088sJer+dFVqlUCJC1GnZYALxzXYzY2XFTY2ywRUbCNHN42RCALu7YJOCDMNTP6OHTLdsVI7kHFMyPHyPfHvUQCiIsouuO4LXa2rWPJUzFld2AinvOGvFEiKfO6332CVIbuOersGhQgClC+Bzvvara3JEt7UmWOGPlN/K/tOI3fI6y1Ev5hGBbvoab9eoCGNbpXFe7KBCm9I9j6J0S6/JhRD9A75k2zn5aPPDjM45KTBHnWyIkPtA/BXfwcClOwkFp5hPxhYtuKO49Nq/6rs4oSHt7pG+uP9BUoBx43l60CIW1wZRpCQ1sZEvtirjGiuFAicZvZ7Sd9nNnj4p52tJuT6I6zmASHb8rp8dolHaS1bBrIkKtxBXPQIrjuKD+ou+ZYDCMWgG4nuWRlK9SCv9jY2c90kiWieaSOR0rQmtvdKldJy/MnfsGTXz/jOT/1TZFmpV//2M2WyrgJRNo8/LO2wgF82f7Y6WgtBYARKnvDiE2Wwdc492kqh0dPIDB/hu3CLzRyzG+fPbmsSXF3Hzy+Hjj0mpVfzTjbu0kia65ix6q28jR/b/0Ac7HbggUiqBcqzFbeLq5ME8yvlQAiTUGTeJpr1O1OuKUJt5QBehQ5JI123nFOjKWSR0AId6EPjgzOAmZbYD6gcXIj03SR7jbxzGYB1bYFB96BdZSD2u6sMOnSuaPR3hgdhiOj2evqCCJ2BYtTucsY49bKzi835KuGkmEj3LlqAix/C1KVO6hy4TO3aMPFPnnzNoC4XBLn8tzrSqFJFQdAZ9m7ruhbZuy/9AcbMcvRTKHmpJwOoeDIK4iBpS6C3IREH+9zbTxXBsuAUA4qjD7aijh6EE3chYhf/9wEOC3LhnhHG64+MUA7FfxXGFCY74b4+c+wEoZlCwaxE6p5mYTr56TOHqMGH2uxQcGuO+aWU0iuyrLp5lulrdEPvwOVo2Q7XIwZKObn/7Ye7J6kTb2dBX27VXnuuOcNi10t0nOd48TkHVxF5qlRX4ydZKGij8kQxUaUSeq5W9UjNksGmA2etsafWrvXiR0Qhhw3kcFgaabynZ9rFFtYLhXKZCci0DbHfUukDb8wgWcxo8Qf0apnXnZrLwDnqQijMtMpAtComFAFXlknj7idlxR8DXZl2Zp7OU4QHHJjFQQT2vtWd6RTlVCLw0AbP/drSDADr4EMGikrT6znzYUitmevIGFVP49qCSz92X+/1KRDOWbqmGkI6XUxD34TL2Kg/0pJYT110AmcbYQc8BpLu+97BjwwrmJB2OJCUZgEFH1GipwqxQ8o0SRC3IS4yOzKA7F+A6rlGcoY2vdL7SDD1Vq0/3w+LDmRvRJ1i6udIARW/V1ytgGWhtufExkfzeXaaToJLXmaMZ6UjHeUJOC95Agxep8cL8JJiuIm4RBccm43zRotFEnfR38uS9+c/6Cm1QGqlOLxSDr6ZIGY0YNe7latniAMsZzHmwE3ON1Afj/GGOtd4TjPYW8Ml94EryU4624FT6UKfKqS5nAaR1i5NFaujhStauthy5zjMJ96XKRAw10ilOnuNC64D6gpG4CiGjEQiS8TC74mxJQvfBeXiCg21tMGQXqcQ0vb4xyqCML5KcvnE4ZXLzJBC+z+2j3yA2BIG6gO5exHcDMs1ZHCX1/cIX6QpHMlMmagCibZWac/Mu0Qf3yjCz0JuzuRnlsYcxHfoPbMC7CL495hse04cDPtN62M1vqSTpxARtQB5X+oo9Lj6WZL3lUQg5X3j8+a3irgTfpcOSK8UZiVSjCHUIo528joNrbhe0Qro1oARCXFsdubGtjSNF+rbL5L/RDSWlaMTsLaQrP0qhbSXYcVHfZa93kuPZH5ms73dcaSB99iDseSGIe8FJ1Z61nT4bqIUG9SMvPlY0ATkM1YBR5yQkQ8xKhdKAGYwVRXBUsFo6GDKzC90ed/qrzRGhO9F0IWxgvXSVM6nbatnhBFTQ9UZ9UYAIsl/MBABb03BsLLq0g64Jeo/BHAz80QmUdYVh5dC8GQHj90nwx2WtJGw8bHJKLCexEQcim5ZME41fr+itpLXefD3XFPUOFunYGk1IEoR4mV2YxzIGrX5HaHYW4cRmPa/5oKJPTsrQ+X4XmoYO2Goeu6y7qH5IFnlt/emOUqCmFR8Zlfj4L57oKbKsOzAtppk02F6OwSTGTi5mVaYyafQoy+WzY4xHT5Dzr1GCwzWR9XOGte+Ghd6dlCB11S1668nNruYmx77AjXhfCPXjEg3aYwOeEb7HQESWyg38gapuFteaAoAHTSRpoK+ICqlgpXly8o0fHLzWPGHi0znk6040bJv23bXTg92+c897javNeQl1YvYH9qbXelsyNZUJBk8SfB1MqpQUspuy1Ta/NAXQX1d0k5ONzNp3ApSwljRiHvLoARVEbVkj1xjCAd7XAqjoCt2HpcMNHWC63srdnGm9yRjKtg0R1DvHE0Isq7D3IlFQLjb8KiiWX01BRsD87CADBj8KkHFtdP/+a05shAsRUrW9OJs27n53xwKAhrcPut1Sp3wE35Q9yQhJyq5C91f0Rb6nuEfMtDoIwtlRhNjgNF6gda5D1AVO146JDFfaQxyILriLXrGjC3WOMqXm4WndGZoHR0eVMkL+kERvDTP/qjPBLHLxK3XGlGzdlQs8av3Cknjr0MvpXgF/GzxBEISX11PdWISGAXvL7lTysP8Sy/1/K+YwE+6zJt4Rr1c+rUtk40el5KuHHx7txBCoF6Lx5b4hgWsSi6LNWM8T6/GxnIsDmriU8q6uhJXGIkmuORK+b+B7RZDdaW71zUs8sFkDXXI88/G6T4m/oAmF1MQ9HNwPqO/8ApQc9auulxmzLCVr/oQ7ZKLlSnIoNe4CAYqCfANiyWPyWzp5nyBHSAKGLCqFGR1HUlSz8blHsEQA03Wazz2lQzpqw+uC+42UZuk2p9qCQApzcqm8Yh8XWz6tnFgqwZv3k6Ojrlpf9UrT5nDnYOXm4iKNfGfMhc58NWea63w0vz0Htt18NmNOFgkggzhguFjhaTzIhSKXpfbPnOi345adzkWeonFwDpg5z2LxVjub9i063B8TGM7RgT+gMDpZyxkOrbOJ00wueVId1EUSxT3bMw3bYJFOrXhPK0kpt71/4Ob9v+CcaqwxhfqRxUrKKCz1j6WSCW50+ASVIzZbM8UIWcmwVXiSnHVty7slTifcLqU2g3kDJ6qqnh9kNOQBb2Rru4Lwlbb9njpom9v/adK61ltNuPxqaAAguWnYxvKMmbgcsTMxPPBhejMAzNuemqcGf82ivF/LBD1QCxf0E/iHQ73rXWmv5Db0T9qePGwvwKQRsDI4LqoZK0sn7eCC3+4RSM6CIAorze2NSO/QFl4HV7ZmOEt5e8U0+j84/9MIRqZeED44uzW/G2SbznJ94goAwcS6Pn6RqIET5pSG+d82QHVfKd93J4w5G3x5rZbMr4490TUNnU2IJVj3ep2TEfzSlsOaOknJQz455zkJdEEOxjNNTn8J0Uy8CqzerixvEtIiLk9UQ9UsMigD2PjloAV4fn+5jDREPJxB6H2TAoEtWXbGbWfiN4bHmDL+hhAnW5wBZrJsu2e5szBUgwdLvoqBmxyZRmhDi0SIZj4t4TFV8ZXsUTcbP0E2R3E8cYfX2gWHLNdZrYWhrzE2S8a0Hm7bC6pdDgRjSp5ANOE48TCLWB+EPPMVzf6fcf0coYnSPNySBJibDI5o/mlZKLsDhP/ZZZ395gg4h9Ez/xed0cFUE3N+4cYkT9IDLvJ1PadoYVokVi32ewck2CDccCPAbXqZR2dWlAsf8ldCbBjrxHKLkCG0KljxxJllOTOs7895v+yU8LVQiUVO2bJMDbDsrR894brIkhqJiYu3rT3MsofCJ2u5NXZm3d7tClCpbG+8yxtdUyHOUi8zLwq/fHeyDa3J8GtNLtktfRpPaefaAR4bUx7qD4oQmtHgmPf5P/vmvlzqHJmljrbTgPv+r3rvtGGwjsKMchQpXWmb9+ponVMt3wCrL4q7kmZp6hbpaQK4cMDHnqY+BwXKv471PfE5g3mdk4Ck4RtIBxbBrMr9k5gM3ws1F6/vYSPpJWDF+OQNOh02+LbGYPlw/LDSLGlSutJOgFl5ZQm+bUrr05h0GGVkiV8VaTfItsph/0s/jwUmWsjY4zy23RIx1PEbuRmKLHs4Kuk1E4QNS4Spflc2LxJwmTHZ60gFNVWJ1CbdCwPp1OeUiuNvkuFbQ9VK0utB0ftWAAT6wtXVQ8O9+TMNU4rrocbFf/FI4/xsi+t2sx3Eo3QkcYbFnzo49GyvXrPRF7orIvJ29HqvuAEkg1QFiU1TcOkUIck+IOn9T6Qj+USDPv6ASK2iF4J4ETn1EGoJMeHE5WYhwBtuT7X5gVUiB86g5K4Zh9HdFA9tTkKyyObsznCbYCiOfqwU4mHnwyWBxEQzoniHDHX8RA40oPjpp6qYbA84bg3Bpwj53i/ihydIYtr22vLv7wxYSufZfZXODfyBC5TL/yVf1w1cv6JQHWXvX//DVfj/NjAFHiYzL5FtLH2aut2k3PIdP6hnmR+pJYoZGuURYeNBJTQgl4jSGAlYTOLSG3GcxdPA0cEgv91LuAo9BJMaNkxey4LjqZrTNefIIN3fKeITaQKsqogqNPqLQhnTcAmmF8aV70T3felKo0QXV5BYQ3ymebS1K+qIxd3B2mNfBzHpovVe5dUo2+pDPwbKB+fBMHZq9FQSmaskwmX0EIWTmn2aWVAu2p0okm5k9ge2tHjiDq7tPgtzhrvIDcGZyheqMESkdJPs45Pj+3vqM8lEEYUSgWZVxDP/8AxxPXMjyDlKPEVLS/1E/yALZlMCaA82lRZWN0gBv64rnGod0mqTSco7sP72XtLSHTrrhw0cZO/slvGX7Ydk3qAX0U4EzybodtAPjwpc/jpCrf/HG9esJ6fUTGDOrzvLmjDrEw/FkIJpiPN+IsbduVCM1tL+wM8lU7NlfhthIxRt0kb9aN+XhQTupxROvt5uvyMHhl6Q6ETOzPg07Drmi7OcKSavl6cbSbYFMid9sGu+bMCTdXiOvDyoQY36C1LWxMVmtMzvdVu2Ltya9FrpRFQfAid3is+cQ/7aKwWjmLEJ1i3+rIeeoSoQimBXW0pgz59EH3FJmLJ/WWcySlnJGtATpySbesHIMfUucHQ8EyXV0WQcqklB0uLAGdbxz9hDR8ebrK239XR7/w47CAhBr7wY+H94rhtTQGA71rT/wGwgBRXcjOsjLscrG3DwPL99metnCVJYtWrVmH1qJw67azVOw2aS5wKUFzE7gVreIK7rs0O9oFfIG5GYPrTt/xiQQtq68nKzaEKgROViXKnnhG2iItsw6Ci0/OGJh5yIVY0/HANe0E6k/QzlRRZIvavc5Lgkq7BSrw8kDuUFvR6lPz6H1zjhln1ol4cxmU/VUFw1x3UPEEV0D0kbqOQCC5b3fGPMySBZdoWh2YPshlDWvwvUPE+P+uGpXn/fwza9qG/OIoOqtVGodDmJAIFMhVOXBKpl2jqRgXWzTCJ0ZRj/BNDKAZ6H3L1nb4thyLR4hV7V7vuSnYsFEa+TDvs2PkP6t+ZrCpbXZmcC1b8ltOwK5v6Um33GDN4DmMcg54RqFceNLPUgyBBH5IXOAIKzW9DCyJ7ePuehHySKDvPio5XhVlYKrmvGYsfFpWLTS6S6sxCdCQC4X/NoEVOBV04fOM+89xJ50j/9yxw4+NNF0uFmh6znH3JtcYf6Bd2hXMXUEli5aEUpErlQBEHKKajlOGVoKQiyWdELHMaerwFtjTTJv9J79rrxcVC7Qs5uIeDWXmwmT1/A7Bvo+SdWsOGH1rZ9x5GdOATReWpKCczx8dHGJXgtA6ozCTm7lHA89QWWbrS7ymblWlyOcL7wlzoZjkXcQngCDgAYCkHpLnDinzG/oEcodpAhfqKuaoiSQLDlws5Ln6vWYdFCPc3KAWw+POCKIDy/qE4owwDVhQnfEB6Nubmycs1jnzuwLfJRkEY/Vglc065eI9cV2fvJGjnF35PMhiDtSOuL2mlVXuPTbd2aNmTEQ5t8wSBpimnWZBuLCiU/DXO4rR237xUCH45pQUelaRYuLXfh4oO9wy5TGVGfS7Bxamd98lpmAbwGtz6bp4hTq3diJoVr+DLaCzqlDQ3Kbi34vqI3BbRRWSEYOyMmPmhGyjmACAEVUDrD8IR+kxnYNpU0nksmAZ8v2rEEKo3kcnJ/ETU5rHQgP0X7PGk4y0l6z+Uq9v/e2/gPB1w9IwDxEq8dFzaCx65BzSYdV48QR49GT5xUEjI1kL7YBhSbN3pDjWL5uHAJBjaeNXSgP7pLNCGwRV2wkfwC9JiD8HVKESo9KP1xuTpep9WR2jROWf4S8xTR0HEWXeujbXU6IBGKGzarurL47jVwQZ8a8tDzsXx1wxX+Ao6F82uxBawIyXva7FwyA2O/xFDoodfKZ1qnRiyW+v/Gn9t2Y0gckMOyWj9HpohbcujZBUlYFjpl6eFQORtxLXaiefQXV6/eBfPjgcwQyAA6qpi3Nkf9BBVO6M0icuP0E2ra3mG3e0PS54x6fncubIZATRsSnanmamLixJbvz37T/Ej/8JW6pJmpvDZOIuqPYWvkxXJVq5WLoITZkmpgWNRzN1prJ5VehQz3RR/CXZ0hbumCcfJps4x8L98tuwvt9E70L3iogwKggqxv7D/xh2kNtwxHFwgIHOxEPuG/WVpDRwhkoB0YLzt00GR6asdMEFiqbfAxvDgeo1p9MYzHDZRWpjv1HV+HWq0Ao4u+Ix5aCqwjvexJ/TpV7ZbFRlzJws0BGcpdQOw7FlmcGt4+NVsUN96UHucc+jiKXumS8nIHgiOS/ioTq6HwyG/KXhSzbA8Lj+by4bR7ZFaibjln3daOAyTkw10cN60ZzmWgz+98On0TvSEEcGT+VBb/aROz21KmzBsnxWvL90BGHSjypEUzL2DCL4MIWPG5OdDRLDxh31p2qDuxu83iFxqeYyWdnr9Jo8sAQZV4R7B7+xO0WKvHeINPG1NkvPvu8nhUM+SUAVKXCQjlwnh9pAmkjtd33NlttkvViHKue5MKdUCU7CyZnY0MkzBmO+jltMjFUkTh/EWAPUXVPtAffN6gAkMSCgWb5lf1D0Z9W3lolm/jp2KOx/rxDragRlTBhTN4e1HvJJ5ldvpCthm++QAXGCEbCjcGG4Kv5qhRyib4jlgDi1Pu6m5TFjobE+sMDbwj5OguOV2HNszzgdQxNcodQaQIy43p5LrqmswJtYZ21szQ6VnpWrAvRer/4TrN7gQfGIrGbFFmtkq27gEWUWBUAy4KKu//OXRz9N9dbOdj7vk03EveKNgIvqZ+/exFDcVY0WHDAYMg9mOJqjczlkQPF+uUX8ZdsStXYR60t3g8H5NuNwbk9B5NewWn9A4ggiWx9PR9lE8xviPl3RelMID0zyxRxDvXV0choPXHCvEWCQx15yvm5C78kaoh7r8G0PitxDkj41D18Zdg4EzGI5UoMpSsPRYcXjIvVdKQuhc9bthks0+sOX7y6UmWEuQCsSY9Ie0F5fYZA28+7vVj2BX7j4b1lGtqV1OcIusCeVs3OoTVEbDH8k7cykxmyyfddin8fVPYPZav8HB7O0LmdFL2Nbf6JI4g/ecqbAq92FKWWEL3YaYQskQZ5VPeefyGGbTghH8Lh3uH10xA2ZfInRFCGLTE7u/tc/Bvkzh03oRWLabjOGvqiF0WWsqDtFDyjr4O4QBVdHKjmtWAAbXHaELFPe4T6SOgll6A/L7wIs6Jc2DN/0Y8axBnH7dbwHNUw8Pq8df7H0pCWzfTGQOPiRj8wJoUcfITXZQ59X86Jq6CYHcKC0G+Q9PQ939zXAWJnTUkt6ZkkN5kGQ3Y6oho72GltHeVc9Cs12AA6/5fBSPLwt91oTdV6fpwngonJ0JfogzKopJLvARbdN2BeyO7NQpeRnlQvRmimuVHhAY9NQtd0vZ8taIdZJym3+JUuIzNJzhjbD54ooMunUsNmQQ7ecZt2gUTN2dihnNULZ5KNyfjxXw8it2TGMS3/lFIU+Va6MZAEbOGxyFIfTEedHe7WPHtwWlouCk8LDqt7VnfkYvrC/J9wyrh9CcJhzZ2g4mrHZyoAC+5ywjn/ycBkX3yVszIfJyMQUfx0Jb9BLscJcGfxw4MZX4P4S8rD3eskso23OPBcS/gDctkFVXsFYlQC2u/Dkd4Jn3qH93GHDHkmjdEY54h9oqjoeVf53ujjXIcmVgRfN9JvKoZOwS4nD+3ms6jDx1EHZy4NqJ+L0OOUDM3qqEQAKg4sTy3YqknZifLo5oasFsAPbgMH846VrtvX31A2qnqe1EtOz9Y/+XJ4SP+aMIobX9OtnPO3lAnVduagE4x2B9PcAZlsCAAV5qbps7+7vbVFCWeAjyP7BO5yln5Hb3TM6o0yHKVzbAOhaMqNS2xPU90lUknmPAew+sr2xVQYvG8pQuQKOnSIbU6Bm3BdOFhTPdmtQq5CAPWAr2lP3RpZez4zR0AISH43LsXsEsBNTT3A+4F2g2MzIfj8CYNYOVMRW+9a3T7TY5nYPquYC5JjzbsWV55CU24+Je8FAraGiQJ5uarUTIb4VfY13/sYfwWBRdCaCSYtuOuBHVo82dvg9cLEPujRx1repk6mb9vkLRV1Y7ATB1bQXcwqinVONKqLeIcMo9J1ZAvUfpC96mG5TOFKuwj4GiaDaOsu9E25gKkMs1NEhNmoLIsZmDl3Wdco085MmMTQ02U3kX6ODXb9JEpeH38xJi3iir5eXxD13Qt3b9IwgUUZPsbVx4Q0dcZ6KfJYgnQuvdOgzgU9lVzeBvyz6GrtBSil6wvKLPgdMosdFY5QYFlvDxjs0fW1tqs8cnbWJovje3P1s9kBscz0PXuISbxhaB9Ca6bFfa7IBRMetC/5zisyOsiLlCqza845ry4jXrJiMBKxL3+YQiSU6eHOvYFUvRsunWoIPDZT/sOjsR8RFQmwcPkBkyACwXstrOnM6LoBGVjFOm9m5oe/t1AKNewDkf6/aK8x8RgxI0iIjJmwLfdJZXkFTn9DNLigqTUsN8E9AzssO9qWSCh8PaNG+H1ubCHHrM+JPGjfqegT6hor9SXCb/CM/Yy3sbEcvNPMpOwr+LwygYJIKLXAjbBVBR1Fw0pk6KAd2MhXRUqkqNBCC7XdmgtX1kXGsocSPYRjBJnaxBhvekgWEB8b1AJEQSAZ9YcD6Mz2Eu3RHxEezm22OMaUjc8duDIJ6pHwcrATrtTVvk3Rv8mV2Ud8EjtDKWAOUtEGnIG6k+mCPkqn674b5iTwXTSAygp200/IqBeuT5ddDTw2HzYk0j/aYyO8Trk9CR1irbeVkUF8FNXLA7djuk034Yh8c73V630CQ+7IwwjBs/41simmSuSBSI0ISBlqu/GB87nDe7R1Qwu2I9LIMBdxpYeJYg46o1FAsrASaoRppztFP0eZrFk9E5Dh/Q1Zglfc/bR4zabAriscr+V2u253kFJP4wY6ywqFtAbU7E1jx9SpBPrKleEr9XqosX+Z5pos5PDFqqRFMXVhQmjCLEOfej0w4m5fL2CTXdIgAGo8EZrvc162y92BfCXWsnsJlJGAsnguUZ8kGFK4jP2TV7YEIxFFa0E3YRCoWkcTYX+0ZjyOu5jWf8WEv1DscvCIh5olVa4250d9FciGMBSWShfG9QqhQAxsATf0gDNMyz2EOHhJigBFaDfnyHIsZVVWS6e2w1lXPRDlL3x3pZdkWeMd7yCyy1QajjGCN3ZHg4M9sXSMc4uajkCKHLQWoatBzwOc9Fy25ym6JJwu5O5zIExEAm7AyGbyXd4k/pMYDkBwgf7Ab1sKk7qxntwDpPoCTsURIxYDanJPGb6SfmR72qWsbiK54hqVgcannK8+js6HoVt7sr069H2y8T3IMvUl0xBFBQq1F/scyIQLaILlWecZUXJoMgmRDhoyxhWM7A0Ra40jBVmg4VLBk8V6eoon7dcptPQgxiziivBIV/jezs1mTLSrtP5akUbdIZ+W/hXR0WS0eeva55Gk94rbFiToTRTfD3ehUYKt3Ug/x+i2DyIyfGPMLS3DnLMJPKX9/O9dqH4HLYufbEoZHapiGsl5Sq91UGXMQUkxbjjIdHRonapuSdH5iyYtnDEy0X8qiKqvB4YVZXNrcJJ8MWRDkPtHnjz8rnek1BqNN/eCnZlmJPgOsCQ1q6zad5RXiqfROsjDsOtATb3NzFChBqsp68cmGnJGzrAsv8binBH94jBIls2l/gXe3K4kRL/6ivEk9k8PTdpi3Mlc1Do/iNXWJ0yaV0UJGgPXNtlNrwTm5IOTvGaT4mKnadiGD9HSJotJOXKC9NVuz6Y1iNUf+AYOLAvcqCegLpJk4fdc8tzI2dcNEslYglLUzOWY2xriHBc4UtYChW0O0oaAHNRNwPZXriXx0x5kAY24wDR1nxtxikjV5/v6PMYu/JfsGukb/ZtwuitlTymYIZkmGHgJduHwortTrrIyWDwQ2RlGx4BEHc3EDawt0cPRrCTrbIBUnXVwZHuLCkHDCm4w57Gdu/w/IImJxXdQFTtMSwg8jHB3orqU99/lzBBuPjFJNTwFIlxdHzk3V0z//4tKB2L7fw7j8Xt8mmqU2xiM+7EpHYi4I4ImIHZ5rkSEUF08CxKBdc/yUHhLPmsYoYxMHI6EyRwhu9u4rQlracM+9HJVeDpm5FHn/3dsAqw3N8gl5wH5vTsQbVyX2oZ5MJqIV6I2TP5LLRd82MeD9/oAvhO0n0zMKn/yX3WO8zTPUve4QJfC6yVc04573koToj3fdW6LMuGdcXHU8tNjE0iAAi/CKP0CfhxAvVY0PCuCRCNl7naD7vfSODtkJiFAozr/Cju2U+aq9OX6w+uBU5hxEg7ROwW9QkBw/NY762R10qRCniH92NuHiZmDVo/R6uPivCdGUDnj0fMbwSn1fIJKLDTrYmfu2EhmDGTLNQvBOeFu2MQxofMZMSwuGVCK+wVqX22NUc3HuDdmtvDwTKp1qWtyotWa4Sy93iSz9sdeIp6QdaVG+/SzV9xrCuRPXoARuMUfbimwfidU3mrEDTc4nenBX3vRm9rs5+QFDFsfk1ZinPpollBhrkYxo43MVv93MJ/yUiGJM9mLferWg+1C9mzYyMFof8IXuqXjZvaiqmnmLhoo/v6O1ILdwqP4tHMIglzY19FeHMFre1UEmkgjQtGJ1W7bMtkuipycfUQ0I0qDV051uPiAiBuHEE4WRBF+XBxTgU1wGtsYg/bd7kPDNtPhdVcdn0Ss3iW3j0CftP7RmGnEU1FJ0JaX8cWIfbV0jVpT3xSbD25q4Phf5ihg3GdhQoLd3xGAQ0pBhXlrl01b/36fzEjtqfBtb+MSqoROZ8Xm1RVKbDrO+gvxTsYC0tBb6Chl4zkS/UG8yPknBD1Ws+k9v3on2xDsxWExYfpoZgmENVCIt7Co1VI6AJ5ioHSQ7ma3Asm1S/u9hfg0PG2op1uF7V1Y7XubPeGtVGcHc9ueBmhc6KinKir6udOCYB9PcwbbWwTbdbLXW1W10l5FXdYV6kFRYbJpAEUBzYlZ8K0aAGRYF+6jfrRsIRgr+tc5NG7ue6kmPWFGQ14rKEd5UvMAdHe9haY3zhqV5KUfxmvAojCkz05VNrmpdMc8vdYjv3yaV6RcGtmWWLaCFHjsfoevCLrAtvGsE8U20cdGKLYG5IjnvPCfWyqiAjEssSSpsMo9ZWSYmCd/dXJmirUBCGs3IlYLgBbEm+3mwp69H9F+73gto9FYm9HIWGqF7zSj9od4bO0fyfEkAMDF2/jdxCOsU8vP82PC7nhtGUmEn917Wk9k1oW1F7ngq3OINPv7fyXy5pxGxg9PPuLXWNOSEgjgLw3N1gCFk34LforxGHEu0725/9Z/jI/12+vgOsEoIXZg4JOsRDYkDJukZvP+1pNQWXFFGpSbDW/PTxxy5yUbGY5Cmr1GZZuTaYNyg+sR82BbV1nTRTvSzBjKKREWzS2QTAw/3We7MkUTR0e0NQylmcoxyxGwhJFx+WqULU5iVNv8IEbblIXAPq97r1wKuhGv0JyYyQ+I68ARjZDEKCRMgpnr1MrwXxphE1sKC1nn/sIjcEIOerVCjlNZjSzfcDGGp9K45Dcoh0wabsBkR0NV0hUGgjqF9PD3xH6xaTTF7jZ1lUCyvelH78yU+RqR5PAAn8n1SgwIyeePG0xM0opi7cIySgHzYC5MBaA3xvIwB7CYW1xQHgG9Jefsxq/aCfptg6I6g8QmY6UMLByqv5K5karF3FqB4QXa4qNpy9/ObxSg286yhFIGuGo70Ji943phwO4FbPoPcJfHIdTwbcRacEpn/Kny/4scBvlpu80IcTUdwyYMbCMp6OymV9bBkNgLaHV78xC5Sflxosldfu3wz0uWonCeM4uW48nHCoWQMb+Ffms7qwULGflaRoxmaYKkOmcYyg1fS0NAnI+ZDR6+/R6Uzn+1HkdSfCDSN/ZOllWZd2SuK4h0V7US+TBem8DH6e9IxAr2WRFGXQeX0b0MFdbZT8mdeVaj/Yujv013tFlIMXghqW+WNeJPijgUtFOReMBrHAdDDLYrbkAQz0MXEgxQQnIu9F1FXoDQXFm/olrT51J5DDInwiLHxFkDlr6/2Id802taRTLWYVSnvdXa0wmcjm3qKlgEHnmzjyPtQNrV+nYeu+EEA0aiB5lShZgYXsrmInH0fd9bEALu5Sp2cupM+rxKVr/OPtxkXxjuve5wSAlWbwKLRVg5P3ihDfRzCIN0oHBVT4avg0XHJlJfdwDpsAshcgSm/8pT0buYgD20oNAN9j/v4fVQTyPrSpfIVD79UD0ZPlnN/6DiS3qat0IT2va5QsBcDjWgi/Gq7j2YJTZ9O4KUWViZoAUlz5rH4AFv1dD/Nw7uvNkp0h9hmRecs2uEnqQeUxlq59WjwaF1dXLKdU8xllPPCGlal7KSusaxF325vQK1RivQsovzYgZFOSfUeCZZCZuoCn1veMSiv3mB9KqIzPHzWY4FX7SK3ImjIHYKu5a2j2XNrGpWhtp1Dbc9Tb2eraHC8H8VHywB8uP/XC2+cDcO8AuPZwLfRSk0WdOG8Sakd1MUGcln5S2WtWuC2UrqNfAeK4/+6QcLBhFtOs4GzZFlRgq+8iKza5dd9PU54MIEU6ro6Jj1z+RRgZSUYwzu4NkUjdN0BFqcthY/4ZJcucpSFasaNM+o8GzaNcHosXY56GpA0Q65KECbPoVGq8pUXylKt1V0YqQmBJwzOBEQAsEDIPyW2YsSuCqdoTVy+Wdd8EYjQJ/MwwoDeG5Dy50jM2huKnnLkFAz7mcAo3GGnVHOnFGNzLVCkzCidcvkL6gB+PcM5hcTa2Y+fmk5oTzvdY86qbyFuC97snif48slXHEcRSY18gG3lBrR6FLYx7fh+MPqXgOjFfmS2R1D8VqIXkLPX7MqoIUSIqQCdatnaiIeD+/67as1hqXTPKjtu5nE3/bDphSNq3r2SREDuSx+psxFNRxnTxBQRFFqx029//O3BX2VEFpHN8puHpIoe1UHo5Me4k+NtlS+5NyTp2cI4kNOYDL0BfK/Crj8sJRHPQdL850SyMM+LLXrF6avcl36Cb1snzR6fRG8MDk+LqGrakVIZFnuzQeLt+V5LVL3r56GHtN7byRyZVfvTdrnN0djCR+7KslunV3fe1PBmiKydCmZRUGyCQKm5H5i6e3PXp6woaNuXmwGqQPwA91yHtIgykmT8j/MHEYA/5ditYtlWJL6e4cLvOjELhpbP9XvFSx2Ef/FpFnnAAdEduI42Zf0HRfpVwEWx1uavkSERIfg4GT9jRFO1Armc9SRIplRBPBobYGRhMcYccUxJqRI9HC6RIis24UkOlgDU/glxZMMFiWhS0yPXQvaPQDWIC/HpEL03jejGlbf3l72O55l8uV0yLihzxTvXDwNC/BBT+UfaPL7QYV1OOW9MaZOamTUK0266QRFgzZ4L6ShZRz2ua72FMYHeAFmbu5S+8Q4sJ6SZko83tRfS3A9EJW8euh1XUt77s8DTU8jxQFFG6CNhjGkYqA66afwXql3/pQdE1X2bEqk5yzUPSwpZzYiui7YFih2qVENuaEuXJH/mO9RgfV3V3YYX01uhotIrtU+jjGNRVcu2IAHS8C931YWyaKsioDzVyyo7l2CO3zvpgrWZpRkVMl3/mRJbIkrxHycbzMzI/1j0tpYgU1auNE/W7ea+c2jLkljYcycnxY68synkgqguA3TXug2aIPItQso/ZOI4Z9bIGBqK2hTje6V5s2Oox9ESKxNdrgblLXMF6p/0ZuL3Fpex7b6WUxxH0b9OD+S7B5ibFe21DihUrofTO8GP64afbIXFck0ZYN+zuj481ZzB2Mo7McvT682ENWJHcP8pRN90IokBfxJrPnTCN6HkohJ1QxFtqpGbF7VZKF34YCOtLKld33WMqTFPZ0GHCJxlAe5koS1/DqKs5foxzjHlTY0TlSOTYURA8G9KBrje3+Akcic4Kf/dT/dfghfSi4mkDsUF20q2nUdNK3F9Pd2Q3Th4lRpQxmEv2j/cUb+C0R9aVl+YFJaNHy+axvfUpRLBVql9rFLGCE3no8qdcWy7iWYr9hxUqK27PKMUDN60anP0mBNuYWoKTVwAmN0fivIZhST2Ag2juWKKChaRrFWTQwzPFkbaK3ruWxkc4SoQPbxRNMse3EJm9WkIbPk6s4w5L0Z/QC8mMb2Iee0Eu7/Y7BCNMyfIL4S0lHIxfne3uRrZWUUZF71kE5F2wKJf+QKW9HclbfORQybtdh5QlZ/zXnM0Ps0SWj7ztmGoLfIjCxVOtqnp88TqM+wHzuaJT5hmyDbiruHNxp52QU+OaK6aERdW3+xRjQsayOmvNs5U3vqMmcb5uMw9ULzRZARA0v/IdJNMz0anAC/FafLbxCWc+r8zH1pDhcynJSKRie13yllb+yPIvKNMVePGs8sDjKS6vldQO+IadExD+lX361lyzqRpG8oBunvuWwjfwjdhHRcVkDpwj4hMczB3lmg4HwIPYPSlAzmfs0kIAxvGQ81KeivMDsVy28qvaGB+pAcVjHzQAXuWB+QBHbd/ZcZARKCMV0bxsVhO3DC7Ca9V5kDu7PxOiiOWRwJKkUr9Xag8mJ66/3XGqQLDEODKLdsdgKOxTbaPgJ3M1hj23t0z2EM5IOYuAN9RONl4FId86qpbJ7efs9lN5m5tOSgQNchX+naXdZmQnNQQmtNXbk149Azl8yfiUVtWNIJ8a14gS9MwgrHbFLb56OVlu/WMAgshqKgDEU7mPbiyEK2Vzmz/PvfLcsjtkGK+E6kKmmiUu5Tdc4QZYXhmSHE/hxDAhKoGVw5PMzugd6rIYUyYPAlMQ31+UOVlHemc3ep3gJJjNkSyJ6TRXJ/LebKRCx94J4eXogTknzfewKTtcSUyD/8fZJhJl/RN2QC0lb2zgBhOP7D3Xq1soe98HPh+pipynZ6Dox+6bzrIIObDnQa7lC3xISFOb5cjpuBZK38uSnsp+2iLUiJqIsZksRnF/hWGpFRyVomd9RBDjxOcbWHAowDpbJUU4yDDn1QhU+jGxTaZ2KKrRaxZRU4e5uHp0ODD3h5q1sJe+GdaRtd1s+hBSc2B8cUjosoHVwebO6h7oukN9Bx/cwdKU8pkywUvKdsG/yTiyDQLbAI+JU0Rqz9g4nrhJUEYzlF8tgmFFAlcIPS4C0h+YPucaTJhPNBIMTxbOx53AVm21LEW4oG9fwIch8DMNHQJWd5CtCpEyAB4diDEIOSvqBUxyigS62Uyb6QYFlW28zCxo7NGIElVZuDL1ZtDjpiKuxyuaFIi6SQU6le85dsljU8vVOUdMPUeHvpvKDNuWV143JgA3SMj0cCh6x283lwHPoZlYB/MU/VtFpHNX34125QkUFljsGLkUY2qkr8FS3uN+CIUq63JHQ6Hr/PG99pmj+UbUNxjuTNgfFwtN8R621mbMmFc+t7SRP3DzQvssVvQgHVeyms0buETH/IZTTqy7G/NvyZdfHSmvOdA1O8q4zF5qZrPVfW/qPRIRmnPLPm2t5dZfd2wY+Qis5erxklC4lEnsSRpNT1CdRwX9LdknLEp3eYewQjfNuihnWZWRi91pXAcmIn7wbdtjFG0OurS2oOaRReDMgJY9LRtqyIcAcMVLJBDA2eCbppjh6/9mHb0xfCV1SY6hLxZRK8XGbgTkrfiD+BuDMFi4Qzxh0drIqqrSrsUZPy97O3f6ug7VwWNKHpodiTOMmqHyUBa83Ci3vUsvKspfY6aG5sO/83DM0+BVqAgHlU8whrle7XjlHRLVTf7+pRMPF7aYSVTO3hEiq4e6jcFd4XQtB8AvRHj9//Rc+wZYuZ8G3BD5P4Nzj37HwiZJStOQjUnLnbyQGoxBSyjBbxnHYqHLE7Ie57NZWJgR9Qc2z/u7xgviF0mBjfubj4YinEN9OilcgFYBabbFFIXkCYeMYCR5iTqGCXuVb0UyXFpH2S8CmRTKgwPBC5XFpr6RcPkrfG7A+zyA76WjGjL+DlePqUdflmYIBYAPC6OMykdDTqVxLofu+t0FOYlCeLar1mNpeWhJxqPrppF2t50HoQ1EfSqrnR/OCCfKe/Ut9HUyuD2nBHg8DbR2dc97bTvUK2hTfDUksTa06uHBZEEmYwjKvCm0uJOcTdgwhHJxq6ITKTBWW83ppTr0zq1qXfVmmBKVlocT8zHMBHTrfgLMm+L+iqQwP0BlHC6NKaniG1xViDz00Xg9JW9gbnDf/asQpV4VuJj2vw4eu/rlYFf9SNb1RWP6Qjk6VIjf4gTN2F5m5J1gWyC4zgz03k1CjFf5H9b0IHBSLy1uBCTgZxf7ZLkyAsaYwizsz3c4ebXXiDdUX5ZNg8nTCehqocTZ2LMnCy8rgzBox5A/cVHE5Y3FSNiYmMl0hBp0nTZ2+XPYTOsaW5a/rZQvX+swA60u2CJYP0W+FGDFejmpJB2U4ba/XbMutOiet7RWHRnjjTj/IpZROE3CNDRNtohzsF9uaKG6kzlFI2ddUIy4ncjaWW6qD7q284NYegBIrIuKoiVMsVwd7n2zfvrqXBV+TWKMWY6mGBKQ16kZJbJ5qpUNo6N+LgZLd6f11e2xKFp4ok54Lw/03Yk/YmucKMrA+xSk5JxBCw72waC4q2YFTCuzFeCaVKm6X+2b8WlEp/GubS3dehFm3dV10pbhM/wh+pHHCwZDz4rqBXheldSXyI6dvXt3jxpvPRhEFVc7pXSHZ5eMIMM8Vt3j1HCFcZKD8zhuI8PtLcg7MXuvRgd65144SplEhY5zs/oug523YpZglgkFzuWAoL25psoowN5lc2DvF/494xEvOnQPVc1pNttJFqMAjc0WzWopzJmcQw+gh8c9rAprptLyHnoyXeqfjupKLQWS33/Acqi7eWVt922UvT6FkDEqu5FZptOEGiZxIokgXAqEtblM2MQhyHZJtUm8XYwDDkztiijJ5kLawA7mbmO+KUS0Ys5roBpEKs4+6b0I3NgnwmgiTrb/yXHFte0IzsfN/GrCc8uln6PyI5/Q5f8vThEaPAZgm463cq7LR4IDpzR/Tm7Id+9o29NFSYD42Dww9pXQjwF2ESLlsEpSv1470fCCaN3gRV3MwvsR2mElP4q+KTpc3Op0jNvsJ+O9fHYSRz/6zZsCNd5fmjwRMesULL4Paj7IH+YzRhTy5uHqvSHFnRQsMJ3TGZhJywRBSg+6n1MBMhoyb2HnAJxEmSG8gkd8mU5/U+KxTeLBa45da4Lam5jgut17UA85Udz5YzKXX3J1GOiHYX9qnLvJKIYY/ApupP9YDJc3LCV37FFO0sljNTn844awdQ3P9H4kI+gRAwrIuNPYy2UwDgqzaWAAJfjPuH0yXQgMC8mvE+WwfiLf0EUHPui9v2XYY8aKmI7vVSm1fj+iZ81pvyNFSQUhJLyu4e/6CpAnD5sNXvQkMmyTYs/4kXtmduwdzE3IbZ4Nmubk1H+gwc7Tp4+qStlgNXA0gXVO/GpFt5ffoMxGwEMqWN+mmm+FyTuJUTUr+/dejfbucsA3P5qUUHLZT2167gSDeuau9hHSLLHTczWzaiDD51dgrRx4heveS2NiajVXiiu+BX4ClEfAS0LL8r3Q0AqTJsMCMEynKXgvTB12VCghF2xRau78h/QiS+hIraEO9qBWYVgtNIa1J3EFZa5gc7Qgc167NArSyOCOx3ynqcpQtMuOwCZBiZhDSjx6QpqrIDBuJ0zZqyl0BxjARtzLyCunSCjSGO7C1rxPIn9cA3w5XvCpotIYNJQE4sej3FEjY09jO0IAdFs1vXN93CX2KL/7zCSwQHnHsZQvaeaM/C9ENYXGVmck7BXzusHjt1Ryj0CcpE08ZgYcbTCrwVhRBwUIdpsTGyEu0dpdDVS8tKndc4YtwslX5qkTabnWHAJy+qatwZ5t6e71MyXsgM8DYDQWs5Uhmoo44uzGT0w6U5pnzVb7YWDE65QRDr7CEBj8ZB77jes1sY4abGxq/saQfrkefCQGBRsbYtuxiIwND0GoUMjkodpWEuSAmyLXY23OeaznuH8S98SVWJDWIp+Wj1FP+R1ZvstdPql/j4g3RL1Rd4LqrraJ/0qW5ofIQk+2/Rl2aOq0Hai3bP8x7hdwU0FNBFXxy7aG2ahpS4W5N791kAILU4IAHHmJvSq2tUw6Ju08kXzlth49PLiCVmFQlAAWpDfGNoHcZymHclgYqD71HD7tdzMqFZpJ7NGumTbL34Ze8nQFX22lnEcvoVaP94FYFrNNQFGQL6o65mXYC0Bg7ikD/eNqd9BZtzyPw5gm/ltTaHp4+lVtnn2kBivxT5k/OiuZ1Wk7Wmpg14XnkSMI9hzx6sm4JoHgJj/+Rw3LsuCDQN3A1tpqzzxaQpy0yWYLm1subD4dJaaFdZds+UJb794sCY1fpvL3uYHcmzuRKp066EDWV63waxvTYsVJNy+iuxnhZ50fEkYO8wRNCzLf7byUm0zE5xRhP1A7ErVaqe0RTnv2VqagkSrD4YLj0jXqNsCUoXQg9R4JKCyzUbBZNX13NECGNIUsPI0wJ5f10hOpaoKGsCLtOu+oMOMtTGEpGQ1Ii8fpQvX6NdhbjjJ92SQkYc3KLRKMzuh1MTTvEiGptNNe3kuX7+gxMiRecIqf3AVIcXkDfQ4mbCyohjgnvf5aej2eM61JuoWK89Ly7uYg5NpcGStWf/UzcaIY8KhGk3g09Ku3mQgCpHX3Aw8iFtpVVFaMAqw5omw0+cHBmqs+KGRDsY336AXq4/Z3J1Igm6ciN11vl31uA0S3cz8lSGJD5WCMGZdcdX/2z3Pb+IdEscUzrbMIUhY1rC6vNoN2tTBK2B544ltugAKzj5AvncGFpiJ+nEZyPALWUQSOl0gsoHZTzUjv4/3HozRX/9YdsIgGsMeC/iOoSfGOPU/RmPRVqHJNjjy2WXA4T3SpaUX56kGDhAdfQ2cNfpwjGYHwObBEdsySQpESdQT+ZAlIN1jolosr3bA+bN1ZG0GRPZIwCv4tzVjXPO1VjN98BkQMCuQg+7z2EBBXnDCo8PmcnHFjuD4LExyv6lq4B4gTyVAnLOOylIXnQf6srffK1dxOuJKJPg4Hk75A09DpW2su7minWaZaBST6VTbXAVSbA10Kj7y2qXmQ8ALEigjHdmidNw3exk8W6X1E2FMMzwSW1nX/SLAql19s8IvC86FpC9O35BIbrRwDIehJcN1atrAPNyUN3vq+i69kJBSpKwRl17C9EmmcAFZsTfTMNaq/Sz2mb9YwzZSTZp7+Fi1LiWfUGQY3P3PsfJeYeaYYh6mSXVxSod3Fgqk6Ru4cO7QbvS/POsyAzJRb8EZaEmdQoV3TW0120C/iZtNt58vR/Q4oOblwDR5Q07IbCnIqI4HsOY0aooktsq9QVQl8uEA4WgNfeaAoDb4bwqQN5kKG87Pz5Vw5j8vsNJw0/7FxTs2WJ61rvnm3ceDmxQicFjk4wfkWR988em2v5bs2GNDTXaBTec8AMmi48SMBfhaT9L6Mn+GAGqXuUIE44N0Uvlrv92gVaIme+ANyloxpxgE2O/O3t+Dd95qQ8pjO60tHL/TdfovpCosa1ZA3nqcBpSfQbpnjexT/AaEZB1YKeX17ehOZvEDuFdiFNMM5agKvGIPtBXg0f3fMAJoLkc6lJLFCZhj4jf55huOFXVk91HIRHLmEgij/ZphYJJ9uXSOxLmDL4regunalGV5BXwFcBx/h3Zi9GzQ34FrTzv0UhqJCFyzpyFBcj+TjGWw6Xr0/AteppEzU7OW7guFG099ph3Zh2P5qhewkz5L/gTOmi3aSC1sjTtRMrRPtteDIlksUlxd4/lO4NQwh9nquU3++6jUVuy/3aevb6VwPyxY3yYuiV0o1HfNQ9umXZwKsZJCzSmCKZgWR9yBBZ/F7RYrnxBCkx7XJDlvfPLPkkDYpM1uyFbgKspDnSS6zEzOAa4SyQDOTmxb1ZTZB4AdqlABOV9qhUzKtKoX5R0UpniOdZxOTUjN2QtE8QSNcvcX/BLgM42rvFCapseQ2Pe5EdKzXBTtTjYUnmFOY6D7VORmtIRJ0zY8H41aD67Ydnxqm35OjKlYaNozOc/JQOe8NBrkS+81nhjD1THnIZ2a8ePgtHGZsuPL+vqcBJMCmXQpQ1X0fTH1nBahz8ntIMh079PRz30qqW9hjdVLiKEWPZ40M7dOHwXvpFnyDjflnL3xYRJZrF6xTWG1jZwGFY8zsZEVqfWMQG6o2Pdk5wJ5uNvqKTLtSoIq0uBxi0//Zy9T7t/avZ9K0bpDKx6kDa/TVsWtEw071gM9zkIWBtgNeidUuVaF8cHKVT3AgC9IVEsnTGZhJqYY0Dr2wWALVUmlIYVQB+0avPKU/rKP1jGnmIZl2fW1vygqDvJ1RZA7Sd5fdLoVIxhf9sJgxcCO02HYjSNHDyO0dQQwkWD/VSUDBXVGDks1+K3p8RAXF5ccY9xvt9PNpZX/g1O8DwlYU5lX3kqe5qB0qApaH1p4VGodzQ8iWdPvBgL0cHxYDSDNS7MXA4huPvvJULf6GFjytvJx/dt5gpDUUg9HwiR5O5aiQ+0N8DTCSmKPW7P/8aZgHfLzva/NG/kSdkI1WAbCsLrDYSPHGAElyyZM/mnEPOddCd17Gid31FPIu4LKHnOLFdZjIMhVjrvHf8Ew9VS2n6D10GSid6N3RRyoBZu7ryGAynrxQU6NemdsXu260c40qrZleqL2HN7+S6rysYZlM2mlCIJi1FMjYP9EjkQP9rAKBT/b7dujuJIUGcKVM04zSvXtdTMU5c89j6E2mNQ+keV6uvIZsjH+Fi29zfSHEm4zE0CJ3ss2Go40CSR4Xz6uQRYbwMZhAAoKhpVVTj+z/UZunMvhhMXXG8zlcD1Q2n7gNkAFBzAEQUMxiV7FF/GnQI6N0rpRbeDAgpHiWDBJ9H3J+zEKAE5DjhIUDIC06gBIYPRrsbB1t5R/U8SXmUIpCL+BwzonIhYj8Wjyje58EEC2RkPo57ZmgsZjPuzKBjTFLlAdWHwNDjRFQJKABcP6s4GZBm6UzhZpnx98vXSBo7VEz4JlPqlinaSK61xLZtQD6QBpUrbN0miH/lXSjTrdwhtIVeqx4ZLSX5x0WQmIcYnaqHrh+3SWgUjrNUoU/sCiafifO9i2yeYtV00Pi5tH9tvIX3CBwsIY/tH8zU68xi7PQPL9A5rqdIBUK/HQWnUkgdGvZcig1M4Fg5fjsI93bCwOMtvrnrojNbToFn/YzZtDnPVFKB6rSu2r//928hTPUITdZ+mqFc7IsFc5h22yWyt8mARES7JQbVEPfa4a5YI9ZwlfEAUI9bOe4fltkuCy7ND3ivIUnsA6lw2JMT28ZlfbOvT0otqcHfvEDUx/ILqxZu414y1TLCqLy5lHl3XrQk4hPhwJKesD4dsLX7r6hiInnBazRsutxYUAHikogmk2u7M6da2v0uXoh+AoAtB5PHW/B2maq0SzJPeortcQC80kyuDeS3aTI+KPbpQD2w528PfFM3FUmjNEUDURjYvf0tHJhDSGMZVUlaN4uyRO7zz63Exlrj7mkh4RL29vi+Liskaiux7pyFLu6p17EajWttQcHzbNvaihTIJYOfEo3RwY61zVsfIrOnLS1sLbDx/tm1Zi5fVaUzvmc7ILc2SV+U6MXvmZYZ55TJV1SoFwiNbU+eEHLQ1kyLrHxjThj+tlMIiTkTs6nQcuu71LeNpeLYe/jQB51hA8XBjDL/roZNLQIpRHDPJ7doGMgJd+ch7rvL7BDA4BuTcu5fVprF0yqETp/kKheQyessnyUhnkRYo4Tb5rQzRnFq7n6UPfeN0JjNu/Qf+C5vs9Dl/1rKnu5IyoCVyrVxAoSGDEhBXZOctHI82UH5MqsTel+Rn+ePrawutsdImAiALhqB8vBK3ElMBKjR4lb3htq6wONilLP/m3Df0g8pEtqwJozK+vtps9xqqRtUrHlyB9rTo63unbFFoJemT4YYkfAs9PsFB2I1A4ligJArxy3KJUV3mfkRbfR1Tt+ZJUJdFyI6KX5aVUMd+kXIlLWw+otZvsNfzi7cvL2gy/2AdvhYybjILhy7UbD1FaOExmb7KMJTCwocQfqh9w5it2MZdHXlbQFG3e+4mknUqLchgLFvg/R3B96QTPrf5sl8YvOsj3+3DrKBip2INvl8aCmz8wywSa3x80qHtBbTccslrjmcWqbSElgosAymJZvVTpjS2SvuLXBAPaOUJMbhY9858NWBELLLKA4RXDFuTtsZUZ720OxqN7yAV8RMWpsEbfiyO8sTpljEFPvBUNjI+TDwir7LHLB7tGliT5mKw5BOuWSFiYTmPAEK+3CtXY3xQIUeYksar+z8hbBQ1c0jouMufQpzDZF+lQnOQ3IZ2p4c/QQMHxhiUo4QJPbsCVrEqsy0240hes3HuMfNDx+G3ve+J7jayFfgnBeMCh1c/QNiBVjeBuzamql0BKBgiS33hTB3ythqs5j4J98VpOtbJMHdJpYMfGHD/yC/keS3Cf957wU2Iuv3XtLPJI1QPj6jnem9ZI+M2gPubVT9KvI9WaYc9uXX6wGanSnvYNQtgoAzdyCg9qKNu37OQ0S+QzQtBT14Wo1vX1xmEY66R3AUf1LXg21hU3D9ful6R1MwbFLK7YuAJGqwBXQF0c503Uw1QTBb6haetE8H8igdnJYtWkmrILCPO3XL8uqOFqYY9bA9kybkDRmlxOkiJXnnaO+mxREspYs1RI2hu/vd50tgdAHpT/bpFor6Trq13WfVHYiKx4Q2yblKsgJCwRTLOwpoHGWY+7vHieXxe7K4pl6cK6uGoD2y+Fs2Gmhhwq3O8EgrDUUIu+u/ucXpbtKnmj2hlx0YPBjzQzzfgrO6gINa2TMbtDtd9HP7puVMd+BLtxu/VAEaPyoaZ6XJtOdolLcbmZxdYNi4krqPx971YEzUYgO8sXqxAb9YMigDJ62wPv3fWj21o5xwpq1LizL+DdKLjD6TLNkuuLl5NF15+xMVaEsBbcFT5M5OBgWtutNa7TK5+lEOOLO1F98blH9GJSiJhwX/agQ6Y20dMYeVfAfiCQr2fu7aIVNxU5U87DIei3kOOCvEjhxVbMF9BmzjOifxq9ybYziDe5cPZnxQZ/k3vZb1BdcWh26DOyYIxjbPgCLIQYrN8o7wOFtrVrnMXZrngGuA60tgRTzLtKg2FeN2m7+o/MdWW2zSZSW+YH8HS3um6kW8MuXy5101kH61poIkEiKVf6SVL02G3EzTskA0cOuaPwRZ0F+L9JxTcqiS7cG3DLtmEP06IR2TqB6F/4mdSjWHcqt9xuA7msR/h6ho3wsJ7zw9lhOA1NcSm053cukfVyEjCcJFLwBiqnrQuMfUTAlyCMHkVpcd4GyrXQlMwKsUagnNUj0OuZfBhlX6sG2aPFMsX3ECAOMI4KbJFG5VMdDks8t3lEqaQXooxodMMiftmTMx0s+KRKMZHbKveMCfC7BtO1LHvgulFVIJ0WvCeiEABH4vUwVxTF+ojHou8oRIonmizCi7ZdSi5puQ3u/E6sBBnP3zrvufkuOI8OdUr4CM+lkOOyPBRs7om6YjABCptt9Y9IKDfXuOGG0sGCfQCCQ8+YVGkbWy8o+8GoI2QPNG/NZh60N8goAwGCsAcUIXisBP53ax24mnsFwMnVLSupLSXrmM+GxBQJDE8gYly6R17pcQfQfk6pj2p03WwGyy2UewB1fFNUMUSow9UnelFbawlNY5mR5X/iEBs8lYnMOvACHP4l2OP+E98s2xiFfqMbsxvbfF7t1GKfaQjxW7YlJ6Yc9gSXuUz8Yj3Y9iMNX+He/aspVebRH+Cy21AGIa1yOcnvxITR0lbbFAOwnD+JdsTYYLe9BfC31ERnhBpz+DAUUp1GTaaLatHo1G1aLOJOusUzahKLKEzsmvV/B/aXu4H0TLpScEFxZ4lNC1f/C3UY0Yqa4J6ln7QqEv8KVxbqXJCDzLhJ/QrLMLz4KhW5zgjPPfxgsoFV3oZl8hx5fgcueG+gw721ysSMWVumdBE+yzA96YP4hwI1aFfPVfPFThu1Kfair2kjaiF/9MJhFzMTPo/cngTNB/MU6q9/dcZwZaOHOyhnG7t/vn4REyR0+zquRU6pd0gCgnRcWNjuciPAFGILaAJg4NuxC8IK3FRr7AESohtu+IWDyes7uib0qIfvWCD8B8DCD0c5CxO5Ktp1XGXcCBiWmfrL24igPKQBZUWGg5wonoZGn+7zr4GWKmjVQPwmhViNkBaM5ufmhH+NCw0IQGXSS1jSrwzjFB2XdxrWROyY445PsrzeQuKvn8SYRK9AUXNRlMQL2ISei8LHdqbiwSbce3t98EeQz8F611z25aQRPDB7q5Tc7XBX+TfDbb94qzCtgq6kCzumU0pZWXYYQqzJLrGQ7T0ySDJRsr9jFc4Lga7xdepeBbWcDuS2mLpRbH2Z18hlbDP53B5a78mae+TECcU/E37Ci2H+TsaF+5kMsi7lAKVthrb4ze+cIHeBvk4veabN+Xs1kKD7l2PPkYDxMG3jgiRMMSWBRyEnp6a5zHP/vPDKXYlEFxtlxBRjKQe3qFKFTM3TShjiGsSrkyz78SGUKPNtZRXKCzLaXIskvhBpbZSSXt2B/NKE1B1hThvfj8lnvO2tj6KEkuEUcV4q27Kd0cj4SnhaC5NwRHGTy7bzvzNtmwJO5zpN0rkV+kRkk71X0DBB3fIB6MmlVggvJL22xXY50Ung2l+MNbWAqOP6OGzGfuBR/6Mxupr438dqj22qMPcJuHIuf4BjmqJMZgpVWzi1ZJGS0MC3A5r3yvkQxtI0P/7YsvTX0NamFJZ1LdhQzLulehMuqcABM5bMnlX+KW52tNlz9NUEMCxWV92rMH0v0F9XP+KyjcIhcxhZHDwjTU2iEG3DCfyCLg5wol6ceyx+pDBm1NU/F3f73eyPByf91SZjITNCJMpLAy1SAmOKgz6cziMM2xPTwBKgiU9ezUpqILzRQyIwKMCxqJ/UdIAKmzbVi27YSn+iC9Luy7dAR6PA/Wc71lrtDIQ6CD9G06jvkwQLdSREd1G7IcHNF6mW3IEG9hnPSIpaOJG4zttgB0HENou02NuT2ktNq+csnSoKY0vCd19go88ZFhwGVn37PdJArw2lXDf59hIqjQHRdiToBG4Qc2wVCj9dpigVO5W0dX9dEziINKVUMdcUyRiWZgzbNVcpjRGMbJrBi6DGkp5Hp6crYzvR1N2xFCRF40R5EzLgT8O0xft4ZMxAeCDWn7uZfC4C/9TrJcqi5L1kjUD9w5aV1AovFxB2aGM36dESpEDZo3cVC5mFquWHsAwLWqJquVckRoWfBOf07lIRvTUjCcac5zI6et9Nl50hn5RBncv9Tkp+BtuZtPacJzrPP7xE3UG3DYLMCPKPV+8oxtq3mdg1GJ6AWGpsqYByVAgQsqPrkZJOzpmDnxFIlASjrLETRQxRe5t4nfnkTidJFWms6eQRfrtFbaKBRAGZhxNsB2bxN/aBWEX5brhckXurKGCwsy0J+u96KLSpyDGFZQZ0v/LypwdrWIkuiReqzCRTCyeyzPtnkzjXvOfnirALNLSRwJFWl7KaXgyCTpQWGmPdSjMo8hIc9pu01cAjd39dSzSU7m28oUlRjtkI8govHJRJn5YdcLVU1+hXupPo+ET1IN5BqrAIqFxcr5CIsUBFGKOW7ICySQ6y7B6dUFq6IiTvPElpd5s6rftlXbpn7+4d01UdgPDgLzGUhkliNS9joCCFloFcQgfAFMztGtsagq+KcUCVwAa8C68sMPhOzcdQl5FDPR0lpfpt2lMM5tdOJtI7HvfsEZBikT5UIct6lW/Qa8srpRogX+VzsdvDEuycTwX5dShWUqhDL77lLiIpgT1Zwg/iHdQROVyNGgAmS8Ta3H6BWg93WfbAiVvr928erzJKUAFkF2C8jLN9TxDoBw2X1E2G1oroZ5On7p1difMHXQi7EzWm7THd2ADNaSXE3trBaWIjI+tZgpXKvIvQHQrBUei/pza2gwj9LQL78zMj8v+6NG7l83FqI2/nDhkfqfI2Bd5imDuwl0AB6kuglZNK1W/a4zlEI/shweAmkGef2LApF4lMPNXr1zoigQu/f2W7/Qo8qgwz/k1Gbupov3EZR4NeHbO7DBoGXAzAnpKxejXi04omojrrg9fitym0tkEfCJcyYMZDBh8EPXGPBRHWjTpEgv285p4kOv4aNOcl8l17cOqs0sSims2HAy6wYz9MiAVsSOJTe3tpCfM4+6q6kXB4mrPN8kYDz1yvSMvVv+nApfY6XGOBLd3bx6WbY3gVr3ciT+y0xjP861lCq34UZSWQFFsPjNkxRG8pBuQvAGVHABQ9+WK83Xy55JiBtkSz5lUDMRKmdFQ0Vymmw9aLwINm7WQ1yk2STVEE6NOahxdPFwiKTkI0nVsH1cfKts/FvH001gN3tR5/6RU/vjbDE/bx00S2+eAoG+7lS+k9a8CjVaSHX/OXgHGoFKxk8VVy7ObLFYcRKc3Kz4AIAj9HpRa+0Gih2QpbVJI+diJ4rW493yJkJ0SJLysNZLZaW9bOlvOoa4QB3NbBjYK67vNAGkrLR3gTBP15I3VcHhc/IvA30JVwakEasrTSTUyEJI8o0bkAvTqBJcxYbiUZ83G7d4a7qc725hZ+X5fkNplQN8jD95YClypchYI1Lc2y8gtpRsKYm+vBxrQ7OX+ijedPIUlvbCP7SjYHXk+H2xvJJSxJGrz+FIRxidz098v/kwH7FG7QY02fi6QR4Y/17u6YBjI1HcXtAIdybhLVw9irq7p0LKx2KHNZjmLwgGsVpWrHGZxqi6xQIykr5Uk827lbgBSJdlr54OSw7cfRK5X+lHciwe6xKPe9g2aOtOqwst8ni2BA9b43eWD2isQpD2lc53jJfIKtZj7aZ8BsueMfyRSm639GXVw4/AXM8WGONy8UQRuf908aIbrkhKeOgh1SDhNwua3D4Ut85o4I03+MlqUvfLdXErgVlTWW8b2knLR10L+r4zsLOA6jsKNAIGrPo9acQdRWn9iwgd+fM3TPNZ946wBXNzOpOYoz3wrBH4UzK7Vn+s28sqU648sipxGI6ymKfxm5bfzoRLdJdjBJwCXiU3xFFbOdREIX0ttbstt7wzMRFiwsZ4SZOQAeFczuF3/7xIiZJjPhWi+2AEEZz2bYSoHMEPCJ1Ly5x7vJB7110kkO/68ZOpk5a8Zsp/9M1I381RjgpYfMcGhrqCMk4Gek/fJLGFFnWB526hvMyRPqwpTM+bcIihzdeH8O5cQKaG9bCaTjC9SFe6sEgL9IEiBAxMyC89/ujcRK81MAKO6/BoBHrI3jbQuwSGFcAEhUuofvF7GOuyB3jYJ4cDCD2FknPst5rzfQtyu9ydKO/e0QAH0TOJwm7smf47hbWiPWy0XwwrqahR4X6RLdLm5/zWFFjzzxITpKRNNGSPLijmBwEomc1bNp3f4v8ub/j5duvtk+KCy3ZVqG4zKKUgp3tb47seWH5UdEZcV66aYMg12Jm+eXC5CTw6XNXTKeVp5Ks00lM4+otfiPfmJsgF7ZDrSmfpEf3Kpcwsz32KQ54plkjFa4fKtFMZgPmG0L+CKtaGaXbNNp8e/Ds8Wd8jeEvc3UQTsvK/EHfpnU7ZE7sVBlPor2TUvGZKSYjRZz/itMBSIwYVBLtWB7us24TIijlZSSqEEmFri66t1WsKi81tqRSRLHLtVmkSCb7UTgni93EUYY2Pc7YEg3hES1ULbqehe/DHtjRO48LKZE1rrGJalvGDLeXUYEnLSG92Fi2wTJS6XTRZQnZhDzFpRdsu17TYwaHZljrZJGyBZC8CYwvhUHFBishjf4UF0Fzfc0dFSLRAxdmRRXG+pGyVcPUFD+/6aZzhK3CqdhheMXkYgzS6Pp6Cqk+qozziA9JplZE+1n3fKE4JZUAwmZtYSGPN5mkvLtAFzNUPFrDJYJmTmzNaQD1ONVpTcsHhT4lgCU5De0pkUUaaTzHbPncCRT2ovbr5y/Mhg65hgGQ8TBTN7KzR65n5H6mXDO4TeDq728Ip/ciIg4dxmQ9b8Bn9TcuXHF+wIdn3VupacRLgYtWAKJAWP/h5eXcVi/YMB2DfJ3ltPI/sPnSLsmfy7Fjg0iFM1FtwBgF4RaGDYSxgeA6GnrttJ60xwhrnk7ScfvK0wcREE1pO5OJ7zLoyizWGJkuISbu06tA8mSwWgfpu1bvD2dO/8OPlUv7aecNt9q1dNR0BOGsveEDDFyb3TwMW/x4oSNDV/t2t5Ez0YvoGV1H0iLB9j+Y3JHP361Z8iK2SEOo8cYWNRgheglkN4NOVdvw09fmgs4LBKvP3RrsGKviyKmdy8UJ6QCViXav0c3I3o7w8GAe/PHQPOGYf7vaWo2SgBFPjX/sKJHDYu4vAeU2yeeWInXG0G+oD+k+qTgzrxzeQAC0jJ2NqF6F8kPObb75AAACoj9HPX0r/R3hT+dPXRovM4RFgZrJWDbWXTL5nfOeX/0ReTlE/+vGYAgYnHA9GYt3/ni2N70S4mqJxH8DMeqHc8DvJ7nl1duYG3ZgdBeltbs/O8Dod2gAgzOlpJ1iNdnjWf7NpV4HiQsb7Li9i6+1Cs0/u6ocmPmMrA3hu80tdqRzVOfB0n4mEIg+vL0YCZGxn0zEe7p5UyTCFw19Jenkv+dX0w2l/ddJfZsc7n3TKWm01emIqZfe8gvaQaKOOORIX5By/lO4BrQfsXEUznLM7UN0Kqd2L4KkohMjltlle0z7hW5DCr5jiBy9I8Sk73Gb1TAmAxBkCO5mEXcmmGkkcJpRaNZ4SWuGPorklkYRCN5fJOPkD6nQ5hsbP+i6COvpk/lO3b4qvNlYz9pzQxRHMjxsRwbzyPX4SwIWapIEH39JnN3tNe06vvITEX+aGUjsRuYhX82wXKAEl5rpVN89s3It9IgS/CbRJ+T1Hm+FoWwylqG9DrUf2OvSOoYrANsCjOArHWeh2E1oPwFT55sZDw3Eo4wRO7hXQNpPWTZbvifE1VqqITWj6nqgG/U14eZ2yugioHgYTIRBmPMXQhhBCIBH799so33S5pZePmG64apGMXvW1kJ0jFpvnWHg87jEqXrFcD9bDul1+oMpzsrvxWSGEnRcPR05c9nxkMgmTGr1vQj+zwu9AOz3OT5c1xCymH0v2gJeTBWu7EwiiFx8d6H+UszignDS1QyvurvjUHJXAWJVR5nLUi8YHk6aXaiYLlhi+cXnGmrOrry4SYCe0Bnay7o27Bt/2COMs2FbUJQB40p0QISNi7yNxx7D4SYYlpXcrU3Wh5Hf7QDpkTd5IFBmCS0kBBgM8djG5lsdoNUYnkqH69RvIp/4Gfgml7fhAbyzaDlb3lrL00VQGdDEJ4J88NwzIFrKjklOOiKKDjtlAmcw/bp4nO/7SeXBhXoB+J7ipAFYuBb5FwWIU6HqGrjv53a0QD1ehDzEbMbQgct48lsIvJ3ELuXxykpGZ45PJ46C4tBeqxcDwvjdYq7a1tbARcDw9eod3lBIJFCGRGuNCdXZIvxXB9BqK64ixJGceoqFA+trL9NU8imQWf/KpZGILZXhssfZqEYxMNFRLpcdIfPQfPgJHkG5W2bapcQLbGpVudUW9x0mbXBpuVihh5tBAQ4YD2w+SDZTO+Sj+dmSv6CfSWxJtMFVvMrY4UnrRxCxEIugpD9OU9YeOylOFJe55Xl3MXu8RKCZWCoIcMtR0iSLrmwBFtxSqA/arMdT3BDNSkiB6kU95eigYze/dvvxCDW5JEm2s39lS+B6kc0Hm8Iy4ubHt2uQAIlGuskJqtYkiCvuXJBWpzPdNIU3Z62vKOD/ckOXlvTn5PbDEb7cUJO21cdbr4CziryxOOe/QzXqqh52C9OGPYF5crD+mSsMuMG5XQUMkhA6XchBOSQf5RDmCbnsaiIvwqcrG6DnnmH4Bba+H7XUPAHOztCA1tkLPV1pt+SPkBzdrRVoVUEPz2aFk16ix+grzYA1DV+FjPMSCMfi5XWcyNajqFZO02GQv1aSgATI+MQE9s9NtR0DPOiDJe5r11r/cAomUvFpfd0PuShdC1wSVTUpuztBm1B67hB9lmjREGlE/vmh4WPfcZj0/6lEmSuY6aAXrtXLKweRl5IPOlxibFKmejNmlpAyXsw5a7GEftqqym75C5fCMSHoA8SWBmxsy4JU+zamHPEqwQpBbptYoPtYVbtTvzddJsfwuf93N4EMjVF18yG2V1ivTkMzOditJMYOStM4vBqIi8CEi0PRMmebxZhBbJjZFT1S8ZYUdC30OrtTOTDeRfVhPDV71q4jW2aHHTc2LAezjSmDP5aR6Vjgl/9uO53D2Mda8gazvrknnC0p38UCidbSJwuQ3QvX34TaQQtA2ztTEildoNy67/UDlBqRwcHiEkITFhpijULR4vlhjyp1UK/1okJZf9Yg9FJO8Ige5mJFw4yERkUNoZyJpKjV6SsVkv7P3mDQNmM2ZiSiF1XiS/mhCVQG7sVPOkw2mnatXfirtdZ1+hx5fcbX48fGBVoSHuKPzZx8S/sQz3cSwMb/aTz9qjHXbIIaEGAAD2hYg2CsPApXht/nf3GQ1/EOgAAMuQg+4Td6yXOGrmvkPT4VR38AMDiPevP7B3LJRHYPAVS3YTtYBmf5GNxN02+DaTjKKPF2g/Q9LQZIhkoJe0B33rTZZHsAIeg7AMDemjwrhnH2MQ7gW7KTlrhLRRzIHEVmnLW4BwPyysqQ80Oe/okcQRhS+yPg3iV0w6tPcj5ON/7X9JMuMZWYFX8ZKlkcOXgdUL32t3yinsWvh9xfCLrnkBN/ktDGQpVBqI8A7PeImqxpXvO/6yhlkyi0OAQlSSikigdewHj/LnaD8aRO5vLgmo6rXkrZFbKlMPesPOzY6dkqJZ+eYDlp//5JU6wtiNkkWGAsX8uC2sWza3Kr8qViBW0nh3cntWOXifDFFi0kdPxohccuIzdNRDmljLIriQT2iDWa1VW1jNoA262Oj+6aLBMr92q57s0rRkx8EGZvfob+TE94fLA45eTt3HnfmQd0ke4PILckLvnxL/ZtFvNUyOW1r1kV6aiwtDQ76Nk+TzTzHjXLmxGUYGV2DnZHVYauhOT/COV1pxV6yDrxyRtDzwDLfP1odRaauhkB4cK/ObPp2HLG5cpDzvrfEtVh6jPz85MfaTi05YT0nAZAX18eALU+eGyUmmDtKR1ZuosYaXRoAj2DM1E8dkB+4rvTSm4LSV7IwmeVN6n9KQ5jYFzEjupeLhOWqslDdNrB6hb70Zd0ll+4ENgTyDwJcxY5nPWLvO8jDkCZ8euvr8GXkXzmHtQon1rvI1mNMvHzuY66Z9dDVwgd4sHFyvU79gYR8zAbegIhKI/W6kaQJv/7vSs/lzbar2hbGwOKXklLEW01Cxl0vFCdOHkGRUkFZey5WDZzFNjpaK9lSDrNlJxkgfUpVZKnNkuF4njwwwgRq/oGa5X52ueSOrMX5N4VHN1u4MQUo+KHxCs1pAd+nD5HE89UtAtZKS2CCqI3qHHQCxtAjAqm/YYOCO3yJmF5UN1cJ8dvGMB5iiZZg1WP0sdDgU6nZRSzFj59Ul2+HgP4HIIVhLoGIAK5MWVwq/7RUyP5FerjzdH4YYDsM3hb+ft4Vd2V1bJem0dUWaLmb85kFNpyZh5KnBc95hGVLryJRSC08T3V43cGTAAAAAAAIdApV76pbWnyTTU0Ey9GAAg0mK+DcAXtF2foxPSNii67Z3w7vH3/Y/di2z2U3KxikGIAhMW52EnG1aY6ZQi2aCHilO3BxFqLH9mw1UAC7HdiMWdWoqSPNObFMIli5vYEziHOMjiCO9f3a199GhUhyAlLesPd8m1Y6a6GYdQl7cGouZo1oFAu1evVHGFgCIf6wXniaCLoQrhbqjorWqEYl9sJuSEZ1mIcZo8HprhW9N44jCgM/JupxiVihYynn5JR8H0KE8q9Kl2fvx9aANPSVAAAAAACbYlSHEnet+nDKhHUOtampit8qqNhdpXW+yOirgvrmZncAisLR+evkzYxOdsHEj5aY+2yAAAAAA='
};
const profileAvatarHTML = (id, cls='mx-avatar') => `<img class="${cls}" src="${PROFILE_IMG[profileAvatar(id)]}" alt="รูปโปรไฟล์">`;
const LIVE = { active:false, role:null, roomId:null, roomRef:null, roomData:null, roomUnsub:null, inviteUnsub:null, incoming:[], seen:{}, seenEvents:{}, eventSeq:0, lastRev:0, lastSig:'', applying:false, publishTimer:null, forcePublish:false, poller:null, ending:false };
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
      { name: String(S.name || 'นักล่า').slice(0, 16), avatar: profileAvatar(S.avatar), code: S.code, deck: validateDeck(S.deck).ok ? S.deck.slice(0, 60) : [], showcase: S.showcase || '', title: achTitleId(), updatedAt: AUTH.fs.serverTimestamp() });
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
  ['🎯 เป้าหมาย', 'ลด HP ผู้เล่นฝ่ายตรงข้ามจาก ' + hunterCap() + ' ให้เหลือ 0 ก่อนที่ HP ของคุณจะหมด (ทั้งสองฝ่ายเริ่มที่ ' + hunterCap() + ' HP)'],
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
const isUltra = k => { const c = CARDS[k], U = CONFIG.gacha.ultra; return !!(U && c && c.k === 'm' && tierOf(c) === 'disaster' && (U.tribes.indexOf(c.ty) >= 0 || elsOf(c).some(e => U.els.indexOf(e) >= 0))); };   // Disaster กลุ่มเรทต่ำพิเศษ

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
           owned, deck: [], pity: 0, pulls: 0, showcase: null, newbie: { pity: 0, done: false }, friends: [], code: '', newCards: {}, quests: { cleared: {}, claimed: {} }, raid: { best: 0, bestTurns: 0, runs: 0, last: 0, sub: 0, claimed: {} }, raidFat: { best: 0, bestTurns: 0, runs: 0, last: 0, sub: 0, claimed: {} }, cnd: { cleared: {}, claimed: {}, best: {}, wins: {}, runs: {} }, ach: { claimed: {}, seen: {}, st: {}, title: '' }, presets: [0, 1, 2, 3].map(() => ({ name: '', deck: [], at: 0 })) };
}
function load() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(CONFIG.saveKey) || 'null'); } catch (e) {}
  S = s && s.v === 1 ? s : defaultState();
  normalizeS();
}
/* ---- ป้าย NEW!: การ์ดที่เพิ่งได้ครั้งแรกและยังไม่เคยเปิดดูรายละเอียด ---- */
const isNewCard = k => !!(S.newCards && S.newCards[k] && S.owned[k]);
const newCount = () => Object.keys(S.newCards || {}).filter(k => S.owned[k]).length;
const anyNewCard = () => newCount() > 0;
function markNew(k) { if (!S.newCards) S.newCards = {}; S.newCards[k] = Date.now(); }
function clearNew(k) { if (S.newCards && S.newCards[k]) { delete S.newCards[k]; save(); return true; } return false; }
function normalizeS() {
  S.owned = S.owned || {}; S.friends = Array.isArray(S.friends) ? S.friends : []; S.code = S.code || ''; S.avatar = profileAvatar(S.avatar);
  S.deck = (S.deck || []).filter(k => CARDS[k] && ALL_KEYS.indexOf(k) >= 0 && S.owned[k]);
  Object.keys(S.owned || {}).forEach(k => { if (ALL_KEYS.indexOf(k) < 0) delete S.owned[k]; });
  S.newCards = (S.newCards && typeof S.newCards === 'object') ? S.newCards : {};   // การ์ดที่เพิ่งได้มาและยังไม่เคยกดดู (ป้าย NEW!)
  Object.keys(S.newCards).forEach(k => { if (!S.owned[k]) delete S.newCards[k]; });
  S.quests = (S.quests && typeof S.quests === 'object') ? S.quests : {};   // ความคืบหน้าโหมดด่านล่า (ผ่านด่าน/รับรางวัลครั้งแรกแล้ว)
  ['cleared', 'claimed'].forEach(k => { if (!S.quests[k] || typeof S.quests[k] !== 'object') S.quests[k] = {}; });
  ['raid', 'raidFat'].forEach(key => {                             // สถิติเรดบอส: raid = Alatreon · raidFat = Fatalis (คะแนนสูงสุด/รางวัลที่รับแล้ว)
    S[key] = (S[key] && typeof S[key] === 'object') ? S[key] : {};
    const hadSingle = S[key].single !== undefined;   // single = คะแนนตาเดียวสูงสุด (เซฟเก่า: best เดิมคือค่าตาเดียว)
    ['best', 'bestTurns', 'runs', 'last', 'sub', 'single'].forEach(k => { S[key][k] = Math.max(0, Math.floor(+S[key][k] || 0)); });
    if (!hadSingle) S[key].single = S[key].best;   // best = คะแนนสะสมรอบ (12 ชม.) สูงสุด
    if (!S[key].claimed || typeof S[key].claimed !== 'object') S[key].claimed = {};
  });
  S.cnd = (S.cnd && typeof S.cnd === 'object') ? S.cnd : {};     // โหมดท้าทายเงื่อนไขพิเศษ: ผ่านแล้ว/รับรางวัลแล้ว/สถิติดีที่สุด/จำนวนครั้ง
  ['cleared', 'claimed', 'best', 'wins', 'runs'].forEach(k => { if (!S.cnd[k] || typeof S.cnd[k] !== 'object') S.cnd[k] = {}; });
  S.presets = Array.from({ length: 4 }, (_, i) => {              // บันทึกเด็ค 4 ช่อง: ชื่อ + รายการการ์ด (เก็บถาวรในบัญชี)
    const p = (Array.isArray(S.presets) && S.presets[i]) || {};
    return { name: typeof p.name === 'string' ? p.name.slice(0, 16) : '', deck: Array.isArray(p.deck) ? p.deck.filter(k => CARDS[k] && ALL_KEYS.indexOf(k) >= 0).slice(0, CONFIG.deck.size) : [], at: +p.at || 0 };
  });
  S.ach = (S.ach && typeof S.ach === 'object') ? S.ach : {};     // ความสำเร็จ/ฉายา: รับรางวัลแล้ว · ประวัติการ์ดที่เคยปลดล็อก · สถิติสะสม · ฉายาที่สวมอยู่
  ['claimed', 'seen', 'st'].forEach(k => { if (!S.ach[k] || typeof S.ach[k] !== 'object') S.ach[k] = {}; });
  ['battles', 'wins', 'hardWins', 'pvpBattles', 'pvpWins', 'raidSurvive', 'raidSurviveFat', 'fatHeadBreaks'].forEach(k => { S.ach.st[k] = Math.max(0, Math.floor(+S.ach.st[k] || 0)); });
  if (!(titleOf(S.ach.title) && S.ach.claimed[S.ach.title])) S.ach.title = '';
  achSyncSeen();
  if (S.newbie && !S.newbie.done) UI.gacha.banner = 'newbie';
  S.apexPity = Math.max(0, Math.floor(+S.apexPity || 0));   // ตัวนับการันตี Apex ขึ้นไป (ตู้ปกติ)
  ensureCycle();
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  ensureDaily();
  save();
}
function save() { if (sbxOn()) return; try { achSyncSeen(); } catch (e) {} try { localStorage.setItem(CONFIG.saveKey, JSON.stringify(S)); } catch (e) {} cloudPush(); }

/* ---- DAILY LOGIN & MISSIONS ---- */
const DAILY_MISSIONS = [
  /* core = แสดงทุกวัน · cat = หมวด (ภารกิจเสริมสุ่มวันละ 1 ใบต่อหมวด หมุนเวียนตามวันที่) */
  { id: 'battle2', core: 1, title: 'ออกล่าให้สำเร็จ 2 ครั้ง', desc: 'เล่นจบการต่อสู้ 2 เกม (ไม่รวมการยอมแพ้)', goal: 2, reward: 2, stat: 'battles' },
  { id: 'win1', core: 1, title: 'คว้าชัยชนะ 1 ครั้ง', desc: 'ชนะการต่อสู้ในโหมดใดก็ได้', goal: 1, reward: 2, stat: 'wins' },
  { id: 'hard1', cat: 'play', title: 'พิชิตระดับยาก', desc: 'เอาชนะ AI ในระดับยาก', goal: 1, reward: 3, stat: 'hardWins' },
  { id: 'units5', cat: 'play', title: 'เรียกกำลังเสริม', desc: 'ลงการ์ดยูนิตทั้งหมด 5 ใบ', goal: 5, reward: 2, stat: 'unitsPlayed' },
  { id: 'items3', cat: 'play', title: 'ใช้เครื่องมือนักล่า', desc: 'ใช้การ์ดไอเทม 3 ใบ', goal: 3, reward: 2, stat: 'itemsUsed' },
  { id: 'attacks5', cat: 'play', title: 'บุกโจมตี', desc: 'โจมตีด้วยยูนิตทั้งหมด 5 ครั้ง', goal: 5, reward: 2, stat: 'attacks' },
  { id: 'attacks10', cat: 'play', title: 'ศึกดุเดือด', desc: 'โจมตีด้วยยูนิตทั้งหมด 10 ครั้ง', goal: 10, reward: 3, stat: 'attacks' },
  { id: 'midwin', cat: 'play', title: 'พิชิตศัตรูตัวจริง', desc: 'ชนะ AI ระดับปานกลางหรือยาก (ไม่นับโหมดด่าน/ท้าทาย)', goal: 1, reward: 2, stat: 'midWins' },
  { id: 'friend1', pvp: 1, title: 'ลงสนามกับเพื่อน', desc: 'เล่น PvP สดกับเพื่อนให้จบ 1 เกม', goal: 1, reward: 2, stat: 'friendBattles' },
  { id: 'friendWin1', pvp: 1, title: 'ผู้ชนะในสนามมิตรภาพ', desc: 'ชนะการต่อสู้ PvP สดกับเพื่อน 1 ครั้ง', goal: 1, reward: 3, stat: 'friendWins' },
  { id: 'quest1', cat: 'mode', title: '🗺 ออกล่าตามด่าน', desc: 'เล่นโหมดด่านล่าให้จบ 1 ครั้ง (ไม่รวมการยอมแพ้)', goal: 1, reward: 2, stat: 'questRuns' },
  { id: 'questWin1', cat: 'mode', title: '🗺 พิชิตด่านล่า', desc: 'ชนะในโหมดด่านล่า 1 ครั้ง (ด่านไหนก็ได้ รวมเล่นซ้ำ)', goal: 1, reward: 3, stat: 'questWins' },
  { id: 'cnd1', cat: 'mode', title: '🎯 รับมือเงื่อนไขพิเศษ', desc: 'เล่นโหมดท้าทายให้จบ 1 ครั้ง (ไม่รวมการยอมแพ้)', goal: 1, reward: 2, stat: 'cndRuns' },
  { id: 'cndWin1', cat: 'mode', title: '🎯 ผ่านโหมดท้าทาย', desc: 'ชนะในโหมดท้าทาย 1 ครั้ง', goal: 1, reward: 3, stat: 'cndWins' },
  { id: 'raid1', cat: 'mode', title: '🐲 ลงเรดบอส', desc: 'เล่นเรดบอสให้จบ 1 รอบ (ต้องทำดาเมจใส่บอส)', goal: 1, reward: 3, stat: 'raidRuns' },
  { id: 'combo1', cat: 'combo', title: '🔗 ปลุกพลังคอมโบ', desc: 'ลงยูนิตจนคอมโบเผ่า/ธาตุทำงานหรืออัปเกรดขึ้น 1 ครั้ง', goal: 1, reward: 2, stat: 'combos' },
  { id: 'combo3', cat: 'combo', title: '🔗 นักจัดทัพคอมโบ', desc: 'ลงยูนิตจนคอมโบเผ่า/ธาตุทำงานหรืออัปเกรดขึ้น 3 ครั้ง', goal: 3, reward: 3, stat: 'combos' },
  { id: 'elF', cat: 'element', title: '🔥 สายไฟ', desc: 'ลงยูนิตธาตุไฟ 3 ใบ', goal: 3, reward: 2, stat: 'elF' },
  { id: 'elW', cat: 'element', title: '💧 สายน้ำ', desc: 'ลงยูนิตธาตุน้ำ 3 ใบ', goal: 3, reward: 2, stat: 'elW' },
  { id: 'elT', cat: 'element', title: '⚡ สายฟ้า', desc: 'ลงยูนิตธาตุสายฟ้า 3 ใบ', goal: 3, reward: 2, stat: 'elT' },
  { id: 'elI', cat: 'element', title: '❄ สายน้ำแข็ง', desc: 'ลงยูนิตธาตุน้ำแข็ง 3 ใบ', goal: 3, reward: 2, stat: 'elI' },
  { id: 'elD', cat: 'element', title: '🐉 สายมังกร', desc: 'ลงยูนิตธาตุมังกร 2 ใบ', goal: 2, reward: 3, stat: 'elD' },
  { id: 'elP', cat: 'element', title: '☠ สายพิษ', desc: 'ลงยูนิตสถานะพิษ 3 ใบ', goal: 3, reward: 2, stat: 'elP' },
  { id: 'tyED', cat: 'tribe', title: '☄ ราชามังกรเก่าแก่', desc: 'ลงยูนิตเผ่า Elder Dragon 2 ใบ', goal: 2, reward: 3, stat: 'tyED' },
  { id: 'tyFlW', cat: 'tribe', title: '🦅 ฝูงวายเวิร์นบิน', desc: 'ลงยูนิตเผ่า Flying Wyvern 2 ใบ', goal: 2, reward: 2, stat: 'tyFlW' },
  { id: 'tyFgW', cat: 'tribe', title: '🦷 เขี้ยวไวเวิร์น', desc: 'ลงยูนิตเผ่า Fanged Wyvern 2 ใบ', goal: 2, reward: 2, stat: 'tyFgW' },
  { id: 'tyBrW', cat: 'tribe', title: '🛡 พลังดิบบรูท', desc: 'ลงยูนิตเผ่า Brute Wyvern 2 ใบ', goal: 2, reward: 2, stat: 'tyBrW' },
  { id: 'tyBird', cat: 'tribe', title: '🐦 จอมปีกนก', desc: 'ลงยูนิตเผ่า Bird Wyvern 2 ใบ', goal: 2, reward: 2, stat: 'tyBird' },
  { id: 'tyFgB', cat: 'tribe', title: '🐺 ฝูงเขี้ยวสัตว์ป่า', desc: 'ลงยูนิตเผ่า Fanged Beast 2 ใบ', goal: 2, reward: 2, stat: 'tyFgB' },
  { id: 'tyLev', cat: 'tribe', title: '🌊 เจ้าสมุทร', desc: 'ลงยูนิตเผ่า Leviathan 2 ใบ', goal: 2, reward: 3, stat: 'tyLev' }
];
const DAILY_CATS = ['play', 'element', 'tribe', 'mode', 'combo'];
const DAILY_STAT_EL = { f: 'elF', w: 'elW', t: 'elT', i: 'elI', d: 'elD', p: 'elP' };
function dailyToday() {                                                      // ชุดภารกิจของวันนี้: หลัก 2 ใบ + เสริมหมวดละ 1 ใบ (สุ่มตามวันที่ ทุกเครื่องได้ชุดเดียวกัน) + PvP บางวัน
  const rng = seededRng('mhdaily:' + (S.daily && S.daily.date || localDayKey()));
  const out = DAILY_MISSIONS.filter(m => m.core);
  const cats = DAILY_CATS.slice(), order = [];
  while (cats.length) order.push(cats.splice(Math.floor(rng() * cats.length), 1)[0]);
  order.slice(0, Math.max(0, +CONFIG.daily.extra || 0)).forEach(cat => {
    const pool = DAILY_MISSIONS.filter(m => m.cat === cat);
    if (pool.length) out.push(pool[Math.floor(rng() * pool.length)]);
  });
  const pv = DAILY_MISSIONS.filter(m => m.pvp);
  if (pv.length && rng() < (CONFIG.daily.pvpChance || 0)) out.push(pv[Math.floor(rng() * pv.length)]);
  return out;
}
function comboScore() {                                                       // ผลรวมระดับคอมโบเผ่า+ธาตุของผู้เล่นตอนนี้ (ใช้ตรวจว่าการลงการ์ดทำให้คอมโบเกิด/อัปเกรดไหม)
  let n = 0;
  try { Object.keys(CT).forEach(k => { n += tyTier(0, k) || 0; }); Object.keys(CE).forEach(e => { n += elTier(0, e) || 0; }); } catch (e) {}
  return n;
}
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
/* =====================================================================
   12-HOUR CYCLE — รอบรีเซ็ตทุก 12 ชั่วโมง (เริ่ม 00:00 และ 12:00 ตามเวลาเครื่อง)
   ใช้ร่วมกัน: ร้านค้า · หน้าตู้กาชา · รางวัลผ่านด่าน · เรดบอส · โหมดท้าทาย
   S.cyc = { key, quest:{[ด่าน]:true}, cnd:{[เควสต์]:true}, raid:{[บอส]:{score,runs,claimed:{}}} } — เปลี่ยนรอบเมื่อไรล้างทั้งก้อน
   ===================================================================== */
function cycleInfo(now) {
  now = now || Date.now();
  const H = Math.max(1, CONFIG.cycle.hours) * 3600000, d = new Date(now), y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
  const d0 = new Date(y, m, dd).getTime(), d1 = new Date(y, m, dd + 1).getTime();
  const idx = Math.floor((now - d0) / H), start = d0 + idx * H, end = Math.min(start + H, d1);
  return { key: y + '-' + String(m + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0') + '#' + idx, start, end, left: Math.max(0, end - now) };
}
function cycleNo() {                                          // เลขรอบต่อเนื่อง (เพิ่มทีละ 1 ทุกรอบ) ใช้หมุนหน้าตู้/บอสเด่น
  const ci = cycleInfo(), loc = ci.start - new Date(ci.start).getTimezoneOffset() * 60000;
  return Math.round(loc / (Math.max(1, CONFIG.cycle.hours) * 3600000));
}
function fmtLeft(ms) { const s = Math.max(0, Math.floor(ms / 1000)), p = n => String(n).padStart(2, '0'); return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s % 3600 / 60)) + ':' + p(s % 60); }
const cdHTML = label => `<div class="mx-cycle"><span>⏳ ${label}</span><b data-mx-cd>${fmtLeft(cycleInfo().left)}</b></div>`;
function ensureCycle() {                                      // คืน true เมื่อเพิ่งข้ามรอบ (ล้างสถานะรอบเดิมแล้ว)
  const ci = cycleInfo();
  if (!S.cyc || typeof S.cyc !== 'object' || S.cyc.key !== ci.key) { S.cyc = { key: ci.key, quest: {}, cnd: {}, raid: {} }; save(); return true; }
  ['quest', 'cnd', 'raid'].forEach(k => { if (!S.cyc[k] || typeof S.cyc[k] !== 'object') S.cyc[k] = {}; });
  return false;
}
function cycBonus(f, mul) {                                   // รางวัลผ่านด่าน/ท้าทายรอบละครั้ง (ไม่รวมการ์ด)
  const k = (+CONFIG.cycle.questBonusScale || 0) * (mul || 1), v = x => Math.round((+x || 0) * k);
  return { gems: v(f.gems), tickets: v(f.tickets), gold: v(f.gold) };
}
function cndFeatured() {                                      // เควสต์ท้าทายเด่นประจำรอบ (สุ่มจากรหัสรอบ — ทุกเครื่องได้ชุดเดียวกัน)
  const rng = seededRng('mhcnd:' + cycleInfo().key), ids = CNDS.map(c => c.id), out = [];
  while (out.length < Math.min(CONFIG.cycle.cndFeatured, ids.length)) out.push(ids.splice(Math.floor(rng() * ids.length), 1)[0]);
  return out;
}
const cndMul = id => cndFeatured().indexOf(id) >= 0 ? (CONFIG.cycle.cndFeaturedMul || 1) : 1;
const raidFeaturedId = () => (cycleNo() % 2 ? 'fat' : 'ala');  // บอสเด่นประจำรอบ สลับทุก 12 ชม.
function raidCyc(c) {                                         // คะแนนสะสม/รางวัลที่รับแล้วของบอสนั้นในรอบนี้
  ensureCycle(); c = c || RAID;
  let x = S.cyc.raid[c.id]; if (!x || typeof x !== 'object') x = S.cyc.raid[c.id] = { score: 0, runs: 0, claimed: {} };
  x.score = Math.max(0, +x.score || 0); x.runs = Math.max(0, Math.floor(+x.runs || 0)); if (!x.claimed || typeof x.claimed !== 'object') x.claimed = {};
  return x;
}
let _gf = null;
function gachaFeatured() {                                    // หน้าตู้ประจำรอบ: Apex 2 + Disaster 1 — หมุนเป็นลำดับสลับคงที่ (ไม่ซ้ำรอบก่อนหน้า)
  const ci = cycleInfo(); if (_gf && _gf.key === ci.key) return _gf.keys;
  const n = cycleNo(), F = CONFIG.gacha.featuredSet || {};
  const order = (tier, seed) => { const a = UNIT_KEYS.filter(k => tierOf(CARDS[k]) === tier && !(tier === 'disaster' && isUltra(k))).sort(), rng = seededRng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const take = (arr, cnt) => { const out = []; for (let i = 0; i < Math.min(cnt, arr.length); i++) out.push(arr[(n * cnt + i) % arr.length]); return out; };
  const keys = take(order('apex', 'mhfeat:apex'), F.apex || 0).concat(take(order('disaster', 'mhfeat:disaster'), F.disaster || 0));
  _gf = { key: ci.key, keys }; return keys;
}
let CYC_LAST = null;
function cycleTick() {                                        // ทุก 1 วินาที: อัปเดตตัวนับถอยหลังทุกจุด · ข้ามรอบ → รีเซ็ต + รีเฟรชหน้า
  const ci = cycleInfo(), txt = fmtLeft(ci.left);
  document.querySelectorAll('[data-mx-cd]').forEach(el => { if (el.textContent !== txt) el.textContent = txt; });
  if (CYC_LAST && CYC_LAST !== ci.key) {
    ensureCycle();
    if (root && root.classList.contains('on')) {
      if (UI.page === 'shop' && modalEl.classList.contains('on')) closeModal();           // กันกดซื้อจากหน้าต่างของสินค้าชุดเก่า
      if (['shop', 'gacha', 'raid'].indexOf(UI.page) >= 0 && !modalEl.classList.contains('on') && !rvEl()) renderView(true);
      toast('🔄 เริ่มรอบ 12 ชั่วโมงใหม่ — รีเซ็ตร้านค้า/หน้าตู้/เรดบอส/ด่านแล้ว');
    }
  }
  CYC_LAST = ci.key;
}
function cycleInit() { CYC_LAST = cycleInfo().key; setInterval(cycleTick, 1000); }

function bumpDaily(stat, amount = 1) {
  ensureDaily();
  S.daily[stat] = (S.daily[stat] || 0) + amount;
  save();
  if (UI.page === 'daily') renderView(true);
}
function recordDailyBattle(result, g) {
  ensureDaily();
  if (result === 'surrender') return;
  try { achRecord(result, g); } catch (e) {}
  S.daily.battles++;
  if (g && g._mxLivePvP) {
    S.daily.friendBattles++;
    if (result === 'win') S.daily.friendWins++;
  }
  if (result === 'win') {
    S.daily.wins++;
    if (g && g._mxLv === 'hard' && !g._mxQuest) S.daily.hardWins++;
  }
  if (g && !g._mxLivePvP) {                                  // ภารกิจตามโหมด: ด่านล่า / ท้าทาย / ชนะ AI ปานกลาง-ยาก
    const inc = k => { S.daily[k] = (S.daily[k] || 0) + 1; };
    if (g._mxQuest) { inc('questRuns'); if (result === 'win') inc('questWins'); }
    else if (g._mxCnd) { inc('cndRuns'); if (result === 'win') inc('cndWins'); }
    else if (result === 'win' && !g._mxSbx && !g._mxEndless && (g._mxLv === 'normal' || g._mxLv === 'hard')) inc('midWins');
  }
  save();
  if (UI.page === 'daily') renderView(true);
}
function dailyHTML() {
  ensureDaily();
  const d = S.daily;
  const rows = dailyToday().map(m => {
    const n = Math.min(d[m.stat] || 0, m.goal), done = n >= m.goal, claimed = !!d.claimed[m.id];
    return `<div class="mx-daily-item"><div class="mx-daily-top"><b>${done ? '✅' : '🎯'} ${m.title}</b><strong>🎫 ${m.reward}</strong></div><p>${m.desc}</p><div class="mx-bar"><i style="width:${n/m.goal*100}%"></i></div><div class="mx-daily-foot"><small>${n}/${m.goal} ${claimed ? '· รับรางวัลแล้ว' : ''}</small><button class="mx-btn ${done && !claimed ? '' : 'alt'}" data-act="claimdaily" data-id="${m.id}" ${!done || claimed ? 'disabled' : ''}>${claimed ? 'รับแล้ว' : 'รับตั๋ว'}</button></div></div>`;
  }).join('');
  return `<div class="mx-page-h"><h2>🎁 ล็อกอิน & ภารกิจรายวัน</h2></div>
    <section class="mx-panel"><h3>🌅 รางวัลล็อกอินประจำวัน</h3><div class="mx-daily-login"><span>🎫</span><div><b>รับตั๋วสุ่ม 1 ใบแล้ววันนี้</b><small>กลับมาอีกครั้งหลังเปลี่ยนวันเพื่อรับรางวัลใหม่</small></div><strong>✔ รับแล้ว</strong></div></section>
    <section class="mx-panel"><h3>📜 ภารกิจรายวัน</h3><p class="mx-dim-t">ภารกิจและความคืบหน้าจะรีเซ็ตทุกวันตามวันที่ในเครื่อง · ภารกิจเสริมสุ่มหมุนเวียนทุกวัน (ธาตุ · เผ่า · โหมดต่างๆ · คอมโบ)</p>${rows}</section>`;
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
/* ---- จัดเด็คอัตโนมัติ 3 สไตล์ (balanced / aggro / new) — ทุกแบบเคารพกติกา: ครบ N ใบ · โควตาซ้ำ · Apex/Disaster · ไม่เกินที่มีในคลัง ---- */
const AB_MODES = { balanced: 'สมดุล', aggro: 'สายโจมตีหนัก', new: 'เน้นการ์ดใหม่' };
const EL_DMG = { f: 1, p: .9, b: .9, t: .8, d: 1, x: 1, i: .4, w: .5, z: .5, s: .4, n: .15 };   // ธาตุ/สถานะที่ทำดาเมจแรง (ไฟ/พิษ/เลือดไหล/มังกร/ระเบิด ฯลฯ)
const elDmg = c => elsOf(c).reduce((a, e) => a + (EL_DMG[e] || 0), 0);
const costBucket = c => c.cost <= 2 ? 'low' : c.cost <= 5 ? 'mid' : 'high';
function abUnitScore(k, mode) {
  const c = CARDS[k];
  if (mode === 'aggro') return Math.max(1, c.atk + elDmg(c) * 18 + c.hp * .12 - Math.max(0, c.cost - 5) * 5 + (c.cost <= 3 ? 8 : 0));
  return Math.max(1, c.atk * .8 + c.hp * .4 + Math.max(0, RARITY.indexOf(c.r)) * 4);
}
function abItemScore(k, mode) {
  const c = CARDS[k], d = c.d || '';
  const atk = /พลังโจมตี|ATK|ความเสียหาย|สตั้น|Max AP/.test(d), heal = /ฮีล|ฟื้นฟู|HP/.test(d), def = /DEF|ป้องกัน|เกราะ/.test(d);
  let sc = 12 - c.cost;
  if (mode === 'aggro') sc += (atk ? 14 : 0) - (heal ? 6 : 0) - (def ? 4 : 0);
  else sc += (atk ? 6 : 0) + (heal ? 6 : 0) + (def ? 4 : 0);
  return Math.max(1, sc);
}
function abFieldScore(k, mode) {
  const c = CARDS[k], d = c.d || '', els = c.el || [];
  const us = S.deck.filter(x => CARDS[x].k === 'm');
  let sc = 10;
  if (els.length) sc += us.filter(u => els.some(e => elsOf(CARDS[u]).indexOf(e) >= 0)).length * 6;   // ธาตุของสถานที่ตรงกับยูนิตในเด็ค
  sc += us.filter(u => RACE_NAME[CARDS[u].ty] && d.indexOf(RACE_NAME[CARDS[u].ty]) >= 0).length * 5; // เผ่าที่สถานที่บัฟ
  if (/ATK \+/.test(d)) sc += mode === 'aggro' ? 8 : 3;
  return Math.max(1, sc);
}
function autoBuild(mode, only) {
  const d = CONFIG.deck, size = d.size;
  const target = { m: Math.round(size * .65), i: Math.round(size * .25) }; target.f = size - target.m - target.i;
  const owned = ALL_KEYS.filter(k => S.owned[k] && (!only || only(k)));   // only = ตัวกรองเงื่อนไขโหมดท้าทาย
  const aggro = mode === 'aggro', decay = aggro ? .9 : .78;      // decay = ลดคะแนนใบที่ซ้ำ (สมดุลชอบความหลากหลาย เพราะคอมโบนับชนิดไม่ซ้ำ)
  S.deck = [];
  const cntOf = k => S.deck.filter(x => x === k).length, kindN = kind => S.deck.filter(x => CARDS[x].k === kind).length;
  const best = (cands, fn) => {
    let b = null, bs = -1;
    cands.forEach(k => { if (whyCannotAdd(k)) return; const sc = fn(k) * Math.pow(decay, cntOf(k)) * (.93 + Math.random() * .14); if (sc > bs) { bs = sc; b = k; } });
    return b;
  };
  const fill = (cands, fn, more) => { while (more()) { const k = best(cands, fn); if (!k) break; S.deck.push(k); } };
  let core = 0;
  if (mode === 'new') {                                           // แกนหลัก = การ์ดใหม่ (ไม่พอ → เสริมด้วยยูนิตหายากสูงสุดที่มี)
    const rank = k => CARDS[k].k === 'm' ? RARITY.indexOf(CARDS[k].r) : 1.5;
    const byRank = (a, b) => rank(b) - rank(a) || CARDS[b].cost - CARDS[a].cost;
    let list = owned.filter(isNewCard).sort(byRank);
    if (list.length < 8) list = list.concat(owned.filter(k => !isNewCard(k) && CARDS[k].k === 'm').sort(byRank).slice(0, 8 - list.length));
    const cap = Math.round(size * .6);
    list.forEach(k => { let n = 0; while (S.deck.length < cap && n < copyLimit(k) && !whyCannotAdd(k)) { S.deck.push(k); n++; } });
    core = S.deck.filter(isNewCard).length;
  }
  const units = owned.filter(k => CARDS[k].k === 'm'), items = owned.filter(k => CARDS[k].k === 'i'), fields = owned.filter(k => CARDS[k].k === 'f');
  const uSc = k => abUnitScore(k, mode), iSc = k => abItemScore(k, mode), fSc = k => abFieldScore(k, mode);
  if (aggro) {                                                    // ต้องมีตัวลงเร็วอย่างน้อย 6 ใบ แล้วที่เหลือเอา ATK/ธาตุแรงสุด
    const early = () => S.deck.filter(x => CARDS[x].k === 'm' && CARDS[x].cost <= 3).length;
    fill(units.filter(k => CARDS[k].cost <= 3), uSc, () => early() < Math.min(6, target.m));
    fill(units, uSc, () => kindN('m') < target.m);
  } else {                                                        // เกลี่ย Cost: ต่ำ(≤2) 38% · กลาง(3-5) 46% · สูง(6+) ที่เหลือ
    const tg = { low: Math.round(target.m * .38), mid: Math.round(target.m * .46) }; tg.high = target.m - tg.low - tg.mid;
    const bN = b => S.deck.filter(x => CARDS[x].k === 'm' && costBucket(CARDS[x]) === b).length;
    ['high', 'low', 'mid'].forEach(b => fill(units.filter(k => costBucket(CARDS[k]) === b), uSc, () => bN(b) < tg[b] && kindN('m') < target.m));
    fill(units, uSc, () => kindN('m') < target.m);                // บัคเก็ตไหนการ์ดไม่พอ → เติมจากที่เหลือ
  }
  fill(fields, fSc, () => kindN('f') < target.f);
  fill(items, iSc, () => kindN('i') < target.i);
  [[units, uSc], [items, iSc], [fields, fSc]].forEach(p => fill(p[0], p[1], () => S.deck.length < size));   // ยังไม่ครบ → เติมจากที่เหลือ
  S.deck.sort(byCostName);
  return { n: S.deck.length, core };
}
function autoBuildHTML() {
  const nn = newCount(), n = S.deck.length;
  return `<div class="mx-mh"><h3>🎲 จัดเด็คอัตโนมัติ</h3><button class="mx-x" data-act="close">✕</button></div>
    <small class="mx-dim-t">เลือกสไตล์ — ระบบจัดให้ครบ ${CONFIG.deck.size} ใบตามกติกาโควตา${n ? ` · เด็คปัจจุบัน (${n} ใบ) จะถูกแทนที่` : ''}</small>
    <div class="mx-abm">
      <button class="mx-ab" data-act="autobuild" data-m="balanced"><b>⚖ สมดุล <i>Balanced</i></b><small>เกลี่ย Cost ต่ำ-กลาง-สูงให้พอดี เน้นหลากหลายชนิดเพื่อติดคอมโบ</small></button>
      <button class="mx-ab red" data-act="autobuild" data-m="aggro"><b>⚔ สายโจมตีหนัก <i>Aggro / High ATK</i></b><small>เอายูนิต ATK สูงและธาตุ/สถานะที่ทำดาเมจแรง (ไฟ พิษ เลือดไหล ฯลฯ) มาเต็มเด็ค</small></button>
      <button class="mx-ab gold" data-act="autobuild" data-m="new"><b>🆕 เน้นการ์ดใหม่ <i>Use NEW Cards</i></b><small>${nn ? `มีการ์ดใหม่ ${nn} ใบ — ใช้เป็นแกนหลัก แล้วเติมใบอื่นให้ครบเด็ค` : 'ยังไม่มีการ์ดใหม่ — ใช้การ์ดระดับหายากสูงสุดที่มีเป็นแกนหลักแทน'}</small></button>
    </div>`;
}

/* =====================================================================
   HUNT QUESTS — โหมดด่านล่า 1★–5★ (ผ่านทีละด่าน · รางวัลครั้งแรกรับได้ครั้งเดียว · เซฟในบัญชี)
   deck = สเปกเด็คศัตรูประจำด่าน "คีย์:จำนวน" (บอสไม่อยู่ในเด็ค — ลงสนามตั้งแต่เริ่มเกม)
   bossAtk/bossHp = ตัวคูณสเตตัสบอส · hp = HP ผู้เล่นศัตรู · ai = ความฉลาดบอท (easy/normal/hard)
   first = รางวัลผ่านด่านครั้งแรก (gems/tickets/gold/card) · win/lose = รางวัลเมื่อเล่นซ้ำ
   ===================================================================== */
const QUESTS = [
  { id: 1, stars: 1, icon: '🌲', name: 'บุกป่าเริ่มต้น', en: 'Ancient Forest', boss: 'anj', bossAtk: .85, bossHp: 1.35, field: 'for', ai: 'easy', hp: hunterCap(),
    desc: 'ป่าหนาทึบที่นักล่ามือใหม่ทุกคนต้องผ่าน — Anjanath บุกมากลางสนามตั้งแต่ต้นเกม',
    deck: 'apt:3,jag:3,ves:2,bnh:2,kon:2,alt:2,gaj:2,bul:3,gjag:3,kulu:3,gizu:2,ggi:1,pao:1,bar:1,pot:3,fb:2,dpow:2,sbb:2,mpot:1',
    first: { gems: 300, tickets: 2 }, win: { gold: 200, gems: 70 }, lose: { gold: 30, gems: 10 } },
  { id: 2, stars: 2, icon: '☠', name: 'หนองน้ำพิษ', en: 'Poison Swamp', boss: 'puk', bossAtk: .95, bossHp: 1.5, field: 'ffr', ai: 'normal', hp: hunterCap(),
    desc: 'หนองน้ำชื้นแฉะที่เต็มไปด้วยพิษ — Pukei-Pukei และฝูงสัตว์พิษรอคุณอยู่',
    deck: 'iop:3,ves:2,gen:2,bnh:2,zam:2,puk:2,nsp:2,ggi:2,som:2,rlu:2,tet:2,odo:1,tgx:1,bul:2,gjag:3,pot:2,fb:3,sbb:3,dpow:1,mpot:1',
    first: { gems: 500 }, win: { gold: 400, gems: 130 }, lose: { gold: 50, gems: 15 } },
  { id: 3, stars: 3, icon: '❄', name: 'ทุ่งน้ำแข็งยะเยือก', en: 'Hoarfrost Reach', boss: 'vkh', bossAtk: .8, bossHp: 1.05, field: 'hfr', ai: 'normal', hp: hunterCap(),
    desc: 'ทุ่งหิมะที่เย็นยะเยือก — Velkhana ราชินีน้ำแข็งครองสนามนี้',
    deck: 'apt:2,kon:2,gaj:2,bul:2,gjag:2,gizu:2,pao:2,nsp:2,rlu:2,tet:2,gos:3,gam:2,miz:2,nar:1,tgx:1,odo:1,pot:3,mpot:2,fb:2,apow:1,dpow:1,sbb:1',
    first: { gems: 800, tickets: 5 }, win: { gold: 650, gems: 200 }, lose: { gold: 80, gems: 20 } },
  { id: 4, stars: 4, icon: '🌋', name: 'ภูเขาไฟเดือด', en: 'Lava Caverns', boss: 'teo', bossAtk: .85, bossHp: 1.15, field: 'lvc', ai: 'normal', hp: hunterCap(),
    desc: 'ลาวาไหลทะลักทั่วถ้ำ — Teostra จอมเพลิงรอเผาทุกอย่างให้มอด',
    deck: 'anj:3,rtn:2,rat:3,gla:2,bas:2,ser:1,bzl:1,odo:1,tgx:1,lun:1,bul:2,jag:2,kon:2,apt:2,zam:2,gjag:3,pot:2,mpot:3,fb:2,dpow:2,sbb:1',
    first: { gems: 1000 }, win: { gold: 1000, gems: 300, tickets: 1 }, lose: { gold: 100, gems: 30 } },
  { id: 5, stars: 5, icon: '☄', name: 'เขตแดนหายนะ', en: "Elder's Recess", boss: 'fat', bossAtk: .8, bossHp: .9, field: 'elr', ai: 'hard', hp: hunterCap(),
    desc: 'ดินแดนที่ราชามังกรเก่าแก่ครอบครอง — Fatalis จอมหายนะตื่นขึ้นแล้ว',
    deck: 'rat:3,gla:2,bzl:2,gos:2,gam:2,miz:2,tgx:2,odo:2,ser:2,nar:2,lun:1,teo:1,kir:1,ner:1,kus:1,bul:2,gjag:2,mpot:3,dpow:2,apow:2,sbb:2,wst:1',
    first: { gems: 2000, tickets: 10 }, win: { gold: 1500, gems: 450, tickets: 2 }, lose: { gold: 150, gems: 40 } }
];
const AI_LV_NAME = { easy: 'ง่าย', normal: 'ปานกลาง', hard: 'ยาก' };
const questCleared = id => !!(S.quests && S.quests.cleared && S.quests.cleared[id]);
const questUnlocked = id => id <= 1 || questCleared(id - 1);
const questDone = () => QUESTS.filter(q => questCleared(q.id)).length;
function questDeck(st) {
  const d = [];
  st.deck.split(',').forEach(p => { const a = p.split(':'), k = a[0], n = +a[1] || 1; if (CARDS[k]) for (let i = 0; i < n; i++) d.push(k); });
  return d;
}
function grantCard(key) {                                   // ให้การ์ดเข้าคลัง · ถ้ามีครบโควตาแล้ว → แปลงเป็นเหรียญเหมือนกาชา
  const had = S.owned[key] || 0;
  if (had >= copyLimit(key)) { const gold = CONFIG.gacha.dupeGold[tierOf(CARDS[key])] || 10; S.gold += gold; return { key, isNew: false, gold }; }
  S.owned[key] = had + 1; if (!had) markNew(key);
  return { key, isNew: !had, gold: 0 };
}
function questFirstHTML(q) {
  const f = q.first, parts = [];
  if (f.gems) parts.push(`💎 ${f.gems}`); if (f.tickets) parts.push(`🎫 ${f.tickets}`); if (f.gold) parts.push(`🪙 ${f.gold}`);
  if (f.card) parts.push(`🃏 ${esc(CARDS[f.card].n)} <i style="color:${RAR_COLOR[groupOf(CARDS[f.card])]};font-style:normal">(${RAR_LABEL[groupOf(CARDS[f.card])]})</i>`);
  return parts.join(' · ');
}
function questBoardHTML() {
  return `<div class="mx-mh"><h3>🗺 โหมดด่านล่า <small>Hunt Quests</small></h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-dim-t">ผ่านแล้ว <b>${questDone()}/${QUESTS.length}</b> ด่าน · ผ่านด่านก่อนหน้าเพื่อปลดล็อกด่านถัดไป</div>
    ${cdHTML('รางวัลผ่านด่านรีเซ็ตใน')}
    <div class="mx-qlist">${QUESTS.map(q => {
      const lk = !questUnlocked(q.id), cl = questCleared(q.id);
      return `<button class="mx-quest ${lk ? 'lock' : ''} ${cl ? 'clear' : ''}" data-act="questPick" data-id="${q.id}"><b>${lk ? '🔒' : q.icon}</b>
        <span><strong>${'★'.repeat(q.stars)} ${esc(q.name)}</strong><small>${lk ? 'ปลดล็อกเมื่อผ่านด่าน ' + (q.id - 1) + '★' : '👹 บอส: ' + esc(CARDS[q.boss].n) + ' · ' + esc(q.en)}</small></span>${cl ? '<i class="mx-clear">CLEAR!</i>' : ''}</button>`;
    }).join('')}</div>
    <div class="mx-row"><button class="mx-btn alt" data-act="modeBack">‹ กลับ</button></div>`;
}
function questDetailHTML(id) {
  ensureCycle();
  const q = QUESTS.find(x => x.id === id); if (!q) return questBoardHTML();
  const b = CARDS[q.boss], f = CARDS[q.field], cl = questCleared(id), claimed = !!(S.quests.claimed && S.quests.claimed[id]);
  return `<div class="mx-mh"><h3>${'★'.repeat(q.stars)} ${esc(q.name)}${cl ? ' <i class="mx-clear in">CLEAR!</i>' : ''}</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc">${esc(q.desc)}</p>
    <div class="mx-insp"><div class="mx-insp-card">${cardHTML(q.boss)}</div>
      <div class="mx-insp-info">
        <div class="mx-chips">${chipHTML('👹 บอสประจำด่าน', '#d0452f')}${chipHTML(RAR_LABEL[groupOf(b)], RAR_COLOR[groupOf(b)])}${elChips(b)}</div>
        <b style="color:#f0cf72">${esc(b.n)}</b>
        <div class="mx-stats"><span>⚔ ATK <b>${Math.round(b.atk * q.bossAtk)}</b></span><span>♥ HP <b>${Math.round(b.hp * q.bossHp)}</b></span></div>
        <div class="mx-own">ศัตรู HP <b>${q.hp}</b> · บอทระดับ <b>${AI_LV_NAME[q.ai]}</b><br>บอสลงสนามตั้งแต่เริ่มเกม (ช่องกลาง)</div>
      </div></div>
    <div class="mx-qfx"><b>🌍 Field Effect: ${esc(f.n)}</b><p>${esc(f.d || '')}</p><small>มีผลตั้งแต่เริ่มเกม (วางสถานที่ใบใหม่ทับได้ตามกติกา)</small></div>
    <div class="mx-qrw"><b>🎁 รางวัลผ่านด่านครั้งแรก</b> ${claimed ? '<span class="ok">✔ รับแล้ว</span>' : ''}<div>${questFirstHTML(q)}</div>
      <small>เล่นซ้ำ: ชนะ 🪙${q.win.gold} 💎${q.win.gems}${q.win.tickets ? ' 🎫' + q.win.tickets : ''} · แพ้ 🪙${q.lose.gold} 💎${q.lose.gems}</small>
      <small>🔄 โบนัสประจำรอบ: ชนะครั้งแรกของทุกรอบ 12 ชม. รับซ้ำได้ → ${questFirstHTML({ first: cycBonus(q.first) })} ${S.cyc.quest[q.id] ? '<span class="ok">✔ รอบนี้รับแล้ว</span>' : '<b>🎁 รอบนี้ยังรับได้</b>'}</small>${cdHTML('รางวัลผ่านด่านรีเซ็ตใน')}</div>
    ${presetBarHTML('quest:' + q.id)}
    <div class="mx-row"><button class="mx-btn alt" data-act="modeQuest">‹ กลับ</button><button class="mx-btn" data-act="questStart" data-id="${q.id}">⚔ ออกล่า!</button></div>`;
}
function startQuest(id) {
  const q = QUESTS.find(x => x.id === id); if (!q) return;
  if (!questUnlocked(id)) { toast('ผ่านด่านก่อนหน้าก่อนจึงจะปลดล็อก'); return; }
  if (!validateDeck(S.deck).ok) { openModal(needDeckHTML()); return; }
  sbxLeave(); CHAL = null; QUEST = q; RAID_ON = false; CND = null; closeModal(); API.hide();
  try { if (typeof window.startGame === 'function') window.startGame(); }
  catch (e) { console.error('[MHUI] startGame error', e); QUEST = null; API.show(); }
}
/* ตั้งฉากต่อสู้ของด่าน: HP ศัตรู · สถานที่ประจำด่าน · บอสลงช่องกลางตั้งแต่เริ่ม (ใช้ playCard จริงของเกม เพื่อให้พาสซีฟ/คอมโบ/เอฟเฟกต์ทำงานครบ) */
function questSetup(g, st) {
  const E = g.p[1];
  E.hp = st.hp;

  /* ทุกด่าน (รวม 5★) ใช้เส้นทางเดียวกัน: ลงสนาม+บอสผ่าน playCard จริงของเกม เพื่อให้สถานะ/พาสซีฟ/คอมโบ/ตัวจับเทิร์นครบ */
  const put = (key, slot) => {
    E.hand.push(key);
    const idx = E.hand.length - 1, cur = g.cur, cost = E.cost; let ok = false;
    try { g.cur = 1; E.cost = 99; ok = !!window.playCard(1, idx, slot); }
    catch (e) { console.warn('[MHUI] quest place failed', key, e); }
    finally { g.cur = cur; E.cost = cost; }
    if (!ok) { const i = E.hand.lastIndexOf(key); if (i >= 0) E.hand.splice(i, 1); }
    return ok;
  };
  put(st.field);
  if (put(st.boss, 2)) { const u = E.b[2]; if (u) { u.atk = Math.round(u.atk * st.bossAtk); u.mh = u.hp = Math.round(u.mh * st.bossHp); } }

  try { if (typeof window.log === 'function') window.log(`🗺 ${st.stars}★ ${st.name} — บอส ${CARDS[st.boss].n}`); } catch (e) {}
  questBanner(st);
}
function clearQuestBanner() { const o = document.getElementById('mx-qbanner'); if (o) o.remove(); }
function questBanner(st) {
  clearQuestBanner();
  const f = CARDS[st.field], b = CARDS[st.boss];
  const el = document.createElement('div'); el.id = 'mx-qbanner';
  el.innerHTML = `<b>🗺 ${'★'.repeat(st.stars)} ${esc(st.name)}</b><span>👹 บอส: <b>${esc(b.n)}</b></span><span>🌍 Field Effect: <b>${esc(f.n)}</b></span><small>${esc(f.d || '')}</small><em>แตะเพื่อปิด</em>`;
  el.onclick = () => el.remove();
  document.body.appendChild(el);
  setTimeout(() => { if (el.parentNode) { el.classList.add('out'); setTimeout(() => el.remove(), 600); } }, 7000);
}
function showQuestReward(res, g) {
  clearQuestBanner();
  recordDailyBattle(res, g);
  const st = QUESTS.find(q => q.id === g._mxQuest); if (!st) return;
  const r = { gold: 0, gems: 0, tickets: 0 }; let got = null, unlocked = null, first = false, cyc = false;
  if (res === 'win') {
    if (!S.quests.claimed[st.id]) {                          // รางวัลครั้งแรก: ตั้งธงก่อนให้รางวัลเสมอ → รับซ้ำไม่ได้
      first = true; S.quests.claimed[st.id] = true; S.quests.cleared[st.id] = Date.now();
      r.gems += st.first.gems || 0; r.tickets += st.first.tickets || 0; r.gold += st.first.gold || 0;
      if (st.first.card) got = grantCard(st.first.card);
      unlocked = QUESTS.find(q => q.id === st.id + 1) || null;
      ensureCycle(); S.cyc.quest[st.id] = true;              // นับเป็นรางวัลรอบนี้แล้ว (ไม่จ่ายซ้ำในรอบเดียวกัน)
    } else if (!(ensureCycle(), S.cyc.quest[st.id])) {       // รางวัลผ่านด่านประจำรอบ: ชนะครั้งแรกของแต่ละรอบ 12 ชม. = รับโบนัสอีกครั้ง
      S.cyc.quest[st.id] = true; cyc = true;
      const b = cycBonus(st.first); r.gems += b.gems; r.tickets += b.tickets; r.gold += b.gold;
      if (!S.quests.cleared[st.id]) S.quests.cleared[st.id] = Date.now();
    } else {
      r.gold += st.win.gold; r.gems += st.win.gems; r.tickets += st.win.tickets || 0;
      if (!S.quests.cleared[st.id]) S.quests.cleared[st.id] = Date.now();
    }
  } else if (res === 'lose') { r.gold += st.lose.gold; r.gems += st.lose.gems; }
  S.gold += r.gold; S.gems += r.gems; S.tickets += r.tickets; save(); try { renderTop(); } catch (e) {}
  clearReward();
  const t = document.getElementById('ovt'); if (!t) return;
  const lbl = res === 'win' ? '🏆 ผ่านด่าน! <b style="color:#ff5a4d;border:2px solid #ff5a4d;border-radius:6px;padding:0 6px;letter-spacing:1px">CLEAR!</b>' : res === 'lose' ? '💔 ยังไม่ผ่านด่าน' : '🏳 ยอมแพ้ — ไม่ได้รับรางวัล';
  const amt = [r.gold ? `🪙 +${r.gold}` : '', r.gems ? `💎 +${r.gems}` : '', r.tickets ? `🎫 +${r.tickets}` : ''].filter(Boolean).join(' &nbsp; ');
  const el = document.createElement('div'); el.id = 'mx-reward';
  el.style.cssText = 'margin:6px 0 10px;text-align:center;font-size:15px;line-height:1.6;color:#f0cf72';
  el.innerHTML = `${lbl}<br>` + (first ? '<small style="color:#8fe08f">🎉 รางวัลผ่านด่านครั้งแรก</small><br>' : '') +
    (cyc ? '<small style="color:#8fe08f">🔄 รางวัลผ่านด่านประจำรอบ (รีเซ็ตทุก 12 ชม.)</small><br>' : '') +
    (res === 'surrender' ? '' : `<b>${amt || '—'}</b><br>`) +
    (got ? `<small>🃏 ${esc(CARDS[got.key].n)} ${got.isNew ? '<b style="color:#ffd36a">NEW!</b>' : `(มีครบโควตาแล้ว → 🪙 +${got.gold})`}</small><br>` : '') +
    (unlocked ? `<small style="color:#8fe08f">🔓 ปลดล็อกด่าน ${unlocked.stars}★ ${esc(unlocked.name)} แล้ว</small><br>` : '') +
    `<small style="opacity:.75">${'★'.repeat(st.stars)} ${esc(st.name)}</small><br>` +
    '<button id="mx-q-board" style="margin-top:6px;background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf">🗺 เลือกด่าน</button>';
  t.insertAdjacentElement('afterend', el);
  const bb = document.getElementById('mx-q-board');
  if (bb) bb.onclick = () => { const ov = document.getElementById('ov'); if (ov) ov.style.display = 'none'; API.show(); openModal(questBoardHTML()); };
}

/* =====================================================================
   CHALLENGE MODE — โหมดท้าทายเงื่อนไขพิเศษ (กติกาเด็ค + กติกาในสนาม · เซฟในบัญชี)
   ok(key)  = การ์ดใบนี้ผ่านเงื่อนไขหรือไม่ → ใช้ตรวจเด็คก่อนสู้ และบล็อกการลงการ์ดผิดกติการะหว่างดวล
   manaCut  = Cost ที่ได้ต่อเทิร์นลดลง N (ทั้งสองฝ่าย) · atkMul = ตัวคูณ ATK ของทุกยูนิต (ทั้งสองฝ่าย)
   first = รางวัลผ่านครั้งแรก (gems/tickets/gold/card) · win = รางวัลเมื่อเล่นซ้ำแล้วชนะ
   ===================================================================== */
const cndHas = (k, el) => elsOf(CARDS[k]).indexOf(el) >= 0;
const cndUnit = k => CARDS[k] && CARDS[k].k === 'm';
const CNDS = [
  { id: 1, icon: '🚫', name: 'ไร้ภัยพิบัติ', en: 'No Disaster', ai: 'normal',
    desc: 'ไม่พึ่งพลังหายนะ — จัดเด็คโดยไม่มีการ์ดระดับ Disaster เลยสักใบ',
    rules: ['🚫 ห้ามมีการ์ดระดับ Disaster ในเด็ค'], ok: k => groupOf(CARDS[k]) !== 'disaster',
    first: { gems: 300, tickets: 2, gold: 400 }, win: { gold: 200, gems: 60 } },
  { id: 7, icon: '🪖', name: 'กองทัพจิ๋ว', en: 'Small Fry', ai: 'normal',
    desc: 'ไม่มียักษ์ใหญ่ในกองทัพ — ใช้ยูนิตตัวเล็กราคาเบาสู้ให้ได้',
    rules: ['🪖 ยูนิตทุกใบในเด็คต้อง Cost ไม่เกิน 4'], ok: k => !cndUnit(k) || CARDS[k].cost <= 4,
    first: { gems: 500, tickets: 3, gold: 600 }, win: { gold: 300, gems: 80 } },
  { id: 8, icon: '🏞', name: 'ไร้ถิ่นฐาน', en: 'No Fields', ai: 'normal',
    desc: 'ไม่มีสนามเข้าข้าง — สู้โดยไม่พึ่งการ์ดสถานที่เลย',
    rules: ['🏞 ห้ามมีการ์ดสถานที่ในเด็ค และห้ามใช้สถานที่ตลอดการดวล'], ok: k => CARDS[k].k !== 'f',
    first: { gems: 500, tickets: 3, gold: 600 }, win: { gold: 300, gems: 80 } },
  { id: 4, icon: '🧰', name: 'มือเปล่านักล่า', en: 'No Items', ai: 'normal',
    desc: 'สู้ด้วยฝีมือล้วน ๆ — ไม่มีไอเทมช่วยเลย',
    rules: ['🧰 ห้ามมีไอเทมในเด็ค และห้ามใช้ไอเทมตลอดการดวล'], ok: k => CARDS[k].k !== 'i',
    first: { gems: 600, tickets: 3, gold: 700 }, win: { gold: 350, gems: 90 } },
  { id: 5, icon: '🪙', name: 'ขาดแคลนพลังงาน', en: 'Scarce Mana', ai: 'normal', manaCut: 1,
    desc: 'พลังงานฝืดเคือง — ต้องวางแผนทุก Cost ให้คุ้มที่สุด',
    rules: ['💎 Cost ที่ได้ทุกเทิร์นลดลง 1 (ทั้งสองฝ่าย)', '🪙 ยูนิตทุกใบในเด็คต้อง Cost ไม่เกิน 5'], ok: k => !cndUnit(k) || CARDS[k].cost <= 5,
    first: { gems: 700, tickets: 4, gold: 900 }, win: { gold: 450, gems: 110 } },
  { id: 6, icon: '⚡', name: 'คลั่งสงคราม', en: 'Battle Frenzy', ai: 'hard', atkMul: 1.5,
    desc: 'สนามรบที่ทุกตัวคลั่ง — โจมตีแรงขึ้นทั้งสองฝ่าย จบเกมไวมาก',
    rules: ['⚡ ATK ของทุกยูนิต ×1.5 (ทั้งสองฝ่าย)', '🛡 ห้ามมียูนิตระดับ Epic ขึ้นไปในเด็ค'], ok: k => !cndUnit(k) || RARITY.indexOf(CARDS[k].r) <= 1,
    first: { gems: 1000, tickets: 6, gold: 1200 }, win: { gold: 600, gems: 150 } }
];
const cndOf = id => CNDS.find(c => c.id === id) || null;
const cndCleared = id => !!(S.cnd && S.cnd.cleared && S.cnd.cleared[id]);
const cndDone = () => CNDS.filter(c => cndCleared(c.id)).length;
function cndDeckCheck(c, deck) {                              // คืนรายการการ์ดที่ผิดเงื่อนไข
  const cnt = {}; deck.forEach(k => { if (CARDS[k] && !c.ok(k)) cnt[k] = (cnt[k] || 0) + 1; });
  const bad = Object.keys(cnt).map(k => ({ key: k, n: cnt[k] }));
  return { ok: !bad.length, bad, total: bad.reduce((a, b) => a + b.n, 0) };
}
const cndPool = c => ALL_KEYS.filter(k => S.owned[k] && c.ok(k)).reduce((a, k) => a + Math.min(S.owned[k], copyLimit(k)), 0);
const cndBestTxt = id => { const b = S.cnd.best[id]; return b ? `⏱ เร็วสุด ${b.turns} เทิร์น · ❤ HP เหลือ ${b.hp}` : 'ยังไม่มีสถิติ'; };
function cndBoardHTML() {
  ensureCycle();
  const FT = cndFeatured();
  return `<div class="mx-mh"><h3>🎯 โหมดท้าทาย <small>Challenge</small></h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-dim-t">ผ่านแล้ว <b>${cndDone()}/${CNDS.length}</b> เควสต์ · จัดเด็คให้ตรงเงื่อนไขพิเศษ แล้วเอาชนะ AI ให้ได้ · รางวัลผ่านครั้งแรกรับได้ครั้งเดียว + โบนัสรอบละครั้ง (รีเซ็ตทุก 12 ชม.)</div>
    ${cdHTML('เควสต์เด่น/โบนัสรอบใหม่ใน')}
    <div class="mx-qlist">${CNDS.map(c => {
      const cl = cndCleared(c.id), w = S.cnd.wins[c.id] || 0, r = S.cnd.runs[c.id] || 0;
      return `<button class="mx-quest ${cl ? 'clear' : ''}" data-act="cndPick" data-id="${c.id}"><b>${c.icon}</b>
        <span><strong>${esc(c.name)}${FT.indexOf(c.id) >= 0 ? ` <em class="mx-star">⭐ เด่นประจำรอบ ×${CONFIG.cycle.cndFeaturedMul}</em>` : ''}</strong><small>${esc(c.en)} · AI ${AI_LV_NAME[c.ai]} · ชนะ ${w}/${r} ครั้ง</small><small>${c.rules.map(esc).join(' · ')}</small><small>${cndBestTxt(c.id)}</small></span>${cl ? '<i class="mx-clear">ผ่านแล้ว</i>' : ''}</button>`;
    }).join('')}</div>
    <div class="mx-row"><button class="mx-btn alt" data-act="modeBack">‹ กลับ</button></div>`;
}
function cndDetailHTML(id) {
  ensureCycle();
  const c = cndOf(id); if (!c) return cndBoardHTML();
  const chk = cndDeckCheck(c, S.deck), base = validateDeck(S.deck), cl = cndCleared(id), claimed = !!S.cnd.claimed[id], pool = cndPool(c), size = CONFIG.deck.size;
  const st = chk.ok && base.ok ? '<span style="color:#8fe08f">✅ เด็คปัจจุบันตรงเงื่อนไข พร้อมสู้</span>'
    : !chk.ok ? `<span style="color:#ff9a8a">⚠ เด็คปัจจุบันมี ${chk.total} ใบที่ผิดเงื่อนไข</span>` : '<span style="color:#ff9a8a">⚠ เด็คยังไม่ครบ/ไม่ถูกกฎ</span>';
  return `<div class="mx-mh"><h3>${c.icon} ${esc(c.name)}${cl ? ' <i class="mx-clear in">ผ่านแล้ว</i>' : ''}</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc">${esc(c.desc)}</p>
    <div class="mx-qfx"><b>📜 กติกาพิเศษ</b>${c.rules.map(r => `<p>${esc(r)}</p>`).join('')}<small>ตรวจเด็คก่อนเริ่ม · กติกาถูกบังคับใช้ตลอดการดวล · AI ระดับ ${AI_LV_NAME[c.ai]}</small></div>
    <div class="mx-own">${st}<br>การ์ดในคลังที่ใช้ได้ตามเงื่อนไข <b>${pool}</b>/${size} ใบ<br>🏅 ${cndBestTxt(id)}</div>
    <div class="mx-qrw"><b>🎁 รางวัลผ่านครั้งแรก</b> ${claimed ? '<span class="ok">✔ รับแล้ว</span>' : ''}<div>${questFirstHTML(c)}</div>
      <small>เล่นซ้ำแล้วชนะ: 🪙${Math.round(c.win.gold * cndMul(id))} 💎${Math.round(c.win.gems * cndMul(id))} · แพ้/ยอมแพ้ไม่ได้รางวัล</small>
      <small>🔄 โบนัสประจำรอบ: ชนะครั้งแรกของทุกรอบ 12 ชม. รับซ้ำได้ → ${questFirstHTML({ first: cycBonus(c.first, cndMul(id)) })} ${S.cyc.cnd[id] ? '<span class="ok">✔ รอบนี้รับแล้ว</span>' : '<b>🎁 รอบนี้ยังรับได้</b>'}${cndMul(id) > 1 ? ' · <b style="color:#ffd36a">⭐ เด่นประจำรอบ ×' + cndMul(id) + '</b>' : ''}</small>${cdHTML('โบนัสรอบใหม่ใน')}</div>
    ${presetBarHTML('cnd:' + id, c)}${presetSaveRow('cnd:' + id)}
    <div class="mx-row"><button class="mx-btn alt" data-act="modeCnd">‹ กลับ</button>${pool >= size ? `<button class="mx-btn alt" data-act="cndAuto" data-id="${id}">🎲 Auto-Build ตามเงื่อนไข</button>` : ''}<button class="mx-btn" data-act="cndStart" data-id="${id}">⚔ เริ่มท้าทาย</button></div>`;
}
function cndMismatchHTML(c, chk, base) {
  const list = chk.bad.slice(0, 6).map(b => `<li>${esc(CARDS[b.key].n)} ×${b.n}</li>`).join('') + (chk.bad.length > 6 ? `<li>…และอีก ${chk.bad.length - 6} ชนิด</li>` : '');
  const errs = (!base.ok ? base.errs.slice(0, 3).map(e => `<li>${esc(e)}</li>`).join('') : '');
  const pool = cndPool(c), size = CONFIG.deck.size;
  return `<div class="mx-mh"><h3>⚠ เด็คไม่ตรงเงื่อนไข</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc"><b>${c.icon} ${esc(c.name)}</b><br>${c.rules.map(esc).join('<br>')}</p>
    ${chk.ok ? '' : `<small class="mx-dim-t">การ์ดที่ผิดเงื่อนไขในเด็คตอนนี้:</small><ul class="mx-ul">${list}</ul>`}
    ${errs ? `<small class="mx-dim-t">ปัญหาอื่นของเด็ค:</small><ul class="mx-ul">${errs}</ul>` : ''}
    ${pool >= size ? `<small class="mx-dim-t">Auto-Build จะสร้างเด็คใหม่ ${size} ใบตามเงื่อนไข (เด็คเดิมถูกแทนที่)</small>` : `<small class="mx-dim-t">คลังมีการ์ดที่ใช้ได้ตามเงื่อนไขแค่ ${pool}/${size} ใบ — Auto-Build ยังจัดไม่ครบ ลองสุ่มกาชาเพิ่มหรือจัดเด็คเอง</small>`}
    <div class="mx-row"><button class="mx-btn alt" data-act="cndPick" data-id="${c.id}">‹ กลับ</button><button class="mx-btn alt" data-act="nav" data-p="deck">🃏 ไปปรับเด็ค</button>${pool >= size ? `<button class="mx-btn" data-act="cndAuto" data-id="${c.id}" data-go="1">🎲 Auto-Build ตามเงื่อนไข</button>` : ''}</div>`;
}
function cndAutoBuild(id, go) {
  const c = cndOf(id); if (!c) return;
  const old = S.deck.slice(), r = autoBuild('balanced', c.ok);
  const ok = validateDeck(S.deck).ok && cndDeckCheck(c, S.deck).ok;
  if (!ok) S.deck = old;                                       // จัดไม่สำเร็จ → คืนเด็คเดิม ไม่ทำเด็คผู้เล่นพัง
  save(); try { renderView(true); } catch (e) {}
  toast(ok ? `จัดเด็คตามเงื่อนไข "${c.name}" แล้ว (${r.n}/${CONFIG.deck.size})` : `คลังการ์ดยังไม่พอสำหรับเงื่อนไขนี้ — คงเด็คเดิมไว้`);
  if (ok && go) startCnd(id); else openModal(cndDetailHTML(id));
}
function startCnd(id) {
  const c = cndOf(id); if (!c) return;
  const base = validateDeck(S.deck), chk = cndDeckCheck(c, S.deck);
  if (!base.ok || !chk.ok) { openModal(cndMismatchHTML(c, chk, base)); return; }   // ตรวจเด็คก่อนเริ่มสู้
  sbxLeave(); CHAL = null; QUEST = null; RAID_ON = false; CND = c; closeModal(); API.hide();
  try { if (typeof window.startGame === 'function') window.startGame(); }
  catch (e) { console.error('[MHUI] startGame error', e); CND = null; API.show(); }
}
function cndSetup(g, c) {                                      // เรียกหลัง startGame: เริ่มเทิร์นแรกของผู้เล่นเกิดไปแล้ว จึงหัก Cost เทิร์นแรกที่นี่
  if (c.manaCut && g.p[0]) g.p[0].cost = Math.max(1, g.p[0].cost - c.manaCut);
  try { window.log(`🎯 โหมดท้าทาย: ${c.name} — ${c.rules.join(' · ')}`); } catch (e) {}
  const old = document.getElementById('mx-qbanner'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'mx-qbanner';
  el.innerHTML = `<b>🎯 ${esc(c.name)} <small>${esc(c.en)}</small></b>${c.rules.map(r => `<span>${esc(r)}</span>`).join('')}<small>บังคับใช้ตลอดการดวล · ป้ายกติกาอยู่ด้านบนจอ</small><em>แตะเพื่อปิด</em>`;
  el.onclick = () => el.remove();
  document.body.appendChild(el);
  setTimeout(() => { if (el.parentNode) { el.classList.add('out'); setTimeout(() => el.remove(), 600); } }, 6000);
}
function showCndReward(res, g) {
  clearQuestBanner();
  recordDailyBattle(res, g);
  const c = cndOf(g._mxCnd); if (!c) return;
  const r = { gold: 0, gems: 0, tickets: 0 }; let got = null, first = false, rec = false, cyc = false; const fm = cndMul(c.id);
  const turns = Math.max(1, g.p[0].tn || 1), hp = Math.max(0, Math.round(g.p[0].hp || 0));
  if (res !== 'surrender') S.cnd.runs[c.id] = (S.cnd.runs[c.id] || 0) + 1;
  if (res === 'win') {
    S.cnd.wins[c.id] = (S.cnd.wins[c.id] || 0) + 1;
    const b = S.cnd.best[c.id];
    if (!b || turns < b.turns || (turns === b.turns && hp > b.hp)) { S.cnd.best[c.id] = { turns, hp, at: Date.now() }; rec = true; }
    if (!S.cnd.claimed[c.id]) {                                // รางวัลครั้งแรก: ตั้งธงก่อนให้รางวัลเสมอ → รับซ้ำไม่ได้
      first = true; S.cnd.claimed[c.id] = true; S.cnd.cleared[c.id] = Date.now();
      r.gems += c.first.gems || 0; r.tickets += c.first.tickets || 0; r.gold += c.first.gold || 0;
      if (c.first.card && CARDS[c.first.card]) got = grantCard(c.first.card);
      ensureCycle(); S.cyc.cnd[c.id] = true;
    } else if (!(ensureCycle(), S.cyc.cnd[c.id])) {           // โบนัสประจำรอบ: ชนะครั้งแรกของแต่ละรอบ 12 ชม. (เควสต์เด่นประจำรอบ ×N)
      S.cyc.cnd[c.id] = true; cyc = true;
      const b = cycBonus(c.first, fm); r.gems += b.gems; r.tickets += b.tickets; r.gold += b.gold;
      if (!S.cnd.cleared[c.id]) S.cnd.cleared[c.id] = Date.now();
    } else {
      r.gold += Math.round(c.win.gold * fm); r.gems += Math.round(c.win.gems * fm);
      if (!S.cnd.cleared[c.id]) S.cnd.cleared[c.id] = Date.now();
    }
  }
  S.gold += r.gold; S.gems += r.gems; S.tickets += r.tickets; save(); try { renderTop(); } catch (e) {}
  clearReward();
  const t = document.getElementById('ovt'); if (!t) return;
  const lbl = res === 'win' ? '🏆 ผ่านเงื่อนไข! <b style="color:#ff5a4d;border:2px solid #ff5a4d;border-radius:6px;padding:0 6px;letter-spacing:1px">CLEAR!</b>' : res === 'lose' ? '💔 ยังไม่ผ่านเงื่อนไข' : '🏳 ยอมแพ้ — ไม่ได้รับรางวัล';
  const amt = [r.gold ? `🪙 +${r.gold}` : '', r.gems ? `💎 +${r.gems}` : '', r.tickets ? `🎫 +${r.tickets}` : ''].filter(Boolean).join(' &nbsp; ');
  const el = document.createElement('div'); el.id = 'mx-reward';
  el.style.cssText = 'margin:6px 0 10px;text-align:center;font-size:15px;line-height:1.6;color:#f0cf72';
  el.innerHTML = `${lbl}<br>` + (first ? '<small style="color:#8fe08f">🎉 รางวัลผ่านครั้งแรก</small><br>' : '') +
    (cyc ? '<small style="color:#8fe08f">🔄 โบนัสประจำรอบ (รีเซ็ตทุก 12 ชม.)</small><br>' : '') +
    (fm > 1 && res === 'win' ? '<small style="color:#ffd36a">⭐ เควสต์เด่นประจำรอบ — รางวัล ×' + fm + '</small><br>' : '') +
    (res === 'win' ? `<b>${amt || '—'}</b><br>` : '') +
    (got ? `<small>🃏 ${esc(CARDS[got.key].n)} ${got.isNew ? '<b style="color:#ffd36a">NEW!</b>' : `(มีครบโควตาแล้ว → 🪙 +${got.gold})`}</small><br>` : '') +
    (res === 'win' ? `<small>⏱ ${turns} เทิร์น · ❤ HP เหลือ ${hp}${rec ? ' · <b style="color:#ff5a4d">🆕 สถิติใหม่!</b>' : ''}</small><br>` : '') +
    `<small style="opacity:.75">${c.icon} ${esc(c.name)}</small><br>` +
    '<button id="mx-c-board" style="margin-top:6px;background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf">🎯 โหมดท้าทาย</button>';
  t.insertAdjacentElement('afterend', el);
  const bb = document.getElementById('mx-c-board');
  if (bb) bb.onclick = () => { const ov = document.getElementById('ov'); if (ov) ov.style.display = 'none'; API.show(); openModal(cndBoardHTML()); };
}
/* ---- กติกาในสนาม: Cost ลด / ATK คูณ / บล็อกการ์ดผิดเงื่อนไข / ป้ายกติกาบนจอ ---- */
function cndActive() { const g = curG(); return g && g._mxCnd && !g.over ? cndOf(g._mxCnd) : null; }
function hookCnd() {
  try {
    const bt = window.beginTurn;
    if (typeof bt === 'function' && !bt.__mhCnd) {
      const w = function (p) {
        const r = bt.apply(this, arguments);
        try { const c = cndActive(), g = curG(); if (c && c.manaCut && g.p[p]) g.p[p].cost = Math.max(1, g.p[p].cost - c.manaCut); } catch (e) {}
        return r;
      };
      w.__mhCnd = 1; window.beginTurn = w;
    }
    const st = window.stats;
    if (typeof st === 'function' && !st.__mhCnd) {
      const w = function () {
        const x = st.apply(this, arguments);
        try { const c = x && cndActive(); if (c && c.atkMul && typeof x.atk === 'number') x.atk = Math.round(x.atk * c.atkMul); } catch (e) {}
        return x;
      };
      w.__mhCnd = 1; window.stats = w;
    }
    const pc = window.playCard;
    if (typeof pc === 'function' && !pc.__mhCnd) {
      const w = function (p, i) {
        try {
          const c = cndActive(), g = curG();
          if (c && p === 0 && g && g.p) { const key = g.p[0].hand[i]; if (key && CARDS[key] && !c.ok(key)) { try { window.log('🚫 ผิดกติกาท้าทาย: ใช้ ' + CARDS[key].n + ' ไม่ได้'); raidBanner('🚫 ผิดกติกาท้าทาย', esc(c.rules[0])); } catch (e) {} return false; } }
        } catch (e) {}
        return pc.apply(this, arguments);
      };
      w.__mhCnd = 1; window.playCard = w;
    }
  } catch (e) { console.warn('[MHUI] challenge hook skipped', e); }
  const css = document.createElement('style'); css.id = 'mx-cnd-css';
  css.textContent = `#mx-cndbar{position:fixed;left:84px;right:84px;top:calc(6px + env(safe-area-inset-top,0px));z-index:58;pointer-events:none;text-align:center;padding:3px 8px;border-radius:10px;border:1px solid #c9a24b;background:rgba(14,18,10,.88);color:#f0cf72;font-weight:800;font-size:11px;line-height:1.3;box-shadow:0 2px 8px #000a}#mx-cndbar small{display:block;font-weight:600;font-size:10px;color:#e8e2cf}`;
  document.head.appendChild(css);
  setInterval(() => {                                          // ป้ายกติกาพิเศษแสดงตลอดการต่อสู้
    const c = cndActive(), g = curG(); let el = document.getElementById('mx-cndbar');
    const on = !!(c && g && g.p && !root.classList.contains('on'));
    if (!on) { if (el) el.style.display = 'none'; return; }
    if (!el) { el = document.createElement('div'); el.id = 'mx-cndbar'; document.body.appendChild(el); }
    const html = `🎯 ${esc(c.name)}<small>${c.rules.map(esc).join(' · ')}</small>`;
    if (el._h !== html) { el.innerHTML = html; el._h = html; }
    el.style.display = 'block';
  }, 400);
}

/* =====================================================================
   ACHIEVEMENTS & TITLES — ความสำเร็จเชื่อมทุกโหมด → ฉายา (Title) บนโปรไฟล์ · เซฟในบัญชี
   S.ach = { claimed:{id:เวลา}, seen:{การ์ด:เวลาที่ปลดล็อกครั้งแรก}, st:{สถิติสะสม}, title:'id ฉายาที่สวมอยู่' }
   ฉายาใช้ id เดียวกับความสำเร็จ (ขึ้นอันดับ/โปรไฟล์ส่งเฉพาะ id → ผู้อื่นแปลงเป็นชื่อจากตารางนี้ ไม่รับข้อความอิสระ)
   ===================================================================== */
const ACH_CATS = [
  { id: 'hunt', icon: '🗺', name: 'ด่านล่า' }, { id: 'raid', icon: '🐉', name: 'เรดบอส Alatreon & Fatalis' }, { id: 'cnd', icon: '🎯', name: 'โหมดท้าทาย' },
  { id: 'pvp', icon: '⚔', name: 'PvP สดกับเพื่อน' }, { id: 'war', icon: '🏆', name: 'สนามรบ' }, { id: 'col', icon: '📖', name: 'สะสมการ์ด' }
];
const achSeenCount = () => Object.keys(S.ach.seen).filter(k => ALL_KEYS.indexOf(k) >= 0).length;
const achDisKeys = () => ALL_KEYS.filter(k => groupOf(CARDS[k]) === 'disaster');
const achRaidTop = () => RAID_ALA.tiers[RAID_ALA.tiers.length - 1].score;
const achRaidTopFat = () => RAID_FAT.tiers[RAID_FAT.tiers.length - 1].score;
const ACHS = [
  { id: 'q1', cat: 'hunt', icon: '🌲', name: 'ก้าวแรกในป่า', desc: 'ผ่านด่านล่า 1★', goal: 1, get: () => S.quests.cleared[1] ? 1 : 0, rw: { gems: 100 }, title: 'นักล่ามือใหม่', tier: 1 },
  { id: 'q3', cat: 'hunt', icon: '❄', name: 'พิชิตทุ่งน้ำแข็ง', desc: 'ผ่านด่านล่า 3★', goal: 1, get: () => S.quests.cleared[3] ? 1 : 0, rw: { gems: 200, tickets: 1 }, title: 'นักล่าผู้ช่ำชอง', tier: 2 },
  { id: 'q5', cat: 'hunt', icon: '☄', name: 'เคลียร์เขตแดนหายนะ', desc: 'เคลียร์ด่านล่า 5★', goal: 1, get: () => S.quests.cleared[5] ? 1 : 0, rw: { gems: 500, tickets: 3, gold: 500 }, title: 'ผู้พิชิตเขตแดนหายนะ', tier: 3 },
  { id: 'r1', cat: 'raid', icon: '🛡', name: 'รอดจากจ้าวธาตุ', desc: 'เอาตัวรอดครบ 12 เทิร์นในเรดบอส Alatreon', goal: 1, get: () => Math.max(S.ach.st.raidSurvive, S.raid.bestTurns >= RAID_ALA.turns ? 1 : 0), rw: { gems: 300, tickets: 2 }, title: 'ผู้รอดชีวิตจากจ้าวธาตุ', tier: 2 },
  { id: 'r2', cat: 'raid', icon: '💥', name: 'ดาเมจกระหน่ำ', desc: 'ทำคะแนนเรดบอสสูงสุดถึง 3,000', goal: 3000, get: () => S.raid.best, rw: { gems: 300, tickets: 2 }, title: 'นักล่ามังกรเอลเดอร์', tier: 2 },
  { id: 'r3', cat: 'raid', icon: '🐉', name: 'ชัยชนะเหนือ Alatreon', desc: 'ทำคะแนนเรดบอสสูงสุดถึงระดับสูงสุดของรางวัล', get goal() { return achRaidTop(); }, get: () => S.raid.best, rw: { gems: 800, tickets: 5, gold: 1000 }, title: 'ผู้พิชิต Alatreon', tier: 3 },
  { id: 'f1', cat: 'raid', icon: '🔥', name: 'รอดจากมังกรดำ', desc: 'เอาตัวรอดครบ 12 เทิร์นในเรดบอส Fatalis', goal: 1, get: () => Math.max(S.ach.st.raidSurviveFat, S.raidFat.bestTurns >= RAID_FAT.turns ? 1 : 0), rw: { gems: 300, tickets: 2 }, title: 'ผู้รอดชีวิตจากมังกรดำ', tier: 2 },
  { id: 'f2', cat: 'raid', icon: '🐲', name: 'ทลายส่วนหัว', desc: 'เบรกส่วนหัว Fatalis สำเร็จก่อนเทิร์น 9', goal: 1, get: () => S.ach.st.fatHeadBreaks, rw: { gems: 400, tickets: 3 }, title: 'ผู้ทลายกะโหลกมังกร', tier: 2 },
  { id: 'f3', cat: 'raid', icon: '🖤', name: 'เปลวเพลิงดำ', desc: 'ทำคะแนนเรดบอส Fatalis สูงสุดถึง 6,000', goal: 6000, get: () => S.raidFat.best, rw: { gems: 500, tickets: 3 }, title: 'นักล่าเพลิงดำ', tier: 2 },
  { id: 'f4', cat: 'raid', icon: '🏴', name: 'Black Dragon Slayer', desc: 'ทำคะแนนเรดบอส Fatalis สูงสุดถึงระดับสูงสุดของรางวัล', get goal() { return achRaidTopFat(); }, get: () => S.raidFat.best, rw: { gems: 1000, tickets: 6, gold: 1500 }, title: 'ผู้พิชิตมังกรดำ (Black Dragon Slayer)', tier: 3 },
  { id: 'c1', cat: 'cnd', icon: '🎯', name: 'ฝ่ากฎพิเศษ', desc: 'ผ่านโหมดท้าทาย 1 เควสต์', goal: 1, get: () => cndDone(), rw: { gems: 150 }, title: 'ผู้รับมือกฎพิเศษ', tier: 1 },
  { id: 'c3', cat: 'cnd', icon: '🧩', name: 'นักแก้ทางเด็ค', desc: 'ผ่านโหมดท้าทาย 3 เควสต์', goal: 3, get: () => cndDone(), rw: { gems: 300, tickets: 2 }, title: 'นักแก้ทางมืออาชีพ', tier: 2 },
  { id: 'c6', cat: 'cnd', icon: '👑', name: 'ปรมาจารย์เงื่อนไข', desc: 'ผ่านโหมดท้าทายครบทุกเควสต์', get goal() { return CNDS.length; }, get: () => cndDone(), rw: { gems: 800, tickets: 5, gold: 800 }, title: 'ปรมาจารย์เงื่อนไขพิเศษ', tier: 3 },
  { id: 'p1', cat: 'pvp', icon: '⚔', name: 'ชัยชนะแรกในสนามสด', desc: 'ชนะ PvP สดกับเพื่อน 1 ครั้ง', goal: 1, get: () => S.ach.st.pvpWins, rw: { gems: 150, tickets: 1 }, title: 'นักดวลสด', tier: 1 },
  { id: 'p10', cat: 'pvp', icon: '🏅', name: 'แชมป์สนามมิตรภาพ', desc: 'ชนะ PvP สดกับเพื่อน 10 ครั้ง', goal: 10, get: () => S.ach.st.pvpWins, rw: { gems: 500, tickets: 3, gold: 500 }, title: 'แชมป์สนามมิตรภาพ', tier: 3 },
  { id: 'w10', cat: 'war', icon: '🏆', name: 'ผ่านศึกมาแล้ว', desc: 'ชนะการต่อสู้สะสม 10 ครั้ง (ทุกโหมด ยกเว้นเรดบอส)', goal: 10, get: () => S.ach.st.wins, rw: { gems: 100 }, title: 'นักรบผ่านศึก', tier: 1 },
  { id: 'w50', cat: 'war', icon: '🔱', name: 'ตำนานสนามล่า', desc: 'ชนะการต่อสู้สะสม 50 ครั้ง', goal: 50, get: () => S.ach.st.wins, rw: { gems: 500, tickets: 3, gold: 500 }, title: 'ตำนานแห่งสนามล่า', tier: 3 },
  { id: 'h5', cat: 'war', icon: '🔥', name: 'ท้าทายระดับยาก', desc: 'ชนะ AI ระดับยาก 5 ครั้ง', goal: 5, get: () => S.ach.st.hardWins, rw: { gems: 250, tickets: 2 }, title: 'ผู้ท้าทายระดับยาก', tier: 2 },
  { id: 'k25', cat: 'col', icon: '📦', name: 'เริ่มสะสม', desc: 'ปลดล็อกการ์ดครบ 25 ชนิด', get goal() { return Math.min(25, ALL_KEYS.length); }, get: () => achSeenCount(), rw: { gems: 100 }, title: 'นักสะสมมือใหม่', tier: 1 },
  { id: 'k50', cat: 'col', icon: '📚', name: 'คลังที่กำลังโต', desc: 'ปลดล็อกการ์ดครบ 50 ชนิด', get goal() { return Math.min(50, ALL_KEYS.length); }, get: () => achSeenCount(), rw: { gems: 300, tickets: 2 }, title: 'นักสะสมมอนสเตอร์', tier: 2 },
  { id: 'kdis', cat: 'col', icon: '☄', name: 'เรียกภัยพิบัติ', desc: 'ปลดล็อกการ์ดระดับ Disaster ครบทุกใบ', get goal() { return achDisKeys().length; }, get: () => achDisKeys().filter(k => S.ach.seen[k]).length, rw: { gems: 600, tickets: 4, gold: 600 }, title: 'ผู้เรียกภัยพิบัติ', tier: 3 },
  { id: 'kall', cat: 'col', icon: '🌟', name: 'ครบทั้งคลัง', desc: 'ปลดล็อกการ์ดครบทุกชนิดในเกม', get goal() { return ALL_KEYS.length; }, get: () => achSeenCount(), rw: { gems: 1500, tickets: 8, gold: 2000 }, title: 'ผู้ครองคลังมอนสเตอร์', tier: 3 }
];
function titleOf(id) { return id ? (ACHS.find(a => a.id === id) || null) : null; }
const achTitleId = () => (S.ach && titleOf(S.ach.title) && S.ach.claimed[S.ach.title]) ? S.ach.title : '';
const validTitleId = id => titleOf(typeof id === 'string' ? id : '') ? id : '';
const titleChipHTML = id => { const t = titleOf(typeof id === 'string' ? id : ''); return t ? `<span class="mx-ttl t${t.tier}">${esc(t.title)}</span>` : ''; };
function achSyncSeen() {                                   // บันทึกประวัติการ์ดที่เคยปลดล็อก (ไม่ถูกลบแม้การ์ดหายจากคลังภายหลัง)
  if (!S || !S.ach || !S.ach.seen) return;
  const now = Date.now();
  Object.keys(S.owned || {}).forEach(k => { if (S.owned[k] > 0 && !S.ach.seen[k]) S.ach.seen[k] = now; });
}
function achRecord(res, g) {                               // เรียกจาก recordDailyBattle (ทุกโหมดยกเว้นเรดบอส) — ไม่นับการยอมแพ้
  if (res === 'surrender' || !g) return;
  const st = S.ach.st, pvp = !!g._mxLivePvP;
  st.battles++;
  if (pvp) { st.pvpBattles++; if (res === 'win') st.pvpWins++; }
  if (res === 'win') {
    st.wins++;
    if (g._mxLv === 'hard' && !g._mxQuest) st.hardWins++;
  }
}
const achDone = a => !!S.ach.claimed[a.id];
const achReadyList = () => ACHS.filter(a => !achDone(a) && a.goal > 0 && a.get() >= a.goal);
const achReady = () => achReadyList().length;
function achRwTxt(rw) { return [rw.gems ? '💎' + fmt(rw.gems) : '', rw.tickets ? '🎫' + rw.tickets : '', rw.gold ? '🪙' + fmt(rw.gold) : ''].filter(Boolean).join(' '); }
function achClaim(id) {
  const a = ACHS.find(x => x.id === id); if (!a) return;
  if (achDone(a)) return toast('รับรางวัลความสำเร็จนี้แล้ว');
  if (!(a.goal > 0 && a.get() >= a.goal)) return toast('ยังทำความสำเร็จนี้ไม่ครบ');
  S.ach.claimed[a.id] = Date.now();                        // ตั้งธงก่อนแจกรางวัลเสมอ → รับซ้ำไม่ได้
  S.gems += a.rw.gems || 0; S.tickets += a.rw.tickets || 0; S.gold += a.rw.gold || 0;
  const auto = !achTitleId(); if (auto) S.ach.title = a.id;
  save(); try { renderTop(); } catch (e) {}
  if (auto) raidTitleSync();
  renderView(true);
  toast(`🏅 ปลดล็อกฉายา «${a.title}»${auto ? ' และสวมให้แล้ว' : ''}`);
  gfSfx('achv'); gfBanner('🏅 ปลดล็อกฉายา «' + esc(a.title) + '»');
}
function achEquip(id) {
  const a = titleOf(id); if (!a || !S.ach.claimed[a.id]) return toast('ยังไม่ได้ปลดล็อกฉายานี้');
  S.ach.title = a.id; save(); raidTitleSync(); try { renderTop(); } catch (e) {} renderView(true); toast(`สวมฉายา «${a.title}» แล้ว`);
}
function achUnequip() { S.ach.title = ''; save(); raidTitleSync(); try { renderTop(); } catch (e) {} renderView(true); toast('ถอดฉายาแล้ว'); }
async function raidTitleSync() {                           // อัปเดตฉายาในตารางอันดับของทุกบอสที่เคยส่งคะแนนแล้ว
  if (sbxOn() || !AUTH.fs || !AUTH.db || !AUTH.user) return;
  for (const c of Object.values(RAIDS)) {
    if (!(rsOf(c).sub > 0)) continue;
    try { await AUTH.fs.setDoc(AUTH.fs.doc(AUTH.db, c.lb, AUTH.user.uid), { title: achTitleId() }, { merge: true }); lbOf(c).at = 0; }
    catch (e) { console.warn('[MHUI] title sync to leaderboard skipped', e); }
  }
}
function achRowHTML(a) {
  const now = Math.max(0, a.get()), n = Math.min(now, a.goal), done = achDone(a), ready = !done && a.goal > 0 && now >= a.goal, eq = achTitleId() === a.id;
  const act = done ? (eq ? '<span class="ok">✔ สวมอยู่</span>' : `<button class="mx-btn alt" data-act="achEquip" data-id="${a.id}">สวมฉายา</button>`)
    : ready ? `<button class="mx-btn" data-act="achClaim" data-id="${a.id}">🎁 รับรางวัล</button>` : '<small class="mx-dim-t" style="margin:0">ยังไม่สำเร็จ</small>';
  return `<div class="mx-ach"><div class="mx-ach-top"><b>${done ? '✅' : ready ? '🎁' : a.icon} ${esc(a.name)}</b><span>${act}</span></div>
    <p>${esc(a.desc)}</p><div class="mx-bar"><i style="width:${a.goal ? n / a.goal * 100 : 0}%"></i></div>
    <div class="mx-ach-top"><small>${fmt(n)}/${fmt(a.goal)}</small><small class="rw">${achRwTxt(a.rw)} · ฉายา <span class="mx-ttl t${a.tier}">${esc(a.title)}</span></small></div></div>`;
}
function titlesHTML() {
  achSyncSeen();
  const cur = titleOf(achTitleId()), got = ACHS.filter(achDone).length, st = S.ach.st;
  return `<div class="mx-page-h"><h2>🏅 ฉายา & ความสำเร็จ</h2></div>
    <section class="mx-panel"><h3>ฉายาที่สวมอยู่</h3>
      <div class="mx-curttl">${cur ? `<span class="mx-ttl t${cur.tier}" style="font-size:14px;line-height:24px;padding:0 12px">${esc(cur.title)}</span>` : '<span class="mx-dim-t">ยังไม่ได้สวมฉายา — ทำความสำเร็จแล้วกดรับรางวัลเพื่อปลดล็อก</span>'}</div>
      <small class="mx-dim-t">แสดงบนโปรไฟล์ · ตารางอันดับเรดบอส · รายชื่อเพื่อน</small>
      ${cur ? '<div class="mx-row"><button class="mx-btn alt" data-act="achUnequip">ถอดฉายา</button></div>' : ''}
      <small class="mx-dim-t">ปลดล็อกแล้ว ${got}/${ACHS.length} ฉายา · การ์ดที่เคยปลดล็อก ${achSeenCount()}/${ALL_KEYS.length} ชนิด<br>ชนะสะสม ${st.wins} · PvP สด ${st.pvpWins}/${st.pvpBattles} · รอดเรดบอส ${st.raidSurvive}</small></section>
    ${ACH_CATS.map(c => `<section class="mx-panel"><h3>${c.icon} ${c.name}</h3>${ACHS.filter(a => a.cat === c.id).map(achRowHTML).join('')}</section>`).join('')}`;
}
function raidCss() {
  const css = document.createElement('style'); css.id = 'mx-raid2-css';
  css.textContent = `#mhx .mx-rtabs{display:flex;gap:8px;margin:6px 0 10px}
#mhx .mx-rtab{flex:1;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1px solid #7a622666;background:linear-gradient(#1c2616,#10150c);color:#e8e2cf;text-align:left;cursor:pointer;min-width:0}
#mhx .mx-rtab b{font-size:22px}#mhx .mx-rtab span{display:flex;flex-direction:column;font-weight:800;font-size:13px;min-width:0}#mhx .mx-rtab small{font-weight:600;opacity:.7;font-size:10px}
#mhx .mx-rtab.on{border-color:#f0cf72;background:linear-gradient(#3a2b0a,#171006);box-shadow:0 0 12px #f0b24a44}
#mx-raidhud .rh-gauge.bad i{background:linear-gradient(90deg,#1b1f6b,#5b3fd0,#1b1f6b);animation:rhfull .6s ease-in-out infinite alternate}
.mx-dbl.mx-brn{left:auto;right:2px;color:#ffd0a0;background:#4a1608cc;border-color:#ff7a2a}
#mx-fatflash{position:fixed;inset:0;z-index:90;pointer-events:none;animation:mxfatflash 1.3s ease-out forwards}
@keyframes mxfatflash{0%{opacity:0}15%{opacity:1}100%{opacity:0}}`;
  document.head.appendChild(css);
}
function achInit() {
  const css = document.createElement('style'); css.id = 'mx-ach-css';
  css.textContent = `#mhx .mx-ttl{display:inline-block;margin-left:6px;padding:0 7px;border-radius:9px;font-size:10px;font-weight:800;line-height:16px;vertical-align:middle;border:1px solid #c9a24b88;background:#c9a24b1c;color:#f0cf72;white-space:nowrap}
#mhx .mx-ttl.t1{color:#d9b48a;border-color:#a8814f88;background:#a8814f1c}#mhx .mx-ttl.t2{color:#9fd0ff;border-color:#5a9ae088;background:#5a9ae01c}
#mhx .mx-ttl.t3{color:#ffd36a;border-color:#f0b24aaa;background:linear-gradient(90deg,#f0b24a33,#e0524a22);box-shadow:0 0 8px #f0b24a44}
#mhx .mx-pn{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.15}
#mhx .mx-ttl-top{font-style:normal;font-size:10px;color:#f0cf72;opacity:.9;white-space:nowrap;max-width:130px;overflow:hidden;text-overflow:ellipsis}
#mhx .mx-curttl{margin:6px 0}
#mhx .mx-ach{padding:9px 0;border-bottom:1px solid #7a622644}#mhx .mx-ach:last-child{border-bottom:0}
#mhx .mx-ach-top{display:flex;justify-content:space-between;align-items:center;gap:8px}
#mhx .mx-ach p{margin:3px 0;font-size:12px;opacity:.8}#mhx .mx-ach .ok{color:#8fe08f;font-weight:800;font-size:12px}#mhx .mx-ach .rw{font-size:11px;color:#f0cf72;text-align:right}`;
  document.head.appendChild(css);
}

/* =====================================================================
   DECK PRESETS — บันทึกเด็คหลายชุด 4 ช่อง (ตั้งชื่อ · บันทึกเด็คปัจจุบัน · โหลด · Auto-Build ลงช่อง · เลือกใช้ก่อนเข้าโหมดต่าง ๆ)
   S.presets = [{ name, deck:[คีย์การ์ด], at }] × 4 — เซฟในบัญชีพร้อมข้อมูลอื่น
   ===================================================================== */
const PRESET_N = 4;
const presetName = i => (S.presets[i] && S.presets[i].name) || ('เด็คชุด ' + (i + 1));
const deckSig = d => d.slice().sort().join(',');
const presetActive = () => { if (!S.deck.length) return -1; const s = deckSig(S.deck); return S.presets.findIndex(p => p.deck.length && deckSig(p.deck) === s); };
function presetInfo(i) {
  const d = S.presets[i].deck, n = d.length, v = validateDeck(d), comp = { m: 0, i: 0, f: 0 };
  d.forEach(k => { comp[CARDS[k].k]++; });
  return { n, v, comp, avg: n ? (d.reduce((a, k) => a + CARDS[k].cost, 0) / n).toFixed(1) : '0.0', cnds: v.ok ? CNDS.filter(c => cndDeckCheck(c, d).ok) : [] };
}
function presetSlotHTML(i) {
  const info = presetInfo(i), act = presetActive() === i, empty = !info.n;
  return `<div class="mx-pslot ${act ? 'on' : ''}">
    <div class="mx-ps-h"><b>${i + 1}. ${esc(presetName(i))}</b>${act ? '<em>กำลังใช้งาน</em>' : ''}<button class="mx-mini" data-act="presetRename" data-i="${i}">✏ ตั้งชื่อ</button></div>
    ${empty ? '<small>ช่องว่าง — จัดเด็คแล้วกดบันทึกลงช่องนี้ หรือใช้ Auto-Build ลงช่อง</small>'
      : `<small>🃏 ${info.n}/${CONFIG.deck.size} · ยูนิต/ไอเทม/สถานที่ ${info.comp.m}/${info.comp.i}/${info.comp.f} · Cost เฉลี่ย ${info.avg}</small>
    <small style="color:${info.v.ok ? '#8fe08f' : '#ff9d84'}">${info.v.ok ? '✔ พร้อมเข้าเล่นทุกโหมด' : '⚠ ' + esc(info.v.errs.slice(0, 2).join(' · '))}</small>
    <small>🎯 ผ่านเงื่อนไขโหมดท้าทาย: ${info.cnds.length ? info.cnds.map(c => c.icon).join(' ') : (info.v.ok ? 'ยังไม่ตรงด่านไหน' : '—')}</small>`}
    <div class="mx-row"><button class="mx-btn alt" data-act="presetSave" data-i="${i}">💾 บันทึกเด็คปัจจุบันลงช่องนี้</button>${empty ? '' : `<button class="mx-btn" data-act="presetLoad" data-i="${i}">📂 โหลดเด็คนี้ขึ้นมาแก้ไข/ใช้งาน</button>`}</div>
    <div class="mx-row"><button class="mx-btn alt" data-act="presetAuto" data-i="${i}">🎲 Auto-Build ลงช่องนี้</button>${empty ? '' : `<button class="mx-btn red" data-act="presetClear" data-i="${i}">🗑 ล้างช่อง</button>`}</div></div>`;
}
const presetsHTML = () => `<section class="mx-panel"><h3>💾 บันทึกเด็ค <small>(${PRESET_N} ช่อง)</small></h3>
  <small class="mx-dim-t">เก็บเด็คไว้สลับใช้ในแต่ละโหมด — โหลดแล้วเด็คปัจจุบันจะถูกแทนที่ · Auto-Build ลงช่องจะไม่แตะเด็คปัจจุบัน</small>
  ${Array.from({ length: PRESET_N }, (_, i) => presetSlotHTML(i)).join('')}</section>`;
function presetBarHTML(ctx, c) {                            // แถบเลือกเด็คก่อนเข้าเล่น (ctx = หน้าที่ต้องรีเฟรชหลังเปลี่ยนเด็ค · c = เควสต์ท้าทาย (ถ้ามี) เพื่อตรวจเงื่อนไข)
  if (!S.presets.some(p => p.deck.length)) return '';
  const act = presetActive();
  return `<div class="mx-pbar"><small>🃏 เลือกเด็คที่ใช้ (บันทึกไว้):</small>${S.presets.map((p, i) => {
    if (!p.deck.length) return `<button class="mx-pchip empty" disabled>${i + 1}. ว่าง</button>`;
    const ok = validateDeck(p.deck).ok && (!c || cndDeckCheck(c, p.deck).ok);
    return `<button class="mx-pchip ${act === i ? 'on' : ''} ${ok ? '' : 'bad'}" data-act="presetUse" data-i="${i}" data-ctx="${ctx}">${i + 1}. ${esc(presetName(i))}<em>${c ? (ok ? '✔' : '⚠') : p.deck.length}</em></button>`;
  }).join('')}</div>`;
}
const presetSaveRow = ctx => `<div class="mx-pbar"><small>💾 บันทึกเด็คปัจจุบันลงช่อง (เก็บเด็คที่ Auto-Build ไว้ใช้ภายหลัง):</small>${Array.from({ length: PRESET_N }, (_, i) => `<button class="mx-pchip" data-act="presetSave" data-i="${i}" data-ctx="${ctx}">ช่อง ${i + 1}</button>`).join('')}</div>`;
function presetRefresh(ctx) {                               // รีเฟรชหน้า/หน้าต่างที่เรียกใช้ หลังเปลี่ยนเด็ค
  if (!ctx) { renderView(true); return; }
  const [k, id] = ctx.split(':');
  if (k === 'cnd') openModal(cndDetailHTML(+id));
  else if (k === 'quest') openModal(questDetailHTML(+id));
  else if (k === 'diff') openModal(diffHTML());
  else if (k === 'mode') openModal(modeHTML());
  else if (k === 'need') openModal(validateDeck(S.deck).ok ? modeHTML() : needDeckHTML());
  else renderView(true);
}
function presetSave(i) {
  const p = S.presets[i]; if (!p) return;
  if (!S.deck.length) { toast('เด็คปัจจุบันว่างอยู่ — ไม่มีอะไรให้บันทึก'); return; }
  if (p.deck.length && presetActive() !== i && !confirm('บันทึกทับเด็คเดิมในช่อง ' + (i + 1) + ' ?')) return;
  p.deck = S.deck.slice(); p.at = Date.now(); save();
  toast(`บันทึกลงช่อง ${i + 1} แล้ว (${p.deck.length}/${CONFIG.deck.size}${validateDeck(p.deck).ok ? '' : ' · ยังไม่ครบ/ไม่ถูกกฎ'})`);
}
function presetApply(i) {                                   // ใส่เด็คในช่องเป็นเด็คปัจจุบัน (ตัดใบที่เกินคลัง/โควตา) → คืนจำนวนใบที่ตัดทิ้ง · -1 = ช่องว่าง
  const p = S.presets[i]; if (!p || !p.deck.length) return -1;
  const cnt = {}, out = [];
  p.deck.forEach(k => { cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] <= Math.min(S.owned[k] || 0, copyLimit(k))) out.push(k); });
  S.deck = out; save();
  return p.deck.length - out.length;
}
function presetMsg(i, dr) { return `โหลดเด็คช่อง ${i + 1} "${presetName(i)}" แล้ว${dr > 0 ? ` · ตัดการ์ดที่ไม่มีในคลัง ${dr} ใบ` : ''}${validateDeck(S.deck).ok ? '' : ' · เด็คยังไม่ครบ/ไม่ถูกกฎ'}`; }
function presetLoad(i) { const dr = presetApply(i); if (dr < 0) { toast('ช่องนี้ยังว่างอยู่'); return; } renderView(true); toast(presetMsg(i, dr)); }
function presetUse(i, ctx) { const dr = presetApply(i); if (dr < 0) return; presetRefresh(ctx); toast(presetMsg(i, dr)); }
function presetRename(i) {
  const p = S.presets[i]; if (!p) return;
  const n = prompt('ตั้งชื่อเด็คช่อง ' + (i + 1) + ' (สูงสุด 16 ตัวอักษร)', p.name || presetName(i)); if (n === null) return;
  p.name = n.trim().slice(0, 16); save(); renderView(true);
}
function presetClear(i) {
  const p = S.presets[i]; if (!p || !p.deck.length) return;
  if (!confirm('ล้างเด็คในช่อง ' + (i + 1) + ' "' + presetName(i) + '" ?')) return;
  p.deck = []; p.at = 0; save(); renderView(true); toast('ล้างช่อง ' + (i + 1) + ' แล้ว');
}
function presetAuto(i) {                                    // Auto-Build ลงช่อง: สร้างด้วยระบบเดิม แล้วเก็บลงช่อง โดยไม่เปลี่ยนเด็คปัจจุบัน
  const p = S.presets[i]; if (!p) return;
  if (p.deck.length && !confirm('Auto-Build ทับเด็คเดิมในช่อง ' + (i + 1) + ' ?')) return;
  const old = S.deck.slice(), r = autoBuild('balanced'), built = S.deck.slice(), ok = validateDeck(built).ok;
  S.deck = old;
  if (!built.length) { toast('คลังการ์ดยังไม่พอสำหรับ Auto-Build'); return; }
  p.deck = built; p.at = Date.now(); save(); renderView(true);
  toast(ok ? `Auto-Build ลงช่อง ${i + 1} แล้ว (${r.n}/${CONFIG.deck.size})` : `คลังการ์ดยังไม่พอ — ได้ ${r.n} ใบ บันทึกลงช่อง ${i + 1} แล้ว`);
}
function presetCss() {
  const css = document.createElement('style'); css.id = 'mx-preset-css';
  css.textContent = `#mhx .mx-pslot{margin:8px 0;padding:10px;border-radius:12px;border:1px solid #7a622666;background:linear-gradient(#1c2616,#10150c);display:flex;flex-direction:column;gap:4px}
#mhx .mx-pslot.on{border-color:#8fe08f;box-shadow:0 0 10px #8fe08f33}
#mhx .mx-ps-h{display:flex;align-items:center;gap:8px}#mhx .mx-ps-h b{color:#f0cf72;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mhx .mx-ps-h em{font-style:normal;font-size:10px;color:#8fe08f;border:1px solid #8fe08f88;border-radius:8px;padding:0 6px;white-space:nowrap}
#mhx .mx-pslot small{font-size:11.5px;opacity:.88}
#mhx .mx-pbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}#mhx .mx-pbar small{width:100%;opacity:.75;font-size:11px}
#mhx .mx-pchip{display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:14px;border:1px solid #7a6226aa;background:#0007;color:#e8e2cf;font-size:12px;font-weight:700;cursor:pointer;max-width:48%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#mhx .mx-pchip em{font-style:normal;font-size:10px;opacity:.75}
#mhx .mx-pchip.on{border-color:#8fe08f;color:#8fe08f;background:#12281a}#mhx .mx-pchip.bad{border-color:#d0452f88;color:#ff9d84}#mhx .mx-pchip.empty{opacity:.4}`;
  document.head.appendChild(css);
}

/* =====================================================================
   GAME FEEL — เสียงเอฟเฟกต์สังเคราะห์ (Web Audio ไม่ใช้ไฟล์เสียง) + ภาพกระแทก (Screen Shake / แฟลช / ตัวเลขดาเมจคริเด้ง)
   ใช้ AudioContext และปุ่มปิดเสียง (muted) เดียวกับตัวเกม · เล่นแบบไม่บล็อกจังหวะ: ทุกอย่างเป็น Web Audio/WAAPI สั้น ๆ ไม่ใช้ลูป/ไม่แตะ layout
   ===================================================================== */
const GF = { t: {}, reduce: false, critAt: 0, shakeUntil: 0, shakeLv: 0 };
try { GF.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
function gfCtx() {
  try {
    if (window.muted) return null;
    if (typeof window.initAudio === 'function') window.initAudio();
    const c = window.AC; if (!c) return null;
    if (c.state === 'suspended' && c.resume) c.resume().catch(() => {});
    if (!c.__gf) {                                              // สร้างครั้งเดียว: มาสเตอร์ + คอมเพรสเซอร์กันเสียงแตก + บัฟเฟอร์นอยส์ใช้ซ้ำ
      const m = c.createGain(), comp = c.createDynamicsCompressor();
      m.gain.value = .85; comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
      m.connect(comp); comp.connect(c.destination);
      const len = Math.floor(c.sampleRate * 2), nb = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      c.__gf = { out: m, noise: nb };
    }
    return c;
  } catch (e) { return null; }
}
const GF_GAP = { crit: 70, gauge: 300 };                        // ระยะห่างขั้นต่ำต่อชนิดเสียง (ms) กันซ้อนถี่เกิน
function gfSfx(kind) {
  const now = performance.now();
  if (GF.t[kind] && now - GF.t[kind] < (GF_GAP[kind] || 400)) return;
  GF.t[kind] = now;
  const c = gfCtx(); if (!c) return;
  try {
    const t0 = c.currentTime + .005, out = c.__gf.out;
    const tone = (f0, at, dur, vol, type, f1) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0 + at);
      if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + at + dur);
      g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol, t0 + at + Math.min(.012, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur);
      o.connect(g); g.connect(out); o.start(t0 + at); o.stop(t0 + at + dur + .03);
    };
    const noise = (at, dur, vol, f0, f1, type) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = c.__gf.noise; f.type = type || 'bandpass'; f.Q.value = 1;
      f.frequency.setValueAtTime(f0, t0 + at); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + at + dur);
      g.gain.setValueAtTime(vol, t0 + at); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur);
      s.connect(f); f.connect(g); g.connect(out); s.start(t0 + at, Math.random() * 1.5, dur + .03);
    };
    const sparkle = (n, at, gap, vol) => { for (let i = 0; i < n; i++) tone(1600 + Math.random() * 2800, at + i * gap, .13, vol, 'triangle', 700); };
    if (kind === 'crit') {                                       // โจมตีติดคริติคอล: เสียงฟันกระทบโลหะ + ตุบหนัก
      noise(0, .08, .55, 6000, 3000, 'highpass'); tone(2400, 0, .16, .16, 'triangle', 3600); tone(1200, 0, .1, .14, 'sawtooth', 400);
      tone(170, 0, .14, .55, 'sine', 60); tone(3200, .06, .2, .07, 'sine', 4200);
    } else if (kind === 'gauge') {                               // เกจเบรกเต็ม
      tone(1319, 0, .18, .16, 'sine'); tone(1760, .09, .28, .16, 'sine'); tone(2637, .09, .2, .06, 'triangle');
    } else if (kind === 'break') {                               // เบรกท่าบอสสำเร็จ: เกราะแตก
      noise(0, .38, .6, 2600, 300); tone(150, 0, .5, .55, 'sawtooth', 42); tone(70, 0, .55, .7, 'sine', 30);
      sparkle(6, .03, .035, .07); tone(660, .12, .35, .1, 'square', 330);
    } else if (kind === 'headbreak') {                           // เบรกส่วนหัวบอส: กะโหลกร้าว + แตก + ระฆังสำเร็จ
      noise(0, .5, .7, 3200, 200); tone(900, 0, .6, .3, 'sawtooth', 60); tone(60, .04, 1, .85, 'sine', 26);
      noise(0, .12, .5, 5000, 2500, 'highpass'); noise(.22, .18, .4, 4000, 900); noise(.38, .22, .4, 3000, 500);
      sparkle(8, .05, .045, .06); tone(392, .45, .9, .12, 'sine'); tone(523, .5, .9, .12, 'sine'); tone(784, .55, 1, .12, 'sine');
    } else if (kind === 'phase') {                               // เข้าเฟสใหม่/เปลี่ยนร่าง: เสียงต่ำไต่ขึ้น แล้วกระแทก
      tone(55, 0, 1.1, .45, 'sawtooth', 120); tone(82, 0, 1.1, .35, 'square', 170); noise(0, 1, .35, 150, 2800, 'lowpass');
      tone(70, .95, .7, .85, 'sine', 28); noise(.95, .45, .6, 2200, 200); tone(1200, .95, .35, .08, 'triangle', 300);
    } else if (kind === 'achv') {                                // ปลดล็อกความสำเร็จ/ฉายา: อาร์เปจโจ + ประกาย
      [523, 659, 784, 1047].forEach((f, i) => { tone(f, i * .11, .32, .18, 'triangle'); tone(f * 2, i * .11, .2, .05, 'sine'); });
      tone(1047, .46, .8, .14, 'sine'); tone(1319, .46, .8, .12, 'sine'); tone(1568, .46, .9, .1, 'sine');
      [2093, 2637, 3136, 2349].forEach((f, i) => tone(f, .5 + i * .07, .25, .045, 'sine'));
    } else if (kind === 'win') {                                 // ชนะ: แตรชัยชนะสั้น ๆ
      [392, 523, 659, 784].forEach((f, i) => { tone(f, i * .13, .28, .09, 'square'); tone(f / 2, i * .13, .28, .1, 'sawtooth'); });
      tone(1047, .55, 1, .1, 'square'); tone(784, .55, 1, .1, 'sawtooth'); tone(523, .55, 1, .1, 'sawtooth');
      noise(.55, .25, .18, 5000, 3000, 'highpass'); tone(130, .55, .6, .45, 'sine', 60);
    } else if (kind === 'lose') {                                // แพ้: โน้ตไหลลง + เสียงต่ำหม่น
      [330, 294, 262].forEach((f, i) => tone(f, i * .24, .3, .17, 'triangle', f * .97));
      tone(98, .74, 1.3, .28, 'sawtooth', 70); tone(65, .74, 1.3, .3, 'sine', 40); noise(.74, .9, .12, 300, 120, 'lowpass');
    }
  } catch (e) {}
}
function gfShake(level) {                                        // สั่นกระดานต่อสู้ (WAAPI คุณสมบัติ translate แยกจาก transform เดิม — ไม่ชนกับแอนิเมชันอื่น)
  if (GF.reduce) return;
  const now = performance.now();
  if (now < GF.shakeUntil && level <= GF.shakeLv) return;
  const amp = [0, 3, 6, 10][level] || 3, dur = [0, 240, 380, 560][level] || 240, n = 9, fr = [];
  GF.shakeUntil = now + dur; GF.shakeLv = level;
  for (let i = 0; i < n; i++) { const k = 1 - i / n; fr.push({ translate: ((i % 2 ? 1 : -1) * amp * k * (.6 + Math.random() * .4)).toFixed(1) + 'px ' + ((i % 3 ? -1 : 1) * amp * .6 * k * Math.random()).toFixed(1) + 'px' }); }
  fr.push({ translate: '0px 0px' });
  ['eboard', 'pboard', 'eb', 'pb', 'mx-raidhud'].forEach(id => { const el = document.getElementById(id); if (el && el.animate) try { el.animate(fr, { duration: dur, easing: 'linear' }); } catch (e) {} });
}
function gfFlash(color, ms) {                                    // แสงวาบเต็มจอ (ไม่ขวางการกด)
  if (GF.reduce) return;
  const el = document.createElement('div'), d = ms || 650;
  el.style.cssText = 'position:fixed;inset:0;z-index:89;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 50%,' + color + '66,' + color + '22 55%,transparent 80%)';
  document.body.appendChild(el);
  try { const a = el.animate([{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 0 }], { duration: d, easing: 'ease-out' }); a.onfinish = () => el.remove(); } catch (e) {}
  setTimeout(() => el.remove(), d + 300);
}
function gfBanner(html) {                                        // ป้ายแจ้งปลดล็อกกลางบน
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top,0px));translate:-50% 0;z-index:95;pointer-events:none;padding:8px 16px;border-radius:14px;border:1px solid #f0cf72;background:linear-gradient(#3a2b0a,#171006);color:#ffe9a8;font-weight:800;font-size:14px;box-shadow:0 0 18px #f0b24a88;white-space:nowrap;opacity:0';
  el.innerHTML = html; document.body.appendChild(el);
  try { const a = el.animate([{ opacity: 0, transform: 'translateY(-14px) scale(.9)' }, { opacity: 1, transform: 'translateY(0) scale(1.05)', offset: .15 }, { opacity: 1, transform: 'translateY(0) scale(1)', offset: .8 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 2400, easing: 'ease-out' }); a.onfinish = () => el.remove(); } catch (e) {}
  setTimeout(() => el.remove(), 2800);
}
function gfPhase(ph) {                                           // เข้าเฟสใหม่ของบอสเรด (Alatreon เปลี่ยนธาตุ / Fatalis เข้าเฟสเพลิง)
  const cols = RAID.kind === 'fatalis' ? ['#ff5a2a', '#ff7a1a', '#5b6bff'] : ['#ff6a2a', '#9fe3ff', '#b04cff'];
  gfSfx('phase'); gfShake(2); gfFlash(cols[ph] || '#ffffff', 800);
}
function gfEnd(res, g) {                                         // จบการต่อสู้: ชนะ/แพ้ (เรดบอส: รอดครบเทิร์น = ชนะ)
  if (!g || g._gfEnd) return; g._gfEnd = 1;
  let k = res === 'win' ? 'win' : res === 'lose' ? 'lose' : null;
  if (g._mxRaid && g.raid && res !== 'surrender') k = g.raid.completed ? 'win' : 'lose';
  if (!k) return;
  gfSfx(k);
  if (k === 'win') gfFlash('#ffd24a', 900); else gfFlash('#a02020', 900);
}
function gfInit() {
  try {
    const css = document.createElement('style'); css.id = 'mx-feel-css';
    css.textContent = 'body .fl.critdmg{font-size:34px;color:#ffd24a;text-shadow:0 0 10px #ff9a2a,0 0 22px #ff5a1a,0 2px 3px #000;z-index:70}body .fl.crit{text-shadow:0 0 10px #ff9a2a,0 0 20px #ff5a1a,0 2px 3px #000}';
    document.head.appendChild(css);
    const _fl = window.fl;                                       // ดักข้อความลอย: CRIT! → เสียง+สั่นเบา, ตัวเลขดาเมจที่ตามมา → ขยายเด้ง
    if (typeof _fl === 'function' && !_fl.__gf) {
      const w = function (o, s, txt, c) {
        try {
          const cs = typeof c === 'string' ? c : '';
          if (/\bcrit\b/.test(cs)) { GF.critAt = performance.now(); gfSfx('crit'); gfShake(1); }
          else if (GF.critAt && performance.now() - GF.critAt < 80 && /^-\d/.test(String(txt)) && /\br\b/.test(cs)) { c = cs + ' critdmg'; GF.critAt = 0; }
        } catch (e) {}
        return _fl.call(this, o, s, txt, c);
      };
      w.__gf = 1; window.fl = w;
    }
    if (window.MutationObserver) {                               // เด้งขนาดตัวอักษร (คุณสมบัติ scale แยกจาก transform ของแอนิเมชันลอยเดิม)
      new MutationObserver(ms => {
        for (const m of ms) for (const n of m.addedNodes) {
          if (n.nodeType !== 1 || !n.classList || !n.classList.contains('fl') || !n.animate) continue;
          const k = n.classList.contains('critdmg') ? 2.1 : n.classList.contains('crit') ? 1.6 : 0;
          if (k) try { n.animate([{ scale: '.5' }, { scale: String(k), offset: .3 }, { scale: String(k * .8) }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' }); } catch (e) {}
        }
      }).observe(document.body, { childList: true });
    }
  } catch (e) { console.warn('[MHUI] game feel init skipped', e); }
}

/* =====================================================================
   SANDBOX — โหมดทดลองการ์ด/เอฟเฟกต์ · แยกจากไอดีหลัก 100%
   วิธีกันกระทบบัญชี: ตอนเริ่มทดลองสลับ S ไปใช้ "สำเนาลึก" ชั่วคราว (ข้อมูลจริงเก็บไว้ใน SBX.real ไม่ถูกแตะ) · save()/ส่งคลาวด์ถูกปิดตลอดการทดลอง ·
   ข้ามรางวัล/สถิติ/ความสำเร็จ/คะแนนอันดับ/ประวัติทุกทาง · ออกแล้วทิ้งสำเนา คืน S เดิมทั้งก้อน
   ===================================================================== */
const SBX = { on: false, armed: false, real: null, clone: null, deck: [], opp: 'dummy', toSetup: false, ultBusy: false, panel: null, fab: null, tab: 'all', tabKind: 'all', tabState: 'all' };
function sbxOn() { try { return !!SBX.on; } catch (e) { return false; } }          // ใช้ได้แม้ถูกเรียกก่อนประกาศ SBX
const SBX_OPPS = [
  { id: 'dummy', card: 'apt', icon: '🎯', name: 'หุ่นซ้อม', desc: 'เป้าหมาย 3 ตัว ไม่โจมตีกลับ และฟื้น HP เต็มทุกเทิร์น เหมาะลองดาเมจ/ฮีล/AOE' },
  { id: 'mon', card: 'anj', icon: '🐗', name: 'มอนสเตอร์ทั่วไป', desc: 'คู่ซ้อม AI ระดับกลาง ใช้ดูการเล่นการ์ดและการโต้กลับ' },
  { id: 'ala', card: 'ala', icon: '🌈', name: 'Alatreon (เรดบอส)', desc: 'มังกรโบราณระดับภัยพิบัติ ใช้ธาตุทั้ง 5 และเปลี่ยนเฟสตามการต่อสู้' },
  { id: 'fat', card: 'fat', icon: '🔥', name: 'Fatalis (เรดบอส)', desc: 'มังกรดำในตำนาน บอสสายไฟที่สะสมพลังแล้วปล่อยเพลิงโจมตีทั้งสนาม' }
];
const SBX_PRESETS = {
  combo: { name: 'เด็คทดลองคอมโบ', opp: 'mon', cards: ['alt','bnh','ves','gen','iop','ggi','puk','odo','som','rlu','tet','qur','pot','mpot','dpow','apow','fb','sbb','hfr','ffr'] },
  fast: { name: 'เด็คลงบอร์ดไว', opp: 'dummy', cards: ['apt','apt','apt','jag','jag','jag','alt','alt','alt','gaj','gaj','ves','ves','bnh','bnh','gjag','gizu','kulu','pot','fb'] },
  boss: { name: 'เด็คสู้บอส', opp: 'fat', cards: ['teo','lun','vkh','kus','kir','ner','val','mal','fat','ala','gog','sha','dal','gai','mpot','xpot','apow','dpow','pot','sbb'] }
};
const SBX_GLOSSARY = {
  alt: 'แมลงตัวเล็กที่เก็บสะสมพืช · เมื่อล้มจะช่วยเพิ่ม AP',
  apt: 'สัตว์กินพืชขนาดใหญ่ มักอยู่รวมฝูง · ช่วยเสริมพลังป้องกันทีม',
  bnh: 'แมลง Neopteron ที่โจมตีด้วยสถานะอัมพาต · ลด DEF ศัตรูเมื่อเข้ามา',
  gaj: 'ปลานักล่าที่อาศัยในน้ำ · ฉวยโจมตีศัตรูที่ติดไฟฟ้า',
  gen: 'มอนสเตอร์ Bird Wyvern ขนาดเล็ก · ช่วยเพิ่มโอกาสคอมโบอัมพาต',
  jag: 'สัตว์นักล่าที่ออกล่าเป็นฝูง · ช่วยโจมตีซ้ำเมื่อเพื่อนบุก',
  ala: 'มังกรโบราณระดับภัยพิบัติ ใช้พลังธาตุทั้ง 5 และปรับธาตุตามศัตรู',
  fat: 'มังกรดำโบราณในตำนาน ใช้เพลิงรุนแรงโจมตีศัตรูทั่วสนาม'
};
function sbxThumbHTML(k) {
  const c = CARDS[k]; if (!c) return '<span class="sbx-thumb-fallback">?</span>';
  const ico = c.k === 'm' ? (EL_ICON[(c.el || [])[0]] || '🐾') : c.k === 'i' ? '🧪' : '🌍';
  if (c.art) return `<span class="sbx-thumb">${cardHTML(k)}<i class="sbx-thumb-icon">${ico}</i></span>`;
  return `<span class="sbx-thumb-fallback">${ico}</span>`;
}
function sbxShortDesc(k) {
  const c = CARDS[k]; if (!c) return '';
  if (SBX_GLOSSARY[k]) return SBX_GLOSSARY[k];
  const race = c.ty ? (RACE_NAME[c.ty] || c.ty) : (c.k === 'i' ? 'ไอเทม' : c.k === 'f' ? 'สถานที่' : 'ยูนิต');
  const element = (c.el || []).slice(0,2).map(e => EL_NAME[e] || e).join('/');
  const parts = String(c.d || '').split('·').map(x => x.trim()).filter(Boolean);
  if (/^(Common|Rare|Epic|Apex|Disaster)$/i.test(parts[0] || '')) parts.shift();
  const effect = (parts.length >= 3 ? parts.slice(2).join(' · ') : parts.slice(1).join(' · ')).replace(/^พาสซีฟ[:：]?\s*/,'').trim();
  let shortEffect = effect; if (shortEffect.length > 58) shortEffect = shortEffect.slice(0,55) + '…';
  return [race, element, shortEffect].filter(Boolean).join(' · ') || (c.k === 'm' ? 'มอนสเตอร์สำหรับจัดเด็คและทดลองเอฟเฟกต์' : c.k === 'i' ? 'ไอเทมใช้ครั้งเดียว' : 'การ์ดสถานที่เปลี่ยนกติกาสนาม');
}
function sbxDeckPreviewHTML() {
  if (!SBX.deck.length) return '<div class="sbx-deck-empty">ยังไม่มีการ์ดในเด็ค · เลือกเด็คตัวอย่างหรือเพิ่มการ์ดจากรายการด้านล่าง</div>';
  return `<div class="sbx-deck-preview">${SBX.deck.map((k,i) => `<span class="sbx-deck-chip" title="${esc(CARDS[k].n)}">${sbxThumbHTML(k)}<small>${esc(CARDS[k].n)}</small></span>`).join('')}</div>`;
}
function sbxEnter() {
  if (SBX.on) return;
  SBX.real = S; S = JSON.parse(JSON.stringify(S)); SBX.clone = S; SBX.on = true;   // ทุกการเปลี่ยนแปลงเกิดบนสำเนานี้เท่านั้น
}
function sbxExit(silent) {
  if (!SBX.on) return;
  if (S === SBX.clone) S = SBX.real;                          // คืนไอดีหลักตัวเดิมที่ไม่เคยถูกแตะ (ถ้ามีการสลับบัญชีกลางทางจะไม่ทับ)
  SBX.on = false; SBX.armed = false; SBX.real = SBX.clone = null; SBX.toSetup = false; SBX.ultBusy = false;
  RAID_ON = false;
  document.documentElement.classList.remove('mx-sbx');
  if (SBX.panel) SBX.panel.style.display = 'none'; if (SBX.fab) SBX.fab.style.display = 'none';
  const bar = document.getElementById('mx-sbxbar'); if (bar) bar.style.display = 'none';
  try { renderTop(); } catch (e) {}
  if (!silent) toast('ออกจากโหมดทดลองแล้ว — ไอดีหลักไม่มีการเปลี่ยนแปลง');
}
const sbxLeave = () => { if (sbxOn()) sbxExit(true); };      // เรียกก่อนเริ่มโหมดจริงทุกครั้ง
const sbxG = () => { const g = curG(); return g && g._mxSbx && g.p && !g.over ? g : null; };
/* ---- เด็คทดลอง ---- */
const sbxKeys = () => ALL_KEYS.filter(k => CARDS[k] && !CARDS[k].token).sort((a, b) => {
  const o = { m: 0, i: 1, f: 2 }, ca = CARDS[a], cb = CARDS[b];
  return (o[ca.k] - o[cb.k]) || (ca.cost - cb.cost) || String(ca.n).localeCompare(String(cb.n));
});
const sbxCount = k => SBX.deck.filter(x => x === k).length;
function sbxPadDeck() { let d = SBX.deck.slice(); const base = d.slice(); while (base.length && d.length < 16) d = d.concat(base); return d.slice(0, 60); }
function sbxRowHTML(k, act, extra) {
  const c = CARDS[k], lock = !(SBX.real || S).owned[k];
  const kind = c.k === 'm' ? 'ยูนิต' : c.k === 'i' ? 'ไอเทม' : 'สถานที่';
  return `<div class="sbx-row ${extra || ''}" data-k="${k}" data-kind="${c.k}" data-lock="${lock ? 1 : 0}" data-nm="${esc((c.n + ' ' + k).toLowerCase())}">${sbxThumbHTML(k)}<div class="sbx-main"><span class="n">${lock ? '🔒 ' : ''}${esc(c.n)}</span><small class="sbx-desc">${esc(sbxShortDesc(k))}</small><small class="sbx-meta">${kind} · 💎${c.cost} · ${esc(RAR_LABEL[groupOf(c)] || '')}</small></div>${act}</div>`;
}
function sbxHTML() {
  const rows = sbxKeys().map(k => sbxRowHTML(k, `<button data-act="sbxDel" data-k="${k}">−</button><b class="sbx-n" data-k="${k}">${sbxCount(k)}</b><button data-act="sbxAdd" data-k="${k}">＋</button>`, sbxCount(k) ? 'has' : '')).join('');
  return `<div id="sbx-root"><div class="mx-mh"><h3>🧪 ทดลองการ์ด / เอฟเฟกต์ <small>Sandbox</small></h3><button class="mx-x" data-act="sbxClose">✕</button></div>
    <p class="sbx-intro">โหมดนี้ใช้ทดลองการ์ดและดูเอฟเฟกต์ได้อย่างอิสระ เลือกคู่ซ้อม จัดเด็ค แล้วลองเล่นได้ทันที</p>
    <div class="sbx-note">🛡 <b>แยกขาดจากไอดีหลัก</b> — ไม่เปลี่ยนคลังการ์ด เด็คที่บันทึก เพชร เหรียญ ความสำเร็จ หรือประวัติการเล่น · ไม่มีรางวัลและไม่มีผลแพ้ชนะ</div>
    <h4 class="sbx-h">1) เลือกคู่ซ้อม / บอส</h4>
    <div class="sbx-opps">${SBX_OPPS.map(o => `<button class="sbx-opp ${SBX.opp === o.id ? 'on' : ''}" data-act="sbxOpp" data-o="${o.id}">${sbxThumbHTML(o.card)}<span class="sbx-opp-text"><b>${o.icon} ${esc(o.name)}</b><small>${esc(o.desc)}</small></span></button>`).join('')}</div>
    <h4 class="sbx-h">2) เด็คทดลอง <span id="sbx-total">${SBX.deck.length}</span> ใบ <small>(เลือกได้สูงสุด 60 ใบ · การ์ดล็อกก็ทดลองได้ · เด็คสั้นจะวนซ้ำให้อัตโนมัติ)</small></h4>
    <div class="sbx-preset-title">เด็คตัวอย่างพร้อมลอง</div><div class="sbx-presets"><button data-act="sbxPreset" data-p="combo">🔗 ทดลองคอมโบ</button><button data-act="sbxPreset" data-p="fast">⚡ ลงบอร์ดไว</button><button data-act="sbxPreset" data-p="boss">🐉 สู้บอส</button></div>
    <div class="sbx-row-actions"><button class="mx-btn alt" data-act="sbxRand">🎲 สุ่ม 20 ใบ</button><button class="mx-btn alt" data-act="sbxMine">📋 ใช้เด็คของฉัน</button><button class="mx-btn red" data-act="sbxClear">🧹 ล้าง</button></div>
    <div class="sbx-deck-label">การ์ดในเด็คทดลอง</div><div id="sbx-deck-preview">${sbxDeckPreviewHTML()}</div>
    <div class="sbx-filters"><div class="sbx-filter-group"><span class="sbx-filter-label">ชนิดการ์ด</span>${[['all', 'ทั้งหมด'], ['m', 'ยูนิต'], ['i', 'ไอเทม'], ['f', 'สถานที่']].map(f => `<button class="mx-pchip ${SBX.tabKind === f[0] ? 'on' : ''}" data-act="sbxTab" data-f="kind:${f[0]}">${f[1]}</button>`).join('')}</div><div class="sbx-filter-group"><span class="sbx-filter-label">สถานะ</span>${[['all', 'ทุกสถานะ'], ['lock', '🔒 ยังไม่ปลดล็อก'], ['sel', 'ที่เลือกไว้']].map(f => `<button class="mx-pchip ${SBX.tabState === f[0] ? 'on' : ''}" data-act="sbxTab" data-f="state:${f[0]}">${f[1]}</button>`).join('')}</div></div>
    <input id="sbx-q" class="sbx-q" type="search" placeholder="ค้นหาชื่อการ์ด…" autocomplete="off">
    <div class="sbx-list" id="sbx-list">${rows}</div>
    <div class="mx-row"><button class="mx-btn alt" data-act="sbxClose">‹ กลับ</button><button class="mx-btn" data-act="sbxStart">🧪 เริ่มทดลอง</button></div></div>`;
}
function sbxApplyFilter() {                                   // กรองรายการ (ทั้งในหน้าเลือกเด็คและแผงจั่วการ์ด) แบบไม่สร้าง DOM ใหม่
  document.querySelectorAll('.sbx-list').forEach(list => {
    const qEl = list.id === 'sbx-list' ? document.getElementById('sbx-q') : document.getElementById('sbx-q2');
    const q = ((qEl && qEl.value) || '').trim().toLowerCase();
    list.querySelectorAll('.sbx-row').forEach(r => {
      const k = r.dataset.k;
      const kind = list.id === 'sbx-list' ? SBX.tabKind : 'all', state = list.id === 'sbx-list' ? SBX.tabState : 'all';
      const ok = (kind === 'all' || r.dataset.kind === kind) && (state === 'all' || (state === 'lock' ? r.dataset.lock === '1' : state === 'sel' ? sbxCount(k) > 0 : true)) && (!q || r.dataset.nm.indexOf(q) >= 0);
      r.style.display = ok ? '' : 'none';
    });
  });
}
function sbxSetCount(k) {
  const el = document.querySelector('.sbx-n[data-k="' + k + '"]'); if (el) { el.textContent = sbxCount(k); el.closest('.sbx-row').classList.toggle('has', sbxCount(k) > 0); }
  const t = document.getElementById('sbx-total'); if (t) t.textContent = SBX.deck.length;
}
function sbxUpdateDeckPreview() { const preview = document.getElementById('sbx-deck-preview'); if (preview) preview.innerHTML = sbxDeckPreviewHTML(); }
function sbxAdd(k) { if (!CARDS[k]) return; if (SBX.deck.length >= 60) { toast('เด็คทดลองเต็ม 60 ใบ'); return; } if (sbxCount(k) >= 5) { toast('ใส่ซ้ำได้สูงสุด 5 ใบ'); return; } SBX.deck.push(k); sbxSetCount(k); sbxUpdateDeckPreview(); }
function sbxDel(k) { const i = SBX.deck.lastIndexOf(k); if (i >= 0) { SBX.deck.splice(i, 1); sbxSetCount(k); sbxUpdateDeckPreview(); } }
function sbxRefreshAll() { document.querySelectorAll('#sbx-list .sbx-row').forEach(r => sbxSetCount(r.dataset.k)); const t = document.getElementById('sbx-total'); if (t) t.textContent = SBX.deck.length; sbxUpdateDeckPreview(); sbxApplyFilter(); }
function sbxRand() {
  const ks = sbxKeys(), d = []; while (d.length < 20 && ks.length) { const k = ks[Math.floor(Math.random() * ks.length)]; if (d.filter(x => x === k).length < 2) d.push(k); }
  SBX.deck = d; sbxRefreshAll();
}
function sbxPreset(id) {
  const p = SBX_PRESETS[id]; if (!p) return;
  SBX.deck = p.cards.filter(k => CARDS[k]).slice(0,60); SBX.opp = p.opp;
  toast('เริ่มทดลองด้วย ' + p.name); sbxStart();
}
function sbxMine() { SBX.deck = (SBX.real || S).deck.filter(k => CARDS[k]).slice(0, 60); sbxRefreshAll(); toast(SBX.deck.length ? 'คัดลอกเด็คของคุณมาเป็นเด็คทดลอง (ต้นฉบับไม่ถูกแก้)' : 'เด็คของคุณยังว่างอยู่'); }
function sbxOpen() { openModal(sbxHTML()); }
function sbxStart() {
  if (!SBX.deck.length) { toast('เลือกการ์ดอย่างน้อย 1 ใบก่อน'); return; }
  sbxEnter(); SBX.armed = true; SBX.toSetup = false;
  CHAL = null; QUEST = null; CND = null; RAID_ON = SBX.opp === 'ala' || SBX.opp === 'fat';
  if (RAID_ON) RAID = SBX.opp === 'ala' ? RAID_ALA : RAID_FAT;
  closeModal(); API.hide();
  try { if (typeof window.startGame === 'function') window.startGame(); }
  catch (e) { console.error('[MHUI] startGame error', e); sbxExit(true); API.show(); }
}
/* ---- ตั้งฉากทดลองหลังเกมเริ่ม ---- */
function artCssCopy(base, key) {                              // คัดลอกสไตล์ภาพการ์ด art-<base> → art-<key>
  const id = 'mx-' + key + '-css'; if (document.getElementById(id)) return;
  let css = '';
  const hit = new RegExp('\\.art-' + base + '(?![\\w-])'), all = new RegExp('\\.art-' + base + '(?![\\w-])', 'g');
  const walk = rules => { let o = ''; for (const r of rules) {
    if (r.selectorText) { if (hit.test(r.selectorText)) o += r.cssText.replace(all, '.art-' + key); }
    else if (r.cssRules && r.cssRules.length && r.conditionText !== undefined && r.media) { const inner = walk(r.cssRules); if (inner) o += '@media ' + r.conditionText + '{' + inner + '}'; }
  } return o; };
  Array.from(document.styleSheets).forEach(sh => { try { css += walk(sh.cssRules); } catch (e) {} });
  if (css) { const st = document.createElement('style'); st.id = id; st.textContent = css; document.head.appendChild(st); } else if (CARDS[key]) CARDS[key].art = 0;
}
function sbxSetup(g) {
  if (SBX.opp === 'dummy') {
    if (!CARDS.dmy) CARDS.dmy = Object.assign({}, CARDS.apt || {}, { k: 'm', n: 'หุ่นซ้อม', cost: 1, atk: 0, hp: 99999, el: [], token: 1, d: 'หุ่นซ้อมสำหรับทดลองเอฟเฟกต์ · HP 99,999 ฟื้นเต็มทุกเทิร์น · ไม่โต้กลับ' });
    try { artCssCopy('apt', 'dmy'); } catch (e) {}
    const E = g.p[1]; E.deck = []; E.hand = []; E.b = [null, null, null, null, null];
    [1, 2, 3].forEach(i => { const d = window.mkUnit('dmy', 1); d.hp = d.mh = 99999; d.atk = 0; E.b[i] = d; });
    g._mxSbxIdle = 1;
  }
  sbxBuildPanel(g);
  document.documentElement.classList.add('mx-sbx');
  try { window.log('🧪 โหมดทดลอง — ไม่มีรางวัล ไม่นับแพ้ชนะ ไอดีหลักไม่ถูกแตะ'); } catch (e) {}
}
async function sbxIdleTurn(g) {                               // หุ่นซ้อม: ข้ามเทิร์นเงียบ ๆ แล้วฟื้นเต็ม
  busy = true;
  try { window.beginTurn(1); } catch (e) {}
  g.p[1].hand = []; g.p[1].deck = [];
  window.units(1).forEach(u => { u.hp = u.mh; });
  window.render(); await rwait(350);
  if (g.over) { busy = false; return; }
  window.endStun(1); window.beginTurn(0); busy = false; window.render();
}
function sbxEnded(g) {                                        // เกมทดลองจบ (เช่น ออกจากสนาม) → ไม่ให้รางวัล/ไม่นับผล กลับล็อบบี้
  g._mxDone = true;
  setTimeout(() => { const ov = document.getElementById('ov'); if (ov) ov.style.display = 'none'; sbxExit(); try { API.show(); } catch (e) {} }, 0);
}
/* ---- แผงเครื่องมือดูเอฟเฟกต์ระหว่างลองเล่น ---- */
function sbxBuildPanel(g) {
  if (!SBX.fab) {
    const f = document.createElement('button'); f.id = 'mx-sbxfab'; f.textContent = '🧪';
    f.onclick = () => { if (SBX.panel) SBX.panel.classList.toggle('on'); };
    document.body.appendChild(f); SBX.fab = f;
    const p = document.createElement('div'); p.id = 'mx-sbxtools'; document.body.appendChild(p); SBX.panel = p;
    p.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) sbxTool(b.dataset.t, b.dataset.k || b.dataset.v); });
    document.addEventListener('input', e => { if (e.target && (e.target.id === 'sbx-q' || e.target.id === 'sbx-q2')) sbxApplyFilter(); });
  }
  const raid = !!(g && g.raid), fat = raid && RAID.kind === 'fatalis';
  const btn = (t, txt, v) => `<button data-t="${t}"${v != null ? ` data-v="${v}"` : ''}>${txt}</button>`;
  const draw = sbxKeys().map(k => sbxRowHTML(k, `<button data-t="draw" data-k="${k}">จั่ว</button>`)).join('');
  SBX.panel.innerHTML = `<div class="sbx-ph"><b>🧪 เครื่องมือทดลอง</b><button data-t="hide">▼ ซ่อน</button></div>
    <div class="sbx-help">ปุ่มด้านล่างเป็นเครื่องมือช่วยทดสอบเฉพาะสนามนี้: <b>จั่วการ์ด</b> เพิ่มการ์ดที่เลือกเข้ามือ · <b>เติมพลังงาน</b> ตั้ง Cost/AP ให้พร้อมใช้ · <b>สลับเฟสบอส</b> ข้ามไปเฟสที่ต้องการ · <b>เริ่มรอบใหม่</b> เริ่มเกมทดลองใหม่ด้วยเด็คและคู่ซ้อมเดิม</div>
    <details open><summary>⚡ ทรัพยากร / ยูนิต</summary><small class="sbx-tool-desc">เติม Cost/AP, รีเซ็ตการโจมตี หรือฟื้น HP เพื่อทดสอบเอฟเฟกต์ต่อเนื่อง</small><div class="sbx-b">${btn('cost', '💎 เติม Cost → 10')}${btn('ap', '⚡ เติม AP → 9')}${btn('ready', '🔄 รีเซ็ตการโจมตี')}${btn('heal', '❤ ฟื้น HP ทั้งหมด')}</div></details>
    <details><summary>🃏 จั่วการ์ดที่ต้องการ</summary><small class="sbx-tool-desc">ค้นหาการ์ดแล้วกด “จั่ว” เพื่อเพิ่มเข้ามือของคุณทันที</small><input id="sbx-q2" class="sbx-q" type="search" placeholder="ค้นหาชื่อการ์ด…" autocomplete="off"><div class="sbx-list" id="sbx-list2">${draw}</div></details>
    <details><summary>🎯 สถานะของเป้าหมาย</summary><div class="sbx-b">${[['stun', '💫 สตั้น'], ['burn', '🔥 ไหม้'], ['ice', '❄ น้ำแข็ง'], ['th', '⚡ ไฟฟ้า'], ['para', '🕸 อัมพาต'], ['sl', '💤 หลับ']].map(s => btn('st', s[1], s[0])).join('')}${btn('st', '🧹 ล้างสถานะ', 'clear')}</div></details>
    ${raid ? `<details><summary>👹 บอสเรด: เฟส / ท่าไม้ตาย</summary><div class="sbx-b">${btn('phase', '1️⃣ เฟส 1', 0)}${btn('phase', '2️⃣ เฟส 2', 1)}${btn('phase', '3️⃣ เฟส 3', 2)}${btn('strike', '👹 ให้บอสโจมตี')}${btn('ult', '☄ ใช้ท่าไม้ตายตอนนี้')}${fat ? btn('head', '💥 บังคับเบรกหัว', 1) + btn('head', '🖤 ไม่เบรก (Black Flame)', 0) : btn('topple', '💥 บังคับเบรกท่า (Topple เต็ม)')}</div></details>` : ''}
    <div class="sbx-b sbx-foot">${btn('restart', '🔄 เริ่มรอบทดลองใหม่')}${btn('setup', '⚙ เปลี่ยนเด็ค/คู่ซ้อม')}${btn('exit', '🚪 ออกจากโหมดทดลอง')}</div>`;
  SBX.fab.style.display = 'block';
}
function sbxTool(t, v) {
  const g = sbxG(); if (!g) return;
  const P = g.p[0], rr = () => { try { window.render(); } catch (e) {} };
  if (t === 'hide') { SBX.panel.classList.remove('on'); return; }
  if (t === 'exit') { SBX.panel.classList.remove('on'); sbxExit(); try { API.show(); } catch (e) {} return; }
  if (t === 'setup') { SBX.panel.classList.remove('on'); SBX.toSetup = true; try { API.show(); } catch (e) {} SBX.toSetup = false; sbxOpen(); return; }
  if (t === 'restart') { SBX.panel.classList.remove('on'); sbxStart(); return; }
  if (t === 'cost') { P.cost = Math.max(P.cost, 10); rr(); toast('💎 เติม Cost เป็น 10'); }
  else if (t === 'ap') { g.ap = Math.max(g.ap, 9); rr(); toast('⚡ AP = 9'); }
  else if (t === 'ready') { window.units(0).forEach(u => { u.at = 0; u.mv = 0; u.skip = 0; u.stun = 0; }); g.noAtk = false; rr(); toast('🔄 ยูนิตทุกตัวพร้อมโจมตี/ย้ายใหม่'); }
  else if (t === 'heal') { window.units(0).concat(window.units(1)).forEach(u => { u.hp = u.mh; }); P.hp = (P.mhp || 500); if (!g.raid) g.p[1].hp = (g.p[1].mhp || 500); rr(); toast('❤ ฮีลทั้งหมดแล้ว'); }
  else if (t === 'draw') {
    if (P.hand.length >= 12) { toast('มือเต็ม (12 ใบ)'); return; }
    P.hand.push(v); try { window.fxq.push({ t: 'd' }); } catch (e) {} rr();
  }
  else if (t === 'st') {
    const us = window.units(1); if (!us.length) { toast('ไม่มีเป้าหมาย'); return; }
    let immune = 0;
    us.forEach(u => {
      if (u.__raidBoss && v !== 'clear') { immune++; return; }
      if (v === 'clear') { u.st = {}; u.stun = 0; u.skip = 0; u.vfz = 0; return; }
      if (v === 'stun') { u.stun = 1; u.skip = 1; try { window.applyFlashEffect(u); } catch (e) {} }
      else { u.st = u.st || {}; u.st[v] = 3; }
    });
    rr(); toast(immune ? 'บอสเรดไม่ติดสถานะ (ภูมิคุ้มกัน)' : v === 'clear' ? '🧹 ล้างสถานะเป้าหมายแล้ว' : 'ใส่สถานะให้เป้าหมายแล้ว');
  }
  else if (g.raid) {
    const R = g.raid, fat = RAID.kind === 'fatalis';
    if (t === 'phase') { P.tn = [1, 5, 9][+v]; raidTurnStart(g, false); rr(); toast('สลับเป็นเฟส ' + (+v + 1) + ' (เทิร์น ' + P.tn + ')'); }
    else if (t === 'strike') { if (SBX.ultBusy) return; SBX.ultBusy = true; window.busy = true; raidStrikes(g, RAID.phases[raidPhase(P.tn)]).finally(() => { SBX.ultBusy = false; window.busy = false; rr(); }); }
    else if (t === 'ult') { if (SBX.ultBusy) return; SBX.ultBusy = true; window.busy = true; const ph = raidPhase(P.tn); (fat ? raidFatUlt(g, ph) : raidEscaton(g, ph)).finally(() => { SBX.ultBusy = false; window.busy = false; rr(); }); SBX.panel.classList.remove('on'); }
    else if (t === 'head' && fat) {
      if (+v) { if (!R.headBroken) { R.headBroken = true; R.head = RAID.headBreak; R.headAt = P.tn; raidBanner('💥 HEAD BREAK!', 'ทำลายส่วนหัวสำเร็จ — เพลิงดำและท่าไม้ตายเฟสสุดท้ายอ่อนแรงลงมาก'); gfSfx('headbreak'); gfShake(3); gfFlash('#ffd24a', 750); } }
      else { R.headBroken = false; R.head = 0; raidBanner('🖤 ไม่เบรกหัว', 'ตั้งสถานะ Black Flame เต็มรูปแบบสำหรับเฟส 3'); }
      rr();
    }
    else if (t === 'topple' && !fat) { R.gauge = RAID.phases[raidPhase(P.tn)].topple; gfSfx('gauge'); rr(); toast('Topple Gauge เต็ม — ท่าไม้ตายถัดไปจะถูกเบรก'); }
  }
}
function sbxInit() {
  try {
    const dp = window.dmgPlayer;                               // ในโหมดทดลอง ฮีโร่ทั้งสองฝั่งไม่มีวันตาย (ฟื้น HP เองแล้วเล่นต่อ) → ไม่มีผลแพ้/ชนะเกิดขึ้น
    if (typeof dp === 'function' && !dp.__sbx) {
      const w = function (pi, d) {
        const g = curG();
        if (g && g._mxSbx && g.p && g.p[pi] && g.p[pi].hp - d <= 0) {
          const r = dp.call(this, pi, Math.max(0, g.p[pi].hp - 1));
          g.p[pi].hp = (g.p[pi].mhp || 500); try { window.fl(pi, -1, '♻ HP รีเซ็ต', 'g pop'); } catch (e) {}
          return r;
        }
        return dp.apply(this, arguments);
      };
      w.__sbx = 1; window.dmgPlayer = w;
    }
    const sh = API.show;                                       // กลับล็อบบี้ (ปุ่มไหนก็ตาม) = ออกจากโหมดทดลองทันที คืนไอดีหลัก
    if (!sh.__sbx) { const w = function () { if (sbxOn() && !SBX.toSetup) sbxExit(true); return sh.apply(this, arguments); }; w.__sbx = 1; API.show = w; }
    const css = document.createElement('style'); css.id = 'mx-sbx-css';
    css.textContent = `#mhx .mx-mode.sbx{border-style:dashed;border-color:#5ac8e8;background:linear-gradient(#10252c,#0b1417)}
#mhx .sbx-note{padding:8px 10px;border-radius:10px;border:1px dashed #5ac8e8aa;background:#0a1a20;color:#bfeaf5;font-size:12px;margin:6px 0}
#mhx .sbx-intro{font-size:12px;line-height:1.5;color:#e8e2cf;margin:5px 0 7px}
#mhx .sbx-h{margin:12px 0 4px;font-size:13px;color:#f0cf72}
#mhx .sbx-opps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
#mhx .sbx-opp{min-width:0;display:flex;align-items:center;gap:7px;padding:7px;border-radius:10px;border:1px solid #7a622666;background:#0007;color:#e8e2cf;text-align:left;font-size:12px;font-weight:800;cursor:pointer}
#mhx .sbx-opp-text{min-width:0;display:block}.sbx-opp-text b{display:block;font-size:12px}.sbx-opp small{display:block;font-weight:500;opacity:.75;font-size:10px;line-height:1.35;margin-top:2px}
#mhx .sbx-thumb{position:relative;display:inline-flex;flex:none;width:30px;height:43px;overflow:hidden;border:1px solid #c9a24b88;border-radius:4px;background:#182018;align-items:center;justify-content:center}
#mhx .sbx-thumb .card{width:30px!important;height:43px!important;aspect-ratio:auto!important;font-size:4px!important;pointer-events:none}
#mhx .sbx-thumb .card .n{font-size:4px!important;line-height:1.05!important}
#mhx .sbx-thumb .card .s{font-size:4px!important}
#mhx .sbx-thumb-icon{position:absolute;right:1px;top:1px;z-index:3;font-style:normal;font-size:9px;line-height:12px;width:12px;height:12px;text-align:center;border-radius:4px;background:#000b;border:1px solid #d6c18b}
#mhx .sbx-thumb-fallback{width:30px;height:43px;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid #c9a24b88;border-radius:5px;background:linear-gradient(145deg,#293b31,#10160f);font-size:19px}
#mhx .sbx-row{align-items:center}
#mhx .sbx-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
#mhx .sbx-row .n{font-weight:800}
#mhx .sbx-row .sbx-desc{white-space:normal;line-height:1.25;font-size:10.5px;opacity:.82}
#mhx .sbx-row .sbx-meta{font-size:9.5px;opacity:.6}
#mhx .sbx-preset-title,#mhx .sbx-deck-label{font-size:11px;font-weight:800;color:#bfeaf5;margin:8px 0 4px}
#mhx .sbx-presets{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#mhx .sbx-presets button{padding:8px 4px;border-radius:8px;border:1px solid #5ac8e8aa;background:#10303a;color:#e8f8ff;font-size:10.5px;font-weight:800}
#mhx .sbx-row-actions{display:flex;gap:6px;margin-top:7px}.sbx-row-actions .mx-btn{font-size:11px;padding:8px 5px}
#mhx .sbx-deck-preview{display:flex;gap:6px;overflow-x:auto;padding:4px 1px 8px;max-width:100%;-webkit-overflow-scrolling:touch}
#mhx .sbx-deck-chip{width:48px;flex:none;display:flex;flex-direction:column;align-items:center;gap:2px}
#mhx .sbx-deck-chip .sbx-thumb,#mhx .sbx-deck-chip .sbx-thumb-fallback{width:28px;height:40px}
#mhx .sbx-deck-chip .sbx-thumb .card{width:28px!important;height:40px!important}
#mhx .sbx-deck-chip small{width:100%;font-size:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center;opacity:.8}
#mhx .sbx-deck-empty{font-size:11px;opacity:.65;padding:7px;border:1px dashed #5ac8e866;border-radius:8px}
#mx-sbxtools .sbx-help{font-size:11px;line-height:1.5;color:#bfeaf5;padding:6px 8px;margin-bottom:5px;border:1px dashed #5ac8e866;border-radius:8px;background:#0a1a20}
#mx-sbxtools .sbx-tool-desc{display:block;font-size:10.5px;line-height:1.35;color:#c8c1ad;opacity:.8}
#mhx .sbx-filters{display:flex;flex-direction:column;gap:5px}
#mhx .sbx-filter-group{display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#mhx .sbx-filter-label{font-size:10px;color:#b8a77b;min-width:58px}
#mhx .mx-race-filter{align-items:center}
#mhx .mx-filter-label{font-size:11px;color:#b8a77b;flex:none}
#mhx .sbx-opp.on{border-color:#5ac8e8;background:#10303a;color:#bfeaf5}
#mhx .sbx-filters{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}
.sbx-q{width:100%;box-sizing:border-box;margin:4px 0;padding:7px 10px;border-radius:10px;border:1px solid #7a6226aa;background:#0a0f08;color:#e8e2cf;font-size:13px}
.sbx-list{max-height:40vh;overflow:auto;border:1px solid #7a622644;border-radius:10px;margin-top:4px;-webkit-overflow-scrolling:touch}
.sbx-row{display:flex;align-items:center;gap:6px;padding:5px 8px;border-bottom:1px solid #7a622622;font-size:12.5px;color:#e8e2cf}
.sbx-row .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sbx-row small{opacity:.7;white-space:nowrap;font-size:10.5px}
.sbx-row button{min-width:28px;height:28px;border-radius:8px;border:1px solid #7a6226aa;background:#0007;color:#e8e2cf;font-weight:900;cursor:pointer;padding:0 6px}
.sbx-row b{min-width:16px;text-align:center}.sbx-row.has{background:#10303a66}
#mx-sbxfab{position:fixed;left:8px;top:calc(50px + env(safe-area-inset-top,0px));z-index:75;width:38px;height:38px;border-radius:50%;border:1px solid #5ac8e8;background:#0b1e25ee;font-size:19px;display:none;cursor:pointer;box-shadow:0 0 10px #5ac8e855}
#mx-sbxtools{position:fixed;left:6px;right:6px;bottom:6px;max-height:56vh;overflow:auto;z-index:77;display:none;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));border-radius:14px;border:1px solid #5ac8e8;background:rgba(8,20,26,.95);color:#e8e2cf;font-size:13px;box-shadow:0 0 18px #000a}
#mx-sbxtools.on{display:block}
#mx-sbxtools .sbx-ph{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;color:#bfeaf5}
#mx-sbxtools summary{padding:6px 2px;font-weight:800;color:#f0cf72;cursor:pointer}
#mx-sbxtools .sbx-b{display:flex;flex-wrap:wrap;gap:6px;padding:4px 0 8px}
#mx-sbxtools button{padding:6px 10px;border-radius:10px;border:1px solid #5ac8e8aa;background:#10303a;color:#e8f8ff;font-size:12.5px;font-weight:700;cursor:pointer}
#mx-sbxtools .sbx-row button{padding:0 8px}
#mx-sbxtools .sbx-foot{border-top:1px solid #5ac8e844;padding-top:8px}
#mx-sbxbar{position:fixed;left:84px;right:84px;top:calc(6px + env(safe-area-inset-top,0px));z-index:58;pointer-events:none;text-align:center;padding:3px 8px;border-radius:10px;border:1px dashed #5ac8e8;background:rgba(8,22,28,.9);color:#bfeaf5;font-weight:800;font-size:11px;line-height:1.3}
#mx-sbxbar small{display:block;font-weight:600;font-size:10px;opacity:.85}
html.mx-sbx #mx-sur-btn{display:none!important}`;
    document.head.appendChild(css);
    setInterval(() => {
      if (!sbxOn()) return;
      const g = curG(), inBattle = !!(g && g._mxSbx && g.p && !g.over && !root.classList.contains('on'));
      const inSetup = !!document.getElementById('sbx-root');
      if (!inBattle && !inSetup) { sbxExit(true); return; }          // ออกนอกพื้นที่ทดลองด้วยทางใดก็ตาม → คืนไอดีหลักทันที
      let bar = document.getElementById('mx-sbxbar');
      if (!bar) { bar = document.createElement('div'); bar.id = 'mx-sbxbar'; bar.innerHTML = '🧪 โหมดทดลอง (Sandbox)<small>ไม่มีรางวัล · ไม่นับแพ้ชนะ · ไอดีหลักไม่ถูกแตะ</small>'; document.body.appendChild(bar); }
      bar.style.display = inBattle ? 'block' : 'none';
      if (SBX.fab) SBX.fab.style.display = inBattle ? 'block' : 'none';
      if (!inBattle && SBX.panel) SBX.panel.classList.remove('on');
    }, 500);
  } catch (e) { console.warn('[MHUI] sandbox init skipped', e); }
}

/* =====================================================================
   ELDER DRAGON RAID — เรดบอส Alatreon จ้าวแห่งธาตุ (12 เทิร์น · 3 เฟสธาตุ · วัดดาเมจรวม)
   บอสเป็นการ์ดยูนิตกลางสนามฝั่งศัตรู (HP 99,999 ตายไม่ได้) → ดาเมจที่ลดจาก HP บอส = คะแนน
   ===================================================================== */
const RAID_ALA = {
  id: 'ala', kind: 'alatreon', icon: '🌈', name: 'Alatreon', sub: 'ราชันย์แห่งธาตุ', boss: 'ala', cardKey: 'alr', lb: 'raid_scores', store: 'raid', surviveKey: 'raidSurvive',
  hp: 99999, turns: 12,
  weakMul: 1.5,        // ยูนิตธาตุแพ้ทางตีบอสแรงขึ้น ×1.5 (และสะสมเข้า Topple Gauge)
  downMul: 1.5,        // บอสล้ม (เบรกสำเร็จ): รับดาเมจ ×1.5 ตลอดเทิร์นถัดไปของผู้เล่น
  breakMul: .2,        // เบรก Escaton สำเร็จ: ดาเมจท่าไม้ตายเหลือ 20% (ลด 80%)
  blightPct: .25,      // Dragonblight: ATK -25% นาน 2 เทิร์นของผู้เล่น (ฮีลเพื่อล้างได้)
  goldPerDmg: .25, goldCap: 2500,                // เหรียญปลอบใจทุกรอบ = ดาเมจ × 0.25 (สูงสุด 2,500)
  blurb: 'จุดเด่น: เปลี่ยนธาตุแพ้ทางทุกเฟส ต้องจัดเด็คหลายธาตุ · ดัน Topple Gauge ให้เต็มเพื่อเบรกท่าไม้ตาย Escaton Judgment',
  phases: [
    { name: 'ธาตุไฟ', icon: '🔥', weak: ['w', 'i'], weakTxt: '💧 น้ำ / ❄ น้ำแข็ง', topple: 500, strikes: 2, strikeDmg: 55, blight: .35, escUnit: 160, escHero: 90, turns: '1–4' },
    { name: 'ธาตุน้ำแข็ง', icon: '❄', weak: ['f', 't'], weakTxt: '🔥 ไฟ / ⚡ สายฟ้า', topple: 500, strikes: 2, strikeDmg: 70, blight: .4, escUnit: 200, escHero: 130, turns: '5–8' },
    { name: 'ธาตุมังกรคลั่ง', icon: '🐉', weak: ['d'], weakTxt: '🐉 มังกร', topple: 300, strikes: 3, strikeDmg: 95, blight: .5, escUnit: 260, escHero: 180, turns: '9–12', enraged: true }
  ],
  tiers: [                                       // รางวัลตามระดับคะแนน (รับครั้งเดียวต่อระดับ เมื่อคะแนนถึงเกณฑ์ตอนจบรอบ)
    { id: 1, score: 500, gems: 100 },
    { id: 2, score: 1500, gems: 200, tickets: 1 },
    { id: 3, score: 3000, gems: 400, tickets: 2 },
    { id: 4, score: 5000, gems: 600, tickets: 3 },
    { id: 5, score: 8000, gems: 1000, tickets: 5 },
    { id: 6, score: 12000, gems: 1500, tickets: 8 }
  ]
};
/* Fatalis มังกรดำแห่งตำนาน — วัดพลังโจมตีดิบ (ไม่มีธาตุแพ้ทาง) + Head Break Gauge สะสมจากดาเมจรวม
   เบรกหัวสำเร็จก่อนเทิร์น headDeadline+1 → เฟส 3 (เพลิงดำ) เบามาก · ไม่ทัน → Black Flame เต็มรูปแบบ (แรงขึ้น + เผาไหม้ทุกเทิร์น) */
const RAID_FAT = {
  id: 'fat', kind: 'fatalis', icon: '🔥', name: 'Fatalis', sub: 'มังกรดำแห่งตำนาน', boss: 'fat', cardKey: 'far', lb: 'raid_scores_fat', store: 'raidFat', surviveKey: 'raidSurviveFat',
  hp: 99999, turns: 12,
  weakMul: 1, downMul: 1, breakMul: .2, blightPct: 0,
  goldPerDmg: .3, goldCap: 3000,
  headBreak: 1500, headDeadline: 8,                 // ดาเมจรวมที่ต้องทำให้ถึงภายในเทิร์น 8 (ก่อนเข้าเทิร์น 9)
  ults: { 4: 'Dragonfire Breath', 8: 'Crimson Inferno', 12: 'Black Flame Annihilation' },
  p3: {                                             // ตัวคูณของเฟส 3 ตามผลการเบรกหัว
    broken: { dmg: .55, strikes: 2, burnC: .3, burnA: .5, esc: .3, tickU: 0, tickH: 0 },
    full: { dmg: 1.3, strikes: 3, burnC: 1.4, burnA: 1.5, esc: 1, tickU: 35, tickH: 20 }
  },
  blurb: 'จุดเด่น: วัดพลังโจมตีดิบ ไม่มีธาตุแพ้ทาง ตียิ่งแรงยิ่งดี · เบรกส่วนหัวให้ทันก่อนเทิร์น 9 เพื่อลดเพลิงดำและท่าไม้ตายสุดท้าย',
  phases: [
    { name: 'เฟสปกติ', icon: '🐲', weak: [], weakTxt: 'ไม่มีธาตุแพ้ทาง — ดาเมจดิบล้วน', topple: 0, strikes: 2, strikeDmg: 60, burn: 0, burnAmt: 0, escUnit: 130, escHero: 80, turns: '1–4' },
    { name: 'เฟสเพลิงเดือด', icon: '🔥', weak: [], weakTxt: 'เพลิงเผา: ยูนิตที่โดนมีสิทธิ์ติดไฟ', topple: 0, strikes: 2, strikeDmg: 85, burn: .4, burnAmt: 30, escUnit: 190, escHero: 120, turns: '5–8' },
    { name: 'เฟสเพลิงดำ Blue Flame', icon: '🖤', weak: [], weakTxt: 'ขึ้นกับการเบรกหัว', topple: 0, strikes: 3, strikeDmg: 110, burn: .5, burnAmt: 45, escUnit: 300, escHero: 220, turns: '9–12', enraged: true }
  ],
  tiers: [
    { id: 1, score: 600, gems: 100 },
    { id: 2, score: 1800, gems: 200, tickets: 1 },
    { id: 3, score: 3500, gems: 450, tickets: 2 },
    { id: 4, score: 6000, gems: 700, tickets: 3 },
    { id: 5, score: 9500, gems: 1100, tickets: 5 },
    { id: 6, score: 14000, gems: 1700, tickets: 9 }
  ]
};
const RAIDS = { ala: RAID_ALA, fat: RAID_FAT };
let RAID = RAID_ALA;                                 // บอสที่กำลังเล่น (ตั้งใน startRaid)
const rsOf = c => S[(c || RAID).store];              // ข้อมูลเซฟของบอสนั้น (S.raid / S.raidFat)
const raidSel = () => RAIDS[UI.raidBoss] || RAID_ALA;   // บอสที่เลือกอยู่ในหน้าเรดบอส
const rwait = ms => new Promise(r => setTimeout(r, ms));
const raidPhase = t => Math.min(RAID.phases.length - 1, Math.floor((Math.max(1, t) - 1) / 4));
const raidTierTxt = t => [t.gems ? '💎' + t.gems : '', t.tickets ? '🎫' + t.tickets : '', t.gold ? '🪙' + t.gold : ''].filter(Boolean).join(' ');

/* ---- อันดับ (Firestore: raid_scores/{uid} สำหรับ Alatreon · raid_scores_fat/{uid} สำหรับ Fatalis) ---- */
const RAIDLB = {};
const lbOf = c => RAIDLB[c.id] || (RAIDLB[c.id] = { rows: null, err: '', loading: false, at: 0 });
function raidLBHTML(c) {
  const L = lbOf(c);
  if (!L.rows) return `<div class="mx-dim-t">${esc(L.err || 'ยังไม่มีข้อมูล')}</div>`;
  if (!L.rows.length) return '<div class="mx-dim-t">ยังไม่มีใครทำคะแนน — เป็นคนแรกเลย!</div>';
  const me = AUTH.user && AUTH.user.uid;
  return `<div class="mx-lb">${L.rows.map((r, i) => `<div class="mx-lbrow ${r.uid === me ? 'me' : ''}"><i class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</i>${profileAvatarHTML(r.avatar, 'mx-lbav')}<span>${esc(r.name || 'นักล่า')}${titleChipHTML(r.title)}</span><b>${fmt(r.score || 0)}</b></div>`).join('')}</div>`;
}
async function raidLoadLB(force, c) {
  c = c || raidSel(); const L = lbOf(c);
  const box = () => document.getElementById('mx-lb');
  const show = () => { if (box() && raidSel().id === c.id) box().innerHTML = raidLBHTML(c); };
  if (L.loading) return;
  if (!force && L.rows && Date.now() - L.at < 30000) { show(); return; }
  if (!AUTH.fs || !AUTH.db || !AUTH.user) { L.rows = null; L.err = AUTH.user ? 'ยังเชื่อมต่อ Firebase ไม่ได้' : 'ต้องล็อกอินเพื่อดูตารางอันดับ'; show(); return; }
  L.loading = true; if (box() && raidSel().id === c.id) box().innerHTML = '<div class="mx-dim-t">กำลังโหลดอันดับ…</div>';
  try {
    const f = AUTH.fs, snap = await f.getDocs(f.query(f.collection(AUTH.db, c.lb), f.orderBy('score', 'desc'), f.limit(20)));
    L.rows = snap.docs.map(d => d.data()); L.err = ''; L.at = Date.now();
  } catch (e) {
    L.rows = null;
    L.err = ((e && e.code) || '').includes('permission') ? 'ยังอ่านอันดับไม่ได้ — ต้องตั้งกฎ Firestore สำหรับ ' + c.lb + ' ก่อน' : authErrorText(e);
  }
  L.loading = false; show();
}
async function raidSubmit(c) {                      // ส่งคะแนนสูงสุดของบอสนั้นขึ้นอันดับ (เฉพาะเมื่อสูงกว่าที่เคยส่ง)
  if (sbxOn()) return 'skip';
  c = c || RAID; const r = rsOf(c); if (!(r.best > (r.sub || 0))) return 'skip';
  if (!AUTH.fs || !AUTH.db || !AUTH.user) return 'offline';
  try {
    await AUTH.fs.setDoc(AUTH.fs.doc(AUTH.db, c.lb, AUTH.user.uid), { uid: AUTH.user.uid, name: String(S.name || 'นักล่า').slice(0, 24), avatar: profileAvatar(S.avatar), score: r.best, turns: r.bestTurns || 0, boss: c.boss, title: achTitleId(), at: Date.now() });
    r.sub = r.best; save(); lbOf(c).at = 0; return 'ok';
  } catch (e) { return 'err'; }
}

/* ---- หน้าเมนูเรดบอส (เลือกสลับบอส) ---- */
function raidTiersHTML(c) {
  const cy = raidCyc(c), max = c.tiers[c.tiers.length - 1].score, fm = raidFeaturedId() === c.id ? (CONFIG.cycle.raidFeaturedMul || 1) : 1;
  return `<div class="mx-bar"><i style="width:${Math.min(100, cy.score / max * 100)}%"></i></div>` + c.tiers.map(t => {
    const ok = !!cy.claimed[t.id], tt = fm > 1 ? Object.assign({}, t, { gems: Math.round((t.gems || 0) * fm), tickets: Math.round((t.tickets || 0) * fm), gold: Math.round((t.gold || 0) * fm) }) : t;
    return `<div class="mx-rtier ${ok ? 'ok' : ''}"><b>${fmt(t.score)}+</b><span>${raidTierTxt(tt)}</span><em>${ok ? '✔ รับแล้ว' : 'อีก ' + fmt(Math.max(0, t.score - cy.score))}</em></div>`;
  }).join('');
}
function raidHTML() {
  const C = raidSel(), r = rsOf(C), cy = raidCyc(C), isFeat = raidFeaturedId() === C.id, v = validateDeck(S.deck), fat = C.kind === 'fatalis';
  const tabs = Object.values(RAIDS).map(b => `<button class="mx-rtab ${b.id === C.id ? 'on' : ''}" data-act="raidPick" data-b="${b.id}"><b>${b.icon}</b><span>${esc(b.name)}${raidFeaturedId() === b.id ? ' ⭐' : ''}<small>${esc(b.sub)}</small></span></button>`).join('');
  const chips = fat ? [chipHTML('👹 Elder Dragon', '#d0452f'), chipHTML('🔥 ธาตุไฟ', '#c0462f'), chipHTML('⏱ ' + C.turns + ' เทิร์น', '#4f8fd0'), chipHTML('3 เฟส · Head Break', '#a05bd0')]
    : [chipHTML('👹 Elder Dragon', '#d0452f'), chipHTML('❤ HP ' + fmt(C.hp), '#7a6226'), chipHTML('⏱ ' + C.turns + ' เทิร์น', '#4f8fd0'), chipHTML('3 เฟสธาตุ', '#a05bd0')];
  const rules = fat ? [
    `${esc(C.name)} ยืนเป็นการ์ดกลางสนามฝั่งศัตรู — แตะยูนิตของคุณแล้วแตะการ์ดบอสเพื่อโจมตี ใช้ไอเทมใส่ได้ (บอสไม่ติด <b>สตั้น</b> หรือสถานะหยุดเทิร์นทุกชนิด) · <b>ไม่มีธาตุแพ้ทาง</b> ดาเมจทุกครั้งนับเต็ม = คะแนน`,
    `<b>Head Break Gauge</b> สะสมจากดาเมจรวมทุกครั้งที่ตีบอส — ต้องเต็ม ${fmt(C.headBreak)} ภายในเทิร์น ${C.headDeadline} (ก่อนเข้าเทิร์น ${C.headDeadline + 1})`,
    `<b>เบรกหัวสำเร็จ:</b> เฟส 3 เพลิงดำอ่อนแรงมาก — โจมตีเบาลงเกือบครึ่ง · เผาไหม้น้อยลง · ไม่มีเพลิงดำต่อเนื่อง · ท่า ${C.ults[12]} เหลือ 30%`,
    `<b>เบรกไม่ทัน:</b> Fatalis เข้าสู่ <b>Black Flame เต็มรูปแบบ</b> — ตีแรงขึ้น 30% · ตีเพิ่มเป็น 3 ครั้ง · เผาไหม้บ่อยและแรงขึ้น · เพลิงดำเผายูนิตทุกตัวและตัวคุณ <b>ทุกเทิร์น</b>`,
    `การโจมตีเฟส 2–3 มีโอกาสทำให้ยูนิตติด <b>เพลิงเผา</b> เสียเลือดทุกเทิร์นนาน 2 เทิร์น — <b>ฮีลยูนิตเพื่อดับไฟ</b>`,
    `ท่าไม้ตายเทิร์น 4 / 8 / 12: <b>${C.ults[4]}</b> · <b>${C.ults[8]}</b> · <b>${C.ults[12]}</b> — ใส่ดาเมจทุกยูนิตและตัวคุณ หยุดไม่ได้`,
    `ถ้าคุณแพ้ก่อนครบ ${C.turns} เทิร์น จะนับดาเมจที่ทำได้ถึงตอนนั้นเป็นคะแนน · เทิร์นแรกสุดห้ามโจมตีตามกติกาเกม`
  ] : [
    `${esc(C.name)} ยืนเป็นการ์ดกลางสนามฝั่งศัตรู — แตะยูนิตของคุณแล้วแตะการ์ดบอสเพื่อโจมตี ใช้ไอเทมใส่ได้ (บอสไม่ติด <b>สตั้น</b> หรือสถานะหยุดเทิร์นทุกชนิด — Flash Bomb ไม่ได้ผล) · ดาเมจที่ทำได้ = คะแนน`,
    `ทุกเทิร์นหลังคุณจบเทิร์น ${esc(C.name)} จะโจมตียูนิตฝั่งคุณ (เฟสละ 2-3 ครั้ง) ถ้าไม่มียูนิตจะโจมตีตัวคุณโดยตรง`,
    `การโจมตีมีโอกาสทำให้ยูนิตติด <b>Dragonblight</b> — ATK ลด 25% นาน 2 เทิร์น <b>ฮีลยูนิตเพื่อล้างสถานะ</b>`,
    `ยูนิตธาตุแพ้ทางของเฟสนั้นตีบอสแรงขึ้น ×1.5 และดาเมจนั้นสะสมใน <b>Topple Gauge</b>`,
    `ทุก 4 เทิร์น (4/8/12) บอสร่าย <b>Escaton Judgment</b> แทนการโจมตีปกติ ใส่ดาเมจทุกยูนิตและตัวคุณ`,
    `ถ้า Topple Gauge เต็มก่อนท่าถูกร่าย = <b>เบรกสำเร็จ</b> ดาเมจท่าไม้ตายลดลง 80% และบอสล้ม รับดาเมจ ×1.5 ตลอดเทิร์นถัดไป`,
    `ถ้าคุณแพ้ก่อนครบ ${C.turns} เทิร์น จะนับดาเมจที่ทำได้ถึงตอนนั้นเป็นคะแนน · เทิร์นแรกสุดห้ามโจมตีตามกติกาเกม`
  ];
  const phases = C.phases.map((p, i) => `<div class="mx-rph"><b>${p.icon} เทิร์น ${p.turns}</b><span>${esc(p.name)}${p.enraged ? (fat ? ' · แรงสุด' : ' · บอสโจมตีแรงขึ้น') : ''}</span><em>${fat ? esc(p.weakTxt) : 'แพ้ทาง ' + p.weakTxt}</em><small>${fat ? `⚠ ${esc(C.ults[(i + 1) * 4])} เทิร์น ${(i + 1) * 4}${i === 0 ? ` · Head Break ${fmt(C.headBreak)} ก่อนเทิร์น ${C.headDeadline + 1}` : i === 2 ? ' · ลดลงมากถ้าเบรกหัวทัน' : ''}` : `⚠ Escaton Judgment เทิร์น ${(i + 1) * 4} · เกจเบรก ${fmt(p.topple)}`}</small></div>`).join('');
  return `<div class="mx-page-h"><h2>🐉 เรดบอส <small>Elder Dragon Raid</small></h2><button class="mx-link" data-act="nav" data-p="lobby">‹ ล็อบบี้</button></div>
    <div class="mx-rtabs">${tabs}</div>
    <section class="mx-panel mx-raidbox">
      <div class="mx-raidtop"><div class="mx-show-card">${cardHTML(C.boss)}</div>
        <div class="mx-raidinfo"><h3>${esc(C.name)} <small>${esc(C.sub)}</small></h3>
          <div class="mx-chips">${chips.join('')}</div>
          <p class="mx-desc">เอาชีวิตรอดให้ครบ ${C.turns} เทิร์นและทำดาเมจรวมให้ได้มากที่สุด — คะแนน = ดาเมจที่ทำใส่บอส · <b>คะแนนจากทุกครั้งที่เล่นในรอบ 12 ชม. ทบสะสมกันต่อเนื่อง</b></p>
          <p class="mx-desc" style="color:#f0cf72">${esc(C.blurb)}</p></div></div>
      ${presetBarHTML('raid')}
      <div class="mx-battle-wrap"><button class="mx-battle ${v.ok ? '' : 'locked'}" data-act="raidStart"><span>⚔</span> เข้าสู่การล่า ${esc(C.name)}</button>
        <div class="mx-deckline ${v.ok ? 'ok' : 'warn'}">${v.ok ? `✔ เด็คพร้อม (${S.deck.length}/${CONFIG.deck.size})` : `⚠ ต้องจัดเด็คให้ครบ ${CONFIG.deck.size} ใบและถูกกฎก่อน`}<button class="mx-link" data-act="nav" data-p="deck">จัดเด็ค ›</button></div></div>
    </section>
    <section class="mx-panel"><h3>📚 คะแนนสะสมรอบนี้ — ${esc(C.name)}${isFeat ? ' <span class="mx-star">⭐ บอสเด่นประจำรอบ</span>' : ''}</h3>
      <div class="mx-hs"><b>${fmt(Math.round(cy.score))}</b><small>เล่นแล้ว ${cy.runs} ครั้งในรอบนี้ · คะแนนทุกครั้งทบกันต่อเนื่อง${isFeat ? ' · รางวัลตามระดับ ×' + CONFIG.cycle.raidFeaturedMul : ''}</small></div>
      ${cdHTML('คะแนนสะสม/รางวัล/บอสเด่นรีเซ็ตใน')}
    </section>
    <section class="mx-panel"><h3>🏅 สถิติสะสมสูงสุดของคุณ — ${esc(C.name)}</h3>
      <div class="mx-hs"><b>${fmt(r.best)}</b><small>${r.single ? 'ตาเดียวสูงสุด ' + fmt(r.single) + ' · ' : ''}Personal High Score (คะแนนสะสมรอบสูงสุด)${r.best ? ` · รอดถึงเทิร์น ${r.bestTurns}/${C.turns}` : ''} · เล่นแล้ว ${r.runs} รอบ${r.last ? ` · รอบล่าสุด ${fmt(r.last)}` : ''}</small></div>
      <h3 style="margin-top:12px">🎁 รางวัลตามระดับคะแนนสะสม <small>(รับได้ใหม่ทุก 12 ชม.)</small></h3>${raidTiersHTML(C)}
    </section>
    <section class="mx-panel"><h3>📜 กติกาการล่า ${esc(C.name)}</h3>
      <div class="mx-rphases">${phases}</div>
      <ul class="mx-ul">${rules.map(x => `<li>${x}</li>`).join('')}</ul></section>
    <section class="mx-panel"><h3>🏆 ${esc(C.name)} Leaderboard</h3><div id="mx-lb"><div class="mx-dim-t">กำลังโหลดอันดับ…</div></div>
      <div class="mx-row"><button class="mx-btn alt" data-act="raidLB">🔄 รีเฟรชอันดับ</button></div></section>`;
}
function startRaid() {
  if (!validateDeck(S.deck).ok) { openModal(needDeckHTML()); return; }
  sbxLeave(); RAID = raidSel();                      // บอสที่เลือกในหน้าเรดบอส
  CHAL = null; QUEST = null; RAID_ON = true; CND = null; closeModal(); API.hide();
  try { if (typeof window.startGame === 'function') window.startGame(); }
  catch (e) { console.error('[MHUI] startGame error', e); RAID_ON = false; API.show(); }
}

/* ---- ฉากต่อสู้ ---- */
/* บอสเป็น "ยูนิต" จริงกลางสนามฝั่งศัตรู (ช่อง 3 จาก 5) → ตีด้วยยูนิต/ใช้ Flash Bomb/ระเบิดใส่ได้เหมือนยูนิตทั่วไป
   ใช้คีย์การ์ด 'alr' (สำเนา Alatreon ที่ไม่มีพาสซีฟต้านธาตุของการ์ดจริง) เพื่อให้จุดอ่อนของเรดทำงานตามกติกาเรด */
function raidMakeCard() {
  const key = RAID.cardKey, base = CARDS[RAID.boss] || {};
  if (!CARDS[key]) {
    CARDS[key] = Object.assign({}, base, { k: 'm', ty: 'ED', n: RAID.name, r: 'disaster', cost: 10, atk: RAID.phases[0].strikeDmg, hp: RAID.hp, el: [], token: 1, raidBoss: 1,
      d: RAID.kind === 'fatalis'
        ? 'Raid Boss · มังกรดำแห่งตำนาน · HP 99,999 (ตายไม่ได้ — คะแนน = ดาเมจที่ทำได้) · ไม่มีธาตุแพ้ทาง ดาเมจดิบล้วน · เบรกส่วนหัวก่อนเทิร์น 9 เพื่อลดเพลิงดำและท่าไม้ตายสุดท้าย · ไม่ติดสตั้น/สถานะหยุดเทิร์นทุกชนิด'
        : 'Raid Boss · จ้าวแห่งธาตุ · HP 99,999 (ตายไม่ได้ — คะแนน = ดาเมจที่ทำได้) · ตีด้วยยูนิตหรือใช้ไอเทมใส่ได้ · ยูนิตธาตุแพ้ทางตีแรง ×1.5 และเติม Topple Gauge · ไม่ติดสตั้น/สถานะหยุดเทิร์นทุกชนิด (ท่า Escaton Judgment หยุดไม่ได้ ต้องเบรกด้วยเกจ)' });
    ['alaElements', 'fatTurns', 'fatDmg'].forEach(k => { delete CARDS[key][k]; });   // ตัดพาสซีฟของการ์ดจริงออก
  }
  const cssId = 'mx-' + key + '-css';
  if (document.getElementById(cssId)) return;
  let css = '';                                                // คัดลอกสไตล์ภาพการ์ด art-<บอสจริง> → art-<คีย์เรด>
  const hit = new RegExp('\\.art-' + RAID.boss + '(?![\\w-])'), all = new RegExp('\\.art-' + RAID.boss + '(?![\\w-])', 'g');
  const walk = rules => { let o = ''; for (const r of rules) {
    if (r.selectorText) { if (hit.test(r.selectorText)) o += r.cssText.replace(all, '.art-' + key); }
    else if (r.cssRules && r.cssRules.length && r.conditionText !== undefined && r.media) { const inner = walk(r.cssRules); if (inner) o += '@media ' + r.conditionText + '{' + inner + '}'; }
  } return o; };
  Array.from(document.styleSheets).forEach(sh => { try { css += walk(sh.cssRules); } catch (e) {} });
  if (css) { const st = document.createElement('style'); st.id = cssId; st.textContent = css; document.head.appendChild(st); }
  else CARDS[key].art = 0;                                     // ไม่พบภาพ → ใช้การ์ดแบบข้อความแทน
}
/* บอสเรด: ภูมิคุ้มกันสตั้นและสถานะหยุดเทิร์นทุกชนิด (stun / skip / แช่แข็งยูนิต / อัมพาต / หลับ)
   ล็อกที่ตัวยูนิตเลย → ไม่ว่าสกิล/ไอเทมใดพยายามใส่สถานะ ค่าจะไม่ถูกเก็บ */
const RAID_NOSTOP = ['ice', 'para', 'sl'];
function raidGuardBoss(B) {
  if (!B || B.__raidGuard) return;
  B.__raidGuard = 1;
  ['stun', 'skip', 'vfz'].forEach(k => {
    try { Object.defineProperty(B, k, { get: () => 0, set: () => {}, enumerable: true, configurable: true }); } catch (e) {}
  });
  const mk = o => new Proxy(o, { set(t, k, v) { if (RAID_NOSTOP.indexOf(k) >= 0) return true; t[k] = v; return true; } });
  let raw = (B.st && typeof B.st === 'object') ? B.st : {};
  RAID_NOSTOP.forEach(k => { delete raw[k]; });
  let prox = mk(raw);
  try { Object.defineProperty(B, 'st', { get: () => prox, set: v => { raw = (v && typeof v === 'object') ? v : {}; RAID_NOSTOP.forEach(k => { delete raw[k]; }); prox = mk(raw); }, enumerable: true, configurable: true }); } catch (e) {}
}
function raidBossUnit(g) { return g && g.p && g.p[1].b.find(u => u && u.__raidBoss) || null; }
function raidScore(g) {                                       // คะแนน = HP ที่บอสเสียไปทั้งหมด (+ดาเมจตรงเข้าตัวผู้เล่นศัตรูจากท่าพิเศษ)
  const B = raidBossUnit(g), bl = B ? Math.max(0, RAID.hp - Math.max(1, B.hp)) : (g.raid ? g.raid.total : 0);
  return bl + Math.max(0, RAID.hp - Math.max(1, g.p[1].hp));
}
function raidSetup(g) {
  const E = g.p[1];
  raidMakeCard();
  E.hp = RAID.hp; E.deck = []; E.hand = [];                  // ผู้เล่นศัตรูไม่มีการ์ดบนมือ/เด็ค
  const B = window.mkUnit(RAID.cardKey, 1); B.hp = B.mh = RAID.hp; B.atk = RAID.phases[0].strikeDmg; B.__raidBoss = 1; raidGuardBoss(B);
  E.b = [null, null, B, null, null];                         // บอสยืนกลางสนาม
  g.raid = { total: 0, gauge: 0, phase: 0, down: false, topples: 0, blights: 0, completed: false, phaseDmg: [0, 0, 0], head: 0, headBroken: false, headAt: 0, burns: 0 };
  clearQuestBanner();
  try { if (typeof window.log === 'function') window.log(`${RAID.icon} เรดบอส ${RAID.name} — เอาชีวิตรอด ${RAID.turns} เทิร์น!`); } catch (e) {}
  raidTurnStart(g, true);
}
function raidBanner(title, sub) {
  const old = document.getElementById('mx-raidbn'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'mx-raidbn';
  el.innerHTML = `<b>${title}</b><span>${sub}</span>`;
  el.onclick = () => el.remove();
  document.body.appendChild(el);
  setTimeout(() => { if (el.parentNode) { el.classList.add('out'); setTimeout(() => el.remove(), 600); } }, 3200);
}
function raidTurnStart(g, first) {                          // เรียกตอนเริ่มเทิร์นผู้เล่นทุกครั้ง
  const R = g.raid, T = g.p[0].tn, ph = raidPhase(T), P = RAID.phases[ph];
  if (ph !== R.phase) { if (!first) gfPhase(ph); R.phase = ph; R.gauge = 0; }   // เปลี่ยนเฟส → เกจเบรกรีเซ็ต + เสียง/แฟลช/สั่น
  if (RAID.kind === 'fatalis') {
    const dl = RAID.headDeadline, B = raidBossUnit(g); if (B) B.atk = fatMods(g, ph).dmg;
    if (T === dl + 1) raidBanner(R.headBroken ? '🛡 เพลิงดำอ่อนแรง' : '🖤 BLACK FLAME เต็มรูปแบบ!', R.headBroken ? 'เบรกส่วนหัวสำเร็จ — เฟสสุดท้ายเบาลงมาก' : 'เบรกหัวไม่ทัน — Fatalis โจมตีแรงขึ้นและเผาไหม้ทุกเทิร์น');
    else if (T % 4 === 0) raidBanner('⚠ ' + RAID.ults[T], 'Fatalis จะร่ายท่าไม้ตายหลังจบเทิร์นนี้ — หยุดไม่ได้ เตรียมรับมือ!');
    else if (first || (T - 1) % 4 === 0) raidBanner(`${P.icon} เฟส ${ph + 1}: ${P.name}`, ph === 0 ? `ทำดาเมจสะสมให้ถึง ${fmt(RAID.headBreak)} เพื่อเบรกหัวก่อนเทิร์น ${dl + 1}!` : ph === 1 ? 'ยูนิตที่โดนมีสิทธิ์ติดเพลิงเผา — ฮีลเพื่อดับไฟ · ยังเบรกหัวได้ถึงเทิร์น ' + dl : 'เฟสสุดท้าย');
    return;
  }
  { const B = raidBossUnit(g); if (B) B.atk = P.strikeDmg; }
  if (T % 4 === 0) raidBanner('⚠ Escaton Judgment!', 'บอสจะร่ายท่าไม้ตายหลังจบเทิร์นนี้ — ดันเกจ Topple ให้เต็มเพื่อเบรก!');
  else if (first || (T - 1) % 4 === 0) raidBanner(`${P.icon} เฟส ${ph + 1}: ${P.name}`, `จุดอ่อน: ${P.weakTxt}${P.enraged ? ' · บอสโจมตีแรงขึ้น!' : ''}`);
}
function raidWeak(u, ph) {
  const c = u && CARDS[u.key]; if (!c) return false;
  return elsOf(c).some(e => RAID.phases[ph].weak.indexOf(e) >= 0);
}
function raidBossHit(g, t, d, src, raw, fn, self) {         // ดาเมจที่เข้าตัวบอส: Alatreon = จุดอ่อน ×1.5/บอสล้ม ×1.5/Topple Gauge · Fatalis = ดาเมจดิบ + Head Break Gauge
  const R = g.raid, T = g.p[0].tn, ph = raidPhase(T), P = RAID.phases[ph], fat = RAID.kind === 'fatalis';
  const at = src || g._raidAtk, weak = !fat && !!(at && at.o === 0 && g.cur === 0 && raidWeak(at, ph));
  const mul = (weak ? RAID.weakMul : 1) * (R.down ? RAID.downMul : 1);
  let dd = Math.max(1, Math.round(d * mul)); dd = Math.min(dd, Math.max(0, t.hp - 1));
  if (dd <= 0) return;
  const hp0 = t.hp, r = fn.call(self, t, dd, src, raw);
  if (t.hp < 1) t.hp = 1;                                      // บอสตายไม่ได้
  const dealt = Math.max(0, hp0 - t.hp);
  R.total += dealt; R.phaseDmg[ph] += dealt;
  if (weak) R.gauge = Math.min(P.topple, R.gauge + dealt);
  if (weak && R.gauge >= P.topple && !R['gf' + ph]) { R['gf' + ph] = 1; gfSfx('gauge'); }   // เกจเบรกเต็ม
  if (fat && dealt > 0 && !R.headBroken && T <= RAID.headDeadline) {   // Head Break Gauge: สะสมจากดาเมจรวมทั้งหมดจนถึงเทิร์นเส้นตาย
    R.head = Math.min(RAID.headBreak, R.head + dealt);
    if (R.head >= RAID.headBreak) {
      R.headBroken = true; R.headAt = T;
      raidBanner('💥 HEAD BREAK!', 'ทำลายส่วนหัวสำเร็จ — เพลิงดำและท่าไม้ตายเฟสสุดท้ายอ่อนแรงลงมาก');
      try { window.log('💥 เบรกส่วนหัว Fatalis สำเร็จที่เทิร์น ' + T); } catch (e) {}
      raidBoom(t); gfSfx('headbreak'); gfShake(3); gfFlash('#ffd24a', 750);
    }
  }
  if (mul !== 1 && dealt > 0) { try { window.fl(1, window.slotOf(t), (R.down ? '💥' : '') + (weak ? 'WEAK ' : '') + '×' + mul.toFixed(mul % 1 ? 2 : 0), 'y pop'); } catch (e) {} }
  return r;
}
function raidBoom(t) {
  try {
    const de = document.querySelector('.slot[data-o="' + t.o + '"][data-s="' + window.slotOf(t) + '"]');
    if (de) { const r = de.getBoundingClientRect(); window.fxq.push({ t: 'boom', o: t.o, rect: { left: r.left, top: r.top, width: r.width, height: r.height } }); }
  } catch (e) {}
}
function raidBlight(g, t) {                                 // Dragonblight: ลด ATK ชั่วคราว
  const fl = (txt, c) => { try { window.fl(t.o, window.slotOf(t), txt, c); } catch (e) {} };
  if (t.__dbl) { t.__dbl.t = 2; return; }
  const amt = Math.max(1, Math.round(t.atk * RAID.blightPct));
  t.atk -= amt; t.__dbl = { t: 2, amt }; g.raid.blights++;
  fl('🐉 Dragonblight -' + amt + ' ATK', 'p pop');
}
function raidCleanse(u, why) {                              // ฮีล/หมดเวลา → ล้าง Dragonblight (Alatreon) และดับเพลิงเผา (Fatalis)
  if (!u) return;
  if (u.__dbl) {
    u.atk += u.__dbl.amt; delete u.__dbl;
    try { window.fl(u.o, window.slotOf(u), why || 'ล้าง Dragonblight', 'g pop'); } catch (e) {}
  }
  if (u.__burn) {
    delete u.__burn;
    try { window.fl(u.o, window.slotOf(u), 'ดับเพลิงเผา', 'g pop'); } catch (e) {}
  }
}
function raidBurn(g, t, amt) {                              // เพลิงเผา (Fatalis): เสียเลือดทุกเทิร์นของบอส นาน 2 เทิร์น · ฮีลเพื่อดับ
  if (t.__burn) { t.__burn.t = 2; t.__burn.amt = Math.max(t.__burn.amt, amt); return; }
  t.__burn = { t: 2, amt }; g.raid.burns++;
  try { window.fl(t.o, window.slotOf(t), '🔥 เพลิงเผา -' + amt + '/เทิร์น', 'or pop'); } catch (e) {}
}
function fatMods(g, ph) {                                   // ค่าโจมตีของ Fatalis ในเฟสนั้น (เฟส 3 ขึ้นกับผลเบรกหัว)
  const R = g.raid, P = RAID.phases[ph];
  if (ph < 2) return { dmg: P.strikeDmg, strikes: P.strikes, burn: P.burn, burnAmt: P.burnAmt, esc: 1, tickU: 0, tickH: 0, black: false };
  const m = R.headBroken ? RAID.p3.broken : RAID.p3.full;
  return { dmg: Math.round(P.strikeDmg * m.dmg), strikes: m.strikes, burn: Math.min(1, P.burn * m.burnC), burnAmt: Math.round(P.burnAmt * m.burnA), esc: m.esc, tickU: m.tickU, tickH: m.tickH, black: !R.headBroken };
}
async function raidStrikes(g, P) {
  const B = raidBossUnit(g), bs = B ? window.slotOf(B) : 2, fat = RAID.kind === 'fatalis';
  if (B) raidGuardBoss(B);                                    // บอสไม่ติดสตั้น/สถานะหยุดเทิร์น — โจมตีทุกเทิร์นเสมอ
  const m = fat ? fatMods(g, raidPhase(g.p[0].tn)) : null, n = fat ? m.strikes : P.strikes, dmg = fat ? m.dmg : P.strikeDmg;
  for (let i = 0; i < n && !g.over; i++) {
    const us = window.units(0);
    if (!us.length) {
      try { window.fxq.push({ t: 'b', o: 1, s: bs, dx: 0 }); } catch (e) {}
      try { window.log(RAID.name + ' โจมตีผู้เล่นโดยตรง (' + dmg + ')'); } catch (e) {}
      window.dmgPlayer(0, dmg);
    } else {
      const t = us[Math.floor(Math.random() * us.length)];
      try { window.log(RAID.name + ' โจมตี ' + CARDS[t.key].n); window.fxq.push({ t: 'b', o: 1, s: bs, dx: window.slotOf(t) - bs }); } catch (e) {}
      raidBoom(t); window.dmgUnit(t, dmg, null, false);
      if (window.alive(t)) {
        if (fat) { if (m.burn > 0 && Math.random() < m.burn) raidBurn(g, t, m.burnAmt); }
        else if (Math.random() < P.blight) raidBlight(g, t);
      }
    }
    window.render(); await rwait(700);
    while (typeof TGX_LOCK !== 'undefined' && TGX_LOCK > 0 && !g.over) await rwait(100);
  }
}
async function raidFatBurn(g, ph) {                         // ต้นเทิร์นบอส: เพลิงเผาที่ติดอยู่ + เพลิงดำต่อเนื่อง (เฟส 3 ที่เบรกหัวไม่ทัน)
  const m = fatMods(g, ph); let any = false;
  for (const u of window.units(0).slice()) {
    if (g.over) return;
    if (!window.alive(u) || !u.__burn) continue;
    any = true;
    try { window.log('🔥 ' + CARDS[u.key].n + ' ถูกเพลิงเผา -' + u.__burn.amt); } catch (e) {}
    raidBoom(u); window.dmgUnit(u, u.__burn.amt, null, false);
    if (window.alive(u) && u.__burn && --u.__burn.t <= 0) delete u.__burn;
  }
  if (!g.over && m.black && (m.tickU || m.tickH)) {
    any = true;
    try { window.log('🖤 Black Flame เผาไหม้ยูนิตทุกตัวและตัวคุณ'); } catch (e) {}
    window.units(0).slice().forEach(u => { if (window.alive(u)) { raidBoom(u); window.dmgUnit(u, m.tickU, null, false); } });
    if (!g.over) window.dmgPlayer(0, m.tickH);
  }
  if (any) { window.render(); await rwait(700); while (typeof TGX_LOCK !== 'undefined' && TGX_LOCK > 0 && !g.over) await rwait(100); }
}
function raidFlash(blue) {                                  // แฟลชเปลวไฟเต็มจอ (Fatalis ท่าไม้ตาย)
  const el = document.createElement('div'); el.id = 'mx-fatflash';
  el.style.background = blue ? 'radial-gradient(circle at 50% 55%,#6a7bff88,#1a1f6bcc 55%,#000000e6)' : 'radial-gradient(circle at 50% 55%,#ffb04a88,#c0300acc 55%,#200000e6)';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1400);
}
async function raidFatUlt(g, ph) {                          // ท่าไม้ตายของ Fatalis (เทิร์น 4/8/12) — หยุดไม่ได้ · เฟส 3 ลดมากถ้าเบรกหัวทัน
  const T = g.p[0].tn, P = RAID.phases[ph], m = fatMods(g, ph), nm = RAID.ults[T] || 'Dragonfire';
  const du = Math.round(P.escUnit * m.esc), dh = Math.round(P.escHero * m.esc), soft = ph === 2 && m.esc < 1;
  raidBanner('🔥 ' + nm.toUpperCase(), soft ? '🛡 อ่อนแรงจากการเบรกหัว — ดาเมจลดลงมาก' : ph === 2 ? '🖤 เพลิงดำเต็มกำลัง!' : 'Fatalis พ่นเพลิงใส่ทุกตัว!');
  try { window.log('Fatalis ร่าย ' + nm + (soft ? ' — อ่อนแรง (เบรกหัวสำเร็จ)' : '')); } catch (e) {}
  const B = raidBossUnit(g);
  if (B && typeof window.fatalisBlast === 'function') {
    /* เอฟเฟคพ่นไฟ + เสียงชุดเดียวกับพาสซีฟ Fatalis ของเกม (fatalisBlast ใน game.js) — ดาเมจเข้ายูนิตทุกตัวและตัวคุณตอนลำไฟถึงเป้า */
    window.fatalisBlast(B, { du, dh, src: null, log: 'Fatalis: ' + nm + ' — พ่นเพลิงใส่ศัตรูทั้งหมด! ยูนิต -' + du + ' · ตัวคุณ -' + dh });
    await rwait(150);
  } else {                                                    // สำรอง: ถ้าไม่พบ fatalisBlast ใช้แบบเดิม
    raidFlash(ph === 2);
    document.body.classList.add('mx-shake'); await rwait(1300); document.body.classList.remove('mx-shake');
    window.units(0).slice().forEach(u => { if (window.alive(u)) { raidBoom(u); window.dmgUnit(u, du, null, false); } });
    if (!g.over) window.dmgPlayer(0, dh);
  }
  window.render();
  while (typeof TGX_LOCK !== 'undefined' && TGX_LOCK > 0 && !g.over) await rwait(100);
}
async function raidEscaton(g, ph) {
  const R = g.raid, P = RAID.phases[ph], broke = R.gauge >= P.topple, k = broke ? RAID.breakMul : 1;
  const du = Math.round(P.escUnit * k), dh = Math.round(P.escHero * k);
  const B = raidBossUnit(g);
  raidBanner('⚠ ESCATON JUDGMENT', broke ? '💥 BREAK! เบรกท่าสำเร็จ — ดาเมจลด 80%' : 'ท่าไม้ตายของ Alatreon!');
  if (broke) { gfSfx('break'); gfShake(2); gfFlash('#9fe3ff', 600); }
  try { window.log('Alatreon ร่าย Escaton Judgment' + (broke ? ' — ถูกเบรก!' : '')); } catch (e) {}
  const apply = () => { if (broke) { R.down = true; R.topples++; } window.dmgPlayer(0, dh); };
  if (B && typeof window.alaBurst === 'function') {
    /* เอฟเฟค + เสียงชุดเดียวกับพาสซีฟระเบิดครบ 5 ธาตุของ Alatreon (alaBurst ใน game.js) */
    window.alaBurst(B, null, du, { src: null, label: '🌈 ESCATON JUDGMENT!', after: apply });
    await rwait(150);
  } else {                                                    // สำรอง: ถ้าไม่พบ alaBurst ใช้แบบเดิม
    document.body.classList.add('mx-shake'); await rwait(1300); document.body.classList.remove('mx-shake');
    window.units(0).slice().forEach(u => { if (window.alive(u)) { raidBoom(u); window.dmgUnit(u, du, null, false); } });
    apply();
  }
  window.render();
  while (typeof TGX_LOCK !== 'undefined' && TGX_LOCK > 0 && !g.over) await rwait(100);
}
async function raidBossTurn(g) {                            // แทน aiTurn ของเกมเมื่ออยู่ในโหมดเรด
  const R = g.raid, T = g.p[0].tn, ph = raidPhase(T), P = RAID.phases[ph], fat = RAID.kind === 'fatalis';
  busy = true;
  try { window.beginTurn(1); } catch (e) {}
  g.p[1].hand = []; g.p[1].deck = [];
  R.down = false;                                           // บอสลุกขึ้นแล้ว
  window.units(0).forEach(u => { if (u.__dbl && --u.__dbl.t <= 0) raidCleanse(u, 'Dragonblight หมดเวลา'); });
  window.render(); await rwait(500);
  if (fat) { await raidFatBurn(g, ph); if (g.over) { busy = false; return; } }
  if (T % 4 === 0) await (fat ? raidFatUlt(g, ph) : raidEscaton(g, ph)); else await raidStrikes(g, P);
  if (g.over) { busy = false; return; }                     // ผู้เล่นแพ้ (dmgPlayer จบเกมให้เอง)
  if (T >= RAID.turns && !g._mxSbx) {                       // ครบ 12 เทิร์น (โหมดทดลองเล่นต่อไม่จำกัด)
    R.completed = true; g.over = true;
    const t = document.getElementById('ovt'); if (t) t.textContent = 'ครบ ' + RAID.turns + ' เทิร์น! ' + RAID.icon;
    const ov = document.getElementById('ov'); if (ov) ov.style.display = 'flex';
    busy = false; return;
  }
  window.endStun(1); window.beginTurn(0); busy = false;
  raidTurnStart(g, false); window.render();
}
function raidHud(g) {                                       // HUD อยู่ในลำดับหน้าจอ (ไม่ลอยทับ UI) แทนแถบ "ศัตรู" เดิม
  const on = !!(g && g.raid && g._mxRaid && g.p && !g.over);
  document.documentElement.classList.toggle('mx-raidmode', on);
  let el = document.getElementById('mx-raidhud');
  if (!on) { if (el) el.style.display = 'none'; return; }
  const eb = document.getElementById('eb');
  if (!el) { el = document.createElement('div'); el.id = 'mx-raidhud'; }
  if (eb && eb.parentNode && el.nextSibling !== eb) eb.parentNode.insertBefore(el, eb);
  else if (!el.parentNode) document.body.appendChild(el);
  const R = g.raid, T = Math.min(RAID.turns, g.p[0].tn), ph = raidPhase(T), P = RAID.phases[ph];
  const left = RAID.turns - T, esc = T % 4 === 0;
  let html;
  if (RAID.kind === 'fatalis') {
    const hb = RAID.headDeadline, nx = (4 - T % 4) % 4 || 4;
    const gauge = R.headBroken ? `<div class="rh-gauge full"><i style="width:100%"></i><em>💥 HEAD BREAK สำเร็จ (เทิร์น ${R.headAt}) · เพลิงดำอ่อนแรง</em></div>`
      : T > hb ? '<div class="rh-gauge bad"><i style="width:100%"></i><em>🖤 BLACK FLAME เต็มรูปแบบ — เผาไหม้ทุกเทิร์น</em></div>'
      : `<div class="rh-gauge"><i style="width:${Math.min(100, R.head / RAID.headBreak * 100)}%"></i><em>🐲 Head Break ${fmt(R.head)}/${fmt(RAID.headBreak)} · ต้องเต็มก่อนเทิร์น ${hb + 1}</em></div>`;
    html = `<div class="rh-top"><span class="rh-ph">${P.icon} ${P.name}</span><span class="rh-turn">เทิร์น ${T}/${RAID.turns}</span><span class="rh-dmg">💥 ${fmt(raidScore(g))}</span></div>
    ${gauge}
    <div class="rh-bot ${esc ? 'warn' : ''}">${esc ? '⚠ ' + RAID.ults[T] + ' หลังจบเทิร์นนี้' : `${RAID.ults[T + nx] || 'ท่าไม้ตาย'} ในอีก ${nx} เทิร์น`} · เหลือ ${left} เทิร์น</div>`;
  } else {
    html = `<div class="rh-top"><span class="rh-ph">${P.icon} ${P.name}</span><span class="rh-turn">เทิร์น ${T}/${RAID.turns}</span><span class="rh-dmg">💥 ${fmt(raidScore(g))}</span></div>
    <div class="rh-gauge ${R.gauge >= P.topple ? 'full' : ''}"><i style="width:${Math.min(100, R.gauge / P.topple * 100)}%"></i><em>Topple ${fmt(R.gauge)}/${fmt(P.topple)} · แพ้ทาง ${P.weakTxt}</em></div>
    <div class="rh-bot ${esc ? 'warn' : ''}">${R.down ? '💥 บอสล้ม! รับดาเมจ ×1.5 · ' : ''}${esc ? '⚠ Escaton Judgment หลังจบเทิร์นนี้' : `Escaton ในอีก ${(4 - T % 4) % 4 || 4} เทิร์น`} · เหลือ ${left} เทิร์น</div>`;
  }
  if (el._h !== html) { el.innerHTML = html; el._h = html; }
  el.style.display = 'block';
}
function raidBadges() {                                     // ไอคอนสถานะบนยูนิต: Dragonblight 🐉 · เพลิงเผา 🔥
  const g = curG(); if (!g || !g._mxRaid || !g.p) return;
  g.p[0].b.forEach((u, i) => {
    if (!u) return;
    const s = document.querySelector('.slot[data-o="0"][data-s="' + i + '"]'); if (!s) return;
    if (u.__dbl && !s.querySelector('.mx-dbl:not(.mx-brn)')) { const b = document.createElement('i'); b.className = 'mx-dbl'; b.textContent = '🐉' + u.__dbl.t; s.appendChild(b); }
    if (u.__burn && !s.querySelector('.mx-brn')) { const b = document.createElement('i'); b.className = 'mx-dbl mx-brn'; b.textContent = '🔥' + u.__burn.t; s.appendChild(b); }
  });
}
async function raidFinish(res, g) {                         // สรุปผล: คะแนน · สถิติ · รางวัลตามระดับ · อันดับ (แยกตามบอส)
  clearQuestBanner();
  const hud = document.getElementById('mx-raidhud'); if (hud) hud.style.display = 'none';
  const R = g.raid; if (!R) return;
  const c = RAID, fat = c.kind === 'fatalis', r = rsOf(c);
  { const tot = raidScore(g), sum = R.phaseDmg[0] + R.phaseDmg[1] + R.phaseDmg[2]; if (tot > sum) R.phaseDmg[raidPhase(g.p[0].tn)] += tot - sum; R.total = tot; }
  const sc = Math.round(R.total), reached = R.completed ? c.turns : Math.min(c.turns, g.p[0].tn);
  const cy = raidCyc(c), fm = raidFeaturedId() === c.id ? (CONFIG.cycle.raidFeaturedMul || 1) : 1;
  if (sc > 0) { try { bumpDaily('raidRuns'); } catch (e) {} }   // ภารกิจรายวัน: ลงเรดบอส
  cy.runs++; cy.score = CONFIG.cycle.raidStack === false ? Math.max(cy.score, sc) : cy.score + sc;   // คะแนนทุกตาในรอบ 12 ชม. ทบกันต่อเนื่อง
  const total = Math.round(cy.score), rec = total > (r.best || 0);
  r.single = Math.max(r.single || 0, sc);
  r.runs++; r.last = sc;
  if (R.completed) S.ach.st[c.surviveKey]++;
  if (fat && R.headBroken) S.ach.st.fatHeadBreaks++;
  if (rec) { r.best = total; r.bestTurns = reached; }     // best = คะแนนสะสมรอบสูงสุด (ใช้กับความสำเร็จ/อันดับ)
  const newTiers = c.tiers.filter(t => total >= t.score && !cy.claimed[t.id]).map(t => Object.assign({}, t, { gems: Math.round((t.gems || 0) * fm), tickets: Math.round((t.tickets || 0) * fm), gold: Math.round((t.gold || 0) * fm) }));
  newTiers.forEach(t => { cy.claimed[t.id] = true; S.gems += t.gems || 0; S.tickets += t.tickets || 0; S.gold += t.gold || 0; });
  const nx = c.tiers.find(x => total < x.score);
  const runGold = Math.min(c.goldCap, Math.round(sc * c.goldPerDmg)); S.gold += runGold;
  save(); try { renderTop(); } catch (e) {}
  clearReward();
  const t = document.getElementById('ovt'); if (!t) return;
  const tg = newTiers.reduce((a, x) => { a.gems += x.gems || 0; a.tickets += x.tickets || 0; return a; }, { gems: 0, tickets: 0 });
  const el = document.createElement('div'); el.id = 'mx-reward';
  el.style.cssText = 'margin:6px 0 10px;text-align:center;font-size:15px;line-height:1.6;color:#f0cf72';
  const phTxt = c.phases.map((p, i) => p.icon + ' ' + fmt(R.phaseDmg[i])).join(' · ');
  const extra = fat ? `Head Break ${R.headBroken ? 'สำเร็จ (เทิร์น ' + R.headAt + ')' : 'ไม่ทัน'} · ติดเพลิงเผา ${R.burns} ครั้ง` : `เบรกสำเร็จ ${R.topples} ครั้ง · Dragonblight ${R.blights} ครั้ง`;
  el.innerHTML = `<small>${c.icon} ${esc(c.name)} · ${R.completed ? '🏁 รอดครบ ' + c.turns + ' เทิร์น' : '💀 พ่ายแพ้/ยอมแพ้ที่เทิร์น ' + reached + '/' + c.turns}</small><br>
    <b style="font-size:26px">💥 ${fmt(sc)}</b><br>
    <small style="color:#8fe08f">📚 คะแนนสะสมรอบนี้ <b>${fmt(total)}</b> (+${fmt(sc)}) · เล่นแล้ว ${cy.runs} ครั้งในรอบ${nx ? ' · เป้าหมายถัดไป ' + fmt(nx.score) + ' (อีก ' + fmt(nx.score - total) + ')' : ' · 🏆 ครบทุกระดับรางวัลของรอบนี้แล้ว'}${fm > 1 ? ' · ⭐ บอสเด่นประจำรอบ รางวัล ×' + fm : ''}</small><br>${rec ? '<b style="color:#ff5a4d">🆕 สถิติใหม่!</b><br>' : `<small style="opacity:.75">สูงสุดของคุณ ${fmt(r.best)}</small><br>`}
    <small>${phTxt} &nbsp; | ${extra}</small><br>
    <b>🪙 +${runGold}${tg.gems ? ' &nbsp; 💎 +' + tg.gems : ''}${tg.tickets ? ' &nbsp; 🎫 +' + tg.tickets : ''}</b><br>
    ${newTiers.length ? `<small style="color:#8fe08f">🎁 ผ่านเกณฑ์รางวัล ${newTiers.map(x => fmt(x.score) + '+').join(', ')}</small><br>` : ''}
    ${cdHTML('คะแนนสะสม/รางวัลรีเซ็ตใน')}<small id="mx-rsub" style="opacity:.8">กำลังอัปเดตอันดับ…</small><br>
    <button id="mx-r-page" style="margin-top:6px;background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf">🐉 หน้าเรดบอส</button>`;
  t.insertAdjacentElement('afterend', el);
  const pb = document.getElementById('mx-r-page');
  if (pb) pb.onclick = () => { const ov = document.getElementById('ov'); if (ov) ov.style.display = 'none'; UI.raidBoss = c.id; API.show(); go('raid'); };
  const st = await raidSubmit(c), sub = document.getElementById('mx-rsub');
  if (sub) sub.textContent = st === 'ok' ? '✔ อัปเดตอันดับแล้ว' : st === 'skip' ? 'ยังไม่ทำลายสถิติเดิมในอันดับ' : st === 'offline' ? 'ออฟไลน์ — ส่งขึ้นอันดับตอนรอบหน้าที่ออนไลน์' : '⚠ ส่งขึ้นอันดับไม่สำเร็จ (ตรวจกฎ Firestore ของ ' + c.lb + ')';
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
const featOf = b => b === 'newbie' ? [] : gachaFeatured().filter(k => bannerKeys(b).indexOf(k) >= 0);   // ใบหน้าตู้ประจำรอบ (ตู้ผู้เล่นใหม่ไม่มี)
function poolOf(b) { const ks = bannerKeys(b), o = {}; RARITY.forEach(r => { o[r] = ks.filter(k => tierOf(CARDS[k]) === r); }); return o; }
const bannerName = b => b === 'newbie' ? '🌱 ตู้ผู้เล่นใหม่' : b === 'all' ? 'ตู้ปกติ' : `ตู้ ${EL_ICON[b] || ''} ${EL_NAME[b] || b}`;
function rollTier(P, bonus) {                                   // bonus = น้ำหนักเพิ่มชั่วคราวต่อระดับ (soft pity ของ Disaster)
  const R = CONFIG.gacha.rates, U = CONFIG.gacha.ultra, uN = (P.ultra || []).length, dN = P.disaster.length, dShare = uN && (dN + uN) ? dN / (dN + uN) : 1;   // มีกลุ่มพิเศษ → Disaster ปกติลดตามสัดส่วนใบ
  const w = r => r === 'ultra' ? ((U && U.rate) || 0) : (R[r] || 0) * (r === 'disaster' ? dShare : 1) + ((bonus && bonus[r]) || 0), av = RARITY.concat('ultra').filter(r => P[r] && P[r].length), sum = av.reduce((a, r) => a + w(r), 0);
  let x = Math.random() * sum, acc = 0;
  for (const r of av) { acc += w(r); if (x < acc) return r; }
  return av[0] || 'common';
}
function pullOne(forceMin, banner) {
  const G = CONFIG.gacha, P = poolOf(banner || 'all');
  const nb = banner === 'newbie' && S.newbie && !S.newbie.done;        // ตู้ผู้เล่นใหม่: นับการันตีแยก
  /* ตู้ผู้เล่นใหม่: สุ่มปกติไม่มี Apex/Disaster เลย — Apex ออกเฉพาะตอนการันตีครั้งที่ N · ตู้อื่น: การันตี Disaster อย่างเดียว */
  const PR0 = nb ? Object.assign({}, P, { apex: [], disaster: [] }) : P;
  const PR = Object.assign({}, PR0, { disaster: PR0.disaster.slice(), ultra: [] });   // Disaster ทุกใบอยู่ในพูลเดียวกัน โอกาสพื้นฐานเท่ากัน (ใบหน้าตู้ใช้ featuredBoost เพิ่มเรท)
  const soft = (!nb && G.pity.softStart && P.disaster.length && S.pity >= G.pity.softStart) ? (S.pity - G.pity.softStart + 1) * G.pity.softStep : 0;   // Disaster soft pity
  let tier = rollTier(PR, soft ? { disaster: soft } : null);
  let ultra = false; if (tier === 'ultra') { ultra = true; tier = 'disaster'; }   // ได้กลุ่มพิเศษ = นับเป็น Disaster ปกติสำหรับการันตี/ตัวนับ
  const hi = (nb ? ['apex'] : ['disaster']).filter(r => P[r].length);   // ใช้พูลเต็ม (P) — PR ของตู้ผู้เล่นใหม่ตัด Apex ออกแล้ว ทำให้การันตีไม่เคยทำงาน
  let forcedNb = false;
  const pc = nb ? S.newbie.pity : S.pity, atP = nb ? CONFIG.newbie.pity : G.pity.at;
  if (hi.length && pc + 1 >= atP) {
    ultra = false; forcedNb = nb;   // การันตีให้ Disaster ปกติเท่านั้น
    const w = hi.map(r => G.rates[r] || 0), s = w.reduce((a, b) => a + b, 0); let x = Math.random() * s;
    tier = hi[0]; for (let i = 0; i < hi.length; i++) { if (x < w[i]) { tier = hi[i]; break; } x -= w[i]; }
  }
  if (!nb && G.apexPity && (S.apexPity || 0) + 1 >= G.apexPity.at && tier !== 'apex' && tier !== 'disaster') {   // ครบ N ครั้งไม่ได้ Apex ขึ้นไป → การันตี Apex ขึ้นไป
    const up = ['apex', 'disaster'].filter(r => PR[r].length);
    if (up.length) { const w = up.map(r => G.rates[r] || 0), s = w.reduce((a, b) => a + b, 0); let x = Math.random() * s; tier = up[0]; for (let i = 0; i < up.length; i++) { if (x < w[i]) { tier = up[i]; break; } x -= w[i]; } }
  }
  if (forceMin && RARITY.indexOf(tier) < RARITY.indexOf(forceMin)) tier = forceMin;
  let pool = ultra ? PR.ultra : (forcedNb ? P[tier] : PR[tier]);   // ตู้ผู้เล่นใหม่ครั้งการันตี: สุ่ม Apex จากพูลเต็ม
  if (!pool.length) {                       // ระดับนี้ไม่มีการ์ดในตู้นี้ → หาระดับที่ใกล้ที่สุด (ถ้าบังคับขั้นต่ำให้หาขึ้นก่อน)
    const i0 = RARITY.indexOf(tier), dn = [], up = [];
    for (let i = i0 - 1; i >= 0; i--) dn.push(RARITY[i]);
    for (let i = i0 + 1; i < RARITY.length; i++) up.push(RARITY[i]);
    tier = (forceMin ? up.concat(dn) : dn.concat(up)).find(r => PR[r].length) || 'common'; pool = PR[tier];
  }
  let key = pick(pool);
  const feat = ultra ? [] : featOf(banner || 'all').filter(k => pool.indexOf(k) >= 0);   // ใบหน้าตู้ประจำรอบที่อยู่ในระดับที่ออก
  if (feat.length && Math.random() < ((G.featuredBoost && G.featuredBoost[tier]) || 0)) key = pick(feat);
  const np = (nb ? (tier === 'apex' || tier === 'disaster') : tier === 'disaster') ? 0 : pc + 1;   // ตู้ปกติ: รีเซ็ตเฉพาะเมื่อได้ Disaster (Apex ไม่รีเซ็ต)
  S.pulls++;
  if (nb) { S.newbie.pity = np; if (np === 0) S.newbie.done = true; } else { S.pity = np; S.apexPity = (tier === 'apex' || tier === 'disaster') ? 0 : (S.apexPity || 0) + 1; }
  const had = S.owned[key] || 0, over = had >= copyLimit(key);
  let gold = 0;
  if (over) { gold = G.dupeGold[tier] || 10; S.gold += gold; } else { S.owned[key] = had + 1; if (!had) markNew(key); }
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
  for (let i = 0; i < n; i++) { snap = { p: S.pity, a: S.apexPity, n: S.newbie ? Object.assign({}, S.newbie) : null }; res.push(pullOne(null, bn)); }
  if (n === 10 && RARITY.indexOf(CONFIG.gacha.tenGuarantee) > 0 && !res.some(r => RARITY.indexOf(r.tier) >= RARITY.indexOf(CONFIG.gacha.tenGuarantee))) {
    // อัปเกรดใบสุดท้าย (คืนค่าที่ pullOne ใบสุดท้ายทำไว้ แล้วสุ่มใหม่แบบบังคับระดับต่ำสุด)
    const last = res.pop();
    if (last.gold) S.gold -= last.gold; else { S.owned[last.key]--; if (last.isNew && S.newCards) delete S.newCards[last.key]; }
    S.pulls--; S.pity = snap.p; S.apexPity = snap.a; if (snap.n) S.newbie = snap.n;
    res.push(pullOne(CONFIG.gacha.tenGuarantee, bn));
  }
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  save(); renderTop(); renderView();
  closeModal();
  openReveal(res);
}

/* =====================================================================
   7. VIEW STATE + HTML BUILDERS
   ===================================================================== */
const UI = { gacha: { banner: 'all' }, page: 'lobby', deck: { type: 'all', rar: 'all', el: 'all', cost: 'all', race: 'all' }, col: { rar: 'all' }, combo: {}, rulesTab: 0, raidBoss: 'ala' };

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
  const nw = o.isNew ? '<i class="mx-newbadge">NEW!</i>' : '';
  const c = CARDS[key], race = o.race && c && c.ty ? `<i class="mx-race-tag">${esc(RACE_NAME[c.ty] || c.ty)}</i>` : '';
  return `<div class="mx-tile ${o.locked ? 'mx-lock' : ''} ${o.dim ? 'mx-dim' : ''}" data-act="inspect" data-k="${key}">${cardHTML(key)}${race}${badge}${nw}${sub}${o.locked ? '<b class="mx-q">?</b>' : ''}</div>`;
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
      ${[['deck', '🃏', 'จัดเด็ค'], ['gacha', '✨', 'สุ่มกาชา'], ['shop', '🛒', 'ร้านค้า'], ['collection', '📖', 'คลังมอนสเตอร์'], ['combos', '🔗', 'คอมโบ'], ['titles', '🏅', 'ฉายา & ความสำเร็จ']].map(t => `<button class="mx-navtile" data-act="nav" data-p="${t[0]}">${(t[0] === 'deck' && anyNewCard()) || (t[0] === 'titles' && achReady()) ? '<u class="mx-dot"></u>' : ''}<b>${t[1]}</b>${t[2]}</button>`).join('')}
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
  if (F.race !== 'all') pool = pool.filter(k => CARDS[k].k === 'm' && CARDS[k].ty === F.race);
  pool.sort((a, b) => (isNewCard(b) - isNewCard(a)) || byCostName(a, b));   // การ์ด NEW! อยู่บนสุดเสมอ
  const nNew = pool.filter(isNewCard).length;
  const raceKeys = Array.from(new Set(ALL_KEYS.filter(k => CARDS[k].k === 'm' && CARDS[k].ty).map(k => CARDS[k].ty))).sort((a,b) => String(RACE_NAME[a] || a).localeCompare(String(RACE_NAME[b] || b)));
  const seg = (name, val, label) => `<button class="mx-seg ${F[name] === val ? 'on' : ''}" data-act="filter" data-f="${name}" data-v="${val}">${label}</button>`;
  return `<div class="mx-page-h"><h2>🃏 จัดเด็ค</h2>
      <div class="mx-h-btns"><button class="mx-mini" data-act="rules" data-t="0">📜 กฎการจัดเด็ค</button><button class="mx-mini" data-act="nav" data-p="combos">🔗 คอมโบ</button></div></div>
    <section class="mx-panel">
      <div class="mx-deckstat"><div><b class="${v.ok ? 'okc' : n > d.size ? 'badc' : ''}">${n}/${d.size}</b><small>การ์ดในเด็ค</small></div>
        <div><b>${avg}</b><small>Cost เฉลี่ย</small></div>
        <div><b>${comp.m}<i>/${comp.i}/${comp.f}</i></b><small>ยูนิต/ไอเทม/สถานที่</small></div></div>
      <div class="mx-bar"><i style="width:${Math.min(100, n / d.size * 100)}%"></i></div>
      ${v.ok ? '' : `<div class="mx-warn">${esc(v.errs.slice(0, 3).join(' · '))}</div>`}
      <div class="mx-grid mx-grid-s">${uniq.length ? uniq.map(k => tileHTML(k, { count: cnt[k], race: true })).join('') : '<div class="mx-empty">ยังไม่มีการ์ดในเด็ค — แตะการ์ดด้านล่างเพื่อเพิ่ม</div>'}</div>
      <div class="mx-row"><button class="mx-btn alt" data-act="autofill">🎲 จัดเด็คอัตโนมัติ</button><button class="mx-btn red" data-act="cleardeck">🗑 ล้างเด็ค</button></div>
    </section>
    ${presetsHTML()}
    <section class="mx-panel">
      <h3>คลังการ์ดที่มี <small>(${pool.length} ใบ)</small></h3>
      ${nNew ? `<div class="mx-newhint">🆕 การ์ดใหม่ ${nNew} ใบ อยู่บนสุด — แตะดูรายละเอียดเพื่อเอาป้ายออก</div>` : ''}
      <div class="mx-seggrp">${seg('type', 'all', 'ทั้งหมด')}${seg('type', 'm', 'ยูนิต')}${seg('type', 'i', 'ไอเทม')}${seg('type', 'f', 'สถานที่')}</div>
      <div class="mx-seggrp">${seg('rar', 'all', 'ทุกระดับ')}${RARITY.map(r => seg('rar', r, RAR_LABEL[r])).join('')}</div>
      <div class="mx-seggrp">${seg('el', 'all', 'ทุกธาตุ')}${['n', 'f', 'w', 't', 'i', 'p', 'd', 'z', 's', 'b', 'x'].map(e => seg('el', e, `${EL_ICON[e]}`)).join('')}</div>
      <div class="mx-seggrp">${seg('cost', 'all', 'ทุก Cost')}${['0', '1', '2', '3', '4', '5', '6', '7'].map(c => seg('cost', c, c === '7' ? '7+' : c)).join('')}</div>
      <div class="mx-seggrp mx-race-filter"><span class="mx-filter-label">เผ่า</span>${seg('race', 'all', 'ทุกเผ่า')}${raceKeys.map(r => seg('race', r, RACE_NAME[r] || r)).join('')}</div>
      <div class="mx-grid">${pool.length ? pool.map(k => tileHTML(k, { sub: `${cnt[k] || 0}/${Math.min(S.owned[k], copyLimit(k))}`, dim: !!whyCannotAdd(k) && !cnt[k], isNew: isNewCard(k), race: true })).join('') : '<div class="mx-empty">ไม่พบการ์ดตามตัวกรอง</div>'}</div>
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
  const show = isNb ? P.apex.slice(0, 3) : featIn.length ? featIn : bn === 'all' ? G.bannerShow.filter(k => CARDS[k]) : hiList.slice(0, 3);
  const c1 = G.cost.one, c10 = G.cost.ten, pity = isNb ? S.newbie.pity : S.pity, at = isNb ? CONFIG.newbie.pity : G.pity.at;
  const lbl = c => `🎫${c.ticket} หรือ 💎${fmt(c.gems)}`;
  const seg = (v, label) => `<button class="mx-seg ${bn === v ? 'on' : ''}" data-act="banner" data-v="${v}">${label}</button>`;
  const sub = isNb ? `ตู้สำหรับผู้เล่นใหม่ · ไม่มี Disaster · Apex การันตีที่ครั้งที่ ${at} เท่านั้น (ในช่องโชว์) · ตู้ปิดเมื่อได้ Apex` : bn === 'all'
    ? `การ์ดครบทุกใบ ${total} ใบ · ⭐ หน้าตู้ Apex ${featIn.filter(k => tierOf(CARDS[k]) === 'apex').length} + Disaster ${featIn.filter(k => tierOf(CARDS[k]) === 'disaster').length} ใบ เรทออกเพิ่ม (Apex ${Math.round((G.featuredBoost.apex || 0) * 100)}% / Disaster ${Math.round((G.featuredBoost.disaster || 0) * 100)}% ของระดับนั้นเป็นใบหน้าตู้)`
    : `ธาตุ${esc(EL_NAME[bn] || bn)} ออกทุกระดับ · ธาตุอื่นออกได้ถึง ${RAR_LABEL[G.lowTierMax]} · ${total} ใบในตู้`;
  return `<div class="mx-page-h"><h2>✨ สุ่มกาชา</h2><div class="mx-h-btns"><button class="mx-mini" data-act="rates">📊 ดูเรทการออก</button></div></div>
    ${(BANNER_ELS.length || nbOn) ? `<div class="mx-seggrp">${nbOn ? seg('newbie', '🌱 ตู้ผู้เล่นใหม่') : ''}${seg('all', '🎴 ตู้ปกติ')}${BANNER_ELS.map(e => seg(e, `${EL_ICON[e] || ''} ${EL_NAME[e] || e}`)).join('')}</div>` : ''}
    <section class="mx-banner">
      <div class="mx-banner-t">${bannerName(bn)}</div>
      <div class="mx-banner-s">${sub}</div>
      ${featIn.length ? cdHTML('หน้าตู้เปลี่ยนชุดใน') : ''}
      ${show.length ? `<div class="mx-banner-cards">${show.map(k => featIn.indexOf(k) >= 0 ? `<div class="mx-featwrap"><em class="mx-up">⭐ UP</em>${tileHTML(k)}</div>` : tileHTML(k)).join('')}</div>` : ''}
    </section>
    <section class="mx-panel">
      <div class="mx-pity"><span>ตัวนับการันตี</span><b>${pity}/${at}</b></div>
      <div class="mx-bar gold"><i style="width:${Math.min(100, pity / at * 100)}%"></i></div>
      <small class="mx-dim-t">${isNb ? `ครั้งที่ ${at} การันตี Apex 1 ใบ (ก่อนหน้านี้ไม่ออก Apex/Disaster) · ตัวนับแยกจากตู้ปกติ` : `ครบ ${at} ครั้งโดยไม่ได้ Disaster การันตี Disaster (เรทค่อย ๆ เพิ่มตั้งแต่ครั้งที่ ${G.pity.softStart}) · ครบ ${G.apexPity.at} ครั้งไม่ได้ Apex ขึ้นไป การันตี Apex ขึ้นไป (ตอนนี้ ${S.apexPity || 0}/${G.apexPity.at}) · ได้ Apex ไม่รีเซ็ตตัวนับ Disaster`} · สุ่ม 10 ครั้งการันตี ${RAR_LABEL[G.tenGuarantee]} ขึ้นไป 1 ใบ</small>
      <div class="mx-pullrow">
        <button class="mx-pull" data-act="pull" data-n="1"><b>สุ่ม ×1</b><small>${lbl(c1)}</small></button>
        <button class="mx-pull big" data-act="pull" data-n="10"><b>สุ่ม ×10</b><small>${lbl(c10)}</small></button>
      </div>
      <small class="mx-dim-t">สุ่มทั้งหมด ${S.pulls} ครั้ง · ได้ซ้ำเกินโควตาจะแปลงเป็นเหรียญ 🪙</small>
    </section>`;
}
/* ===== กาชา: หน้าจอลุ้นก่อนเปิดผล (ลูกแก้วเรืองแสง → เปิดทีละใบ / เปิดทั้งหมด) ===== */
let RV = null;
function rvTop(res) { return res.reduce((m, r) => RARITY.indexOf(r.tier) > RARITY.indexOf(m) ? r.tier : m, 'common'); }
function rvEl() { return document.getElementById('mx-reveal'); }
function rvShake(el) { el.classList.remove('rv-shake'); void el.offsetWidth; el.classList.add('rv-shake'); setTimeout(() => el && el.classList.remove('rv-shake'), 650); }
function openReveal(res) {
  const old = rvEl(); if (old) old.remove();
  if (RV) RV.timers.forEach(clearTimeout);
  const top = rvTop(res);
  RV = { res, top, stage: 0, flipped: res.map(() => false), timers: [], skipping: false };
  const el = document.createElement('div'); el.id = 'mx-reveal'; el.className = 'a-' + top + ' rv-idle';   // เริ่มแบบไม่มีสี/เอฟเฟกต์ — สีออร่าโผล่หลังกดเปิด
  root.appendChild(el);
  rvStage0();
}
function rvStage0() {
  const el = rvEl(); if (!el || !RV) return;
  const n = RV.res.length;
  el.innerHTML = `<div class="rv-bg"></div>
    <button class="rv-skip" data-act="rvall">⏩ เปิดทั้งหมด</button>
    <div class="rv-orbwrap" data-act="rvopen"><div class="rv-ring"></div><div class="rv-orb"></div><div class="rv-orbtxt">×${n}</div></div>
    <div class="rv-hint">แตะลูกแก้วเพื่อเปิดผล</div>`;
}
function rvOpen() {
  const el = rvEl(); if (!el || !RV || RV.stage !== 0) return;
  RV.stage = 0.5;
  el.classList.remove('rv-idle'); el.classList.add('rv-lit');            // จุดแสงสีตามระดับที่หายากที่สุด
  const h = el.querySelector('.rv-hint'); if (h) h.textContent = 'กำลังเปิด…';
  RV.timers.push(setTimeout(() => {
    const e2 = rvEl(); if (!e2 || !RV || RV.stage !== 0.5) return;
    e2.insertAdjacentHTML('beforeend', '<div class="rv-burst"></div>');
    playUiSfx('reveal', RV.res);
    if (RARITY.indexOf(RV.top) >= 3) rvShake(e2);
  }, 900));
  RV.timers.push(setTimeout(rvStage1, 1450));
}
function rvStage1() {
  const el = rvEl(); if (!el || !RV || RV.stage === 1) return;
  RV.stage = 1;
  el.classList.remove('rv-idle'); el.classList.add('rv-lit');
  const n = RV.res.length;
  el.innerHTML = `<div class="rv-bg"></div><div class="rv-title">${n > 1 ? 'ผลการสุ่ม ×' + n : 'ผลการสุ่ม'}</div>
    <div class="rv-grid ${n === 1 ? 'one' : ''}">${RV.res.map((r, i) => `<div class="rv-card t-${r.tier}" data-act="rvflip" data-i="${i}"><div class="rv-in"><div class="rv-back"><span>MH</span><small>แตะเพื่อเปิด</small></div><div class="rv-front">${tileHTML(r.key, { isNew: r.isNew, sub: r.gold ? `ซ้ำ +🪙${r.gold}` : '' })}</div></div></div>`).join('')}</div>
    <div class="rv-sum" id="rv-sum"></div><div class="rv-bar" id="rv-bar"></div>`;
  rvBar();
}
function rvSummary() {
  const cnt = {}; RV.res.forEach(r => { cnt[r.tier] = (cnt[r.tier] || 0) + 1; });
  const chips = RARITY.slice().reverse().filter(t => cnt[t]).map(t => chipHTML(`${RAR_LABEL[t]} ×${cnt[t]}`, RAR_COLOR[t])).join('');
  const nw = RV.res.filter(r => r.isNew).length, gold = RV.res.reduce((a, r) => a + (r.gold || 0), 0);
  return `<div class="rv-chips">${chips}</div><small>${nw ? `🆕 การ์ดใหม่ ${nw} ใบ — ดูได้ที่หน้าจัดเด็คและคลัง` : 'ไม่มีการ์ดใหม่ในรอบนี้'}${gold ? ` · ซ้ำแปลงเป็น 🪙${gold}` : ''}</small>`;
}
function rvBar() {
  const bar = document.getElementById('rv-bar'); if (!bar || !RV) return;
  const left = RV.flipped.filter(f => !f).length;
  bar.innerHTML = left ? `<button class="mx-btn alt" data-act="rvall">⏩ เปิดทั้งหมด (${left})</button>` : '<button class="mx-btn" data-act="rvdone">ตกลง</button>';
  const sum = document.getElementById('rv-sum'); if (sum) sum.innerHTML = left ? '' : rvSummary();
}
function rvFlip(i, quiet) {
  const el = rvEl(); if (!el || !RV || RV.stage !== 1 || RV.flipped[i] || !RV.res[i]) return;
  RV.flipped[i] = true;
  const c = el.querySelector(`.rv-card[data-i="${i}"]`); if (c) c.classList.add('on');
  const rank = RARITY.indexOf(RV.res[i].tier);
  if (!quiet && rank >= 2) playUiSfx('reveal', [RV.res[i]]);
  if (rank >= 3) rvShake(el);
  rvBar();
}
function rvAll() {
  if (!RV || RV.skipping) return;
  RV.skipping = true;
  if (RV.stage < 1) rvStage1();
  playUiSfx('reveal', RV.res);
  let k = 0;
  RV.res.forEach((r, i) => { if (!RV.flipped[i]) { RV.timers.push(setTimeout(() => rvFlip(i, true), 80 + k * 110)); k++; } });
  RV.timers.push(setTimeout(() => { if (RV) RV.skipping = false; }, 160 + k * 110));
}
function rvDone() {
  if (RV) { RV.timers.forEach(clearTimeout); RV = null; }
  const el = rvEl(); if (el) el.remove();
  renderView(true);
}
function gachaResultHTML(res) {
  return `<div class="mx-mh"><h3>ผลการสุ่ม</h3><button class="mx-x" data-act="close">✕</button></div>
    <div class="mx-grid mx-grid-s mx-reveal">${res.map((r, i) => `<div style="animation-delay:${i * 110}ms" class="mx-rv t-${r.tier}">${tileHTML(r.key, { isNew: r.isNew, sub: r.gold ? `ซ้ำ +🪙${r.gold}` : '' })}</div>`).join('')}</div>
    <div class="mx-row"><button class="mx-btn" data-act="close">ตกลง</button></div>`;
}
function ratesHTML() {
  const G = CONFIG.gacha, bn = UI.gacha.banner, P0 = poolOf(bn), isNb = bn === 'newbie', P = isNb ? Object.assign({}, P0, { apex: [], disaster: [] }) : P0;
  const uK = [], nK = P.disaster.length, uR = 0; // ไม่มี Disaster กลุ่มเรทแยก
  const wt = r => (G.rates[r] || 0) * (r === 'disaster' && uK.length && P.disaster.length ? nK / P.disaster.length : 1);
  const sum = RARITY.filter(r => r === 'disaster' ? nK > 0 : P[r].length).reduce((a, r) => a + wt(r), 0) + uR || 1;
  const pct = r => { if (isNb && r === 'apex') return `ครั้งที่ ${CONFIG.newbie.pity} เท่านั้น`; if (!P[r].length || (r === 'disaster' && uK.length && !nK)) return '—'; const v = wt(r) / sum * 100; return (Math.round(v * 100) / 100) + '%'; };
  const feat = featOf(bn), fb = G.featuredBoost || {};
  const featTxt = feat.length ? `<li>⭐ ใบหน้าตู้ (หมุนชุดใหม่ทุก ${CONFIG.cycle.hours} ชม.): ${feat.map(k => { const t = tierOf(CARDS[k]), n = feat.filter(x => tierOf(CARDS[x]) === t).length, p = wt(t) / sum * 100 * (fb[t] || 0) / n; return esc(CARDS[k].n) + ' (' + RAR_LABEL[t] + ' ≈' + (Math.round(p * 100) / 100) + '% ต่อครั้ง)'; }).join(', ')}</li><li>เมื่อสุ่มได้ระดับ Apex มี ${Math.round((fb.apex || 0) * 100)}% ที่เป็นใบหน้าตู้ · ระดับ Disaster ${Math.round((fb.disaster || 0) * 100)}% (ส่วนที่เหลือสุ่มจากการ์ดระดับเดียวกันทั้งหมด)</li>` : '';
  return `<div class="mx-mh"><h3>📊 เรทการออก · ${bannerName(bn)}</h3><button class="mx-x" data-act="close">✕</button></div>
    <table class="mx-tbl"><tr><th>ระดับ</th><th>โอกาส</th><th>จำนวนใบ</th></tr>
    ${RARITY.map(r => `<tr><td><span style="color:${RAR_COLOR[r]}">●</span> ${RAR_LABEL[r]}</td><td>${pct(r)}</td><td>${r === 'disaster' && uK.length ? nK : P0[r].length}</td></tr>`).join('')}${uK.length ? `<tr><td><span style="color:${RAR_COLOR.disaster}">●</span> ${RAR_LABEL.disaster} กลุ่มพิเศษ</td><td>${Math.round(uR / sum * 10000) / 100}%</td><td>${uK.length}</td></tr>` : ''}</table>
    <ul class="mx-ul">${(bn === 'all' || bn === 'newbie') ? '<li>ตู้นี้มีการ์ดทุกใบ</li><li>ไอเทมนับเป็นระดับ Common · สถานที่นับเป็นระดับ Rare</li>' : `<li>ตู้นี้: มอนสเตอร์ธาตุ${esc(EL_NAME[bn] || bn)} ออกทุกระดับ · ยูนิตธาตุอื่น ไอเทม และสถานที่ ออกได้ถึงระดับ ${RAR_LABEL[G.lowTierMax]} ลงไป · ไม่มียูนิตหลายธาตุ (หาได้จากตู้ปกติเท่านั้น)</li><li>ธาตุที่ไม่มีตู้ของตัวเอง (ไร้ธาตุ พิษ อัมพาต หลับ เลือดไหล ระเบิด) รวมอยู่ในทุกตู้ธาตุ</li>`}
      <li>${bn === 'newbie' ? `การันตี: ครั้งที่ ${CONFIG.newbie.pity} ได้ Apex 1 ใบ · ไม่มี Disaster ในตู้นี้ · ตู้ปิดเมื่อได้ Apex` : `การันตี: ครบ ${G.pity.at} ครั้งโดยไม่ได้ Disaster ครั้งถัดไปได้ Disaster แน่นอน (เรท Disaster เพิ่มขึ้นเรื่อย ๆ ตั้งแต่ครั้งที่ ${G.pity.softStart}) · ครบ ${G.apexPity.at} ครั้งโดยไม่ได้ Apex/Disaster ครั้งถัดไปได้ Apex ขึ้นไปแน่นอน · ได้ Apex ไม่รีเซ็ตตัวนับ Disaster`}</li>
      <li>สุ่ม 10 ครั้ง ได้ ${RAR_LABEL[G.tenGuarantee]} ขึ้นไปอย่างน้อย 1 ใบ</li>
      ${uK.length ? `<li>${RAR_LABEL.disaster} กลุ่มพิเศษ (${uK.map(k => esc(CARDS[k].n)).join(', ')}) รวมกันออกเพียง ${Math.round(uR / sum * 10000) / 100}% ต่อครั้ง · การันตีไม่ให้กลุ่มนี้</li>` : ''}
      ${featTxt}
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
      <div class="mx-grid">${ks.map(k => tileHTML(k, { locked: !own(k), count: S.owned[k] > 1 ? S.owned[k] : null, isNew: isNewCard(k) })).join('')}</div></section>` : ''; }).join('')}`;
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
  const cic = g('CIC'), img = (window.__MH_CIC_OVR && window.__MH_CIC_OVR[kind] && window.__MH_CIC_OVR[kind][key]) || (cic && cic[kind] && cic[kind][key]);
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
    <div class="mx-profile-current"><div><b>ฉายาที่สวมอยู่</b>${titleChipHTML(achTitleId()) || '<small>ยังไม่ได้สวมฉายา</small>'}</div></div>
    <div class="mx-row"><button class="mx-btn alt" data-act="nav" data-p="titles">🏅 ฉายา & ความสำเร็จ${achReady() ? ' 🔴' : ''}</button></div>
    <div class="mx-row"><button class="mx-btn" data-act="fullscreen">⛶ โหมดเต็มจอ (ซ่อนแถบบนของเบราว์เซอร์)</button></div>
    <div class="mx-row"><button class="mx-btn" data-act="savesettings">บันทึกชื่อ</button></div>`;
}

/* =====================================================================
   8. SHELL: ROOT / TOPBAR / NAV / MODAL / ROUTER / EVENTS
   ===================================================================== */
/* ---- SHOP: ร้านค้าแลกการ์ดยูนิตด้วยเหรียญ (Epic ขึ้นไป · สุ่มใหม่ทุก 12 ชั่วโมง) ---- */
function seededRng(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return function () { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
function ensureShop() {
  ensureCycle();
  const day = cycleInfo().key;                              // รหัสรอบ 12 ชม. (เปลี่ยน = สินค้าชุดใหม่ + ปลดล็อกช่องที่ซื้อไปแล้ว)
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
      <small>มีเฉพาะยูนิตระดับ Epic ขึ้นไป · สินค้าเปลี่ยนใหม่ทุก 12 ชั่วโมง (00:00 / 12:00) · ซื้อได้ช่องละ 1 ใบ และไม่เกินโควตาของการ์ดใบนั้น</small>
      ${cdHTML('สินค้า/ช่องซื้อรีเซ็ตใน')}
      <div class="mx-shop-price">${['epic', 'apex', 'disaster'].map(r => chipHTML(`${RAR_LABEL[r]} 🪙${fmt(CONFIG.shop.prices[r])}`, RAR_COLOR[r])).join('')}</div>
      ${hasDis ? '<div class="mx-shop-hot">⭐ รอบนี้มีการ์ดระดับสูงสุด (Disaster) วางขาย!</div>' : ''}</section>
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
  S.gold -= shopPrice(it.k); if (!S.owned[it.k]) markNew(it.k); S.owned[it.k] = (S.owned[it.k] || 0) + 1; it.sold = true;
  if (!S.showcase || !S.owned[S.showcase]) S.showcase = bestOwnedUnit();
  save(); renderTop(); renderView(true); closeModal(); toast(`ซื้อ ${CARDS[it.k].n} แล้ว!`);
}

let root, viewEl, topEl, modalEl, toastTimer;
const PAGES = { lobby: lobbyHTML, daily: dailyHTML, deck: deckHTML, gacha: gachaHTML, shop: shopHTML, collection: collectionHTML, combos: combosHTML, raid: raidHTML, titles: titlesHTML };
const NAV = [['lobby', '🏠', 'ล็อบบี้'], ['daily', '🎁', 'รายวัน'], ['deck', '🃏', 'จัดเด็ค'], ['gacha', '✨', 'สุ่ม'], ['shop', '🛒', 'ร้านค้า'], ['collection', '📖', 'คลัง'], ['combos', '🔗', 'คอมโบ'], ['rules', '❓', 'คู่มือ']];

function renderTop() {
  const u = AUTH.user;
  topEl.innerHTML = `<button class="mx-profile-top" data-act="settings" aria-label="ตั้งค่ารูปโปรไฟล์">${profileAvatarHTML(S.avatar, 'mx-avatar mx-avatar-top')}<span class="mx-pn"><span class="mx-name">${esc(S.name)}</span>${achTitleId() ? '<em class="mx-ttl-top">' + esc(titleOf(achTitleId()).title) + '</em>' : ''}</span></button>
    <div class="mx-res"><span title="เหรียญทอง">🪙 ${fmt(S.gold)}</span><span title="เพชร">💎 ${fmt(S.gems)}</span><span title="ตั๋วสุ่ม">🎫 ${fmt(S.tickets)}</span></div>
    <button class="mx-auth-pill ${u ? 'signed' : ''}" data-act="auth">${u ? '✓ Google' : '🔐 ล็อกอิน'}</button>
    <button class="mx-gear" data-act="settings" aria-label="ตั้งค่า">⚙</button>`;
}
function renderNav() {
  $('#mx-nav', root).innerHTML = NAV.map(n => `<button class="${UI.page === n[0] ? 'on' : ''}" data-act="${n[0] === 'rules' ? 'rules' : 'nav'}" data-p="${n[0]}" data-t="0">${n[0] === 'deck' && anyNewCard() ? '<u class="mx-dot"></u>' : ''}<b>${n[1]}</b>${n[2]}</button>`).join('');
}
function renderView(keepScroll) {
  const y = keepScroll ? viewEl.scrollTop : 0;
  viewEl.innerHTML = `<div class="mx-pg">${PAGES[UI.page]()}</div>`;
  viewEl.scrollTop = y;
  renderNav();
  if (UI.page === 'raid') raidLoadLB(false, raidSel());
}
function go(p) { UI.page = p; closeModal(); renderView(); }
/* โหมดเต็มจอ: ซ่อนแถบ URL/สถานะของเบราว์เซอร์ (Android Chrome รองรับ · iPhone Safari ไม่รองรับ) */
function fsActive() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
async function toggleFS() {
  try {
    if (fsActive()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    else { const el = document.documentElement; await (el.requestFullscreen || el.webkitRequestFullscreen).call(el); }
  } catch (e) { toast('เบราว์เซอร์นี้ไม่รองรับโหมดเต็มจอ'); }
}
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
  if (action === 'rvflip') return 'card';
  if (['rvopen', 'rvall', 'rvdone'].includes(action)) return 'menu';
  if (action === 'add') return 'deckAdd';
  if (action === 'rem' || action === 'cleardeck' || action === 'autobuild' || action === 'cndAuto' || action === 'presetLoad' || action === 'presetUse' || action === 'presetAuto') return 'deckChange';
  if (action === 'autofill') return 'menu';
  if (['inspect','shopview','setshow','pickShow'].includes(action)) return 'card';
  if (['nav','banner','filter','colfilter','combo','rules','modeAI','modeFriend','modeBack','pickDiff','modeCnd','cndPick','raidPick','sbxOpen','sbxOpp','sbxTab','sbxClose'].includes(action)) return 'menu';
  if (['battle','cndStart','sbxStart','achClaim','claimdaily','shopbuy','pickDiff','liveStart','challenge','liveChallenge','liveJoin','savesettings','cloudsync','login','logout'].includes(action)) return 'confirm';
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


/* ================= ENDLESS DRAFT HUNT: โหมดแยกจากระบบหลัก =================
   ใช้ G/ระบบต่อสู้เดิม แต่เก็บเด็คและสถานะรันไว้ใน localStorage คนละคีย์
   ไม่อ่าน/เขียน S.deck, S.owned, S.gold, S.gems, daily หรือประวัติการเล่น
*/
const ENDLESS_KEYS = { run: 'mh_endless_run_v1', best: 'mh_endless_best_floor_v1' };
let ENDLESS_STARTING = false; // true เฉพาะจังหวะที่ Endless เป็นผู้สั่งเริ่ม/กู้คืนเกม
const ENDLESS = { active: false, phase: 'idle', wave: 1, deck: [], buffs: [], choices: [], state: null, best: 0, archetype: '', lastLoss: null };
function endlessFixHp(g) {                                   // เซฟเก่า (ก่อนปรับเลือดบ้าน) ไม่มี mhp: ปรับสัดส่วนเป็นเลือดใหม่ ไม่งั้นเพดานยังค้างที่ 500
  if (!g || !g.p) return; const cap = hunterCap();
  g.p.forEach(P => { if (!P.mhp) { if (P.hp <= 500) P.hp = Math.round(Math.max(0, P.hp) * cap / 500); P.mhp = Math.max(cap, P.hp); } });
}
function endlessRead(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
}
function endlessBest() {
  const n = Number(endlessRead(ENDLESS_KEYS.best, 0)) || 0;
  ENDLESS.best = Math.max(0, n); return ENDLESS.best;
}
function endlessSave() {
  if (!ENDLESS.active) return;
  try {
    const g = curG();
    if (g && g.p && !g.over && ENDLESS.phase === 'battle' && !(g.eng > 0) && !(typeof TGX_LOCK !== 'undefined' && TGX_LOCK > 0)) {
      ENDLESS.state = JSON.parse(JSON.stringify(g)); ENDLESS.hp = g.p[0].hp;
    }
    localStorage.setItem(ENDLESS_KEYS.run, JSON.stringify({
      version: 1, hpv: 2, phase: ENDLESS.phase, wave: ENDLESS.wave, deck: ENDLESS.deck,
      buffs: ENDLESS.buffs, choices: ENDLESS.choices, state: ENDLESS.state, hp: ENDLESS.hp,
      archetype: ENDLESS.archetype, savedAt: Date.now()
    }));
  } catch (e) { console.warn('[Endless] save skipped', e); }
}
function endlessLoad() {
  const r = endlessRead(ENDLESS_KEYS.run, null);
  if (!r || r.version !== 1 || !Array.isArray(r.deck)) return false;
  ENDLESS.active = true; ENDLESS.phase = r.phase || 'battle'; ENDLESS.wave = Math.max(1, +r.wave || 1);
  ENDLESS.deck = r.deck.slice(); ENDLESS.buffs = Array.isArray(r.buffs) ? r.buffs.slice() : [];
  ENDLESS.choices = Array.isArray(r.choices) ? r.choices.slice() : [];
  ENDLESS.state = r.state || null; ENDLESS.hp = Number.isFinite(+r.hp) ? +r.hp : hunterCap(); ENDLESS.archetype = r.archetype || '';
  if (r.hpv !== 2) ENDLESS.hp = Math.min(hunterCap(), Math.round(Math.max(0, ENDLESS.hp) * hunterCap() / 500));   // เซฟรุ่นเก่า: เลือดเต็ม 500 -> เลือดเต็มใหม่
  return true;
}
function endlessClear() {
  try { localStorage.removeItem(ENDLESS_KEYS.run); } catch (e) {}
  ENDLESS.active = false; ENDLESS.phase = 'idle'; ENDLESS.wave = 1;
  ENDLESS.deck = []; ENDLESS.buffs = []; ENDLESS.choices = []; ENDLESS.state = null; ENDLESS.hp = hunterCap(); ENDLESS.archetype = '';
}
// ออกจากโหมดโดยเก็บไฟล์เซฟไว้ แต่ห้ามให้เด็ค/สถานะ Endless ไหลไปยังโหมดอื่น
function endlessSuspend() {
  ENDLESS.active = false;
}
function endlessRandom(a) { return a[Math.floor(Math.random() * a.length)]; }
function endlessShuffle(a) {
  const x = a.slice(); for (let i=x.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [x[i],x[j]]=[x[j],x[i]]; } return x;
}
const ENDLESS_ARCHETYPES = {
  attack: ['jag','bul','apt','anj','gjag','gizu','tgx','odo','rat','nar','bzl','for','ste','dpow','apow','pot','mpot','miz'],
  element: ['ves','gen','bnh','iop','gaj','zam','puk','rlu','tet','gos','rtn','gam','ser','gla','teo','lun','vkh','kus'],
  defense: ['apt','kon','bar','bas','tet','rlu','gos','gam','vkh','kus','pot','mpot','xpot','dpow','lpow','wst','rst','fb']
};
function endlessStarterHTML() {
  // อ่านข้อมูลเซฟเพื่อแสดงปุ่มเล่นต่อเท่านั้น ไม่เปิดใช้งาน ENDLESS.active จนกว่าจะกดเล่นต่อ
  const saved = endlessRead(ENDLESS_KEYS.run, null);
  const active = !!(saved && saved.version === 1 && Array.isArray(saved.deck));
  const savedPhase = saved && saved.phase || 'battle';
  const resume = active ? `<button class="mx-mode last" data-act="endlessResume"><b>⏯</b><span><strong>เล่นต่อจากเดิม</strong><small>ชั้น ${Math.max(1, +saved.wave || 1)} · เด็คชั่วคราว ${saved.deck.length} ใบ · ${savedPhase === 'battle' ? 'กำลังต่อสู้' : savedPhase === 'reward' ? 'เลือกรางวัล' : 'จุดพักแรม'}</small></span></button>` : '';
  return `<div class="mx-mh"><h3>♾️ Endless Draft Hunt</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc">ล่าแบบไม่สิ้นสุด เด็คและรางวัลทั้งหมดใช้เฉพาะในโหมดนี้ ไม่แตะคลังการ์ดหรือทรัพยากรหลัก</p>
    ${resume}
    <div class="mx-desc"><b>สถิติสูงสุด:</b> ชั้น ${endlessBest()}</div>
    <h4 class="mx-section-title">เริ่มรันใหม่ · เลือกชุดเริ่มต้น 18 ใบ</h4>
    <button class="mx-mode" data-act="endlessStart" data-archetype="attack"><b>⚔️</b><span><strong>สายโจมตี</strong><small>เน้น ATK และการบุกกดดัน</small></span></button>
    <button class="mx-mode" data-act="endlessStart" data-archetype="element"><b>🔥</b><span><strong>สายธาตุ</strong><small>เน้นธาตุและคอมโบ</small></span></button>
    <button class="mx-mode" data-act="endlessStart" data-archetype="defense"><b>🛡️</b><span><strong>สายป้องกัน</strong><small>เน้น HP เกราะ และการฟื้นฟู</small></span></button>
    ${active ? '<div class="mx-row"><button class="mx-btn alt" data-act="endlessAbandon">ลบรันเดิมแล้วเริ่มใหม่</button></div>' : ''}`;
}
function endlessCardPool() {
  return Object.keys(CARDS).filter(k => {
    const c = CARDS[k]; return c && (c.k === 'm' || c.k === 'i') && !c.token && !c.base && !['izu','bubp','bubg','bubr'].includes(k);
  });
}
function endlessStart(archetype) {
  if (!ENDLESS_ARCHETYPES[archetype]) return;
  endlessClear(); ENDLESS.active = true; ENDLESS.phase = 'battle'; ENDLESS.wave = 1; ENDLESS.hp = hunterCap();
  ENDLESS.archetype = archetype;
  const src = ENDLESS_ARCHETYPES[archetype].filter(k => CARDS[k]);
  ENDLESS.deck = endlessShuffle(src).slice(0, 18);
  while (ENDLESS.deck.length < 18) ENDLESS.deck.push(endlessRandom(src));
  closeModal(); endlessStartBattle();
}
function endlessApplyBuffs(u) {
  if (!u || u.o !== 0) return;
  ENDLESS.buffs.forEach(b => {
    if (b === 'atk10') u.atk = Math.round(u.atk * 1.10);
    if (b === 'armor30') u.ar = (u.ar || 0) + 30;
    if (b === 'hp15') { const add = Math.round(u.mh * .15); u.mh += add; u.hp += add; }
  });
}
function endlessStartBattle() {
  if (!ENDLESS.active) return;
  ENDLESS.phase = 'battle'; ENDLESS.state = null; ENDLESS.choices = [];
  closeModal(); API.hide();
  try {
    if (typeof window.startGame !== 'function') throw new Error('startGame missing');
    ENDLESS_STARTING = true;
    try { window.startGame(); } finally { ENDLESS_STARTING = false; }
    const g = curG();
    if (!g || !g.p) throw new Error('game state missing');
    g._mxEndless = 1; g._mxLv = 'normal'; g._mxDone = false; g.p[0].hp = Math.min(hunterCap(), Math.max(0, ENDLESS.hp || hunterCap()));
    if (ENDLESS.wave > 1 && (ENDLESS.wave - 1) % 5 === 0) {
      g.p[1].hp = 650 + Math.floor(ENDLESS.wave / 5) * 75;
      const bossKey = (Math.floor(ENDLESS.wave / 5) % 2) ? 'fat' : 'ala';
      g.p[1].deck = endlessShuffle(g.p[1].deck.concat(endlessShuffle(endlessCardPool()).slice(0, 6)));
      if (CARDS.teo) g.p[1].deck.push('teo');
      if (CARDS.ner) g.p[1].deck.push('ner');
      if (CARDS[bossKey]) g.p[1].deck.push(bossKey);
      g.p[1].hand = g.p[1].hand.slice(0, 4);
    }
    endlessSave();
    if (typeof window.render === 'function') window.render();
  } catch (e) {
    console.error('[Endless] start failed', e); API.show(); toast('เริ่ม Endless Hunt ไม่สำเร็จ');
  }
}
function endlessResume() {
  if (!ENDLESS.active && !endlessLoad()) return toast('ไม่พบรันที่บันทึกไว้');
  closeModal();
  if (ENDLESS.phase === 'reward') { API.show(); endlessShowRewardChoices(); return; }
  if (ENDLESS.phase === 'campfire') { API.show(); endlessShowCampfire(); return; }
  if (ENDLESS.phase === 'battle') {
    const gNow = curG();
    if (gNow && gNow.p && !gNow.over && gNow._mxEndless) { API.hide(); endlessSave(); return; }
    const snapshot = ENDLESS.state;
    API.hide();
    try {
      ENDLESS_STARTING = true;
      try { window.startGame(); } finally { ENDLESS_STARTING = false; }
      if (snapshot) window.G = JSON.parse(JSON.stringify(snapshot));
      const g = curG(); if (g) { g._mxEndless = 1; g._mxDone = false; endlessFixHp(g); }
      sel = null; busy = false; TGX_LOCK = 0;
      if (typeof window.render === 'function') window.render();
      endlessSave();
    } catch (e) { console.error('[Endless] restore failed', e); API.show(); toast('กู้คืนการต่อสู้ไม่สำเร็จ'); }
  }
}
function endlessMakeChoices() {
  const pool = endlessCardPool(), buffs = [
    { type:'buff', id:'atk10', icon:'⚔️', name:'สัญชาตญาณนักล่า', desc:'ยูนิตฝั่งเราที่เรียกลงสนามใหม่ ATK +10%' },
    { type:'buff', id:'armor30', icon:'🛡️', name:'เกราะเสริม', desc:'ยูนิตฝั่งเราได้รับเกราะเริ่มต้น 30' },
    { type:'buff', id:'hp15', icon:'❤️', name:'พลังชีวิตโบราณ', desc:'ยูนิตฝั่งเราที่เรียกใหม่มี Max HP และ HP +15%' }
  ];
  const cards = endlessShuffle(pool).slice(0, 2).map(k => ({ type:'card', key:k, icon:CARDS[k].k==='m'?'🐲':'🧰', name:CARDS[k].n, desc:CARDS[k].d || 'เพิ่มการ์ดลงเด็คชั่วคราว' }));
  const extras = endlessShuffle(buffs).slice(0, 1).map(x => x);
  if (Math.random() < .65) extras.push({ type:'heal', icon:'❤️', name:'เสบียงฟื้นฟู', desc:'ฟื้นฟู HP ผู้เล่น 100 หน่วย' });
  const all = endlessShuffle(cards.concat(extras));
  while (all.length < 3) all.push({ type:'heal', icon:'❤️', name:'เสบียงฟื้นฟู', desc:'ฟื้นฟู HP ผู้เล่น 100 หน่วย' });
  return all.slice(0, 3);
}
function endlessShowRewardChoices() {
  if (!ENDLESS.active) return;
  const choices = ENDLESS.choices || [];
  openModal(`<div class="mx-mh"><h3>🏆 ผ่านชั้น ${ENDLESS.wave}</h3></div>
    <p class="mx-desc">เลือกของรางวัล 1 อย่างเพื่อเพิ่มพลังให้รันนี้เท่านั้น</p>
    ${choices.map((c,i)=>`<button class="mx-mode" data-act="endlessReward" data-i="${i}"><b>${c.icon}</b><span><strong>${esc(c.name)}</strong><small>${esc(c.desc)}</small></span></button>`).join('')}
    <div class="mx-dim-t">เด็คชั่วคราว ${ENDLESS.deck.length} ใบ · HP ${curG()?.p?.[0]?.hp ?? '—'}</div>`);
}
function endlessAfterReward() {
  if (ENDLESS.wave % 5 === 0) {
    ENDLESS.phase = 'campfire'; endlessSave(); endlessShowCampfire();
  } else { ENDLESS.wave++; endlessStartBattle(); }
}
function endlessChooseReward(i) {
  const c = ENDLESS.choices[i]; if (!c) return;
  if (c.type === 'card' && c.key && CARDS[c.key]) ENDLESS.deck.push(c.key);
  else if (c.type === 'buff' && c.id) { if (!ENDLESS.buffs.includes(c.id)) ENDLESS.buffs.push(c.id); }
  else if (c.type === 'heal') { ENDLESS.hp=Math.min(hunterCap(),(ENDLESS.hp||hunterCap())+100); const g=curG(); if(g&&g.p) g.p[0].hp=ENDLESS.hp; }
  ENDLESS.choices = []; endlessSave(); endlessAfterReward();
}
function endlessShowCampfire() {
  if (!ENDLESS.active) return;
  const deck = ENDLESS.deck;
  openModal(`<div class="mx-mh"><h3>🔥 จุดพักแรม · ก่อนชั้น ${ENDLESS.wave + 1}</h3></div>
    <p class="mx-desc">เลือกพัก 1 อย่างก่อนออกล่าต่อ</p>
    <button class="mx-mode" data-act="endlessCampHeal"><b>❤️</b><span><strong>พักฟื้น</strong><small>ฟื้นฟู HP ผู้เล่น 150 หน่วย (ไม่เกินเลือดสูงสุด)</small></span></button>
    <div class="mx-desc"><b>หรือถอดการ์ด 1 ใบออกจากเด็คชั่วคราว</b></div>
    <div class="mx-camp-deck">${deck.map((k,i)=>`<button class="mx-mode" data-act="endlessRemove" data-i="${i}"><b>🃏</b><span><strong>${esc(CARDS[k]?.n || k)}</strong><small>ถอดใบนี้ออกจากเด็ค</small></span></button>`).join('')}</div>`);
}
function endlessCampfireHeal() {
  ENDLESS.hp=Math.min(hunterCap(),(ENDLESS.hp||hunterCap())+150); const g=curG(); if(g&&g.p) g.p[0].hp=ENDLESS.hp;
  ENDLESS.phase='battle'; ENDLESS.wave++; endlessSave(); endlessStartBattle();
}
function endlessRemoveCard(i) {
  if (i<0 || i>=ENDLESS.deck.length) return;
  ENDLESS.deck.splice(i,1);
  if (ENDLESS.deck.length < 15) {
    const pool=endlessCardPool(); while(ENDLESS.deck.length<15) ENDLESS.deck.push(endlessRandom(pool));
  }
  ENDLESS.phase='battle'; ENDLESS.wave++; endlessSave(); endlessStartBattle();
}
function endlessFinishBattle(res, g) {
  if (!ENDLESS.active) return;
  if (g && g.p && g.p[0]) ENDLESS.hp = g.p[0].hp;
  if (res === 'win') {
    const best = Math.max(endlessBest(), ENDLESS.wave);
    ENDLESS.best = best;
    try { localStorage.setItem(ENDLESS_KEYS.best, JSON.stringify(best)); } catch(e) {}
    ENDLESS.phase='reward'; ENDLESS.state = null; ENDLESS.choices = endlessMakeChoices();
    endlessOvLabel('▶ ไปต่อชั้นถัดไป');
    endlessSave(); API.show(); endlessShowRewardChoices();
  } else {
    const lostWave = ENDLESS.wave, lostArch = ENDLESS.archetype || 'attack';
    const best = Math.max(endlessBest(), lostWave - 1);
    try { localStorage.setItem(ENDLESS_KEYS.best, JSON.stringify(best)); } catch(e) {}
    endlessClear(); ENDLESS.lastLoss = lostArch; endlessOvLabel('♾️ เริ่มรัน Endless ใหม่'); API.show();
    openModal(`<div class="mx-mh"><h3>💀 สิ้นสุดการล่า</h3></div>
      <p class="mx-desc">การล่าจบลงที่ชั้น ${lostWave} แล้ว สถิติสูงสุดของคุณคือชั้น ${best}</p>
      <div class="mx-row"><button class="mx-btn" data-act="endlessStart" data-archetype="${lostArch}">เริ่มรันใหม่</button><button class="mx-btn alt" data-act="close">กลับล็อบบี้</button></div>`);
  }
}
function endlessOvLabel(t) { try { const b = document.querySelector('#ov > button'); if (b) b.textContent = t; } catch (e) {} }
function endlessOverlayContinue() {                          // ปุ่มบนหน้าจอจบเกมระหว่างเล่น Endless: เล่นต่อในโหมดเดิมเสมอ ไม่หลุดไปโหมดปกติ
  const ov = document.getElementById('ov');
  if (ENDLESS.active && ENDLESS.phase !== 'idle') {
    if (ov) ov.style.display = 'none';
    if (ENDLESS.phase === 'reward') { API.show(); endlessShowRewardChoices(); }
    else if (ENDLESS.phase === 'campfire') { API.show(); endlessShowCampfire(); }
    else endlessStartBattle();                               // ชั้นเดิมยังไม่จบ/กู้คืน -> เริ่มชั้นนี้ใหม่ต่อเนื่อง
    return true;
  }
  if (ENDLESS.lastLoss) {                                    // แพ้แล้ว: เริ่มรันใหม่ด้วยชุดเริ่มต้นเดิมทันที
    const a = ENDLESS.lastLoss; ENDLESS.lastLoss = null;
    if (ov) ov.style.display = 'none';
    endlessStart(a); return true;
  }
  return false;
}
function endlessAbandon() {
  endlessClear(); closeModal(); openModal(modeHTML()); toast('ลบรัน Endless Hunt ที่บันทึกไว้แล้ว');
}
function endlessInit() {
  endlessBest();
  if (!document.getElementById('mx-endless-css')) {
    const st=document.createElement('style'); st.id='mx-endless-css';
    st.textContent='#mhx .mx-camp-deck{max-height:42vh;overflow:auto}#mhx .mx-section-title{color:#f0cf72;margin:12px 0 7px;font-size:13px}#mx-endless-exit{display:none;position:fixed;z-index:151;top:calc(8px + env(safe-area-inset-top,0px));right:8px;flex:none;padding:7px 10px;border:1px solid #c9a24b;border-radius:12px;background:#111d;color:#f0cf72;font:700 12px system-ui;box-shadow:0 2px 8px #0009}';
    document.head.appendChild(st);
  }
  if (!document.getElementById('mx-endless-exit')) {
    const b=document.createElement('button'); b.id='mx-endless-exit'; b.textContent='↩ บันทึก / ออก';
    b.onclick=()=>{ endlessSave(); endlessSuspend(); API.show(); openModal(endlessStarterHTML()); };
    document.body.appendChild(b);
  }
  setInterval(()=>{
    const g=curG(), active=!!(ENDLESS.active && ENDLESS.phase==='battle' && g && g.p && !g.over && !(g.eng>0) && !(typeof TGX_LOCK !== 'undefined' && TGX_LOCK>0) && !root.classList.contains('on'));
    const b=document.getElementById('mx-endless-exit'); if(b) b.style.display=active?'block':'none';
    if(active) endlessSave();
  }, 700);
}

/* ---- เลือกโหมด / ระดับความยาก ---- */
function modeHTML() {
  const B = CONFIG.battle, rw = r => `🪙${r.gold} 💎${r.gems}`;
  return `<div class="mx-mh"><h3>⚔ เลือกโหมดเล่น</h3><button class="mx-x" data-act="close">✕</button></div>
    ${presetBarHTML('mode')}
    <button class="mx-mode" data-act="modeAI"><b>🤖</b><span><strong>เล่นคนเดียว (VS AI)</strong><small>ต่อสู้กับ AI · เลือกระดับความยากได้</small></span></button>
    <button class="mx-mode" data-act="modeQuest"><b>🗺</b><span><strong>โหมดด่านล่า (Hunt Quests)</strong><small>ผ่านด่าน 1★–5★ สู้บอสประจำด่าน · รับรางวัลผ่านด่านครั้งแรก</small><small class="mx-rw">ผ่านแล้ว ${questDone()}/${QUESTS.length} ด่าน</small></span></button>
    <button class="mx-mode" data-act="modeFriend"><b>👥</b><span><strong>เล่นกับเพื่อน</strong><small>เพิ่มเพื่อนด้วยรหัส · ท้าสู้เด็คเพื่อน (AI คุม) หรือชวนสู้สดผ่านอินเทอร์เน็ต</small><small class="mx-rw">🤖 เด็คเพื่อน ชนะ ${rw(B.friend.win)} · แพ้ ${rw(B.friend.lose)}</small><small class="mx-rw">⚔ PvP สด ชนะ ${rw(B.liveFriend.win)} · แพ้ ${rw(B.liveFriend.lose)}</small><small class="mx-rw">รับรางวัลโหมดเพื่อนได้ ${B.liveFriend.dailyLimit} เกม/วัน</small></span></button>
    <button class="mx-mode" data-act="modeRaid"><b>🐉</b><span><strong>เรดบอส (Elder Dragon Raid)</strong><small>เลือกสู้ Alatreon ราชันย์แห่งธาตุ หรือ Fatalis มังกรดำแห่งตำนาน · 12 เทิร์น · วัดดาเมจรวม · แยกอันดับ</small><small class="mx-rw">สูงสุด: Alatreon ${fmt(S.raid.best)} · Fatalis ${fmt(S.raidFat.best)}</small></span></button>
    <button class="mx-mode" data-act="modeCnd"><b>🎯</b><span><strong>โหมดท้าทาย (Challenge)</strong><small>จัดเด็คตามเงื่อนไขพิเศษ เช่น ห้าม Disaster · ธาตุบังคับ · ปรับ Cost/ATK</small><small class="mx-rw">ผ่านแล้ว ${cndDone()}/${CNDS.length} เควสต์</small></span></button>
    <button class="mx-mode sbx" data-act="sbxOpen"><b>🧪</b><span><strong>ทดลองการ์ด / เอฟเฟกต์ (Sandbox)</strong><small>เลือกการ์ดอะไรก็ได้ · เลือกคู่ซ้อม/บอส · ดูคอมโบ เสียง อนิเมชัน</small><small class="mx-rw">🛡 แยกจากไอดีหลัก 100% — ไม่มีรางวัล ไม่นับแพ้ชนะ</small></span></button>
    <button class="mx-mode" data-act="modeEndless"><b>♾️</b><span><strong>Endless Draft Hunt</strong><small>เด็คชั่วคราว · เลือกรางวัลทุกชั้น · พักแรมทุก 5 ชั้น · HP ต่อเนื่อง</small><small class="mx-rw">สถิติสูงสุด: ชั้น ${endlessBest()}</small></span></button>`;
}
function diffHTML() {
  const B = CONFIG.battle, rw = r => `🪙${r.gold} 💎${r.gems}`;
  return `<div class="mx-mh"><h3>🤖 เลือกระดับความยาก</h3><button class="mx-x" data-act="close">✕</button></div>
    ${presetBarHTML('diff')}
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
  const rows = S.friends.map(f => `<div class="mx-frow">${profileAvatarHTML(f.avatar, 'mx-avatar mx-friend-avatar')}<div><b>${esc(f.name)}</b>${titleChipHTML(f.title)}<small> #${esc(f.code)}</small></div>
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
    S.friends.push({ uid: d.id, code, name: String(d.data().name || 'ผู้เล่น').slice(0, 16), avatar: profileAvatar(d.data().avatar), title: validTitleId(d.data().title) });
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
    const f = S.friends.find(x => x.uid === uid); if (f) { f.name = String(d.name || f.name).slice(0, 16); f.avatar = profileAvatar(d.avatar || f.avatar); f.title = validTitleId(d.title); save(); }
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
const LIVE_FX_OK = { f: 1, g: 1, fd: 1, und: 1, apfx: 1, h: 1, x: 1, fld: 1, blood: 1, sdg: 1, sctr: 1, ndash: 1, goil: 1, mv: 1 };   // fx ที่เป็นข้อมูลล้วน (ไม่มี DOM/ออบเจ็กต์) ส่งไปเล่นซ้ำฝั่งตรงข้ามได้
const LIVE_SND_OK = { tgxRoarPlay: 1, kusRoarPlay: 1, gzRoarPlay: 1, djRoarPlay: 1, rjRoarPlay: 1, ggRoarPlay: 1, mzRoarPlay: 1, gosSnd: 1, glaRoarSnd: 1 };   // ฟังก์ชันเล่นเสียงคำราม
const LIVE_WAVE_OK = { tgxWave: 1, gosWave: 1 };                                                                                                        // คลื่นเสียงรอบตัวยูนิต (ภาพล้วน)
const LIVE_SFX_SKIP = { draw: 1, slide: 1, hit: 1, play: 1, click: 1 };                                                                                  // เสียงที่ fx ฝั่งรับเล่นเองอยู่แล้ว/เป็นเสียง UI ของผู้เล่น
function liveJson(v) {                                                          // JSON.stringify ที่ไม่ล้มเมื่อมีเอฟเฟกต์ค้าง (tgxFx.al / eng / engd / kd อ้างย้อนกลับมาที่ G)
  const known = function (k, x) {
    if (x && typeof x === 'object') {
      if (k === 'eng' || k === 'engd' || k === 'kd') return 1;                   // ออบเจ็กต์อนิเมชันของเอฟเฟกต์ที่ยังเล่นอยู่ (ฝั่งรับปลดเองไม่ได้ จึงส่งเป็นธงแล้วล้างตอนรับ)
      if (k === 'al' && Array.isArray(x) && this && typeof this.t0 === 'number') return [];
      if (k !== '' && typeof window !== 'undefined' && x === window.G) return undefined;
    }
    return x;
  };
  try { return JSON.stringify(v, known); }
  catch (e) {                                                                    // เผื่อเอฟเฟกต์ใหม่ที่ยังไม่รู้จัก: ตัดวงอ้างอิงทั่วไป
    const stack = [];
    return JSON.stringify(v, function (k, x) {
      x = known.call(this, k, x);
      if (!x || typeof x !== 'object') return x;
      while (stack.length && stack[stack.length - 1] !== this) stack.pop();
      if (stack.indexOf(x) >= 0) return undefined;
      stack.push(x); return x;
    });
  }
}
function liveTimeEnc(v, now) {                                                  // timestamp (ms) -> {__ago} : นาฬิกาสองเครื่องไม่ตรงกัน เอฟเฟกต์ที่คำนวณจาก Date.now()-t0 จะเพี้ยนถ้าไม่แปลง
  if (!v || typeof v !== 'object') return;
  Object.keys(v).forEach(k => {
    const x = v[k];
    if (typeof x === 'number' && x > 1.5e12 && x < now + 3.6e6) v[k] = { __ago: Math.max(0, now - x) };
    else if (x && typeof x === 'object') liveTimeEnc(x, now);
  });
}
function liveTimeDec(v, now) {
  if (!v || typeof v !== 'object') return;
  Object.keys(v).forEach(k => {
    const x = v[k];
    if (x && typeof x === 'object') {
      if (typeof x.__ago === 'number' && Object.keys(x).length === 1) v[k] = now - x.__ago;
      else liveTimeDec(x, now);
    }
  });
}
function liveTransform(state, flip) {
  const x=JSON.parse(liveJson(state));
  if(flip){const p=x.p[0];x.p[0]=x.p[1];x.p[1]=p;x.cur=1-(x.cur||0);}
  if(!flip)return x;   // host: สถานะหลักอยู่ในมุมมองของ host อยู่แล้ว — ห้ามพลิกเจ้าของยูนิต (o) โดยไม่สลับฝั่ง ไม่งั้นยูนิตกับแถวไม่ตรงกัน
  const walk=v=>{if(!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(walk);return;}Object.keys(v).forEach(k=>{if(k==='o'&&(v[k]===0||v[k]===1))v[k]=1-v[k];else walk(v[k]);});};
  walk(x); return x;
}
function liveCanonicalState() { const g=curG(); if(!g)return null; const state=liveTransform(g,LIVE.role==='guest'); if(Array.isArray(state.log)&&state.log.length>40)state.log=state.log.slice(-40); if(Array.isArray(state._mxLiveEvents)&&state._mxLiveEvents.length>150)state._mxLiveEvents=state._mxLiveEvents.slice(-150); liveTimeEnc(state,Date.now()); return state; }
function liveLocalState(state) { const x=liveTransform(state,LIVE.role==='guest'); liveTimeDec(x,Date.now()); return x; }
function subscribeLiveRoom(id) {
  if(LIVE.roomUnsub){try{LIVE.roomUnsub()}catch(e){}}
  LIVE.roomId=id; LIVE.roomRef=liveRoomRef(id);
  LIVE.roomUnsub=AUTH.fs.onSnapshot(LIVE.roomRef,snap=>{
    if(!snap.exists())return;
    const d=snap.data(); LIVE.roomData=d;
    if(d.status==='ready' && LIVE.role==='host') { openModal(liveRoomHTML()); return; }
    if((d.status==='playing'||d.status==='finished')&&d.state){
      if(d.updatedBy===AUTH.user.uid){LIVE.lastRev=Math.max(LIVE.lastRev,+d.rev||0);if(curG())LIVE.lastSig=liveJson(curG());return;}
      if((+d.rev||0)>LIVE.lastRev || !LIVE.active){applyLiveSnapshot(d);}
      return;
    }
    if(d.status==='abandoned' && d.abandonedBy!==AUTH.user.uid){
      const g=curG();
      if(g&&!(g._mxLivePvP&&g._mxAbandonHandled)){
        g._mxAbandonHandled=true; g.over=true; g._mxSurrenderBy=d.abandonedBy;
        try{window.sel=null;window.busy=false;window.TGX_LOCK=0;if(typeof window.tgxFxClear==='function')window.tgxFxClear();}catch(e){}
        if(!g._mxDone){g._mxDone=true;try{showReward('win',g);}catch(e){console.error('[LIVE] abandon reward',e);}}
        const t=document.getElementById('ovt');if(t)t.textContent='ชนะ! อีกฝ่ายยอมแพ้';
        const ov=document.getElementById('ov');if(ov)ov.style.display='flex';
        try{window.render()}catch(e){}
      }
      toast('อีกฝ่ายยอมแพ้หรือออกจากเกมแล้ว');
      setTimeout(()=>cleanupLive(false),300);
    }
    if(d.status==='cancelled' && LIVE.active){toast('ห้องต่อสู้ถูกยกเลิก');cleanupLive(false);API.show();}
  },e=>{console.warn('[LIVE] room listener',e);toast('เชื่อมต่อห้องต่อสู้ไม่ได้: '+authErrorText(e));});
}
function liveSanitize(g) {                                   // สถานะที่รับมาอาจถูกส่งกลางอนิเมชันของอีกฝั่ง: ล้างล็อก/ธงอนิเมชัน + กันค่าผิดปกติ
  g.eng = 0;
  (g.p || []).forEach(P => {
    P.hp = Math.max(0, Math.round(Number(P.hp) || 0));
    (P.b || []).forEach((u, i) => {
      if (!u) return;
      if (u.eng) u.eng = 0;                                  // ธงเอฟเฟกต์กลืนกินของอีกฝั่งที่ยังเล่นไม่จบ — ฝั่งรับไม่มีตัวจับเวลาปลด จึงต้องล้างเอง
      if (u.engd) u.engd = 0;
      if (u.kd) u.kd = 0;
      u.hp = Math.max(0, Number(u.hp) || 0);
      if (u.hp <= 0) P.b[i] = null;                           // ยูนิต HP หมดแล้วต้องไม่ค้างบนสนาม
    });
  });
  try { window.TGX_LOCK = 0; if (typeof window.tgxFxClear === 'function') window.tgxFxClear(); } catch (e) {}   // ล็อกจากอนิเมชันเก่าที่ถูกแทนที่ด้วยสถานะใหม่จะไม่มีวันปลดเอง
}
function applyLiveSnapshot(d) {
  if(!d.state)return;
  LIVE.active=true; LIVE.applying=true; LIVE.lastRev=+d.rev||0;
  try {
    const g=liveLocalState(d.state); g._openingDeal=false; g._openingDealShown=[];
    liveSanitize(g);
    g._mxLv='friend'; g._mxLivePvP=true; g._mxFriend=LIVE.role==='guest'?(d.hostName||'เพื่อน'):(d.guestName||'เพื่อน');
    if(g.over)g._mxDone=false;
    const pending=[],after=[];
    (Array.isArray(g._mxLiveEvents)?g._mxLiveEvents:[]).forEach(ev=>{
      if(!ev||!ev.id||LIVE.seenEvents[ev.id])return;
      LIVE.seenEvents[ev.id]=1;
      if(ev.by!==((AUTH.user&&AUTH.user.uid)||''))pending.push(ev);
    });
    window.G=g; window.sel=null; window.busy=false; window.fxq=[];
    pending.forEach(ev=>{
      if(ev.t==='attack'&&Number.isInteger(ev.s)&&ev.s>=0)window.fxq.push({t:'b',o:ev.o?1:0,s:ev.s,dx:Number(ev.dx)||0});
      else if(ev.t==='play'&&Number.isInteger(ev.s)&&ev.s>=0&&ev.key&&CARDS[ev.key]){   // อีกฝั่งลงยูนิต: เล่นอนิเมชันบินจากมือศัตรูลงช่อง (เหมือนบอทลงการ์ด)
        const eb=document.getElementById('eb'),r=eb?eb.getBoundingClientRect():null;
        if(r)window.fxq.push({t:'p',key:ev.key,k:'m',o:ev.o?1:0,s:ev.s,src:null,rect:{left:r.left+r.width/2-38,top:r.top,width:76,height:128},tgt:null});
      }
      else if(ev.t==='fx'&&ev.f&&LIVE_FX_OK[ev.f.t]){const f=Object.assign({},ev.f);if(f.o!=null)f.o=f.o?1:0;window.fxq.push(f);}
      else if(ev.t==='sfx'&&typeof ev.n==='string'){after.push(()=>{if(typeof window.sfx==='function')window.sfx(ev.n)});}
      else if(ev.t==='snd'&&LIVE_SND_OK[ev.fn]){after.push(()=>{if(typeof window[ev.fn]==='function')window[ev.fn]()});}
      else if(ev.t==='wave'&&LIVE_WAVE_OK[ev.fn]&&Number.isInteger(ev.s)){after.push(()=>{const u=g.p[ev.o?1:0]&&g.p[ev.o?1:0].b[ev.s];if(u&&typeof window[ev.fn]==='function')window[ev.fn](u)});}
      else if(ev.t==='item'&&Number.isInteger(ev.s)&&ev.s>=0){
        const el=document.querySelector('.slot[data-o="'+(ev.o?1:0)+'"][data-s="'+ev.s+'"]');
        if(ev.kind==='sbb'&&el){const r=el.getBoundingClientRect();window.fxq.push({t:'boom',o:ev.o?1:0,rect:{left:r.left,top:r.top,width:r.width,height:r.height}})}
        else if(ev.kind==='fb')window.fxq.push({t:'g',o:ev.o?1:0,s:ev.s,c:'kshake',ms:560});
      }
    });
    API.hide(); clearReward();
    if(g.over){const title=document.getElementById('ovt'),ov=document.getElementById('ov');if(title)title.textContent=g.p&&g.p[0]&&g.p[0].hp<=0?'พ่ายแพ้...':'ชัยชนะ! 🏆';if(ov)ov.style.display='flex';}
    if(typeof window.render==='function')window.render();
    setTimeout(()=>{if(window.G!==g)return;after.slice(0,40).forEach(fn=>{try{fn()}catch(e){}})},40);
    setTimeout(()=>{if(window.G!==g||g.over||g.cur!==0)return;try{if(typeof window.mxLivePassives==='function')window.mxLivePassives()}catch(e){console.error('[LIVE] passives',e)}},700);   // พาสซีฟที่มีอนิเมชัน (Fatalis/Valstrax) ปล่อยบนเครื่องเจ้าของในเทิร์นตัวเอง   // เสียง/คลื่นเสียงเล่นหลังวาดช่องเสร็จ
    LIVE.lastSig=liveJson(g); if(g.over)setTimeout(()=>{LIVE.active=false;},5000);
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
    LIVE.role='host';LIVE.active=false;LIVE.lastRev=0;LIVE.lastSig='';LIVE.seenEvents={};LIVE.eventSeq=0;LIVE.roomData=d;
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
    LIVE.role='guest';LIVE.active=false;LIVE.lastRev=0;LIVE.lastSig='';LIVE.seenEvents={};LIVE.eventSeq=0;LIVE.roomData=Object.assign({},d,{guestUid:AUTH.user.uid,guestName:liveName(),status:'ready'});
    subscribeLiveRoom(id); openModal(liveRoomHTML()); toast('เข้าร่วมห้องแล้ว รอเจ้าของห้องเริ่มเกม');
  } catch(e){console.error('[LIVE] join room',e);toast('เข้าร่วมห้องไม่สำเร็จ: '+authErrorText(e));}
}
async function startLiveMatch() {
  if(LIVE.role!=='host'||!LIVE.roomId||!LIVE.roomData||LIVE.roomData.status!=='ready')return toast('เพื่อนยังไม่ได้เข้าร่วมห้อง');
  const d=LIVE.roomData;
  if(!d.guestDeck||d.guestDeck.length<CONFIG.deck.size)return toast('เด็คของเพื่อนยังไม่พร้อม');
  try {
    LIVE.active=true;LIVE.lastRev=0;LIVE.lastSig='';LIVE.seenEvents={};LIVE.eventSeq=0;
    startBattle(null,{uid:d.guestUid,name:d.guestName||'เพื่อน',deck:d.guestDeck.slice(0,CONFIG.deck.size)});
    await new Promise(r=>setTimeout(r,250));
    const g=curG(); if(!g)return toast('เริ่มเกมไม่สำเร็จ');
    g._mxLivePvP=true; g._mxLv='friend';
    const state=liveCanonicalState();
    await AUTH.fs.updateDoc(LIVE.roomRef,{status:'playing',state,rev:1,turnUid:d.hostUid,updatedBy:AUTH.user.uid,updatedAt:Date.now()});
    LIVE.lastRev=1;LIVE.lastSig=liveJson(g);LIVE.roomData=Object.assign({},d,{status:'playing',rev:1,turnUid:d.hostUid});
    toast('เริ่มการต่อสู้สดแล้ว!');
  } catch(e){console.error('[LIVE] start match',e);LIVE.active=false;toast('เริ่มเกมออนไลน์ไม่สำเร็จ: '+authErrorText(e));}
}
function recordLiveActionEvent(ev) {
  const g=curG(); if(!LIVE.active||LIVE.applying||!g||!AUTH.user||!ev)return;
  if(!Array.isArray(g._mxLiveEvents))g._mxLiveEvents=[];
  ev.id=AUTH.user.uid+':'+(++LIVE.eventSeq); ev.by=AUTH.user.uid; ev.at=Date.now();
  g._mxLiveEvents.push(ev); if(g._mxLiveEvents.length>150)g._mxLiveEvents.splice(0,g._mxLiveEvents.length-150);
}
function liveCaptureFx() {                                   // ก่อน render กินคิวอนิเมชัน: คัดลอก fx ที่เป็นข้อมูลล้วนไปเป็นอีเวนต์ให้ฝั่งตรงข้ามเล่นซ้ำ (ตัวเลขดาเมจ/บัฟ/ฮีล/เรืองแสง ฯลฯ)
  const g = curG(), q = window.fxq; if (!g || !Array.isArray(q) || !q.length) return;
  q.forEach(f => {
    if (!f || f.__lv || !LIVE_FX_OK[f.t]) return; f.__lv = 1;
    const c = {}; Object.keys(f).forEach(k => { const v = f[k]; if (v == null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') c[k] = v; });
    recordLiveActionEvent({ t: 'fx', f: c });
  });
}
function installLiveActionEventHooks() {
  const oldSfx = window.sfx;                                   // เสียงเอฟเฟกต์ที่ฝั่งเราเล่น -> ส่งชื่อให้ฝั่งตรงข้ามเล่นด้วย
  if (typeof oldSfx === 'function' && !oldSfx.__live) {
    let lastN = '', lastAt = 0;
    const w = function (n) { if (LIVE.active && !LIVE.applying && typeof n === 'string' && !LIVE_SFX_SKIP[n]) { const t = Date.now(); if (n !== lastN || t - lastAt > 150) { lastN = n; lastAt = t; recordLiveActionEvent({ t: 'sfx', n }); } } return oldSfx.apply(this, arguments); };
    w.__live = 1; window.sfx = w;
  }
  Object.keys(LIVE_SND_OK).forEach(fn => {                     // เสียงคำรามของการ์ดแต่ละใบ
    const old = window[fn]; if (typeof old !== 'function' || old.__live) return;
    const w = function () { if (LIVE.active && !LIVE.applying) recordLiveActionEvent({ t: 'snd', fn }); return old.apply(this, arguments); };
    w.__live = 1; window[fn] = w;
  });
  Object.keys(LIVE_WAVE_OK).forEach(fn => {                    // คลื่นเสียงรอบตัวยูนิต
    const old = window[fn]; if (typeof old !== 'function' || old.__live) return;
    const w = function (u) { try { if (LIVE.active && !LIVE.applying && u && typeof u.o === 'number') { const s = window.slotOf(u); if (s >= 0) recordLiveActionEvent({ t: 'wave', fn, o: u.o ? 1 : 0, s }); } } catch (e) {} return old.apply(this, arguments); };
    w.__live = 1; window[fn] = w;
  });
  ['attackUnit','attackPlayer'].forEach(name=>{
    const old=window[name]; if(typeof old!=='function'||old.__liveActionEvents)return;
    const wrapped=function(attacker,target){
      const g=curG(),before=g?g.ap:0,wasAt=!!(attacker&&attacker.at),slot=attacker&&typeof window.slotOf==='function'?window.slotOf(attacker):-1;
      const targetSlot=target&&typeof window.slotOf==='function'?window.slotOf(target):-1;
      const result=old.apply(this,arguments);
      if(g&&g===curG()&&attacker&&!wasAt&&attacker.at&&g.ap<before&&slot>=0)
        recordLiveActionEvent({t:'attack',o:attacker.o?1:0,s:slot,dx:target&&targetSlot>=0?targetSlot-slot:0});
      return result;
    };
    wrapped.__liveActionEvents=1; window[name]=wrapped;
  });
  const oldPlay=window.playCard;
  if(typeof oldPlay==='function'&&!oldPlay.__liveActionEvents){
    const wrapped=function(p,i,slot,target){
      const g=curG(),key=g&&g.p&&g.p[p]&&g.p[p].hand[i],targetSide=target&&target.o,targetSlot=target&&typeof window.slotOf==='function'?window.slotOf(target):-1;
      const ok=oldPlay.apply(this,arguments);
      if(ok&&p===0&&target&&targetSlot>=0&&(key==='sbb'||key==='fb'))recordLiveActionEvent({t:'item',kind:key,o:targetSide?1:0,s:targetSlot});
      if(ok&&p===0&&key&&CARDS[key]&&CARDS[key].k==='m'&&g&&Number.isInteger(g.ls)&&g.ls>=0)recordLiveActionEvent({t:'play',key,o:0,s:g.ls});
      return ok;
    };
    wrapped.__liveActionEvents=1; window.playCard=wrapped;
  }
}
function scheduleLivePublish(force) {
  if(!LIVE.active||LIVE.applying||!curG())return;
  if(force)LIVE.forcePublish=true;
  clearTimeout(LIVE.publishTimer);
  LIVE.publishTimer=setTimeout(()=>publishLiveState(LIVE.forcePublish),100);
}
function publishLiveState(force) {                          // เข้าคิวทีละงาน: กดจบเทิร์นเร็วหลังทำแอ็กชันอยู่ ต้องไม่ให้สถานะ "ยังเป็นตาเรา" ไปเขียนทับ "ส่งตาให้อีกฝ่าย"
  if (force) LIVE.forcePublish = true;
  LIVE.pubQ = (LIVE.pubQ || Promise.resolve()).catch(() => {}).then(() => publishLiveStateNow(force || LIVE.forcePublish));
  return LIVE.pubQ;
}
async function publishLiveStateNow(force) {
  const g=curG(); if(!LIVE.active||LIVE.applying||!g||!LIVE.roomRef)return;
  if(g.cur!==0&&!force&&!g.over)return;
  const localSig=liveJson(g); if(localSig===LIVE.lastSig&&!force)return;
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
  const g=curG(); if(!LIVE.active||!g||g.over||g.cur!==0||LIVE.ending)return;
  if((g.eng||0)>0||(window.TGX_LOCK||0)>0){LIVE.pendingEnd=Date.now();return;}   // อนิเมชันยังเล่นอยู่: จำไว้แล้วจบเทิร์นให้เองเมื่อเสร็จ (ไม่ทิ้งการกดเงียบ ๆ)
  LIVE.pendingEnd=0; LIVE.ending=true;
  try{window.sel=null;window.endStun(0);window.beginTurn(1);}
  catch(e){console.error('[LIVE] end turn',e);if(g.cur===0)g.cur=1;}   // เอฟเฟกต์ต้นเทิร์นอีกฝั่งพัง: ต้องยังส่งตาต่อ ไม่ให้เกมค้างรอกัน
  try{window.busy=false;window.render();}catch(e){console.error('[LIVE] end turn render',e);}
  scheduleLivePublish(true);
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
  clearTimeout(LIVE.publishTimer);LIVE.active=false;LIVE.role=null;LIVE.roomId=null;LIVE.roomRef=null;LIVE.roomData=null;LIVE.lastRev=0;LIVE.lastSig='';LIVE.forcePublish=false;LIVE.seenEvents={};LIVE.eventSeq=0;
}
function installLiveGameHooks() {
  try { installLiveActionEventHooks();
    if(typeof window.render==='function'&&!window.render.__livePvp){const old=window.render;const wrapped=function(){if(LIVE.active&&!LIVE.applying){try{liveCaptureFx()}catch(e){}}const r=old.apply(this,arguments);if(LIVE.active&&!LIVE.applying)scheduleLivePublish(false);return r;};wrapped.__livePvp=1;window.render=wrapped;}
    document.addEventListener('click',ev=>{
      if(!LIVE.active)return;
      const yes=ev.target.closest('#ewyes');
      if(yes){ev.preventDefault();ev.stopImmediatePropagation();const w=document.getElementById('ew');if(w)w.classList.remove('on');endLiveTurn();return;}
      const end=ev.target.closest('#end');
      if(end&&curG()&&curG().cur===0&&curG().ap<=0){ev.preventDefault();ev.stopImmediatePropagation();endLiveTurn();}
    },true);
    if(!LIVE.poller)LIVE.poller=setInterval(()=>{const g=curG();if(!LIVE.active||LIVE.applying||!g)return;
      if(LIVE.pendingEnd&&!g.over){if(Date.now()-LIVE.pendingEnd>8000)LIVE.pendingEnd=0;else if((g.eng||0)<=0&&(window.TGX_LOCK||0)<=0)endLiveTurn();}
      if(!g.over&&((g.eng||0)>0||(window.TGX_LOCK||0)>0)){   // ตัวกันค้าง: ล็อกอนิเมชันถูกถือนานเกินจริง (Fatalis นานสุด ~20 วิ) -> ปลดให้
        LIVE.lockSince=LIVE.lockSince||Date.now();
        if(Date.now()-LIVE.lockSince>24000){console.warn('[LIVE] animation lock timeout; releasing');window.TGX_LOCK=0;g.eng=0;window.busy=false;try{if(typeof window.tgxFxClear==='function')window.tgxFxClear();window.render();}catch(e){}LIVE.lockSince=0;}
      }else LIVE.lockSince=0;if(g.cur===0||g.over){const sig=liveJson(g);if(sig!==LIVE.lastSig)scheduleLivePublish(false);}},500);
  } catch(e){console.warn('[LIVE] game hooks',e);}
}

function needDeckHTML() {
  const v = validateDeck(S.deck), er = v.errs.slice(0, 3).map(e => `<li>${esc(e)}</li>`).join('');
  return `<div class="mx-mh"><h3>🃏 ยังเข้าเกมไม่ได้</h3><button class="mx-x" data-act="close">✕</button></div>
    <p class="mx-desc">ต้องจัดเด็คในคลังให้ครบ <b>${CONFIG.deck.size} ใบ</b> และถูกกฎก่อน จึงจะเริ่มเล่นได้</p>
    <ul class="mx-ul">${er}</ul>
    ${presetBarHTML('need')}
    <div class="mx-row"><button class="mx-btn alt" data-act="sbxOpen">🧪 ไปโหมดทดลอง (ไม่ต้องมีเด็คถูกกฎ · ไม่กระทบไอดีหลัก)</button></div>
    <div class="mx-row">${Object.keys(S.owned).length ? '' : '<button class="mx-btn alt" data-act="nav" data-p="gacha">✨ ไปสุ่มกาชา</button>'}<button class="mx-btn" data-act="nav" data-p="deck">ไปจัดเด็ค</button></div>`;
}

function act(a, d, el) {
  switch (a) {
    case 'nav': go(d.p); break;
    case 'claimdaily': claimDaily(d.id); break;
    case 'shopview': ensureShop(); openModal(shopInspectHTML(+d.i)); break;
    case 'shopbuy': buyShop(+d.i); break;
    case 'close': closeModal(); break;
    case 'fullscreen': toggleFS(); break;
    case 'battle': openModal(validateDeck(S.deck).ok ? modeHTML() : needDeckHTML()); break;
    case 'modeAI': openModal(diffHTML()); break;
    case 'modeQuest': openModal(questBoardHTML()); break;
    case 'modeCnd': openModal(cndBoardHTML()); break;
    case 'modeEndless': openModal(endlessStarterHTML()); break;
    case 'endlessStart': endlessStart(d.archetype); break;
    case 'endlessResume': endlessResume(); break;
    case 'endlessAbandon': endlessAbandon(); break;
    case 'endlessReward': endlessChooseReward(+d.i); break;
    case 'endlessCampHeal': endlessCampfireHeal(); break;
    case 'endlessRemove': endlessRemoveCard(+d.i); break;
    case 'sbxOpen': sbxOpen(); break;
    case 'sbxClose': sbxExit(true); closeModal(); break;
    case 'sbxOpp': SBX.opp = d.o; document.querySelectorAll('.sbx-opp').forEach(b => b.classList.toggle('on', b.dataset.o === SBX.opp)); break;
    case 'sbxAdd': sbxAdd(d.k); break;
    case 'sbxDel': sbxDel(d.k); break;
    case 'sbxRand': sbxRand(); break;
    case 'sbxPreset': sbxPreset(d.p); break;
    case 'sbxMine': sbxMine(); break;
    case 'sbxClear': SBX.deck = []; sbxRefreshAll(); break;
    case 'sbxTab': { const parts = String(d.f || '').split(':'); if (parts[0] === 'kind') SBX.tabKind = parts[1] || 'all'; else if (parts[0] === 'state') SBX.tabState = parts[1] || 'all'; document.querySelectorAll('[data-act="sbxTab"]').forEach(b => b.classList.toggle('on', b.dataset.f === 'kind:' + SBX.tabKind || b.dataset.f === 'state:' + SBX.tabState)); sbxApplyFilter(); break; }
    case 'sbxStart': sbxStart(); break;
    case 'achClaim': achClaim(d.id); break;
    case 'achEquip': achEquip(d.id); break;
    case 'achUnequip': achUnequip(); break;
    case 'cndPick': openModal(cndDetailHTML(+d.id)); break;
    case 'cndStart': startCnd(+d.id); break;
    case 'cndAuto': cndAutoBuild(+d.id, !!d.go); break;
    case 'modeRaid': closeModal(); go('raid'); break;
    case 'raidStart': startRaid(); break;
    case 'raidLB': raidLoadLB(true, raidSel()); break;
    case 'raidPick': if (RAIDS[d.b]) { UI.raidBoss = d.b; renderView(true); } break;
    case 'questPick': { const id = +d.id; if (!questUnlocked(id)) toast('ผ่านด่านก่อนหน้าก่อนจึงจะปลดล็อก'); else openModal(questDetailHTML(id)); break; }
    case 'questStart': startQuest(+d.id); break;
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
    case 'inspect': if (d.k) { openModal(inspectHTML(d.k)); if (clearNew(d.k)) renderView(true); } break;
    case 'rvopen': rvOpen(); break;
    case 'rvflip': rvFlip(+d.i); break;
    case 'rvall': rvAll(); break;
    case 'rvdone': rvDone(); break;
    case 'add': { const w = whyCannotAdd(d.k); if (w) return toast(w); S.deck.push(d.k); S.deck.sort(byCostName); save(); renderView(true); openModal(inspectHTML(d.k)); break; }
    case 'rem': { const i = S.deck.lastIndexOf(d.k); if (i >= 0) S.deck.splice(i, 1); save(); renderView(true); openModal(inspectHTML(d.k)); break; }
    case 'filter': UI.deck[d.f] = d.v; renderView(true); break;
    case 'colfilter': UI.col.rar = d.v; renderView(true); break;
    case 'autofill': openModal(autoBuildHTML()); break;
    case 'autobuild': {
      if (!AB_MODES[d.m]) break;
      const r = autoBuild(d.m), ok = validateDeck(S.deck).ok; save(); closeModal(); renderView(true);
      toast(ok ? `จัดเด็คแบบ${AB_MODES[d.m]}แล้ว (${r.n}/${CONFIG.deck.size})${d.m === 'new' && r.core ? ` · ใช้การ์ดใหม่ ${r.core} ใบ` : ''}` : `คลังการ์ดยังไม่พอสำหรับเด็คครบ ${CONFIG.deck.size} ใบ — ได้ ${r.n} ใบ`);
      break; }
    case 'cleardeck': S.deck = []; save(); renderView(true); break;
    case 'presetSave': presetSave(+d.i); presetRefresh(d.ctx); break;
    case 'presetLoad': presetLoad(+d.i); break;
    case 'presetUse': presetUse(+d.i, d.ctx); break;
    case 'presetRename': presetRename(+d.i); break;
    case 'presetClear': presetClear(+d.i); break;
    case 'presetAuto': presetAuto(+d.i); break;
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
#mx-top{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scrollbar-width:none}#mx-top::-webkit-scrollbar{display:none}#mx-top>*{flex:none}   /* แถบโปรไฟล์/เงินล้นจอ → เลื่อนซ้ายขวาได้ */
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
#mhx .mx-race-tag{position:absolute;left:2px;bottom:2px;z-index:5;max-width:calc(100% - 4px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:normal;font-size:8px;font-weight:800;padding:2px 4px;border-radius:5px;background:#18291de8;border:1px solid #9ab47a;color:#e7f2d6}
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
/* ===== NEW! badge + จุดแจ้งเตือน ===== */
.mx-tile .mx-newbadge{position:absolute;right:-4px;top:-6px;z-index:4;font-style:normal;font-size:11px;font-weight:900;letter-spacing:.3px;color:#fff;background:linear-gradient(135deg,#e0312a 0%,#f0b24a 100%);border:1px solid #fff8;border-radius:7px;padding:1px 6px;box-shadow:0 0 9px #f0b24add,0 1px 3px #000a;transform:rotate(8deg);animation:mxnewp 1s ease-in-out infinite alternate;pointer-events:none;text-shadow:0 1px 2px #0008}
@keyframes mxnewp{from{transform:rotate(8deg) scale(1)}to{transform:rotate(8deg) scale(1.14)}}
.mx-newhint{margin:6px 0 2px;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;color:#ffe9a8;background:linear-gradient(90deg,#e0312a33,#f0b24a22);border:1px solid #f0b24a88}
.mx-raidtop{display:flex;gap:12px;align-items:flex-start}
.mx-raidinfo{flex:1;min-width:0}.mx-raidinfo h3{margin:0 0 4px}
.mx-hs{display:flex;flex-direction:column;align-items:flex-start;margin:4px 0}
.mx-hs b{font-size:34px;color:#ffd36a;text-shadow:0 0 14px #f0b24a66;line-height:1.1}.mx-hs small{opacity:.8}
.mx-rtier{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #7a622633;font-size:13px}
.mx-rtier b{width:78px;color:#f0cf72}.mx-rtier span{flex:1}.mx-rtier em{font-style:normal;font-size:11px;opacity:.7}.mx-rtier.ok{color:#8fe08f}.mx-rtier.ok b{color:#8fe08f}
.mx-rphases{display:flex;flex-direction:column;gap:7px;margin:6px 0 10px}
.mx-rph{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border-radius:10px;border:1px solid #7a6226;background:linear-gradient(#1c2616,#10150c);font-size:13px}
.mx-rph b{color:#f0cf72}.mx-rph em{font-style:normal;color:#8fd0ff}.mx-rph small{opacity:.75}
.mx-lb{display:flex;flex-direction:column;gap:5px;margin:6px 0}
.mx-lbrow{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:9px;background:#0e130c;border:1px solid #7a622633}
.mx-lbrow.me{border-color:#f0b24a;background:linear-gradient(90deg,#3a2b0a,#0e130c)}
.mx-lbrow .rk{width:26px;text-align:center;font-style:normal;font-weight:800;color:#f0cf72}
.mx-lbrow span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mx-lbrow b{color:#ffd36a}
.mx-lbav{width:26px;height:26px;border-radius:50%;object-fit:contain;background:#000;border:1px solid #7a6226}
#mx-raidhud{position:relative;margin:22px 6px 4px;z-index:5;display:none;padding:4px 8px 5px;border-radius:10px;border:1px solid #d0452f;background:linear-gradient(#2a0f0af0,#120806f0);box-shadow:0 2px 8px #000a;font-size:11.5px;line-height:1.3}
html.mx-raidmode #eb{display:none!important}
#mx-raidhud .rh-top{display:flex;gap:8px;align-items:center;justify-content:space-between}#mx-raidhud .rh-top b{color:#ff9d84}
#mx-raidhud .rh-turn{font-weight:800;color:#ffd36a}#mx-raidhud .rh-ph{color:#8fd0ff;font-weight:700}
#mx-raidhud .rh-mid{display:flex;gap:8px;align-items:center;margin:3px 0}
#mx-raidhud .rh-gauge{position:relative;margin:3px 0;height:15px;border-radius:8px;background:#000a;border:1px solid #7a6226;overflow:hidden}
#mx-raidhud .rh-gauge i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#3d8fd0,#8fd0ff);transition:width .4s}
#mx-raidhud .rh-gauge.full i{background:linear-gradient(90deg,#f0b24a,#fff1b0);animation:rhfull .6s ease-in-out infinite alternate}
#mx-raidhud .rh-gauge em{position:absolute;inset:0;text-align:center;font-style:normal;font-size:10px;line-height:15px;color:#fff;text-shadow:0 1px 2px #000}
#mx-raidhud .rh-dmg{font-weight:900;color:#ffd36a;font-size:13px;white-space:nowrap}
#mx-raidhud .rh-bot{font-size:10.5px;opacity:.85}#mx-raidhud .rh-bot.warn{color:#ff9d84;opacity:1;font-weight:700}
@keyframes rhfull{to{filter:brightness(1.5)}}
#mx-raidbn{pointer-events:none;position:fixed;left:10px;right:10px;top:calc(104px + env(safe-area-inset-top,0px));z-index:76;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid #d0452f;background:linear-gradient(#34100af2,#150806f2);color:#f4ecd0;box-shadow:0 6px 22px #000c;animation:qbin .5s cubic-bezier(.2,.9,.2,1) both}
#mx-raidbn b{color:#ffb39e;font-size:15px}#mx-raidbn span{font-size:12.5px}#mx-raidbn.out{animation:qbout .6s ease-in both}
#mx-escaton{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;pointer-events:none;background:radial-gradient(circle,#ff3b2faa 0,#2a0000dd 70%);animation:esin .35s ease-out both}
#mx-escaton.broke{background:radial-gradient(circle,#8fd0ffaa 0,#06122add 70%)}
#mx-escaton b{font-size:26px;letter-spacing:2px;color:#fff;text-shadow:0 0 18px #ff3b2f,0 2px 6px #000}#mx-escaton.broke b{text-shadow:0 0 18px #8fd0ff,0 2px 6px #000}
#mx-escaton span{font-size:14px;font-weight:700;color:#ffe9a8;text-shadow:0 1px 4px #000}#mx-escaton.out{animation:qbout .6s ease-in both}
@keyframes esin{from{opacity:0;transform:scale(1.25)}to{opacity:1;transform:none}}
body.mx-shake{animation:rvshake .11s linear infinite}
.mx-dbl{position:absolute;left:2px;top:2px;z-index:6;font-style:normal;font-size:10px;font-weight:800;color:#e9b6ff;background:#2a0a3acc;border:1px solid #c04bff;border-radius:8px;padding:0 4px;pointer-events:none}
.mx-raid-tile{grid-column:1/-1;border-color:#d0452f!important;background:linear-gradient(110deg,#3a120c,#171d11)!important}
.mx-qlist{display:flex;flex-direction:column;gap:9px;margin:10px 0}
#mhx .mx-quest{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;border-radius:12px;border:1px solid #7a6226;background:linear-gradient(#1c2616,#10150c)}
#mhx .mx-quest>b{font-size:28px;width:40px;text-align:center;font-weight:400}
#mhx .mx-quest strong{display:block;font-size:15px;color:#f0cf72}
#mhx .mx-quest small{display:block;font-size:12px;opacity:.85;margin-top:2px}
#mhx .mx-quest.lock{opacity:.5;filter:grayscale(.85)}
#mhx .mx-quest.clear{border-color:#3f9a5c;box-shadow:0 0 10px #3f9a5c44}
.mx-clear{position:absolute;right:10px;top:9px;font-style:normal;font-weight:900;font-size:12px;letter-spacing:1px;color:#ff5a4d;border:2px solid #ff5a4d;border-radius:6px;padding:1px 6px;transform:rotate(-9deg);background:#000a;text-shadow:0 0 6px #ff5a4d66}
.mx-clear.in{position:static;display:inline-block;margin-left:6px;vertical-align:middle}
.mx-qfx{margin:10px 0;padding:9px 11px;border-radius:10px;border:1px solid #3f9a5c;background:linear-gradient(#15261a,#0d150f)}
.mx-qfx b{color:#8fe08f}.mx-qfx p{margin:4px 0;font-size:13px;line-height:1.45}.mx-qfx small{opacity:.7}
.mx-qrw{margin:8px 0;padding:9px 11px;border-radius:10px;border:1px solid #f0b24a;background:linear-gradient(#3a2b0a,#171006)}
.mx-qrw b{color:#f0cf72}.mx-qrw .ok{color:#8fe08f;font-weight:800;margin-left:6px}.mx-qrw div{margin:4px 0;font-size:14px}.mx-qrw small{opacity:.8}
#mx-qbanner{position:fixed;left:8px;right:8px;top:calc(48px + env(safe-area-inset-top,0px));z-index:75;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid #f0b24a;background:linear-gradient(#2a2010f2,#120d06f2);color:#f4ecd0;box-shadow:0 6px 22px #000c;animation:qbin .5s cubic-bezier(.2,.9,.2,1) both}
#mx-qbanner b{color:#f0cf72;font-size:15px}#mx-qbanner span{font-size:13px}#mx-qbanner small{font-size:12px;opacity:.85;line-height:1.4}#mx-qbanner em{font-size:10px;opacity:.55;align-self:flex-end}
#mx-qbanner.out{animation:qbout .6s ease-in both}
@keyframes qbin{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:none}}
@keyframes qbout{to{opacity:0;transform:translateY(-14px)}}
.mx-abm{display:flex;flex-direction:column;gap:9px;margin:12px 0 4px}
#mhx .mx-ab{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;text-align:left;padding:12px 13px;border-radius:11px;border:1px solid #7a6226;background:linear-gradient(#1f2a17,#10150c)}
#mhx .mx-ab b{font-size:15px;color:#f0cf72}
#mhx .mx-ab b i{font-style:normal;font-size:11px;font-weight:600;opacity:.7;margin-left:4px}
#mhx .mx-ab small{font-size:12px;opacity:.85;line-height:1.35}
#mhx .mx-ab.red{border-color:#a8402c;background:linear-gradient(#34170f,#150a07)}
#mhx .mx-ab.red b{color:#ff9d84}
#mhx .mx-ab.gold{border-color:#f0b24a;background:linear-gradient(#3a2b0a,#171006);box-shadow:0 0 12px #f0b24a33}
#mx-nav button,#mhx .mx-navtile{position:relative}
.mx-dot{position:absolute;top:4px;left:calc(50% + 9px);width:10px;height:10px;border-radius:50%;background:#ff3b30;border:2px solid #10150c;box-shadow:0 0 8px #ff3b30;text-decoration:none;animation:mxdotp 1.1s ease-in-out infinite alternate;pointer-events:none}
.mx-navtile .mx-dot{top:7px;left:auto;right:9px}
@keyframes mxdotp{to{transform:scale(1.3);box-shadow:0 0 12px #ff3b30}}
/* ===== Gacha reveal ===== */
#mx-reveal{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:hidden;padding:14px;--a1:#eef8ff;--a2:#102a46;--a3:#7fb6ff;background:radial-gradient(ellipse at 50% 42%,var(--a2) 0,#06080a 72%)}
#mx-reveal.a-epic{--a1:#f0dcff;--a2:#2a1040;--a3:#a05bd0}
#mx-reveal.a-apex{--a1:#fff3c4;--a2:#4a3708;--a3:#f0b24a}
#mx-reveal.a-disaster{--a1:#ffffff;--a2:#1c1036;--a3:#ff4fd8}
#mx-reveal.rv-idle{--a1:#e6e8ec;--a2:#14171b;--a3:#6a7078}
#mx-reveal .rv-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,var(--a3) 0,transparent 58%);opacity:0;pointer-events:none}
#mx-reveal.rv-lit .rv-bg{animation:rvbgin .9s ease-out both,rvbg 1.6s ease-in-out .9s infinite alternate}
@keyframes rvbgin{from{opacity:0}to{opacity:.3}}
@keyframes rvbg{to{opacity:.6;transform:scale(1.08)}}
.rv-orbwrap{position:relative;width:220px;height:220px;display:flex;align-items:center;justify-content:center;cursor:pointer;animation:rvwob 1.2s ease-in-out infinite}
.rv-ring{position:absolute;inset:-20px;border-radius:50%;background:conic-gradient(var(--a3),transparent 25%,var(--a1) 50%,transparent 75%,var(--a3));filter:blur(11px);opacity:0;transition:opacity .8s;animation:rvspin 3s linear infinite}
.rv-lit .rv-ring{opacity:.9}
.a-apex .rv-ring{background:conic-gradient(#f0b24a,#fff1b0,#e8b03a,#ffd36a,#f0b24a)}
.a-disaster .rv-ring{background:conic-gradient(#ff3b30,#ff9f0a,#ffd60a,#32d74b,#64d2ff,#5e5ce6,#ff4fd8,#ff3b30);animation-duration:1.6s}
.rv-orb{position:relative;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#cfd3d8 22%,#6a7078 58%,#0b0e12 100%);box-shadow:0 0 16px #ffffff22,inset 0 0 30px #0009;transition:box-shadow .8s}
.rv-orb::after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,var(--a1) 22%,var(--a3) 58%,#0b0e12 100%);opacity:0;transition:opacity .8s}
.rv-lit .rv-orb{box-shadow:0 0 44px var(--a3),inset 0 0 30px #0009}
.rv-lit .rv-orb::after{opacity:1}
.a-disaster .rv-orb::after{background:radial-gradient(circle at 35% 30%,#fff 0,#ffe1ff 18%,#ff4fd8 45%,#4f6bff 75%,#0b0e12 100%)}
.rv-orbtxt{position:absolute;font-size:30px;font-weight:900;color:#fff;text-shadow:0 0 12px var(--a3),0 2px 4px #000}
@keyframes rvspin{to{transform:rotate(360deg)}}
@keyframes rvwob{50%{transform:scale(1.06) rotate(-2deg)}}
.rv-lit.a-disaster .rv-orbwrap{animation:rvshake .32s linear infinite}
@keyframes rvshake{0%,100%{transform:translate(0,0)}25%{transform:translate(-4px,3px)}50%{transform:translate(4px,-3px)}75%{transform:translate(-3px,-2px)}}
.rv-hint{margin-top:18px;font-weight:800;color:var(--a1);text-shadow:0 0 10px var(--a3);animation:mxpulse 1s infinite alternate}
#mhx .rv-skip{position:absolute;right:14px;top:calc(12px + env(safe-area-inset-top,0px));z-index:3;padding:7px 12px;border-radius:10px;border:1px solid #c9a24b;background:#000a;color:#f0cf72;font-weight:800}
.rv-burst{position:absolute;inset:0;background:radial-gradient(circle,#fff 0,var(--a3) 28%,transparent 62%);animation:rvburst .6s ease-out both;pointer-events:none;z-index:4}
@keyframes rvburst{from{opacity:1;transform:scale(.2)}to{opacity:0;transform:scale(2.4)}}
#mx-reveal.rv-shake{animation:rvshake .12s linear 5}
.rv-title{position:relative;font-size:17px;font-weight:900;color:var(--a1);text-shadow:0 0 12px var(--a3)}
.rv-grid{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px 7px;width:min(94vw,520px);perspective:900px}
.rv-grid.one{grid-template-columns:1fr;width:min(52vw,230px)}
.rv-card{position:relative;aspect-ratio:965/1630;cursor:pointer}
.rv-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.rv-card.on .rv-in{transform:rotateY(180deg)}
.rv-back,.rv-front{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.rv-back{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;border-radius:8px;border:2px solid var(--a3);background:radial-gradient(circle at 50% 40%,#2a2f24 0,#0d100b 80%);box-shadow:0 0 12px var(--a3),inset 0 0 16px #000a;color:var(--a1);animation:rvback 1.3s ease-in-out infinite alternate}
.rv-back span{font-size:20px;font-weight:900;letter-spacing:1px;text-shadow:0 0 8px var(--a3)}
.rv-back small{font-size:9px;opacity:.8}
.rv-grid.one .rv-back span{font-size:44px}.rv-grid.one .rv-back small{font-size:13px}
@keyframes rvback{to{box-shadow:0 0 20px var(--a3),inset 0 0 16px #000a}}
.rv-front{transform:rotateY(180deg);pointer-events:none}
.rv-front .mx-tile{width:100%;height:100%}
.rv-card.on.t-epic .rv-front{filter:drop-shadow(0 0 8px #a05bd0)}
.rv-card.on.t-apex .rv-front{filter:drop-shadow(0 0 10px #f0b24a) drop-shadow(0 0 6px #ffd36a)}
.rv-card.on.t-disaster .rv-front{animation:rvrainbow 1.4s linear infinite}
@keyframes rvrainbow{0%{filter:drop-shadow(0 0 10px #ff3b30)}20%{filter:drop-shadow(0 0 10px #ffd60a)}40%{filter:drop-shadow(0 0 10px #32d74b)}60%{filter:drop-shadow(0 0 10px #64d2ff)}80%{filter:drop-shadow(0 0 10px #ff4fd8)}100%{filter:drop-shadow(0 0 10px #ff3b30)}}
#mhx .rv-grid.one .card{font-size:calc(min(52vw,230px)*.13)}
#mhx .rv-grid.one .card.art .pl,#mhx .rv-grid.one .card.art .pr{font-size:calc(min(52vw,230px)*.12)}
.rv-sum{position:relative;min-height:38px;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
.rv-chips{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}
.rv-bar{position:relative;display:flex;width:min(86vw,320px)}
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
/* 12-hour cycle */
.mx-cycle{display:flex;align-items:center;gap:8px;margin:8px 0 0;padding:6px 10px;border-radius:8px;border:1px solid #4f8fd0aa;background:linear-gradient(90deg,#10283a,#0e1c2a);color:#bfe3ff;font-size:12.5px;font-weight:700}
.mx-cycle b{margin-left:auto;font-variant-numeric:tabular-nums;color:#ffe08a;font-size:15px;letter-spacing:.5px}
.mx-banner .mx-cycle{justify-content:center;max-width:340px;margin:8px auto 4px}
.mx-star{color:#ffd36a;font-style:normal;font-weight:800;font-size:11px}
.mx-featwrap{position:relative;width:30%;max-width:110px}
.mx-banner-cards .mx-featwrap .mx-tile{width:100%;max-width:none}
.mx-featwrap .mx-tile{filter:drop-shadow(0 0 8px #ffb02ecc)}
.mx-up{position:absolute;top:-7px;left:-4px;z-index:3;padding:1px 6px;border-radius:6px;background:linear-gradient(#ff7a1a,#d0452f);color:#fff;font-style:normal;font-size:10px;font-weight:900;box-shadow:0 0 6px #ff7a1a99}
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
let lastLevel = CONFIG.battle.defaultLevel, CHAL = null, QUEST = null, RAID_ON = false, CND = null;   // CHAL = เด็คเพื่อนที่กำลังท้าสู้
function startBattle(lv, chal) {
  sbxLeave(); CHAL = chal || null; QUEST = null; RAID_ON = false; CND = null;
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
        if (n === 0 && ENDLESS.active && typeof window.shuffle === 'function') return window.shuffle(ENDLESS.deck.slice());
        if (n === 0 && SBX.on && SBX.armed && typeof window.shuffle === 'function') return window.shuffle(sbxPadDeck());   // เด็คทดลองชั่วคราว (ไม่แตะ S.deck)
        if (n === 1 && SBX.on && SBX.armed && SBX.opp === 'dummy') return ['apt', 'apt', 'apt', 'apt', 'apt', 'apt', 'apt', 'apt'];
        if (n === 0 && CONFIG.applyDeckToGame && validateDeck(S.deck).ok && typeof window.shuffle === 'function') return window.shuffle(S.deck.slice());
        if (n === 1 && RAID_ON) return ['apt', 'apt', 'apt', 'apt', 'apt', 'apt', 'apt', 'apt'];
        if (n === 1 && QUEST && typeof window.shuffle === 'function') return window.shuffle(questDeck(QUEST));   // ฝั่งศัตรู = เด็คประจำด่าน
        if (n === 1 && CHAL && CHAL.deck && typeof window.shuffle === 'function') return window.shuffle(CHAL.deck.slice());   // ฝั่ง AI ใช้เด็คของเพื่อน
        return base;
      };
      mk.__mhui = 1; window.mkDeck = mk;
      window.startGame = function () {
        calls = 0;
        if (!ENDLESS_STARTING) { ENDLESS.lastLoss = null; if (ENDLESS.active) endlessSuspend(); }   // เริ่มโหมดอื่นจากล็อบบี้ = พักรัน Endless (เซฟยังอยู่)
        return _sg.apply(this, arguments);
      };
    }
    if (typeof window.mkUnit === 'function' && !window.mkUnit.__mhEndless) {
      const _mu = window.mkUnit;
      const mu = function () { const unit = _mu.apply(this, arguments); if (ENDLESS.active && arguments[1] === 0) endlessApplyBuffs(unit); return unit; };
      mu.__mhEndless = 1; window.mkUnit = mu;
    }
  } catch (e) { console.warn('[MHUI] deck hook skipped', e); }
  /* (2) ปุ่มกลับล็อบบี้ในหน้าจอจบเกม (#ov) */
  try {
    const ov = document.getElementById('ov');
    const ob = ov && ov.querySelector(':scope > button');
    if (ob && !ob.__mxEndless) {                             // ปุ่ม "เล่นอีกครั้ง" เดิมเรียก startGame() ตรง ๆ -> Endless ถูกพักแล้วหลุดไปโหมดอื่น
      ob.__mxEndless = 1; ob.removeAttribute('onclick');
      ob.addEventListener('click', () => { if (endlessOverlayContinue()) return; window.startGame(); });
    }
    if (ov && !document.getElementById('mx-backlobby')) {
      const b = document.createElement('button'); b.id = 'mx-backlobby'; b.textContent = '🏠 กลับล็อบบี้';
      b.style.cssText = 'margin-top:4px;background:linear-gradient(#2c5a3a,#1f4a2e);color:#e8e2cf';
      b.onclick = () => { if (ENDLESS.active) endlessSave(); if(LIVE.active&&!curG()?.over)abandonLiveMatch(); if(LIVE.roomRef)cleanupLive(false); ov.style.display = 'none'; API.show(); };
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
          g._mxEndless = ENDLESS.active ? 1 : 0;
          g._mxSbx = (SBX.on && SBX.armed) ? 1 : 0; g._mxLv = ENDLESS.active ? 'normal' : RAID_ON ? 'raid' : g._mxSbx ? (SBX.opp === 'dummy' ? 'easy' : 'normal') : QUEST ? QUEST.ai : CND ? CND.ai : (CHAL ? 'friend' : lastLevel); g._mxCnd = CND ? CND.id : 0; g._mxDone = false; g._mxFriend = CHAL ? CHAL.name : ''; g._mxQuest = QUEST ? QUEST.id : 0; g._mxRaid = RAID_ON ? 1 : 0;
          /* เอายูนิตที่เกินระดับออกจากเด็ค/มือ AI แล้วแทนด้วยการ์ดที่ลงได้ (ขนาดเด็คเท่าเดิม ไม่ให้มือค้าง) — ไม่ทำกับเด็คเพื่อน */
          if (!CHAL && !QUEST && !RAID_ON && !g._mxSbx && !ENDLESS.active) {
            const LV = CND ? CND.ai : lastLevel, P = g.p[1], ok = P.deck.concat(P.hand).filter(k => aiAllowed(k, LV));
            const fix = k => aiAllowed(k, LV) ? k : ok[Math.floor(Math.random() * ok.length)];
            if (ok.length) { P.deck = P.deck.map(fix); P.hand = P.hand.map(fix); }
          }
          { const H = hunterCap(); g.p.forEach(P => { P.mhp = H; P.hp = H; }); }   // เลือดบ้านทุกฝ่ายเท่ากัน (ผู้เล่น/ศัตรู/PvP สดทั้งสองฝั่ง)
          if (!ENDLESS.active) { if (QUEST) questSetup(g, QUEST); else if (RAID_ON) raidSetup(g); else { clearQuestBanner(); if (CND) cndSetup(g, CND); } }
          if (g._mxSbx) sbxSetup(g);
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
      if (g && g._mxLv && !g._mxQuest && !g._mxEndless && !aiAllowed(key, g._mxLv)) return false;
      return _ao.apply(this, arguments);
    };
    if (typeof window.playCard === 'function' && !window.playCard.__mhDaily) {
      const oldPlay = window.playCard;
      const wrappedPlay = function (p, i) {
        const g = curG(), key = g && g.p && g.p[p] && g.p[p].hand[i], c = key && CARDS[key];
        let cb0 = -1; try { if (g && p === 0 && c && c.k === 'm') cb0 = comboScore(); } catch (e) {}
        const ok = oldPlay.apply(this, arguments);
        if (ok && p === 0 && g && !g.over && c && !g._mxEndless) {
          if (c.k === 'm') {
            bumpDaily('unitsPlayed');
            try {                                            // ภารกิจ ธาตุ / เผ่า / คอมโบ
              (elsOf(c) || []).forEach(e => { if (DAILY_STAT_EL[e]) bumpDaily(DAILY_STAT_EL[e]); });
              if (c.ty) bumpDaily('ty' + c.ty);
              if (cb0 >= 0 && comboScore() > cb0) bumpDaily('combos');
            } catch (e) {}
          }
          if (c.k === 'i' && !c.token) bumpDaily('itemsUsed');
        }
        return ok;
      };
      wrappedPlay.__mhDaily = 1; window.playCard = wrappedPlay;
      /* DIAG: ถ้า playCard โยน error ในโหมดด่าน ให้โชว์ข้อความ + log stack แล้วโยนต่อ (ไม่เปลี่ยนพฤติกรรมเกม) */
      if (!window.playCard.__mhDiag) {
        const _diagPlay = window.playCard;
        const diagPlay = function () {
          try { return _diagPlay.apply(this, arguments); }
          catch (e) {
            const g = curG();
            if (g && g._mxQuest) {
              console.error('[MHUI][ด่าน ' + g._mxQuest + '] playCard error', e);
              try { toast('⚠ playCard error: ' + ((e && e.message) || e)); } catch (_) {}
            }
            throw e;
          }
        };
        diagPlay.__mhDiag = 1; window.playCard = diagPlay;
      }
    }
    ['attackUnit','attackPlayer'].forEach(function (name) {
      const oldAttack = window[name];
      if (typeof oldAttack !== 'function' || oldAttack.__mhDaily) return;
      const wrappedAttack = function (u) {
        const wasAt = !!(u && u.at), r = oldAttack.apply(this, arguments);
        if (u && u.o === 0 && !wasAt && u.at && !(curG() && curG()._mxEndless)) bumpDaily('attacks');
        return r;
      };
      wrappedAttack.__mhDaily = 1; window[name] = wrappedAttack;
    });
    /* ===== เรดบอส: บอสเล่นแทน AI · วัดดาเมจ/จุดอ่อน/เกจเบรก · ฮีลล้าง Dragonblight · ไอคอนสถานะ ===== */
    const _aiT = window.aiTurn;
    if (typeof _aiT === 'function' && !_aiT.__mhRaid) {
      const w = function () { const g = curG(); if (g && g._mxSbx && g._mxSbxIdle && !g.over) return sbxIdleTurn(g); if (g && g._mxRaid && g.raid && !g.over) return raidBossTurn(g); return _aiT.apply(this, arguments); };
      w.__mhRaid = 1; window.aiTurn = w;
    }
    const _apl = window.attackPlayer;                        // เรด: การโจมตี "ผู้เล่นศัตรู" ถูกเปลี่ยนไปตีการ์ดบอสกลางสนามแทน
    if (typeof _apl === 'function' && !_apl.__mhRaid) {
      const w = function (u) {
        const g = curG(), B = g && g._mxRaid && g.raid && !g.over && u && u.o === 0 ? raidBossUnit(g) : null;
        if (!B) return _apl.apply(this, arguments);
        if (g.noAtk) { try { window.log('🚫 เทิร์นแรกสุดห้ามโจมตี'); } catch (e) {} return false; }
        window.attackUnit(u, B); return !!u.at;
      };
      w.__mhRaid = 1; window.attackPlayer = w;
    }
    const _hu = window.hitUnit;                              // จำว่าใครกำลังโจมตี (ใช้ตัดสินธาตุแพ้ทางเมื่อดาเมจไม่ส่ง src มา)
    if (typeof _hu === 'function' && !_hu.__mhRaid) {
      const w = function (a) {
        const g = curG(); if (!(g && g._mxRaid)) return _hu.apply(this, arguments);
        const prev = g._raidAtk; g._raidAtk = a;
        try { return _hu.apply(this, arguments); } finally { g._raidAtk = prev; }
      };
      w.__mhRaid = 1; window.hitUnit = w;
    }
    const _du = window.dmgUnit;
    if (typeof _du === 'function' && !_du.__mhRaid) {
      const w = function (t, d, src, raw) {
        const g = curG();
        if (!(g && g._mxRaid && g.raid && !g.over && t && t.__raidBoss)) return _du.apply(this, arguments);
        try { return raidBossHit(g, t, d, src, raw, _du, this); }
        catch (e) { console.warn('[MHUI] raid boss hit', e); return _du.apply(this, arguments); }
      };
      w.__mhRaid = 1; window.dmgUnit = w;
    }
    const _he = window.applyHealEffect;
    if (typeof _he === 'function' && !_he.__mhRaid) {
      const w = function (u) { try { const g = curG(); if (g && g._mxRaid && u && (u.__dbl || u.__burn)) raidCleanse(u); } catch (e) {} return _he.apply(this, arguments); };
      w.__mhRaid = 1; window.applyHealEffect = w;
    }
    const _rdr = window.render;
    if (typeof _rdr === 'function' && !_rdr.__mhRaid) {
      const w = function () { const r = _rdr.apply(this, arguments); try { raidBadges(); } catch (e) {} return r; };
      w.__mhRaid = 1; window.render = w;
    }
  } catch (e) { console.warn('[MHUI] battle hook skipped', e); }

  /* ปุ่มยอมแพ้ + หน้ายืนยัน */
  const sb = document.createElement('button'); sb.id = 'mx-sur-btn'; sb.textContent = '🏳 ยอมแพ้';
  sb.style.cssText = CONFIG.battle.surrenderBtnCss; sb.onclick = () => {
    const g = curG(), pp = surDlg.querySelector('p'); if (pp && !surDlg._p0) surDlg._p0 = pp.innerHTML;
    if (pp) pp.innerHTML = (g && g._mxRaid) ? 'ถ้ายอมแพ้ตอนนี้ การล่าจะจบทันที<br><b>ดาเมจที่ทำได้ถึงตอนนี้จะนับเป็นคะแนน</b>' : surDlg._p0;
    surDlg.classList.add('on');
  };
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

  /* ===== จัดพื้นที่หน้าจอสนาม: ย่อคำอธิบายการ์ด/สถานที่ + ปุ่มเต็มจอ + ปุ่มจบเทิร์นสำรอง ===== */
  const fitCss = document.createElement('style'); fitCss.id = 'mx-fit-css';
  fitCss.textContent = `
#mid .m{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.35}
#mid.mx-open .m{display:block;max-height:34vh;overflow-y:auto}
#info .idesc{max-height:2.7em!important}
#info.mx-open .idesc{max-height:30vh!important}
#mx-fs-btn,#mx-end-fab{position:fixed;z-index:60;display:none;border:1px solid #c9a24b;color:#f0cf72;background:rgba(14,18,10,.82);font:800 13px inherit;border-radius:10px;padding:6px 10px}
#mx-fs-btn{left:8px;top:calc(8px + env(safe-area-inset-top,0px))}
#mx-end-fab{right:10px;bottom:calc(12px + env(safe-area-inset-bottom,0px));padding:11px 18px;font-size:15px;color:#fff;border-color:#f0cf72;background:linear-gradient(#a8402c,#6e2418)}

/* ===== ขยายตัวเลขสเตตัส ATK/HP และคำอธิบายบนโน้ตบุ๊ก/จอใหญ่ (>= 700px) ===== */
@media (min-width: 700px) {
  #app .slot .card.art .pl,
  #app .slot .card.art .pr {
    font-size: 14px !important;
    font-weight: 900 !important;
    padding: 2px 6px !important;
    line-height: 1.2 !important;
    text-shadow: 0 1px 2px #000 !important;
  }
  #app .slot .card .s,
  #app .slot .card .s .a,
  #app .slot .card .s .h {
    font-size: 14px !important;
    font-weight: 900 !important;
  }
  #app .card.art .pl,
  #app .card.art .pr {
    font-size: 12px !important;
    font-weight: 900 !important;
    padding: 1px 4px !important;
  }
  #app .card .s,
  #app .card .s .a,
  #app .card .s .h {
    font-size: 12px !important;
    font-weight: 900 !important;
  }
  #info {
    font-size: 15px !important;
    line-height: 1.45 !important;
  }
  #info .idesc {
    font-size: 14px !important;
    line-height: 1.45 !important;
    max-height: 3.1em !important;
  }
  #mid .m {
    font-size: 13.5px !important;
    line-height: 1.4 !important;
  }
  #eb, #pb {
    font-size: 14px !important;
  }
}`;
  document.head.appendChild(fitCss);
  /* แตะกล่องสถานที่/กล่องข้อมูลการ์ด = ขยาย/ย่อคำอธิบาย (ใช้ capture เพื่ออ่านค่า sel ก่อนที่เกมจะเคลียร์) */
  document.addEventListener('click', ev => {
    let selNow = null; try { selNow = sel; } catch (e) {}
    const m = ev.target.closest && ev.target.closest('#mid'), inf = ev.target.closest && ev.target.closest('#info');
    if (m && !selNow) m.classList.toggle('mx-open');
    if (inf) inf.classList.toggle('mx-open');
  }, true);
  const fsb = document.createElement('button'); fsb.id = 'mx-fs-btn'; fsb.textContent = '⛶ เต็มจอ'; fsb.onclick = toggleFS;
  document.body.appendChild(fsb);
  const endFab = document.createElement('button'); endFab.id = 'mx-end-fab'; endFab.textContent = '⏭ จบเทิร์น';
  endFab.onclick = () => { const eb = document.getElementById('end'); if (eb && !eb.disabled) eb.click(); };
  document.body.appendChild(endFab);

  /* ตรวจจบเกม → ให้รางวัล (ครั้งเดียวต่อเกม) + ซ่อน/แสดงปุ่มยอมแพ้ */
  setInterval(() => {
    const g = curG();
    const inBattle = !!(g && g.p && !g.over && !root.classList.contains('on'));
    sb.style.display = inBattle ? 'block' : 'none';
    fsb.style.display = inBattle ? 'block' : 'none'; fsb.textContent = fsActive() ? '⤢ ออกเต็มจอ' : '⛶ เต็มจอ';
    let needEnd = false; const eb = document.getElementById('end');
    if (inBattle && g.cur === 0 && eb && !eb.disabled) { const r = eb.getBoundingClientRect(); needEnd = r.width === 0 || r.bottom > window.innerHeight - 2 || r.top < 0 || r.right > window.innerWidth + 1; }
    endFab.style.display = needEnd ? 'block' : 'none';
    try { raidHud(g); } catch (e) {}
    if (g && g.p && g.over && !g._mxDone) { g._mxDone = true; showReward(g._mxSurrenderBy ? (g._mxSurrenderBy === (AUTH.user&&AUTH.user.uid) ? 'surrender' : 'win') : (g.p[0].hp <= 0 ? 'lose' : 'win'), g); }
  }, 250);
}
function clearReward() { const o = document.getElementById('mx-reward'); if (o) o.remove(); }
function showReward(res, g) {
  if (g && g._mxEndless) { endlessFinishBattle(res, g); return; }
  if (g && g._mxSbx) { sbxEnded(g); return; }                // โหมดทดลอง: ไม่มีรางวัล ไม่บันทึกผลแพ้ชนะ ไม่แตะสถิติใด ๆ
  try { gfEnd(res, g); } catch (e) {}
  if (g._mxRaid) { raidFinish(res, g); return; }
  if (g._mxCnd) { showCndReward(res, g); return; }
  if (g._mxQuest) { showQuestReward(res, g); return; }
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

/* =====================================================================
   โน้ตบุ๊ก/จอเตี้ย: ทำให้หน้าต่อสู้เห็นครบทั้งหมดโดยไม่ต้องเลื่อน
   ช่องการ์ดขยายตาม "ความกว้าง" จอ (กว้างขึ้น = สูงขึ้น) จึงใช้วิธีจำกัดความกว้างของ #app แล้วหาค่ากว้างสุดที่ความสูงเนื้อหายังพอดีจอ
   (ค้นหาแบบ binary search) · ถ้าแคบสุดแล้วยังสูงเกิน ค่อยย่อด้วย zoom เพิ่ม · ทำเฉพาะจอกว้าง >= 700px ตอนกำลังต่อสู้
   ===================================================================== */
function installBattleFit() {
  const PROPS = ['zoom', 'height', 'min-height', 'max-height', 'bottom', 'margin-left', 'margin-right', 'width', 'max-width'];
  const MINW = 300;
  let active = false, lastW = 0, lastK = 1, raf = 0, st = null;
  const reset = app => { PROPS.forEach(p => app.style.removeProperty(p)); active = false; lastW = 0; lastK = 1; };
  const imp = (app, p, v) => app.style.setProperty(p, v, 'important');
  function fit() {
    raf = 0;
    const app = document.getElementById('app'); if (!app) return;
    let g = null; try { g = curG(); } catch (e) {}
    const inBattle = !!(g && g.p && !root.classList.contains('on'));
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight;
    if (!inBattle || vw < 700) { if (active) reset(app); return; }
    reset(app);
    imp(app, 'height', 'max-content'); imp(app, 'min-height', '0'); imp(app, 'max-height', 'none'); imp(app, 'bottom', 'auto');
    imp(app, 'margin-left', 'auto'); imp(app, 'margin-right', 'auto');
    const avail = vh - 2;
    const H = w => { imp(app, 'width', w + 'px'); imp(app, 'max-width', w + 'px'); return app.getBoundingClientRect().height; };
    let hi = vw;
    if (H(hi) <= avail) { reset(app); return; }                         // พอดีอยู่แล้ว → ใช้เลย์เอาต์เดิม
    let lo = MINW, w, k = 1;
    if (H(lo) <= avail) {                                               // หาความกว้างสูงสุดที่ความสูงยังพอดี
      for (let i = 0; i < 9; i++) { const mid = Math.round((lo + hi) / 2); if (H(mid) <= avail) lo = mid; else hi = mid; }
      w = lo;
    } else {                                                            // แคบสุดแล้วยังสูงเกิน → ย่อด้วย zoom ต่อ
      w = MINW; const h0 = H(w); k = Math.max(0.45, avail / h0);
      imp(app, 'zoom', k.toFixed(4));
    }
    H(w);
    for (let i = 0; i < 5; i++) {                                       // ตรวจซ้ำ: ขอบล่างต้องอยู่ในจอ
      if (app.getBoundingClientRect().bottom <= vh - 1 || k <= 0.45) break;
      if (k === 1 && w > MINW) { w = Math.max(MINW, w - 8); H(w); continue; }
      k = Math.max(0.45, k * 0.96); imp(app, 'zoom', k.toFixed(4));
    }
    active = true; lastW = w; lastK = k;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(fit); };
  window.addEventListener('resize', kick);
  document.addEventListener('fullscreenchange', kick);
  document.addEventListener('webkitfullscreenchange', kick);
  setInterval(kick, 450);                                               // เนื้อหาเปลี่ยน (มือ/สถานที่/กล่องข้อมูล) → วัดใหม่
  window.MHFit = { run: fit, state: () => ({ active, w: lastW, k: lastK }) };
}

function boot() {
  try { const m = document.createElement('meta'); m.name = 'format-detection'; m.content = 'telephone=no,email=no,address=no'; document.head.appendChild(m); } catch (e) {}
  load(); build(); endlessInit(); hookGame(); installLiveGameHooks(); hookBattle(); hookCnd(); achInit(); raidCss(); presetCss(); gfInit(); sbxInit(); buildGate(); try { installBattleFit(); } catch (e) { console.error('[fit]', e); }
  root.classList.add('on'); renderTop(); renderView(); cycleInit();
  initFirebaseAuth();
  window.MHUI = API;
}
if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);

})();
