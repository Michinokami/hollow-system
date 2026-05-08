// ── Shared section page logic ─────────────────────────────────────────────────
const BASE_VP_RATE       = 1.1574e-22;
const VC_POINTS_PER_COIN = 1000;

// Each section has its own level. Cost to level up = current level × 10 of that point type.
// e.g. Stat Lv 1 → 2 costs 10 AP, Lv 2 → 3 costs 20 AP, etc.
const SECTION_DEFS = {
  stat:      { key: 'statLv',      pointKey: 'ap', label: 'Stat',      icon: '⚔️',  color: '#60a5fa', pointName: 'AP' },
  skill:     { key: 'skillLv',     pointKey: 'sp', label: 'Skill',     icon: '✨',  color: '#a78bfa', pointName: 'SP' },
  blood:     { key: 'bloodLv',     pointKey: 'bp', label: 'Blood',     icon: '🩸',  color: '#f87171', pointName: 'BP' },
  domain:    { key: 'domainLv',    pointKey: 'dp', label: 'Domain',    icon: '🌐',  color: '#34d399', pointName: 'DP' },
  celestial: { key: 'celestialLv', pointKey: 'cp', label: 'Celestial', icon: '⭐',  color: '#fde68a', pointName: 'CP' },
};

function levelUpCost(currentLevel) {
  return currentLevel * 10;
}

function loadState() {
  try {
    const s = localStorage.getItem('voidState');
    const d = {
      level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
      ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
      streak: 0, prestige: 0,
      // Section levels
      statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
      // Physique stat tree
      physLv: 0,
      strLv: 0,  lStr: 0, sStr: 0,
      dexLv: 0,  spd: 0,  agl: 0,
      vitLv: 0,  sta: 0,  end: 0,
      intLv: 0,  wis: 0,  sns: 0,
      haxLv: 0,  atk: 0,  def: 0,
      // Ability stat tree
      abilLv: 0,
      natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
      elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
      martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
      othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
      craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
      // Bloodline tree
      dragonLv: 0, phoenixLv: 0, tigerLv: 0, tortoiseLv: 0,
      drgStr: 0, drgScl: 0, drgBrt: 0, drgDom: 0,
      phxReb: 0, phxFlm: 0, phxAsc: 0, phxRad: 0,
      tgrFer: 0, tgrAgl: 0, tgrIns: 0, tgrFng: 0,
      torDef: 0, torEnd: 0, torShl: 0, torWis: 0,
      // Domain stat tree
      domainStatLv: 0, dStr: 0, dRes: 0, dGrt: 0, dDev: 0,
      // Domain subcategories
      dFort: 0, dGarr: 0, dWall: 0, dArs: 0,   // STR
      dGold: 0, dWood: 0, dSton: 0, dFood: 0,   // RES
      dPop: 0,  dExp: 0,  dCult: 0, dInfl: 0,   // GRT
      dInfr: 0, dTech: 0, dTrad: 0, dMag: 0,    // DEV
      domainRank: 0,
      // Divine stat tree
      divineStatLv: 0, celestialRank: 0,
      // TER subcategories
      cTerLnd: 0, cTerShr: 0, cTerRlm: 0, cTerBnd: 0,
      // AUT subcategories
      cAutCmd: 0, cAutLaw: 0, cAutJdg: 0, cAutWll: 0,
      // DIV subcategories
      cDivAur: 0, cDivMrc: 0, cDivOrc: 0, cDivSct: 0,
      // FOL subcategories
      cFolFth: 0, cFolDvt: 0, cFolPry: 0, cFolOff: 0,
    };
    return s ? { ...d, ...JSON.parse(s) } : d;
  } catch {
    return {
      level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
      ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
      streak: 0, prestige: 0,
      statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
      physLv: 0,
      strLv: 0,  lStr: 0, sStr: 0,
      dexLv: 0,  spd: 0,  agl: 0,
      vitLv: 0,  sta: 0,  end: 0,
      intLv: 0,  wis: 0,  sns: 0,
      haxLv: 0,  atk: 0,  def: 0,
      abilLv: 0,
      natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
      elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
      martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
      othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
      craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
      dragonLv: 0, phoenixLv: 0, tigerLv: 0, tortoiseLv: 0,
      drgStr: 0, drgScl: 0, drgBrt: 0, drgDom: 0,
      phxReb: 0, phxFlm: 0, phxAsc: 0, phxRad: 0,
      tgrFer: 0, tgrAgl: 0, tgrIns: 0, tgrFng: 0,
      torDef: 0, torEnd: 0, torShl: 0, torWis: 0,
      domainStatLv: 0, dStr: 0, dRes: 0, dGrt: 0, dDev: 0,
      dFort: 0, dGarr: 0, dWall: 0, dArs: 0,
      dGold: 0, dWood: 0, dSton: 0, dFood: 0,
      dPop: 0,  dExp: 0,  dCult: 0, dInfl: 0,
      dInfr: 0, dTech: 0, dTrad: 0, dMag: 0,
      domainRank: 0,
      divineStatLv: 0, celestialRank: 0,
      cTerLnd: 0, cTerShr: 0, cTerRlm: 0, cTerBnd: 0,
      cAutCmd: 0, cAutLaw: 0, cAutJdg: 0, cAutWll: 0,
      cDivAur: 0, cDivMrc: 0, cDivOrc: 0, cDivSct: 0,
      cFolFth: 0, cFolDvt: 0, cFolPry: 0, cFolOff: 0,
    };
  }
}

function saveState(s) {
  localStorage.setItem('voidState', JSON.stringify(s));
}

// Offline mining catch-up
function catchUpMining() {
  const now      = Date.now();
  const lastSeen = parseInt(localStorage.getItem('voidLastSeen') || '0', 10);
  if (lastSeen > 0) {
    const s    = loadState();
    s.vcPoints = (s.vcPoints || 0) + BASE_VP_RATE * (now - lastSeen);
    if (s.vcPoints >= VC_POINTS_PER_COIN) {
      const minted = Math.floor(s.vcPoints / VC_POINTS_PER_COIN);
      s.voidCoins  = (s.voidCoins || 0) + minted;
      s.vcPoints   = s.vcPoints % VC_POINTS_PER_COIN;
    }
    saveState(s);
  }
  localStorage.setItem('voidLastSeen', String(now));
}

function stampTime() { localStorage.setItem('voidLastSeen', String(Date.now())); }
window.addEventListener('pagehide', stampTime);
window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stampTime(); });

catchUpMining();
