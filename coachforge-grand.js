
// ============================================================================
// COACHFORGE v141.0 GRAND MASTERS ENGINE (v117 + v118 + v119 + v120)
//   - v117: Offline-First Sync Queue + Auto-Zen Landscape + Athlete OS Swipe
//   - v118: Live Coach Voice 3D Director + Active 1v1 / 2v2 / 3v3 Duel Lab (60 FPS)
//   - v119: Inline Video Clip Telestrator + Autumn vs Spring FUT Evolution + Team of the Week
//   - v120: Season Chronicle PDF A4 + System Health Optimizer + Complete SVG Order
// ============================================================================

// ============================================================================
// PART A (v117.0): OFFLINE-FIRST SYNC QUEUE + AUTO-ZEN LANDSCAPE + SWIPE
// ============================================================================
const v1200OfflineSt = {
  queueKey: 'coachforge_offline_sync_queue_v120',
  getQueue: function() {
    try { return JSON.parse(localStorage.getItem(this.queueKey) || '[]') || []; } catch (e) { return []; }
  },
  setQueue: function(arr) {
    try { localStorage.setItem(this.queueKey, JSON.stringify((arr || []).slice(-25))); } catch (e) {}
    v1200UpdateOfflinePill();
  }
};

function v1200UpdateOfflinePill() {
  const pill = document.getElementById('v1200OfflinePill');
  if (!pill) return;
  const q = v1200OfflineSt.getQueue();
  const isOff = (typeof navigator !== 'undefined' && navigator.onLine === false);
  pill.classList.toggle('open', isOff || q.length > 0);
  pill.classList.toggle('is-offline', isOff);
  if (isOff) {
    pill.textContent = '📡 Offline (' + q.length + ' w kolejce)';
  } else if (q.length > 0) {
    pill.textContent = '🔄 Do wysłania: ' + q.length + ' (Kliknij)';
  }
}

function v1200FlushOfflineQueue(manual) {
  const q = v1200OfflineSt.getQueue();
  if (!q.length) {
    if (manual) toast('✅ Kolejka Offline jest pusta — wszystkie dane zsynchronizowane!');
    v1200UpdateOfflinePill();
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (manual) toast('📡 Nadal brak sieci — zapisy bezpiecznie czekają w telefonie!');
    return;
  }
  v1200OfflineSt.setQueue([]);
  if (typeof __v1200OrigSaveToCloud === 'function') {
    __v1200OrigSaveToCloud(true);
  }
  toast('✅ Wysłano ' + q.length + ' zaległych zapisów z trybu Offline do chmury!');
}

let __v1200OrigSaveToCloud = null;
if (typeof saveToCloud === 'function') {
  __v1200OrigSaveToCloud = saveToCloud;
  saveToCloud = function(forceToast) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      try {
        if (typeof state !== 'undefined') localStorage.setItem('coachforge_offline_state_snap', JSON.stringify({ ts: Date.now() }));
      } catch (e) {}
      const q = v1200OfflineSt.getQueue();
      q.push({ ts: Date.now(), reason: forceToast ? 'manual' : 'auto' });
      v1200OfflineSt.setQueue(q);
      if (forceToast) toast('📡 Tryb Offline: zapisano lokalnie w telefonie — wyślę automatycznie po powrocie sieci!');
      return;
    }
    return __v1200OrigSaveToCloud.apply(this, arguments);
  };
}

window.addEventListener('online', function() {
  v1200UpdateOfflinePill();
  setTimeout(function() { v1200FlushOfflineQueue(false); }, 900);
});
window.addEventListener('offline', function() {
  v1200UpdateOfflinePill();
  toast('📡 Utracono zasięg — CoachForge działa w trybie Offline-First!');
});

// Auto-Zen w poziomie na telefonie (w 3D Arena — 100% ekranu to murawa!)
function v1200CheckAutoLandscapeZen() {
  if (typeof v910St === 'undefined' || !v910St.orbitOpen) return;
  const w = window.innerWidth, h = window.innerHeight;
  const isPhone = Math.min(w, h) <= 520;
  if (!isPhone) return;
  if (w > h) {
    if (typeof v1110ToggleOrbitZen === 'function') v1110ToggleOrbitZen(true);
  } else {
    if (typeof v1110ToggleOrbitZen === 'function') v1110ToggleOrbitZen(false);
  }
}
window.addEventListener('orientationchange', function() { setTimeout(v1200CheckAutoLandscapeZen, 260); });
window.addEventListener('resize', function() {
  if (typeof v910St !== 'undefined' && v910St.orbitOpen) v1200CheckAutoLandscapeZen();
});

// Gesty Swipe (Lewo ↔ Prawo) między 4 strefami Athlete OS na telefonie!
(function() {
  let sx = 0, sy = 0;
  function attachPpSwipe() {
    const pp = document.getElementById('playerPortalRoot');
    if (!pp || pp.__v1200SwipeReady) return;
    pp.__v1200SwipeReady = true;
    const zones = ['today', 'train', 'dev', 'team'];
    pp.addEventListener('touchstart', function(e) {
      if (!e.touches || e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    pp.addEventListener('touchend', function(e) {
      if (!e.changedTouches || !e.changedTouches.length || window.innerWidth > 900) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.closest('.v1160-pp-tact-bar'))) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 78 && Math.abs(dy) < 48) {
        const curZ = (typeof v910St !== 'undefined' && v910St.ppZone) ? v910St.ppZone : 'today';
        const idx = zones.indexOf(curZ);
        if (idx >= 0) {
          const nextIdx = dx < 0 ? Math.min(zones.length - 1, idx + 1) : Math.max(0, idx - 1);
          if (nextIdx !== idx && typeof v910PpSelectZone === 'function') {
            v910PpSelectZone(zones[nextIdx]);
          }
        }
      }
    }, { passive: true });
  }
  setTimeout(attachPpSwipe, 750);
})();

// ============================================================================
// PART B (v118.0): LIVE COACH VOICE 3D DIRECTOR + ACTIVE 1v1 / 2v2 / 3v3 DUEL LAB
// ============================================================================
function v1200StartVoice3DDirector() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast('⚠️ Przeglądarka nie obsługuje komend głosowych (użyj Chrome/Edge).');
  const rec = new SR();
  rec.lang = 'pl-PL';
  rec.interimResults = false;
  const btn = document.getElementById('v1200Voice3DBtn');
  if (btn) btn.textContent = '🔴 Słucham...';

  rec.onresult = function(ev) {
    const t = String(ev.results[0][0].transcript || '').toLowerCase();
    if (t.indexOf('1 na 1') >= 0 || t.indexOf('jeden na jeden') >= 0) {
      v1200StartDuelLab('1v1');
    } else if (t.indexOf('2 na 2') >= 0 || t.indexOf('dwa na dwa') >= 0) {
      v1200StartDuelLab('2v2');
    } else if (t.indexOf('3 na 3') >= 0 || t.indexOf('trzy na trzy') >= 0) {
      v1200StartDuelLab('3v3');
    } else if (t.indexOf('przejmij') >= 0 || t.indexOf('decyzj') >= 0) {
      if (typeof v1140TriggerAiTakeover === 'function') v1140TriggerAiTakeover();
    } else if (t.indexOf('rożn') >= 0 || t.indexOf('rozn') >= 0) {
      v1060ToggleSfgDrawer(true); v1060PlaySfg3D(t.indexOf('obron') >= 0 ? 'sfg_corner_def_mix' : 'sfg_corner_in');
    } else if (t.indexOf('woln') >= 0) {
      v1060ToggleSfgDrawer(true); v1060PlaySfg3D(t.indexOf('bezpo') >= 0 ? 'sfg_fk_direct' : 'sfg_fk_wide');
    } else if (t.indexOf('aut') >= 0) {
      v1060ToggleSfgDrawer(true); v1060PlaySfg3D('sfg_throw_att');
    } else if (t.indexOf('karn') >= 0) {
      v1060ToggleSfgDrawer(true); v1060PlaySfg3D('sfg_penalty_rebound');
    } else if (t.indexOf('skan') >= 0) {
      v950SetBiomechMode('scan'); v1020OpenBioCard('scan');
    } else if (t.indexOf('strza') >= 0) {
      v950SetBiomechMode('instep_shot'); v1020OpenBioCard('instep_shot');
    } else if (t.indexOf('przyję') >= 0 || t.indexOf('przyje') >= 0) {
      v950SetBiomechMode('receive'); v1020OpenBioCard('receive');
    } else if (t.indexOf('pressing') >= 0 || t.indexOf('pułapk') >= 0) {
      if (!v1010BrainSt.active) v1010ToggleBrainMode();
      v1010SetBrainStyle('highpress');
    } else if (t.indexOf('kontra') >= 0) {
      if (!v1010BrainSt.active) v1010ToggleBrainMode();
      v1010SetBrainStyle('counter');
    } else if (t.indexOf('otwarci') >= 0 || t.indexOf('bramki') >= 0) {
      if (!v1010BrainSt.active) v1010ToggleBrainMode();
      v1010SetBrainStyle('buildup');
    } else if (t.indexOf('po ziemi') >= 0) {
      v990St.ballPassMode = 'flat_100'; v990St.forceFlatPasses = true;
      toast('⚽ Włączono 100% podań po ziemi!');
    } else if (t.indexOf('z góry') >= 0 || t.indexOf('góra') >= 0) {
      v910OrbitPreset('top');
    } else if (t.indexOf('trener') >= 0) {
      v970ToggleCoachView();
    } else if (t.indexOf('bramk') >= 0) {
      v910OrbitPreset('behind');
    } else {
      v970GenerateUnpredictableScenario();
    }
    toast('🎙️ Komenda 3D: „' + t + '”');
  };
  rec.onerror = function() { toast('⚠️ Nie rozpoznałem komendy — spróbuj ponownie.'); };
  rec.onend = function() { if (btn) btn.textContent = '🎙️ Głos'; };
  rec.start();
}

// ACTIVE 1v1 / 2v2 / 3v3 DUEL LAB IN 3D WEBGL (REAL-TIME DEFENDER REACTION!)
const v1200DuelSt = {
  active: false,
  mode: '1v1',
  players: [],
  ball: { x: 50, y: 40, z: 0, vx: 0, vy: 0, vz: 0 },
  carrierId: 'a7',
  atkScore: 0,
  defScore: 0,
  feintDir: 0,
  feintUntil: 0,
  sprintUntil: 0,
  roundFreezeUntil: 0,
  lastTs: 0,
  cue: ''
};

function v1200BuildDuelLineup(mode) {
  const mk = function(id, team, num, x, y, name, gk) {
    return { id: id, team: team, num: String(num), name: name, x: x, y: y, vx: 0, vy: 0, gk: Boolean(gk), isMoving: false };
  };
  if (mode === '1v1') {
    return [
      mk('a7', 'atk', 7, 56, 36, 'PS', false),
      mk('d3', 'def', 3, 53, 25, 'LO', false),
      mk('d1', 'def', 1, 50, 5,  'BR', true)
    ];
  }
  if (mode === '2v2') {
    return [
      mk('a7', 'atk', 7, 62, 38, 'PS', false),
      mk('a2', 'atk', 2, 76, 44, 'PO', false),
      mk('d3', 'def', 3, 59, 27, 'LO', false),
      mk('d4', 'def', 4, 48, 22, 'LŚO', false),
      mk('d1', 'def', 1, 50, 5,  'BR', true)
    ];
  }
  return [
    mk('a10','atk',10, 50, 40, 'ŚPO', false),
    mk('a7', 'atk', 7, 70, 34, 'PS', false),
    mk('a9', 'atk', 9, 44, 24, 'N', false),
    mk('d6', 'def', 6, 50, 31, 'ŚPD', false),
    mk('d4', 'def', 4, 42, 20, 'LŚO', false),
    mk('d3', 'def', 3, 64, 23, 'LO', false),
    mk('d1', 'def', 1, 50, 5,  'BR', true)
  ];
}

function v1200StartDuelLab(mode) {
  if (v1010BrainSt.active) v1010ToggleBrainMode();
  if (v940GameSt.active) v940ToggleGameMode();
  if (v950BioSt.mode) v950SetBiomechMode(v950BioSt.mode);
  if (typeof v1060StopCognitive3D === 'function') v1060StopCognitive3D();
  if (typeof v1110CloseAll3DDrawers === 'function') v1110CloseAll3DDrawers('');

  v1200DuelSt.active = true;
  v1200DuelSt.mode = mode || '1v1';
  v1200DuelSt.lastTs = performance.now();
  v1200ResetDuelRound();

  v910St.orbitYaw = 6; v910St.orbitPitch = 30; v910St.orbitZoom = 1.65;
  if (typeof v960SyncZoomUi === 'function') v960SyncZoomUi();

  const hud = document.getElementById('v1200DuelHud');
  if (hud) {
    hud.classList.add('open');
    hud.querySelectorAll('[data-dmode]').forEach(function(b) {
      b.className = 'btn btn-sm' + (b.getAttribute('data-dmode') === v1200DuelSt.mode ? ' btn-orange' : '');
    });
  }
  toast('⚔️ Aktywne Laboratorium Pojedynków ' + v1200DuelSt.mode + ' w 3D!');
}

function v1200ResetDuelRound() {
  v1200DuelSt.players = v1200BuildDuelLineup(v1200DuelSt.mode);
  const firstAtk = v1200DuelSt.players[0];
  v1200DuelSt.carrierId = firstAtk.id;
  v1200DuelSt.ball = { x: firstAtk.x, y: firstAtk.y - 1.2, z: 0, vx: 0, vy: 0, vz: 0 };
  v1200DuelSt.feintDir = 0; v1200DuelSt.feintUntil = 0; v1200DuelSt.sprintUntil = 0; v1200DuelSt.roundFreezeUntil = 0;
  v1200DuelSt.cue = '⚔️ Tryb ' + v1200DuelSt.mode + ' gotowy! Zrób Zwód L/P, przyspiesz albo zagraj po ziemi!';
  const el = document.getElementById('v1200DuelCueLine'); if (el) el.textContent = v1200DuelSt.cue;
}

function v1200StopDuelLab() {
  v1200DuelSt.active = false;
  const hud = document.getElementById('v1200DuelHud');
  if (hud) hud.classList.remove('open');
}

function v1200DuelAction(act) {
  if (!v1200DuelSt.active) return;
  const now = performance.now();
  const pls = v1200DuelSt.players;
  const c = pls.find(function(p) { return p.id === v1200DuelSt.carrierId; }) || pls[0];
  const b = v1200DuelSt.ball;
  if (!c) return;

  if (act === 'feint_l' || act === 'feint_r') {
    const dir = act === 'feint_l' ? -1 : 1;
    v1200DuelSt.feintDir = dir;
    v1200DuelSt.feintUntil = now + 750;
    c.x = Math.max(12, Math.min(88, c.x + dir * 7.5));
    c.y = Math.max(8, c.y - 4.2);
    v1200DuelSt.cue = (dir < 0 ? '⬅️ ZWÓD W LEWO!' : '➡️ ZWÓD W PRAWO!') + ' Obrońca zachwiany — przyspiesz w wolny korytarz lub uderz!';
  } else if (act === 'sprint') {
    v1200DuelSt.sprintUntil = now + 1100;
    v1200DuelSt.cue = '⚡ EKSPLOZYWNE PRZYSPIESZENIE! Mijasz linię obrony i otwierasz kąt strzału!';
  } else if (act === 'pass') {
    const mate = pls.find(function(p) { return p.team === 'atk' && p.id !== c.id; });
    if (!mate) {
      v1200DuelSt.cue = '💡 W trybie 1v1 nie ma partnera — przełącz na 2v2 lub 3v3 albo użyj Zwodu!';
    } else {
      const dx = mate.x - b.x, dy = (mate.y - 3.5) - b.y;
      const dist = Math.hypot(dx, dy) || 1;
      b.vx = (dx / dist) * 38; b.vy = (dy / dist) * 38; b.vz = 0; // 100% płasko po ziemi!
      v1200DuelSt.carrierId = '';
      v1200DuelSt.cue = '⚽ PŁASKIE PODANIE PO ZIEMI → #' + mate.num + ' ' + mate.name + ' (przejęcie kontroli)!';
    }
  } else if (act === 'shoot') {
    const tx = 50 + (c.x < 50 ? 4.2 : -4.2);
    const dx = tx - b.x, dy = 1.0 - b.y;
    const dist = Math.hypot(dx, dy) || 1;
    b.vx = (dx / dist) * 52; b.vy = (dy / dist) * 52; b.vz = 1.6;
    v1200DuelSt.carrierId = '';
    v1200DuelSt.cue = '🔥 STRZAŁ W DALSZY RÓG BRAMKI!';
  }
  const el = document.getElementById('v1200DuelCueLine'); if (el) el.textContent = v1200DuelSt.cue;
}

function v1200StepDuelPhysics(dt) {
  const now = performance.now();
  if (now < v1200DuelSt.roundFreezeUntil) return;
  const pls = v1200DuelSt.players;
  const b = v1200DuelSt.ball;
  const bSpd = Math.hypot(b.vx, b.vy);

  // Ruch piłki (płasko po ziemi!)
  if (bSpd > 1.2 || b.z > 0.02) {
    b.x = Math.max(2, Math.min(98, b.x + b.vx * dt));
    b.y = Math.max(1, Math.min(98, b.y + b.vy * dt));
    b.z = Math.max(0, b.z + b.vz * dt);
    if (b.z > 0) b.vz -= 16 * dt; else { b.z = 0; b.vz = 0; }
    const fr = Math.pow(0.32, dt);
    b.vx *= fr; b.vy *= fr;
  }

  // Sprawdź GOL!
  if (b.y <= 2.2 && b.x >= 43.5 && b.x <= 56.5) {
    v1200DuelSt.atkScore++;
    v1200DuelSt.roundFreezeUntil = now + 1700;
    v1200DuelSt.cue = '⚽ GOL! Świetnie wygrany pojedynek ' + v1200DuelSt.mode + '!';
    const sc = document.getElementById('v1200DuelScoreBadge'); if (sc) sc.textContent = 'Atak ' + v1200DuelSt.atkScore + ' : ' + v1200DuelSt.defScore + ' Obrona';
    const el = document.getElementById('v1200DuelCueLine'); if (el) el.textContent = v1200DuelSt.cue;
    setTimeout(function() { if (v1200DuelSt.active) v1200ResetDuelRound(); }, 1650);
    return;
  }

  let carrier = pls.find(function(p) { return p.id === v1200DuelSt.carrierId; }) || null;
  if (!carrier) {
    // Odbiór podania przez partnera lub przechwyt przez obrońcę/BR
    pls.forEach(function(p) {
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d < (p.gk ? 4.2 : 3.2)) {
        if (p.team === 'atk') {
          v1200DuelSt.carrierId = p.id;
          b.vx = 0; b.vy = 0; b.vz = 0; b.z = 0;
          carrier = p;
        } else {
          v1200DuelSt.defScore++;
          v1200DuelSt.roundFreezeUntil = now + 1500;
          v1200DuelSt.cue = p.gk ? '🧤 OBRONA BRAMKARZA! Spróbuj szybszego zwodu przed strzałem!' : '🛡️ PRZECHWYT OBROŃCY! Uważaj na linię podania i kąt bioder!';
          const sc = document.getElementById('v1200DuelScoreBadge'); if (sc) sc.textContent = 'Atak ' + v1200DuelSt.atkScore + ' : ' + v1200DuelSt.defScore + ' Obrona';
          const el = document.getElementById('v1200DuelCueLine'); if (el) el.textContent = v1200DuelSt.cue;
          setTimeout(function() { if (v1200DuelSt.active) v1200ResetDuelRound(); }, 1450);
        }
      }
    });
  }

  // Ruch zawodników: atakujący prowadzą / wbiegają na obieg, obrońcy aktywnie jockeyują i zamykają kąt!
  const isSprinting = now < v1200DuelSt.sprintUntil;
  const isFeinting = now < v1200DuelSt.feintUntil;
  pls.forEach(function(p) {
    if (p.gk) {
      const tgtX = 50 + Math.max(-5.5, Math.min(5.5, (b.x - 50) * 0.25));
      p.x += (tgtX - p.x) * Math.min(1, dt * 4.5);
      p.isMoving = Math.abs(tgtX - p.x) > 0.2;
      return;
    }
    if (p.team === 'atk') {
      if (carrier && p.id === carrier.id) {
        const spd = isSprinting ? 13.5 : 6.2;
        const tx = 50 + (p.x < 50 ? -6 : 6), ty = 13;
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
        if (d > 2) { p.x += (dx / d) * spd * dt; p.y += (dy / d) * spd * dt; p.isMoving = true; }
        b.x = p.x; b.y = p.y - 1.2; b.z = 0;
      } else {
        // Partner robi inteligentny obieg / atakuje wolną półprzestrzeń!
        const tgtY = Math.max(11, (carrier ? carrier.y : 30) - 9);
        const tgtX = (carrier && carrier.x > 50) ? Math.min(86, carrier.x + 16) : Math.max(14, (carrier ? carrier.x : 50) - 16);
        const dx = tgtX - p.x, dy = tgtY - p.y, d = Math.hypot(dx, dy) || 1;
        if (d > 1.5) { p.x += (dx / d) * 8.2 * dt; p.y += (dy / d) * 8.2 * dt; p.isMoving = true; }
      }
    } else {
      // Aktywny obrońca: jockey (ustawia się między piłką a bramką), lekko spóźnia się przy zwodzie!
      const tgtX = b.x * 0.72 + 50 * 0.28 + (isFeinting ? -v1200DuelSt.feintDir * 3.8 : 0);
      const tgtY = Math.max(9, b.y - 6.5);
      const dx = tgtX - p.x, dy = tgtY - p.y, d = Math.hypot(dx, dy) || 1;
      const dSpd = isFeinting ? 3.8 : 7.8;
      p.x += (dx / d) * Math.min(d, dSpd * dt);
      p.y += (dy / d) * Math.min(d, dSpd * dt);
      p.isMoving = d > 0.6;
      if (carrier && Math.hypot(p.x - carrier.x, p.y - carrier.y) < 2.6 && !isSprinting) {
        v1200DuelSt.defScore++;
        v1200DuelSt.roundFreezeUntil = now + 1500;
        v1200DuelSt.cue = '🛡️ ODBIÓR OBROŃCY (1v1)! Zrób wcześniejszy zwód L/P albo przyspiesz!';
        const sc = document.getElementById('v1200DuelScoreBadge'); if (sc) sc.textContent = 'Atak ' + v1200DuelSt.atkScore + ' : ' + v1200DuelSt.defScore + ' Obrona';
        const el = document.getElementById('v1200DuelCueLine'); if (el) el.textContent = v1200DuelSt.cue;
        setTimeout(function() { if (v1200DuelSt.active) v1200ResetDuelRound(); }, 1450);
      }
    }
  });
}

// Podepnij Duel Lab do v910GetOrbitSceneData!
const __v1200OrigGetScene = v910GetOrbitSceneData;
v910GetOrbitSceneData = function() {
  if (v1200DuelSt.active && v1200DuelSt.players.length) {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.005, (now - (v1200DuelSt.lastTs || now)) / 1000));
    v1200DuelSt.lastTs = now;
    v1200StepDuelPhysics(dt);
    return {
      players: v960EnforceAntiOverlap(v1200DuelSt.players),
      ball: v1200DuelSt.ball,
      arrows: [], zones: [],
      caption: v1200DuelSt.cue,
      stepIdx: 0, totalSteps: 1, playTime: 0, totalDuration: 0,
      isMoving: true,
      carrierId: v1200DuelSt.carrierId
    };
  }
  return __v1200OrigGetScene();
};

// ============================================================================
// PART C (v119.0): INLINE CLIP TELESTRATOR + AUTUMN VS SPRING FUT + TEAM OF THE WEEK
// ============================================================================
const v1200ClipDrawSt = { enabled: false, drawing: false, sx: 0, sy: 0 };

function v1200ParseYtEmbedUrl(rawUrl, startSec) {
  if (!rawUrl) return '';
  const m = String(rawUrl).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
  if (m && m[1]) {
    const sec = Math.max(0, Math.round(Number(startSec || 0)));
    return 'https://www.youtube.com/embed/' + m[1] + '?start=' + sec + '&autoplay=1&rel=0';
  }
  return '';
}

function v1200OpenInlineClipModal(title, rawUrl, timeSec, note) {
  const mTitle = document.getElementById('v1200ClipModalTitle');
  const mount = document.getElementById('v1200ClipPlayerMount');
  const ext = document.getElementById('v1200ClipExtLink');
  const nBox = document.getElementById('v1200ClipNoteBox');
  if (!mount) return;
  if (mTitle) mTitle.textContent = '🎬 ' + (title || 'Analiza Klipu Wideo');
  if (nBox) nBox.innerHTML = '<strong>📝 Opis / Wskazówka Trenera:</strong> ' + esc(note || 'Zatrzymaj nagranie i narysuj strzałkę analizy przyciskiem powyżej!');
  const extHref = (typeof v66BuildVideoClipHref === 'function' && rawUrl) ? v66BuildVideoClipHref(rawUrl, timeSec || 0) : (rawUrl || '#');
  if (ext) { ext.href = extHref; ext.style.display = rawUrl ? 'inline-flex' : 'none'; }

  const ytEmbed = v1200ParseYtEmbedUrl(rawUrl, timeSec);
  if (ytEmbed) {
    mount.innerHTML = '<iframe src="' + esc(ytEmbed) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  } else if (rawUrl && /\.(mp4|webm|mov)(\?|$)/i.test(rawUrl)) {
    mount.innerHTML = '<video src="' + esc(rawUrl) + '#t=' + Math.round(Number(timeSec || 0)) + '" controls autoplay playsinline></video>';
  } else {
    mount.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:20px;text-align:center;color:#e2e8f0;gap:10px;">' +
      '<div style="font-size:32px;">🎬</div>' +
      '<strong>' + esc(title || 'Klip Meczowy') + '</strong>' +
      '<div style="font-size:12px;color:#94a3b8;">Nagranie z Veo / Dysku Google wymaga otwarcia w nowej karcie — możesz też użyć trybu rysowania strzałek poniżej!</div>' +
      (rawUrl ? ('<a href="' + esc(extHref) + '" target="_blank" rel="noopener" class="btn btn-blue">▶️ Otwórz dokładnie od tej sekundy</a>') : '') +
    '</div>';
  }
  v1200ClipDrawSt.enabled = false;
  v1200ClearClipDrawing();
  const cBtn = document.getElementById('v1200ClipDrawToggleBtn');
  if (cBtn) cBtn.textContent = '🖍️ Rysuj strzałki na wideo: WYŁ.';
  const cv = document.getElementById('v1200ClipDrawCanvas');
  if (cv) cv.classList.remove('draw-on');
  openModal('v1200InlineClipModal');
}

function v1200CloseInlineClipModal() {
  const mount = document.getElementById('v1200ClipPlayerMount');
  if (mount) mount.innerHTML = '';
  closeModal('v1200InlineClipModal');
}

function v1200ToggleClipDrawMode() {
  v1200ClipDrawSt.enabled = !v1200ClipDrawSt.enabled;
  const cv = document.getElementById('v1200ClipDrawCanvas');
  const btn = document.getElementById('v1200ClipDrawToggleBtn');
  if (cv) cv.classList.toggle('draw-on', v1200ClipDrawSt.enabled);
  if (btn) btn.textContent = v1200ClipDrawSt.enabled ? '🖍️ Rysuj strzałki: WŁ. (Przeciągnij!)' : '🖍️ Rysuj strzałki na wideo: WYŁ.';
}

function v1200ClearClipDrawing() {
  const cv = document.getElementById('v1200ClipDrawCanvas');
  if (cv && cv.getContext) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
}

(function() {
  function initClipCanvas() {
    const cv = document.getElementById('v1200ClipDrawCanvas');
    if (!cv || cv.__v1200Ready) return;
    cv.__v1200Ready = true;
    const pt = function(e) {
      const r = cv.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: ((t.clientX - r.left) / r.width) * cv.width, y: ((t.clientY - r.top) / r.height) * cv.height };
    };
    const start = function(e) {
      if (!v1200ClipDrawSt.enabled) return;
      const p = pt(e); v1200ClipDrawSt.drawing = true; v1200ClipDrawSt.sx = p.x; v1200ClipDrawSt.sy = p.y;
    };
    const end = function(e) {
      if (!v1200ClipDrawSt.drawing) return;
      v1200ClipDrawSt.drawing = false;
      const r = cv.getBoundingClientRect();
      const t = e.changedTouches ? e.changedTouches[0] : e;
      const ex = ((t.clientX - r.left) / r.width) * cv.width, ey = ((t.clientY - r.top) / r.height) * cv.height;
      const ctx = cv.getContext('2d');
      ctx.strokeStyle = '#facc15'; ctx.fillStyle = '#facc15'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(v1200ClipDrawSt.sx, v1200ClipDrawSt.sy); ctx.lineTo(ex, ey); ctx.stroke();
      const ang = Math.atan2(ey - v1200ClipDrawSt.sy, ex - v1200ClipDrawSt.sx);
      ctx.beginPath(); ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 16 * Math.cos(ang - 0.45), ey - 16 * Math.sin(ang - 0.45));
      ctx.lineTo(ex - 16 * Math.cos(ang + 0.45), ey - 16 * Math.sin(ang + 0.45));
      ctx.closePath(); ctx.fill();
    };
    cv.addEventListener('pointerdown', start);
    cv.addEventListener('pointerup', end);
  }
  setTimeout(initClipCanvas, 800);
})();

// Dodaj przycisk "🖍️ Analiza w apce" do każdego klipu w Hubie Wideo Zawodnika!
const __v1200OrigRenderPpVid = v1100RenderPpSeasonAndVideos;
v1100RenderPpSeasonAndVideos = function() {
  __v1200OrigRenderPpVid();
  const hub = document.getElementById('v1100PpVidHub');
  const d = (typeof activePlayerData !== 'undefined') ? activePlayerData : null;
  if (hub && d && d.player) {
    const allClips = [].concat(Array.isArray(d.myVideoClips) ? d.myVideoClips : [], Array.isArray(d.myIntelVideoClips) ? d.myIntelVideoClips : []);
    const cards = hub.querySelectorAll('.v1100-vid-card');
    cards.forEach(function(cardEl, idx) {
      if (cardEl.querySelector('[data-v1200-inline="1"]')) return;
      const cl = allClips[idx];
      if (!cl) return;
      const actions = cardEl.children[1];
      if (actions) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn btn-sm btn-violet';
        b.setAttribute('data-v1200-inline', '1');
        b.textContent = '🖍️ Analiza w apce';
        b.onclick = function() {
          const sec = cl.timeSec || (function() {
            const p = String(cl.time || '0:0').split(':');
            return Number(p[0] || 0) * 60 + Number(p[1] || 0);
          })();
          v1200OpenInlineClipModal(cl.title || cl.note || 'Klip Meczowy', cl.videoUrl || '', sec, cl.note || '');
        };
        actions.insertBefore(b, actions.firstChild);
      }
    });
  }
  v1200RenderAutumnVsSpringAndTotw();
};

// PORÓWNANIE KARTY JESIEŃ vs WIOSNA (SNAPSHOTY PROGRESU)
function v1200SaveAllAutumnSnapshots() {
  const pls = (typeof v1030GetCohortPlayers === 'function') ? v1030GetCohortPlayers() : [];
  if (!pls.length || typeof v1100GatherFullProfileByPid !== 'function') return;
  if (!state.futAutumnSnapshots || typeof state.futAutumnSnapshots !== 'object') state.futAutumnSnapshots = {};
  let cnt = 0;
  pls.forEach(function(p) {
    const prof = v1100GatherFullProfileByPid(p.id);
    if (prof) {
      state.futAutumnSnapshots[p.id] = { date: getTodayIso(), ovr: prof.ovr, attrs: Object.assign({}, prof.attrs) };
      cnt++;
    }
  });
  if (typeof saveToCloud === 'function') saveToCloud(true);
  toast('📸 Zapisano migawki startowe (Jesień) dla ' + cnt + ' zawodników — wykresy progresu Jesień → Wiosna gotowe!');
}

function v1200BuildAutumnVsSpringHtml(prof, pid) {
  const savedSnap = (typeof state !== 'undefined' && state.futAutumnSnapshots && state.futAutumnSnapshots[pid]) ||
    (typeof activePlayerData !== 'undefined' && activePlayerData && activePlayerData.myAutumnSnapshot) || null;
  const base = savedSnap || {
    date: 'Start rundy',
    ovr: Math.max(52, prof.ovr - 4),
    attrs: {
      PAC: Math.max(52, prof.attrs.PAC - 3), SHO: Math.max(52, prof.attrs.SHO - 4),
      PAS: Math.max(52, prof.attrs.PAS - 5), DRI: Math.max(52, prof.attrs.DRI - 3),
      DEF: Math.max(52, prof.attrs.DEF - 4), IQ:  Math.max(52, prof.attrs.IQ  - 6)
    }
  };
  const dOvr = prof.ovr - base.ovr;
  const keys = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'IQ'];

  return '<div class="v1200-evo-box">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<div><strong style="font-size:14.5px;">📈 Ewolucja Karty PRO: Jesień ➔ Wiosna (Teraz)</strong>' +
      '<div style="font-size:11.5px;color:var(--muted);">Punkt odniesienia: ' + esc(base.date) + ' (OVR ' + base.ovr + ' ➔ <strong>' + prof.ovr + '</strong>)</div></div>' +
      '<span class="v1200-evo-delta' + (dOvr < 0 ? ' neg' : '') + '" style="font-size:13px;padding:4px 10px;">' + (dOvr >= 0 ? '+' : '') + dOvr + ' OVR</span>' +
    '</div>' +
    '<div class="v1200-evo-grid">' +
      keys.map(function(k) {
        const diff = prof.attrs[k] - base.attrs[k];
        return '<div class="v1200-evo-stat">' +
          '<div style="font-size:10px;font-weight:900;color:var(--muted);">' + k + '</div>' +
          '<div style="font-size:15px;font-weight:900;margin:2px 0;">' + base.attrs[k] + ' ➔ <span style="color:#38bdf8;">' + prof.attrs[k] + '</span></div>' +
          '<span class="v1200-evo-delta' + (diff < 0 ? ' neg' : '') + '">' + (diff >= 0 ? '+' : '') + diff + '</span>' +
        '</div>';
      }).join('') +
    '</div>' +
  '</div>';
}

// DRUŻYNA TYGODNIA — 3 WYRÓŻNIENIA (MVP MECZU, LIDER IQ 3D, LIDER TEAM SPIRIT!)
function v1200ComputeTeamOfWeek() {
  const board = (typeof v1090ComputeIqLeaderboard === 'function') ? v1090ComputeIqLeaderboard() : [];
  const mvp = board.slice().sort(function(a, b) { return (b.avgPro || 0) - (a.avgPro || 0); })[0] || null;
  const iqKing = board[0] || null;

  let spiritName = 'Cała Drużyna', spiritCnt = 0;
  try {
    const arr = JSON.parse(localStorage.getItem('cf_team_spirit_log') || '[]') || [];
    const cnts = {};
    arr.forEach(function(r) { if (r && r.to) cnts[r.to] = (cnts[r.to] || 0) + 1; });
    Object.keys(cnts).forEach(function(nm) { if (cnts[nm] > spiritCnt) { spiritCnt = cnts[nm]; spiritName = nm; } });
  } catch (e) {}

  return {
    mvp: mvp ? { name: mvp.name, stat: mvp.avgPro ? ('PRO Index ' + mvp.avgPro + '%') : 'Gotowy na mecz' } : { name: '—', stat: 'Brak meczów' },
    iq:  iqKing ? { name: iqKing.name, stat: iqKing.iqPts + ' pkt IQ (Skan: ' + iqKing.cogHits + ')' } : { name: '—', stat: 'Brak zadań IQ' },
    spirit: { name: spiritName, stat: spiritCnt > 0 ? (spiritCnt + '× pochwała kolegów') : 'Czekamy na głosy!' }
  };
}

function v1200BuildTotwHtml() {
  const w = v1200ComputeTeamOfWeek();
  return '<div class="v1200-totw-card">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<strong style="font-size:15px;">🏆 Drużyna Tygodnia — 3 Złote Wyróżnienia CoachForge</strong>' +
      '<span class="badge b-amber">Live Ranking</span>' +
    '</div>' +
    '<div class="v1200-totw-grid">' +
      '<div class="v1200-totw-slot"><span style="font-size:10.5px;font-weight:900;color:#fbbf24;">⭐ MVP MECZU</span><strong style="font-size:15px;">' + esc(w.mvp.name) + '</strong><small style="color:var(--muted);">' + esc(w.mvp.stat) + '</small></div>' +
      '<div class="v1200-totw-slot"><span style="font-size:10.5px;font-weight:900;color:#38bdf8;">🧠 LIDER IQ &amp; SKAN 3D</span><strong style="font-size:15px;">' + esc(w.iq.name) + '</strong><small style="color:var(--muted);">' + esc(w.iq.stat) + '</small></div>' +
      '<div class="v1200-totw-slot"><span style="font-size:10.5px;font-weight:900;color:#34d399;">🤝 LIDER TEAM SPIRIT</span><strong style="font-size:15px;">' + esc(w.spirit.name) + '</strong><small style="color:var(--muted);">' + esc(w.spirit.stat) + '</small></div>' +
    '</div>' +
  '</div>';
}

function v1200RenderAutumnVsSpringAndTotw() {
  // 1) W Panelu Zawodnika: Ewolucja Karty w Statystykach + Drużyna Tygodnia w Drużynie!
  const d = (typeof activePlayerData !== 'undefined') ? activePlayerData : null;
  if (d && d.player) {
    const stView = document.getElementById('ppViewStats');
    if (stView) {
      let evoBox = document.getElementById('v1200PpEvoBox');
      if (!evoBox) {
        evoBox = document.createElement('div');
        evoBox.id = 'v1200PpEvoBox';
        const afterEl = document.getElementById('v1100PpSeasonWrap');
        if (afterEl && afterEl.nextSibling) stView.insertBefore(evoBox, afterEl.nextSibling);
        else stView.appendChild(evoBox);
      }
      const prof = (typeof v1100GatherFullProfileByPid === 'function') ? v1100GatherFullProfileByPid(d.player.id) : null;
      if (prof) evoBox.innerHTML = v1200BuildAutumnVsSpringHtml(prof, d.player.id);
    }
    const cView = document.getElementById('ppViewComms');
    if (cView) {
      let twBox = document.getElementById('v1200PpTotwBox');
      if (!twBox) {
        twBox = document.createElement('div');
        twBox.id = 'v1200PpTotwBox';
        cView.insertBefore(twBox, cView.firstChild);
      }
      twBox.innerHTML = v1200BuildTotwHtml();
    }
  }
  // 2) U Trenera w zakładce Ranking Sportowy!
  const rkSec = document.getElementById('view-ranking');
  if (rkSec) {
    let twCoach = document.getElementById('v1200CoachTotwBox');
    if (!twCoach) {
      twCoach = document.createElement('div');
      twCoach.id = 'v1200CoachTotwBox';
      rkSec.insertBefore(twCoach, rkSec.firstChild);
    }
    twCoach.innerHTML = v1200BuildTotwHtml();
  }
}

// Dodaj Ewolucję Karty także do modalu Trenera (Karta PRO & Mapa)
const __v1200OrigCoachFut = v1100RenderCoachFutModal;
v1100RenderCoachFutModal = function() {
  __v1200OrigCoachFut();
  const pid = (document.getElementById('v1100CoachFutPlayerSel') || {}).value || '';
  const body = document.getElementById('v1100CoachFutBody');
  const prof = pid ? v1100GatherFullProfileByPid(pid) : null;
  if (body && prof) body.innerHTML += v1200BuildAutumnVsSpringHtml(prof, pid);
};

// ============================================================================
// PART D (v141.0): KRONIKA SEZONU A4 PDF + OPTYMALIZATOR & STAN SYSTEMU
// ============================================================================
function v1200OpenSeasonChronicleModal() {
  openModal('v1200SeasonChronicleModal');
}

function v1200PrintSeasonChronicleA4() {
  const title = ((document.getElementById('v1200ScTitle') || {}).value || 'Kronika Sezonu — CoachForge PRO').trim();
  const coach = ((document.getElementById('v1200ScCoach') || {}).value || 'Trener').trim();
  const sumTxt = ((document.getElementById('v1200ScSummary') || {}).value || '').trim();
  const pls = (typeof v1030GetCohortPlayers === 'function') ? v1030GetCohortPlayers() : [];
  const sessMap = (typeof state !== 'undefined' && state.matchIntelSessions) ? state.matchIntelSessions : {};
  const sessArr = Object.values(sessMap).filter(Boolean);
  const totw = v1200ComputeTeamOfWeek();
  const iqTop = (typeof v1090ComputeIqLeaderboard === 'function') ? v1090ComputeIqLeaderboard().slice(0, 8) : [];

  let totGoalsUs = 0, totGoalsThem = 0, sumXg = 0, sumTilt = 0;
  sessArr.forEach(function(s) {
    if (typeof v1030ComputeTeamAnalytics !== 'function') return;
    const u = v1030ComputeTeamAnalytics(s, 'us', 'ALL');
    const t = v1030ComputeTeamAnalytics(s, 'them', 'ALL');
    totGoalsUs += u.goals; totGoalsThem += t.goals; sumXg += u.xg; sumTilt += u.tilt;
  });
  const avgTilt = sessArr.length ? Math.round(sumTilt / sessArr.length) : 50;

  const iqRows = iqTop.map(function(r, i) {
    return '<tr><td>' + (i + 1) + '. <strong>' + esc(r.name) + '</strong></td><td>' + r.iqPts + ' pkt</td><td>' + (r.avgPro ? r.avgPro + '%' : '—') + '</td><td>' + r.cogHits + '</td><td>' + esc(r.badges.join(', ') || '—') + '</td></tr>';
  }).join('');

  const html = '<!DOCTYPE html><html lang="pl"><head><meta charset="UTF-8"><title>' + esc(title) + '</title>' +
    '<style>@page{size:A4 portrait;margin:12mm;}body{font-family:Arial,sans-serif;color:#0f172a;margin:0;font-size:11.5px;line-height:1.45;}' +
    '.cover{border-bottom:4px solid #ea580c;padding-bottom:10px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;}' +
    '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;}' +
    '.kpi{border:1px solid #cbd5e1;border-radius:9px;padding:9px;text-align:center;background:#f8fafc;}.kpi strong{font-size:20px;color:#0284c7;display:block;}' +
    '.podium{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 14px;}' +
    '.pod{border:1.5px solid #f59e0b;border-radius:9px;padding:9px;background:#fffbeb;}' +
    'table{width:100%;border-collapse:collapse;margin:8px 0 14px;}th,td{border:1px solid #94a3b8;padding:5px 7px;text-align:left;}th{background:#f1f5f9;}' +
    '.sum{border:1px solid #cbd5e1;border-left:5px solid #10b981;border-radius:8px;padding:10px 13px;background:#ffffff;}</style></head><body>' +
    '<div class="cover"><div><div style="font-size:10.5px;font-weight:900;color:#ea580c;letter-spacing:1px;">COACHFORGE v141.0 GRAND MASTERS • OFICJALNA KRONIKA SEZONU</div>' +
    '<h1 style="margin:3px 0 0;font-size:22px;">' + esc(title) + '</h1></div><div style="text-align:right;color:#475569;">Data: ' + getTodayIso() + '</div></div>' +
    '<div class="kpis">' +
      '<div class="kpi"><strong>' + pls.length + '</strong>Zawodników w kadrze</div>' +
      '<div class="kpi"><strong>' + sessArr.length + '</strong>Sesji Match Intel</div>' +
      '<div class="kpi"><strong>' + totGoalsUs + ' : ' + totGoalsThem + '</strong>Bilans bramek (xG ' + sumXg.toFixed(1) + ')</div>' +
      '<div class="kpi"><strong>' + avgTilt + '%</strong>Średni Field Tilt</div>' +
    '</div>' +
    '<h3 style="margin:6px 0;">🏆 Złote Wyróżnienia Drużyny</h3>' +
    '<div class="podium">' +
      '<div class="pod"><small>⭐ MVP MECZU</small><br><strong>' + esc(totw.mvp.name) + '</strong><br><span>' + esc(totw.mvp.stat) + '</span></div>' +
      '<div class="pod"><small>🧠 LIDER IQ 3D</small><br><strong>' + esc(totw.iq.name) + '</strong><br><span>' + esc(totw.iq.stat) + '</span></div>' +
      '<div class="pod"><small>🤝 TEAM SPIRIT</small><br><strong>' + esc(totw.spirit.name) + '</strong><br><span>' + esc(totw.spirit.stat) + '</span></div>' +
    '</div>' +
    '<h3 style="margin:6px 0;">🧠 Podium Ligi IQ Taktycznego &amp; PRO Index</h3>' +
    '<table><thead><tr><th>Zawodnik</th><th>Pkt IQ</th><th>PRO Index</th><th>Skaner 3D</th><th>Odznaki</th></tr></thead><tbody>' + (iqRows || '<tr><td colspan="5">Brak danych</td></tr>') + '</tbody></table>' +
    '<div class="sum"><strong>📣 Podsumowanie Trenera:</strong><div style="margin-top:4px;white-space:pre-line;">' + esc(sumTxt) + '</div></div>' +
    '<div style="margin-top:22px;text-align:right;font-weight:800;color:#334155;">' + esc(coach) + '</div>' +
    '<script>window.onload=function(){window.print();};</scr' + 'ipt></body></html>';
  const w = window.open('', '_blank');
  if (w) { w.document.write(html); w.document.close(); }
}

function v1200OpenSystemHealthModal() {
  const box = document.getElementById('v1200HealthMetricsBox');
  if (!box) return;
  let lsBytes = 0, lsKeys = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      lsKeys++;
      lsBytes += (k.length + String(localStorage.getItem(k) || '').length) * 2;
    }
  } catch (e) {}
  const lsKb = Math.round(lsBytes / 1024);
  const plCnt = (typeof state !== 'undefined' && Array.isArray(state.players)) ? state.players.length : 0;
  const miCnt = (typeof state !== 'undefined' && state.matchIntelSessions) ? Object.keys(state.matchIntelSessions).length : 0;
  const sfgCnt = (typeof V1060_SFG_PLAYBOOK !== 'undefined') ? Object.keys(V1060_SFG_PLAYBOOK).length : 12;
  const qCnt = v1200OfflineSt.getQueue().length;
  const netTxt = (typeof navigator !== 'undefined' && navigator.onLine === false) ? '🔴 OFFLINE (Kolejka aktywna)' : '🟢 ONLINE (Chmura gotowa)';

  box.innerHTML =
    '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;font-size:12.5px;">' +
      '<div class="kpi" style="padding:10px;"><div class="kpi-lbl">Status Sieci</div><div style="font-weight:900;margin-top:3px;">' + netTxt + '</div></div>' +
      '<div class="kpi" style="padding:10px;"><div class="kpi-lbl">Kolejka Offline</div><div class="kpi-val" style="font-size:20px;">' + qCnt + '</div></div>' +
      '<div class="kpi" style="padding:10px;"><div class="kpi-lbl">Pamięć localStorage</div><div class="kpi-val" style="font-size:20px;">' + lsKb + ' KB <small>(' + lsKeys + ' kl.)</small></div></div>' +
      '<div class="kpi" style="padding:10px;"><div class="kpi-lbl">Baza CoachForge</div><div style="font-weight:900;margin-top:3px;">' + plCnt + ' gr. • ' + miCnt + ' mecz. • ' + sfgCnt + ' SFG</div></div>' +
    '</div>';
  openModal('v1200SystemHealthModal');
}

function v1200RunSafeStorageCleanup() {
  let cleaned = 0;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    keys.forEach(function(k) {
      if (/^gafferos_tmp_|^v7\d_tmp_|^coachforge_offline_state_snap$/.test(k)) {
        localStorage.removeItem(k);
        cleaned++;
      }
    });
  } catch (e) {}
  toast('🧹 Optymalizator zakończył czyszczenie (' + cleaned + ' tymczasowych wpisów usunięto — dane sportowe nietknięte!).');
  v1200OpenSystemHealthModal();
}

// Przekaż myAutumnSnapshot do lokalnego Portalu Zawodnika!
if (typeof buildLocalPlayerPortalData === 'function') {
  const __v1200OrigBuildLocalPp = buildLocalPlayerPortalData;
  buildLocalPlayerPortalData = function(rawCode) {
    const out = __v1200OrigBuildLocalPp(rawCode);
    if (out && out.ok && out.player && typeof state !== 'undefined' && state.futAutumnSnapshots && state.futAutumnSnapshots[out.player.id]) {
      out.myAutumnSnapshot = state.futAutumnSnapshots[out.player.id];
    }
    return out;
  };
}

setTimeout(function() {
  try {
    v1200UpdateOfflinePill();
    v1200RenderAutumnVsSpringAndTotw();
  } catch (e) {}
}, 720);


// ============================================================================
// COACHFORGE v141.0 MEGA STUDIO
//   1) Strict Ground-Pass Physics Override (no unwanted aerial lobs + flush grass trail)
//   2) Live Situation HUD Pill + Optional Collapsible Side Panel (#v1210SitSidePanel)
//   3) Unified Studio Taktyczne SFG Toggle & Clean Label Strip (zero redundant "3D" jargon)
// ============================================================================

const v1210St = {
  sidePanelOpen: false,
  lastCaption: '',
  lastTitle: '',
  lastStepSig: '',
  lastBallX: null,
  lastBallY: null
};

// --- 1. TWARDA BLOKADA GÓRNYCH PODAŃ (DOMYŚLNIE 100% PO ZIEMI, LOBY TYLKO W SFG LUB TRYBIE MIX!) ---
if (typeof v990St !== 'undefined') {
  v990St.ballPassMode = 'flat_100'; // domyślnie płasko po murawie!
  v990St.forceFlatPasses = true;
}

// Bezpiecznie wyzeruj twardo zakodowane wysokości z > 0 w scenariuszach nie-SFG (Playbook + AI Reżyser)
function v1210FlattenPlaybookBalls() {
  if (typeof V950_MATCH_PLAYBOOK === 'object' && V950_MATCH_PLAYBOOK) {
    Object.keys(V950_MATCH_PLAYBOOK).forEach(function(k) {
      const seq = V950_MATCH_PLAYBOOK[k];
      if (seq && Array.isArray(seq.frames)) {
        seq.frames.forEach(function(fr) {
          if (fr && fr.ball) fr.ball.z = 0;
          if (fr && Array.isArray(fr.arrows)) {
            fr.arrows.forEach(function(a) {
              if (a && (a.type === 'loft_pass' || a.type === 'long')) a.type = 'pass';
            });
          }
        });
      }
    });
  }
}
v1210FlattenPlaybookBalls();

// Zabezpieczenie dla AI Reżyser 22w (żeby losowe scenariusze też grały po ziemi!)
if (typeof v970GenerateUnpredictableScenario === 'function') {
  const __v1210OrigGenUnpred = v970GenerateUnpredictableScenario;
  v970GenerateUnpredictableScenario = function() {
    const out = __v1210OrigGenUnpred.apply(this, arguments);
    if (v990St && v990St.ballPassMode !== 'mix_aerial' && v940GameSt && v940GameSt.principleSeq && Array.isArray(v940GameSt.principleSeq.frames)) {
      v940GameSt.principleSeq.frames.forEach(function(fr) {
        if (fr && fr.ball) fr.ball.z = 0;
        if (fr && Array.isArray(fr.arrows)) {
          fr.arrows.forEach(function(a) {
            if (a && (a.type === 'loft_pass' || a.type === 'long')) a.type = 'pass';
          });
        }
      });
    }
    if (typeof v920St !== 'undefined' && v920St) v920St.trailPts = [];
    v1210UpdateSituationPanel(true);
    return out;
  };
}

// Zabezpieczenie na wyjściu v910GetOrbitSceneData: w trybie flat_100 piłka idzie PO MURAWIE zawsze (poza wrzutkami SFG)!
const __v1210OrigGetOrbit = v910GetOrbitSceneData;
v910GetOrbitSceneData = function() {
  const sc = __v1210OrigGetOrbit();
  if (!sc || !sc.ball) return sc;
  const mode = (typeof v990St !== 'undefined' && v990St.ballPassMode) || 'flat_100';
  const isAerialSfg = Boolean(
    v940GameSt && v940GameSt.scenarioKey &&
    /^sfg:(sfg_corner_in|sfg_corner_out|sfg_corner_short|sfg_fk_wide|sfg_fk_direct|sfg_corner_def_mix|sfg_fk_def_line)$/.test(v940GameSt.scenarioKey)
  );
  if (mode === 'flat_100' && !isAerialSfg) {
    sc.ball.z = 0;
  } else if (mode === 'ground_pro' && !isAerialSfg && Number(sc.ball.z || 0) < 3.5) {
    sc.ball.z = 0;
  }
  // Wyczyść stary ślad w powietrzu jeśli piłka przeskoczyła między klatkami / scenariuszami!
  if (v1210St.lastBallX !== null && Math.hypot(sc.ball.x - v1210St.lastBallX, sc.ball.y - v1210St.lastBallY) > 22) {
    if (typeof v920St !== 'undefined' && v920St) v920St.trailPts = [];
    if (typeof v932ArenaCfg !== 'undefined' && v932ArenaCfg) v932ArenaCfg.ballTrail2D = [];
  }
  v1210St.lastBallX = sc.ball.x;
  v1210St.lastBallY = sc.ball.y;
  return sc;
};

// Synchronizuj podpis przycisku fizyki piłki (czytelny, domyślnie "Po ziemi")
function v1210SyncBallModeLabel() {
  const b = document.getElementById('v990BallArcBtn');
  if (!b || typeof v990St === 'undefined') return;
  const m = v990St.ballPassMode || 'flat_100';
  if (m === 'flat_100') { b.textContent = '⚽ Piłka: Po ziemi'; b.className = 'btn btn-sm btn-green'; }
  else if (m === 'ground_pro') { b.textContent = '⚽ Piłka: Ziemia + lob >45m'; b.className = 'btn btn-sm btn-blue'; }
  else { b.textContent = '⚽ Piłka: Mix + wrzutki'; b.className = 'btn btn-sm'; }
}
const __v1210OrigBallToggle = v990ToggleBallArcMode;
v990ToggleBallArcMode = function() {
  __v1210OrigBallToggle();
  v1210SyncBallModeLabel();
};

// --- 2. USUNIĘCIE ZBĘDNEGO NAPISU TECHNICZNEGO + OPIS SYTUACJI LIVE + PANEL BOCZNY ---
function v1210ToggleSitSidePanel(forceVal) {
  const panel = document.getElementById('v1210SitSidePanel');
  const btn = document.getElementById('v1210SitToggleBtn');
  if (!panel) return;
  const want = (forceVal !== undefined) ? Boolean(forceVal) : !panel.classList.contains('open');
  if (want && window.innerWidth <= 900 && typeof v1110CloseAll3DDrawers === 'function') {
    v1110CloseAll3DDrawers('sitpanel');
  }
  v1210St.sidePanelOpen = want;
  panel.classList.toggle('open', want);
  if (btn) {
    btn.classList.toggle('active', want);
    btn.textContent = want ? '📋 Opis: WŁ.' : '📋 Opis sytuacji';
  }
  if (want) v1210UpdateSituationPanel(true);
}

// Podepnij zamykanie panelu opisu do wspólnego zamykacza mobilnego
if (typeof v1110CloseAll3DDrawers === 'function') {
  const __v1210OrigCloseDrawers = v1110CloseAll3DDrawers;
  v1110CloseAll3DDrawers = function(exceptKey) {
    __v1210OrigCloseDrawers(exceptKey);
    if (exceptKey !== 'sitpanel') {
      const p = document.getElementById('v1210SitSidePanel');
      const b = document.getElementById('v1210SitToggleBtn');
      if (p) p.classList.remove('open');
      if (b) { b.classList.remove('active'); b.textContent = '📋 Opis sytuacji'; }
      v1210St.sidePanelOpen = false;
    }
  };
}

function v1210BuildSituationContext(sc) {
  const sKey = (v940GameSt && v940GameSt.scenarioKey) || '';
  const stepTxt = (sc.totalSteps > 1) ? ('Krok ' + (sc.stepIdx + 1) + '/' + sc.totalSteps) : '';

  if (typeof v1010BrainSt !== 'undefined' && v1010BrainSt.active) {
    return {
      cat: 'MECZ AI LIVE (' + (v1010BrainSt.format || '11v11') + ')',
      title: 'Symulacja zespołowa na żywo',
      caption: v1010BrainSt.feedText || 'Zawodnicy na żywo otwierają korytarze podań po ziemi i zabezpieczają przestrzeń.',
      rules: [
        'Krótkie i średnie podania idą ostro po murawie na dalszą nogę.',
        'Gdy skrzydłowy ma piłkę przy linii, boczny obrońca automatycznie rusza obiegiem.',
        'Kliknij „Przejmij Decyzję!”, aby zatrzymać akcję i wybrać własne zagranie.'
      ],
      react: 'A→O: 0–5 s kontrpressing (kleszcze przy linii) • O→A: 0–8 s przyspieszenie • Stoperzy pilnują Rest-Defense.',
      mistake: '',
      frames: []
    };
  }
  if (typeof v940GameSt !== 'undefined' && v940GameSt.active) {
    return {
      cat: 'TRYB GRY • STEROWANIE',
      title: 'Interaktywna kontrola zawodnika',
      caption: sc.caption || 'Steruj zawodnikiem (WASD/strzałki), Spacja = płaskie podanie po ziemi, Tab = przełącz gracza.',
      rules: [
        'Spacja: szybkie płaskie podanie po murawie do otwartego partnera.',
        'Shift + Spacja: mocniejsze zagranie lub strzał w kierunku biegu.',
        'Zeskanuj pozycję obrońców zanim zagrasz piłkę przez środek.'
      ],
      react: 'Płynne otwarcie bioder i zagranie na 1–2 kontakty przyspiesza grę pod presją.',
      mistake: '',
      frames: []
    };
  }
  if (sKey.indexOf('sfg:') === 0 && typeof V1060_SFG_PLAYBOOK !== 'undefined') {
    const seq = V1060_SFG_PLAYBOOK[sKey.slice(4)];
    if (seq) {
      return {
        cat: seq.cat === 'def' ? 'SFG • OBRONA' : 'SFG • ATAK',
        title: seq.title,
        caption: sc.caption || seq.sub,
        rules: seq.whatToDo || [],
        react: (seq.reactionTime || '') + (seq.restDefense ? (' • ' + seq.restDefense) : ''),
        mistake: seq.mistakes || '',
        frames: seq.frames || []
      };
    }
  }
  if (v910St.orbitSource === 'principle' && v940GameSt && v940GameSt.principleSeq) {
    const pSeq = v940GameSt.principleSeq;
    const isAi22 = (typeof v970Ai22St !== 'undefined' && v970Ai22St && v970Ai22St.lastTitle === pSeq.title);
    return {
      cat: isAi22 ? 'SYTUACJA MECZOWA (AI)' : 'ZASADA GRY / SCENARIUSZ',
      title: pSeq.title || 'Sytuacja taktyczna',
      caption: sc.caption || 'Analiza bieżącego ustawienia i ruchu zawodników.',
      rules: isAi22 && Array.isArray(v970Ai22St.lastSteps) && v970Ai22St.lastSteps.length
        ? v970Ai22St.lastSteps
        : [
            'Podanie po ziemi oszczędza czas i ułatwia przyjęcie kierunkowe dalszą nogą.',
            'Po zagraniu natychmiast zmień kąt wsparcia („podaj i wyjdź”).',
            'Zabezpieczaj przestrzeń za linią piłki przed kontratakiem.'
          ],
      react: 'A→O: 0–5 s natychmiastowy doskok • O→A: 0–8 s pierwsze bezpieczne wyjście ze strefy tłoku.',
      mistake: '',
      frames: pSeq.frames || []
    };
  }
  if (v910St.orbitSource === 'tactics') {
    return {
      cat: 'PODGLĄD Z TABLICY TAKTYCZNEJ',
      title: (typeof atcSt !== 'undefined' && atcSt && atcSt.activeScenarioMeta && atcSt.activeScenarioMeta.title) || 'Ustawienie zespołu z Tablicy',
      caption: sc.caption || 'Obserwuj linie podania, odległości między formacjami i otwarcie korytarzy.',
      rules: [
        'Sprawdź kompaktowość bloku (10–14 m między liniami) oraz szerokość po obu skrzydłach.',
        'Upewnij się, że co najmniej 2 graczy obsadza półprzestrzenie i Strefę 14.',
        'Użyj „Opis” lub „Do Tablicy”, aby doprecyzować role poszczególnych pozycji.'
      ],
      react: 'Skanowanie przez ramię: 2 szybkie zdjęcia w ostatnich 3 sekundach przed przyjęciem piłki.',
      mistake: '',
      frames: []
    };
  }
  const activeSeq = (typeof v853GetActiveSeq === 'function') ? v853GetActiveSeq() : null;
  return {
    cat: (activeSeq && activeSeq.category) || 'STUDIO ANIMACJI',
    title: (activeSeq && activeSeq.title) || 'Sekwencja taktyczna',
    caption: sc.caption || (activeSeq && activeSeq.desc) || 'Kliknij Odtwórz lub wybierz krok poniżej.',
    rules: [
      (activeSeq && activeSeq.desc) || 'Wykorzystuj wolne korytarze i płaskie podania po ziemi w tempo biegu.',
      (activeSeq && activeSeq.progress) ? ('Progresja: ' + activeSeq.progress) : 'Szukaj trójkątów i przewagi liczbowej 2v1 / 3v2.',
      (activeSeq && activeSeq.regress) ? ('Regresja: ' + activeSeq.regress) : 'Dbaj o otwarte biodra przed kontaktem z piłką.'
    ],
    react: 'Szybkość decyzji: 1. kontakt w wolną przestrzeń • maksymalnie 2 kontakty pod pressingiem.',
    mistake: '',
    frames: (activeSeq && activeSeq.frames) || []
  };
}

function v1210JumpToArenaStep(stepIdx) {
  if (v910St.orbitSource === 'principle' && v940GameSt && v940GameSt.principleSeq && Array.isArray(v940GameSt.principleSeq.frames)) {
    let t = 0;
    for (let i = 0; i < stepIdx && i < v940GameSt.principleSeq.frames.length; i++) {
      t += Number(v940GameSt.principleSeq.frames[i].duration || 2.3);
    }
    v940GameSt.principleTime = t + 0.05;
    v940GameSt.principlePlaying = false;
  } else if (typeof v853St !== 'undefined' && typeof v853GetActiveSeq === 'function') {
    const seq = v853GetActiveSeq();
    if (seq && Array.isArray(seq.frames)) {
      v853St.curFrameIdx = Math.max(0, Math.min(seq.frames.length - 1, stepIdx));
      let t = 0;
      for (let i = 0; i < v853St.curFrameIdx; i++) t += Number(seq.frames[i].duration || 1.8);
      v853St.playTime = t + 0.05;
      v853St.playing = false;
    }
  }
  v1210UpdateSituationPanel(true);
}

function v1210UpdateSituationPanel(force) {
  const hud = document.getElementById('v910OrbitHudInfo');
  const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
  if (!sc) return;

  const info = v1210BuildSituationContext(sc);
  const stepPrefix = sc.totalSteps > 1 ? ('Krok ' + (sc.stepIdx + 1) + '/' + sc.totalSteps + ' • ') : '';
  const compactTxt = stepPrefix + (info.caption || info.title);

  // Zawsze pokazuj w lewym górnym rogu żywy opis sytuacji (ZERO technicznego tekstu "Three.js / WebGL"!)
  if (hud && (force || hud.textContent !== compactTxt)) {
    hud.textContent = compactTxt;
    hud.title = compactTxt + ' — kliknij, aby otworzyć pełny panel opisu sytuacji';
    hud.onclick = function() { v1210ToggleSitSidePanel(); };
  }

  // Aktualizuj boczny panel opisu tylko jeśli otwarty (lub force)
  const panel = document.getElementById('v1210SitSidePanel');
  if (!panel || (!force && !panel.classList.contains('open'))) return;
  const sig = info.title + '|' + info.caption + '|' + sc.stepIdx + '|' + (info.frames ? info.frames.length : 0);
  if (!force && sig === v1210St.lastStepSig) return;
  v1210St.lastStepSig = sig;

  const setT = function(id, val) { const el = document.getElementById(id); if (el) el.textContent = val || ''; };
  setT('v1210SpCatBadge', info.cat);
  setT('v1210SpTitle', info.title);
  setT('v1210SpLiveCaption', info.caption);
  setT('v1210SpReactTxt', info.react);

  const rulesEl = document.getElementById('v1210SpRules');
  if (rulesEl) {
    rulesEl.innerHTML = (info.rules || []).map(function(r) { return '<li>' + esc(r) + '</li>'; }).join('');
  }
  const mBox = document.getElementById('v1210SpMistakeBox');
  if (mBox) {
    mBox.style.display = info.mistake ? 'block' : 'none';
    setT('v1210SpMistakeTxt', info.mistake || '');
  }
  const stWrap = document.getElementById('v1210SpStepsWrap');
  const stBtns = document.getElementById('v1210SpStepsBtns');
  if (stWrap && stBtns) {
    if (info.frames && info.frames.length > 1) {
      stWrap.style.display = 'block';
      stBtns.innerHTML = info.frames.map(function(fr, idx) {
        return '<button type="button" class="v1210-sp-stepbtn' + (idx === sc.stepIdx ? ' active' : '') + '" onclick="v1210JumpToArenaStep(' + idx + ')">Krok ' + (idx + 1) + '</button>';
      }).join('');
    } else {
      stWrap.style.display = 'none';
    }
  }
}

// Zastąp również napisy techniczne nadpisywane przez starszy kod w pętli WebGL / Broadcast HUD!
if (typeof v932UpdateBroadcastHud === 'function') {
  const __v1210OrigBroadcast = v932UpdateBroadcastHud;
  v932UpdateBroadcastHud = function(sc) {
    __v1210OrigBroadcast(sc);
    v1210UpdateSituationPanel(false);
  };
}
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1210OrigRenderWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    __v1210OrigRenderWebGL();
    if (typeof v910St !== 'undefined' && v910St.orbitOpen) {
      v1210UpdateSituationPanel(false);
    }
  };
}

// --- 3. PRZEŁĄCZANIE SFG WEWNĄTRZ MEGA STUDIA (BEZ 3 POWIELONYCH PASKÓW!) ---
function v1210ToggleInlineSfgForCurrentTab() {
  const tab = (typeof activeTabName !== 'undefined' && activeTabName) ? activeTabName : 'tactics';
  const map = { pitch: 'v1080InlineSfg_pitch', tactics: 'v1080InlineSfg_tactics', animStudio: 'v1080InlineSfg_anim' };
  const targetId = map[tab];
  if (targetId) {
    const el = document.getElementById(targetId);
    if (el) {
      const willShow = !el.classList.contains('v1210-sfg-shown');
      el.classList.toggle('v1210-sfg-shown', willShow);
      el.open = willShow;
      if (willShow) {
        const ctx = tab === 'animStudio' ? 'anim' : tab;
        if (typeof v1080RenderInlineSfg === 'function') v1080RenderInlineSfg(ctx);
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
  }
  if (typeof v1070OpenSfgHubFromAnyTab === 'function') v1070OpenSfgHubFromAnyTab();
}

function v1210JumpFromArenaTo(tab) {
  if (typeof v910CloseOrbit3D === 'function') v910CloseOrbit3D();
  if (typeof switchTab === 'function') switchTab(tab);
}

// --- 4. CZYSTE NAZWY BEZ ZBĘDNEGO "3D" W WIDOCZNYM UI (PRZY ZACHOWANIU 100% ID I FUNKCJI!) ---
function v1210CleanRedundant3DLabels() {
  const mapExact = [
    ['Studio Taktyczne (xG / 3D)', 'Studio Taktyczne'],
    ['Studio Animacji 3D', 'Studio Animacji'],
    ['Kamera 3D 360° & POV', 'Kamera Arena'],
    ['SFG 3D (12)', 'SFG (12+)'],
    ['🎯 SFG 3D', '🎯 SFG'],
    ['🧬 Motoryka 3D', '🧬 Motoryka'],
    ['👁️ Skaner 3D', '👁️ Skaner POV'],
    ['🎙️ Głos 3D', '🎙️ Głos'],
    ['⚡ WebGL 3D', '⚡ Silnik PBR'],
    ['🏟️ Stadion 3D', '🏟️ Stadion'],
    ['🏟️ 3D Głębia', '🏟️ Głębia'],
    ['👕 Koszulki 3D Pro', '👕 Koszulki Pro'],
    ['👕 Koszulki 3D', '👕 Koszulki'],
    ['👑 Arena 3D KING: WŁ.', '👑 Arena King: WŁ.'],
    ['🧊 3D/4D', '📐 Perspektywa'],
    ['🌐 Otwórz w 3D 360°', '🌐 Otwórz w Kamerze'],
    ['🌐 3D 360° & POV', '🌐 Kamera Arena'],
    ['🧠 Wyzwanie 3D POV (5s)', '🧠 Wyzwanie POV (5s)'],
    ['🧠 Wyślij Wyzwanie 3D POV (5s)', '🧠 Wyślij Wyzwanie POV'],
    ['+ Zapisz własne SFG 3D', '+ Zapisz własne SFG'],
    ['💾 Zapisz SFG 3D do Bazy', '💾 Zapisz SFG'],
    ['🗺️ Strefy 3D', '🗺️ Strefy'],
    ['SFG 3D (12 Wariantów)', 'SFG (12+ Wariantów)'],
    ['🎥 Wideo-Telestrator MP4', '🎥 Wideo-Telestrator'],
    ['CoachForge Tactical Suite v141.0', 'Studio Taktyczne • v141.0']
  ];
  document.querySelectorAll('button, .v910-sb-lbl, .v1120-dtab, .v1130-atab, .v910-tact-tab').forEach(function(el) {
    if (el.children.length > 0 && el.className.indexOf('v910-sb-item') >= 0) return;
    let txt = el.textContent;
    if (!txt || (txt.indexOf('3D') < 0 && txt.indexOf('Tactical Suite') < 0 && txt.indexOf('Wideo-Telestrator MP4') < 0)) return;
    let changed = false;
    mapExact.forEach(function(pair) {
      if (txt.indexOf(pair[0]) >= 0) {
        txt = txt.replace(pair[0], pair[1]);
        changed = true;
      }
    });
    if (changed && el.children.length === 0) el.textContent = txt;
  });
}

// Po starcie aplikacji i po przeładowaniu sidebara
if (typeof v910RenderSidebar === 'function') {
  const __v1210OrigSb = v910RenderSidebar;
  v910RenderSidebar = function() {
    __v1210OrigSb();
    setTimeout(v1210CleanRedundant3DLabels, 20);
  };
}

setTimeout(function() {
  try {
    v1210SyncBallModeLabel();
    v1210CleanRedundant3DLabels();
    v1210UpdateSituationPanel(true);
  } catch (e) {}
}, 780);


// ============================================================================
// COACHFORGE v141.0 — TRUE UNIFIED MEGA STUDIO CONTROLLER
//   - Seamless switching: Plan (Tablica) ⇄ Ruch (Animacja) ⇄ SFG ⇄ Kamera Arena
//   - Optional 2-way Auto-Sync of players & ball between Plan and Ruch (no duplicate clicks!)
//   - Clean Streamlined Sidebar under "Taktyka" (4 crisp items, zero duplicates, zero "3D")
//   - Complete Ground-First Physics across Studio Animacji + Kamera Arena
// ============================================================================

const v1220MegaSt = {
  autoSync: (function() {
    try { return localStorage.getItem('cf_mega_autosync_v122') !== '0'; } catch (e) { return true; }
  })()
};

function v1220SyncToggleUi() {
  document.querySelectorAll('[data-v1220-sync="1"]').forEach(function(b) {
    b.classList.toggle('is-off', !v1220MegaSt.autoSync);
    b.textContent = v1220MegaSt.autoSync ? '🔗 Auto-Sync: WŁ.' : '🔗 Auto-Sync: WYŁ.';
  });
}

function v1220ToggleMegaSync() {
  v1220MegaSt.autoSync = !v1220MegaSt.autoSync;
  try { localStorage.setItem('cf_mega_autosync_v122', v1220MegaSt.autoSync ? '1' : '0'); } catch (e) {}
  v1220SyncToggleUi();
  toast(v1220MegaSt.autoSync
    ? '🔗 Auto-Sync WŁ.: przełączenie Plan ⇄ Ruch przenosi aktualne ustawienie z tablicy!'
    : '🔓 Auto-Sync WYŁ.: Plan i Ruch działają całkowicie niezależnie.');
}

// Bezpieczny 2-kierunkowy transfer klatki bez niszczenia istniejących sekwencji!
function v1220SyncPlanToCurrentAnimFrame() {
  if (typeof atcSt === 'undefined' || !atcSt || !Array.isArray(atcSt.players) || atcSt.players.length < 2) return;
  if (typeof v853GetActiveSeq !== 'function') return;
  const seq = v853GetActiveSeq();
  if (!seq || !Array.isArray(seq.frames) || !seq.frames.length) return;
  const idx = Math.max(0, Math.min(seq.frames.length - 1, Number((typeof v853St !== 'undefined' && v853St.curFrameIdx) || 0)));
  const fr = seq.frames[idx];
  const fl = Boolean(atcSt.flags && atcSt.flags.flipped);
  fr.players = atcSt.players.filter(Boolean).map(function(p) {
    return {
      id: p.id,
      team: p.team === 'D' ? 'def' : 'atk',
      num: String(p.num || ''),
      role: p.name || p.role || '',
      x: fl ? (100 - Number(p.x)) : Number(p.x),
      y: fl ? (100 - Number(p.y)) : Number(p.y),
      gk: Number(p.num) === 1
    };
  });
  if (atcSt.ball) {
    fr.ball = {
      x: fl ? (100 - Number(atcSt.ball.x)) : Number(atcSt.ball.x),
      y: fl ? (100 - Number(atcSt.ball.y)) : Number(atcSt.ball.y),
      z: 0
    };
  }
  fr.loftedPass = false;
  if (typeof v853RenderAnimStudio === 'function') v853RenderAnimStudio();
}

function v1220SyncCurrentAnimFrameToPlan() {
  if (typeof v853GetActiveSeq !== 'function' || typeof atcSt === 'undefined' || !atcSt) return;
  const seq = v853GetActiveSeq();
  if (!seq || !Array.isArray(seq.frames) || !seq.frames.length) return;
  const idx = Math.max(0, Math.min(seq.frames.length - 1, Number((typeof v853St !== 'undefined' && v853St.curFrameIdx) || 0)));
  const fr = seq.frames[idx];
  if (!fr || !Array.isArray(fr.players) || fr.players.length < 2) return;
  const fl = Boolean(atcSt.flags && atcSt.flags.flipped);
  atcSt.players = fr.players.filter(Boolean).map(function(p) {
    return {
      id: p.id,
      team: p.team === 'def' ? 'D' : 'A',
      num: Number(p.num || 1),
      name: p.role || p.name || '',
      x: fl ? (100 - Number(p.x)) : Number(p.x),
      y: fl ? (100 - Number(p.y)) : Number(p.y)
    };
  });
  if (fr.ball) {
    atcSt.ball = {
      x: fl ? (100 - Number(fr.ball.x)) : Number(fr.ball.x),
      y: fl ? (100 - Number(fr.ball.y)) : Number(fr.ball.y)
    };
  }
  if (typeof atcRenderSvg === 'function') {
    atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
  }
}

function v1220MegaSwitch(targetTab) {
  const prevTab = (typeof activeTabName !== 'undefined') ? activeTabName : '';
  if (prevTab === targetTab) return;
  if (v1220MegaSt.autoSync) {
    if (prevTab === 'tactics' && targetTab === 'animStudio') {
      v1220SyncPlanToCurrentAnimFrame();
    } else if (prevTab === 'animStudio' && targetTab === 'tactics') {
      v1220SyncCurrentAnimFrameToPlan();
    }
  }
  switchTab(targetTab);
  v1220SyncToggleUi();
}

function v1220OpenKameraFromMega(srcHint) {
  const tab = (typeof activeTabName !== 'undefined') ? activeTabName : '';
  const src = srcHint || (tab === 'tactics' ? 'tactics' : 'anim');
  if (typeof v910OpenOrbit3D === 'function') v910OpenOrbit3D(src);
}

// Uporządkuj lewy Sidebar "Taktyka" -> 4 czyste pozycje bez dubli i bez "3D"!
function v1220TidyTacticsSidebar() {
  const nav = document.getElementById('v910SidebarNav');
  if (!nav) return;
  const accs = nav.querySelectorAll('.v940-sb-acc');
  const tactAcc = accs.length >= 3 ? accs[2] : null;
  if (!tactAcc) return;
  const inner = tactAcc.querySelector('.v940-sb-drawer-inner');
  if (!inner) return;

  const curTab = (typeof activeTabName !== 'undefined' && activeTabName) ? activeTabName : 'start';
  const megaActive = (curTab === 'tactics' || curTab === 'animStudio');

  inner.innerHTML =
    '<button type="button" class="v910-sb-item' + (curTab === 'pitch' ? ' active' : '') + '" onclick="switchTab(\'pitch\')" title="Skład Meczowy i Powołania">' +
      '<span class="v910-sb-ico">⚽</span><span class="v910-sb-lbl">Skład Meczowy</span>' +
    '</button>' +
    '<button type="button" class="v910-sb-item' + (megaActive ? ' active' : '') + '" onclick="switchTab(\'tactics\')" title="Studio Taktyczne: Plan (Tablica & xG) + Ruch (Animacja) + SFG + Kamera Arena">' +
      '<span class="v910-sb-ico">🚀</span><span class="v910-sb-lbl">Studio Taktyczne</span>' +
    '</button>' +
    '<button type="button" class="v910-sb-item" onclick="v910OpenOrbit3D(\'anim\')" title="Pełnoekranowa Kamera Arena (Obrót 360°, POV, Mecz AI, Motoryka, SFG)">' +
      '<span class="v910-sb-ico">🌐</span><span class="v910-sb-lbl">Kamera Arena</span>' +
    '</button>' +
    '<button type="button" class="v910-sb-item" onclick="v910OpenVideoTelestrator()" title="Wideo-Telestrator na własnym nagraniu MP4">' +
      '<span class="v910-sb-ico">🎥</span><span class="v910-sb-lbl">Wideo-Telestrator</span>' +
    '</button>' +
    '<button type="button" class="v910-sb-item" onclick="v1070OpenReactionTimesModal()" title="Złote Czasy Reakcji NMG & Zasady SFG">' +
      '<span class="v910-sb-ico">⏱️</span><span class="v910-sb-lbl">Czasy Reakcji</span>' +
    '</button>';

  const cnt = tactAcc.querySelector('.v940-sb-4d-cnt');
  if (cnt) cnt.textContent = '5';
}

if (typeof v910RenderSidebar === 'function') {
  const __v1220OrigRenderSb = v910RenderSidebar;
  v910RenderSidebar = function() {
    __v1220OrigRenderSb();
    v1220TidyTacticsSidebar();
  };
}

// Bezpieczne wyzerowanie z > 2.8 w WebGL żeby piłka nigdy nie leciała na 7 metrów w górę!
const __v1220OrigGetOrbit = v910GetOrbitSceneData;
v910GetOrbitSceneData = function() {
  const sc = __v1220OrigGetOrbit();
  if (sc && sc.ball) {
    const mode = (typeof v990St !== 'undefined' && v990St.ballPassMode) || 'flat_100';
    const isAerialSfg = Boolean(
      v940GameSt && v940GameSt.scenarioKey &&
      /^sfg:(sfg_corner_in|sfg_corner_out|sfg_corner_short|sfg_fk_wide|sfg_fk_direct|sfg_corner_def_mix|sfg_fk_def_line)$/.test(v940GameSt.scenarioKey)
    );
    if (mode === 'flat_100' && !isAerialSfg) {
      sc.ball.z = 0;
    } else if (Number(sc.ball.z || 0) > 3.6) {
      sc.ball.z = 3.6;
    }
  }
  return sc;
};

setTimeout(function() {
  try {
    v1220SyncToggleUi();
    v1220TidyTacticsSidebar();
  } catch (e) {}
}, 820);


// ============================================================================
// COACHFORGE v141.0 — STUDIO TAKTYCZNE MASTER FIX & UPGRADE
//   1) 100% Fixed Animations (Plan + Ruch + Kamera Arena + safe full-frame sync)
//   2) Guaranteed Ground-Pass Physics across ALL renderers (default flat_100)
//   3) Two-Way Bridge: Studio Taktyczne ⇄ Kamera Arena (Import/Export Frames)
//   4) Resizable Spotlight (Slider + +/- + Mouse Wheel + 3D Arena Light Cone)
//   5) Live Position Auto-Coach + A/B Error-vs-Fix Comparison + Projector Mode
// ============================================================================

// --- 1. BEZPIECZNE PRZEŁĄCZANIE PLAN ⇄ RUCH (ZERO NADPISYWANIA KLATKI 0!) ---
if (typeof v1220MegaSt !== 'undefined') {
  v1220MegaSt.autoSync = (function() {
    try { return localStorage.getItem('cf_mega_autosync_v123') === '1'; } catch (e) { return false; }
  })();
}

v1220ToggleMegaSync = function() {
  v1220MegaSt.autoSync = !v1220MegaSt.autoSync;
  try { localStorage.setItem('cf_mega_autosync_v123', v1220MegaSt.autoSync ? '1' : '0'); } catch (e) {}
  v1220SyncToggleUi();
  toast(v1220MegaSt.autoSync
    ? '🔗 Auto-Sync WŁ.: przejście Plan ➔ Ruch przenosi pełną sekwencję klatek!'
    : '🔓 Auto-Sync WYŁ. (zalecane): Twoje animacje w Ruchu pozostają nienaruszone!');
};

// Bezpieczny transfer CAŁEJ sekwencji klatek z Planu (atcSt.frames) do Ruchu (Studio Animacji)
function v1230TransferPlanFramesToRuch() {
  if (typeof v853ImportFromAtcAndOpen === 'function') {
    v853ImportFromAtcAndOpen();
    setTimeout(function() {
      if (typeof v853RenderAnimStudio === 'function') v853RenderAnimStudio();
      if (typeof v853DrawCoachCanvas === 'function') v853DrawCoachCanvas();
    }, 80);
  }
}

v1220MegaSwitch = function(targetTab) {
  const prevTab = (typeof activeTabName !== 'undefined') ? activeTabName : '';
  if (prevTab === targetTab) return;
  if (typeof v853StopPlay === 'function' && typeof v853St !== 'undefined' && v853St.playing) v853StopPlay();
  if (typeof atcStopAnim === 'function' && typeof atcSt !== 'undefined' && atcSt.isPlaying) atcStopAnim();

  if (v1220MegaSt.autoSync) {
    if (prevTab === 'tactics' && targetTab === 'animStudio' && typeof atcSt !== 'undefined' && Array.isArray(atcSt.frames) && atcSt.frames.length >= 2) {
      v1230TransferPlanFramesToRuch();
      v1220SyncToggleUi();
      return;
    } else if (prevTab === 'animStudio' && targetTab === 'tactics') {
      v1220SyncCurrentAnimFrameToPlan();
    }
  }
  switchTab(targetTab);
  v1220SyncToggleUi();
  if (targetTab === 'animStudio') {
    requestAnimationFrame(function() {
      if (typeof v853RenderAnimStudio === 'function') v853RenderAnimStudio();
      if (typeof v853DrawCoachCanvas === 'function') v853DrawCoachCanvas();
    });
  } else if (targetTab === 'tactics') {
    requestAnimationFrame(function() {
      if (typeof v900RenderAtcKingCanvas === 'function' && typeof v900St !== 'undefined' && v900St.atcKingEnabled) {
        v900RenderAtcKingCanvas();
      }
    });
  }
};

// --- 2. 100% SPRAWNE ODTWARZANIE ANIMACJI W RUCHU I W KAMERZE ARENIE ---
function v1230SyncAllPlayButtons() {
  const animBtn = document.getElementById('v853PlayBtn');
  if (animBtn && typeof v853St !== 'undefined') {
    animBtn.textContent = v853St.playing ? '⏸️ Pauza' : '▶️ Odtwórz';
    animBtn.className = 'btn btn-sm ' + (v853St.playing ? 'btn-orange' : 'btn-green');
  }
  const orbBtn = document.getElementById('v910OrbitPlayBtn');
  if (orbBtn && typeof v910St !== 'undefined') {
    const isPlaying = (v910St.orbitSource === 'principle' && typeof v940GameSt !== 'undefined' && v940GameSt.principlePlaying)
      || (v910St.orbitSource === 'anim' && typeof v853St !== 'undefined' && v853St.playing)
      || (typeof v1010BrainSt !== 'undefined' && v1010BrainSt.active);
    orbBtn.textContent = isPlaying ? '⏸️' : '▶️';
    orbBtn.className = 'btn btn-sm ' + (isPlaying ? 'btn-orange' : 'btn-green');
  }
}

// Konwertuje klatki z Tablicy Taktycznej (atcSt.frames) na płynną sekwencję do Kamery Areny!
function v1230BuildArenaSeqFromAtcFrames() {
  if (typeof atcSt === 'undefined' || !atcSt || !Array.isArray(atcSt.frames) || atcSt.frames.length < 2) return null;
  const fl = Boolean(atcSt.flags && atcSt.flags.flipped);
  return {
    id: 'atc_live_frames_' + Date.now(),
    title: (atcSt.activeScenarioMeta && atcSt.activeScenarioMeta.name) || 'Animacja ze Studia Taktycznego',
    frames: atcSt.frames.map(function(fr, idx) {
      return {
        duration: 2.1,
        caption: fr.caption || ('Krok ' + (idx + 1) + ' / ' + atcSt.frames.length),
        players: (fr.players || []).filter(Boolean).map(function(p) {
          return {
            id: p.id,
            team: (p.team === 'D' || p.team === 'def') ? 'def' : 'atk',
            num: String(p.num || ''),
            name: p.name || (typeof V940_POS_SHORT !== 'undefined' && V940_POS_SHORT[String(p.num)]) || String(p.num),
            x: fl ? (100 - Number(p.x)) : Number(p.x),
            y: fl ? (100 - Number(p.y)) : Number(p.y),
            gk: String(p.num) === '1'
          };
        }),
        ball: fr.ball ? { x: fl ? (100 - Number(fr.ball.x)) : Number(fr.ball.x), y: fl ? (100 - Number(fr.ball.y)) : Number(fr.ball.y), z: 0 } : { x: 50, y: 50, z: 0 },
        arrows: [],
        zones: []
      };
    })
  };
}

// Naprawione otwieranie Kamery Areny ze Studia Taktycznego (Plan lub Ruch)!
v1220OpenKameraFromMega = function(srcHint) {
  const tab = (typeof activeTabName !== 'undefined') ? activeTabName : '';
  const src = srcHint || (tab === 'tactics' ? 'tactics' : 'anim');
  if (typeof v910OpenOrbit3D !== 'function') return;

  if (src === 'tactics') {
    const atcSeq = v1230BuildArenaSeqFromAtcFrames();
    if (atcSeq) {
      v910OpenOrbit3D('principle');
      v910St.orbitSource = 'principle';
      v940GameSt.scenarioKey = 'tactics:frames';
      v940GameSt.principleSeq = atcSeq;
      v940GameSt.principleTime = 0;
      v940GameSt.principlePlaying = true;
      v1230SyncAllPlayButtons();
      toast('🌐 Otwarto w Kamerze Arenie pełną animację z Tablicy (' + atcSeq.frames.length + ' kroków)!');
      return;
    }
    v910OpenOrbit3D('tactics');
    v1230SyncAllPlayButtons();
    return;
  }

  // Otwarcie z Ruchu (Animacji): od razu gotowe do odtwarzania!
  v910OpenOrbit3D('anim');
  setTimeout(function() {
    const seq = (typeof v853GetActiveSeq === 'function') ? v853GetActiveSeq() : null;
    if (seq && Array.isArray(seq.frames) && seq.frames.length >= 2 && typeof v853St !== 'undefined' && !v853St.playing) {
      v853TogglePlay();
    }
    v1230SyncAllPlayButtons();
  }, 140);
};

// Naprawione v910OrbitTogglePlay — działa ZAWSZE dla anim, principle ORAZ tactics!
const __v1230OrigOrbitTogglePlay = v910OrbitTogglePlay;
v910OrbitTogglePlay = function() {
  if (typeof v950SitSt !== 'undefined' && v950SitSt && v950SitSt.paused && typeof v950ResumeFromSitPause === 'function') {
    v950ResumeFromSitPause();
  }
  if (typeof v1010BrainSt !== 'undefined' && v1010BrainSt.active) {
    v1010ToggleBrainMode();
    v1230SyncAllPlayButtons();
    return;
  }
  if (v910St.orbitSource === 'tactics') {
    const atcSeq = v1230BuildArenaSeqFromAtcFrames();
    if (atcSeq) {
      v910St.orbitSource = 'principle';
      v940GameSt.principleSeq = atcSeq;
      v940GameSt.principleTime = 0;
      v940GameSt.principlePlaying = true;
      v1230SyncAllPlayButtons();
      return;
    }
    // Brak klatek w Tablicy -> uruchom płynnie aktywną sekwencję ze Studia Animacji!
    const seq = (typeof v853GetActiveSeq === 'function') ? v853GetActiveSeq() : null;
    if (seq && Array.isArray(seq.frames) && seq.frames.length >= 2) {
      v910St.orbitSource = 'anim';
      v853TogglePlay();
      v1230SyncAllPlayButtons();
      return;
    }
    if (typeof v970GenerateUnpredictableScenario === 'function') {
      v970GenerateUnpredictableScenario();
      v1230SyncAllPlayButtons();
      return;
    }
  }
  __v1230OrigOrbitTogglePlay();
  v1230SyncAllPlayButtons();
};

// Naprawione v853TogglePlay + v853StopPlay (zawsze czyści pauzę i odświeża przyciski!)
if (typeof v853TogglePlay === 'function') {
  const __v1230OrigV853Toggle = v853TogglePlay;
  v853TogglePlay = function() {
    const seq = (typeof v853GetActiveSeq === 'function') ? v853GetActiveSeq() : null;
    if (seq && (!Array.isArray(seq.frames) || seq.frames.length < 2)) {
      if (typeof v900AutoDirectFullPlayV16 === 'function') {
        v900AutoDirectFullPlayV16();
        setTimeout(function() {
          if (typeof v853St !== 'undefined' && !v853St.playing) __v1230OrigV853Toggle();
          v1230SyncAllPlayButtons();
        }, 120);
        return;
      }
    }
    __v1230OrigV853Toggle();
    v1230SyncAllPlayButtons();
  };
}
if (typeof v853StopPlay === 'function') {
  const __v1230OrigV853Stop = v853StopPlay;
  v853StopPlay = function() {
    __v1230OrigV853Stop();
    v1230SyncAllPlayButtons();
  };
}

// --- 3. MOSTEK POWROTNY: KAMERA ARENA ➔ STUDIO TAKTYCZNE (PLAN LUB NOWY KROK ANIMACJI!) ---
function v1230ExportArenaFrameToStudio(mode) {
  const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
  if (!sc || !Array.isArray(sc.players) || !sc.players.length) return toast('Brak zawodników na Arenie do przeniesienia.');

  if (mode === 'plan') {
    if (typeof atcSt === 'undefined' || !atcSt) return toast('⚠️ Tablica Taktyczna niedostępna.');
    const fl = Boolean(atcSt.flags && atcSt.flags.flipped);
    atcSt.players = sc.players.map(function(p) {
      return {
        id: p.id, team: p.team === 'def' ? 'D' : 'A', num: Number(p.num || 1),
        name: p.name || '', x: fl ? (100 - Number(p.x)) : Number(p.x), y: fl ? (100 - Number(p.y)) : Number(p.y)
      };
    });
    atcSt.ball = sc.ball ? { x: fl ? (100 - Number(sc.ball.x)) : Number(sc.ball.x), y: fl ? (100 - Number(sc.ball.y)) : Number(sc.ball.y) } : { x: 50, y: 50 };
    if (typeof v910CloseOrbit3D === 'function') v910CloseOrbit3D();
    switchTab('tactics');
    setTimeout(function() {
      if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
      toast('📥 Przeniesiono aktualny kadr z Kamery Areny na Tablicę (Plan)!');
    }, 100);
  } else {
    if (typeof v853GetActiveSeq !== 'function') return toast('⚠️ Studio Animacji niedostępne.');
    const seq = v853GetActiveSeq();
    if (!seq) return;
    if (!Array.isArray(seq.frames)) seq.frames = [];
    seq.frames.push({
      id: uid('fr'),
      duration: 2.0,
      loftedPass: false,
      caption: sc.caption || ('Krok ' + (seq.frames.length + 1) + ' (z Kamery Areny)'),
      players: sc.players.map(function(p) {
        return { id: p.id, team: p.team, num: String(p.num || ''), role: p.name || '', x: Number(p.x), y: Number(p.y), gk: Boolean(p.gk) };
      }),
      ball: sc.ball ? { x: Number(sc.ball.x), y: Number(sc.ball.y), z: 0 } : { x: 50, y: 50, z: 0 },
      arrows: [],
      zones: []
    });
    if (typeof v853St !== 'undefined') v853St.curFrameIdx = seq.frames.length - 1;
    if (typeof v910CloseOrbit3D === 'function') v910CloseOrbit3D();
    switchTab('animStudio');
    setTimeout(function() {
      if (typeof v853RenderAnimStudio === 'function') v853RenderAnimStudio();
      toast('➕ Dodano kadr z Kamery Areny jako Krok ' + seq.frames.length + ' w Ruchu (Animacji)!');
    }, 100);
  }
}

// --- 4. SKALOWALNY REFLEKTOR (STUDIO TAKTYCZNE: SUWAK + +/- + KÓŁKO MYSZY + ARENA 3D!) ---
if (typeof atcSt !== 'undefined' && atcSt) {
  if (!atcSt.spotlightRadius) atcSt.spotlightRadius = 16;
  if (!atcSt.spotlightDim) atcSt.spotlightDim = 0.64;
}

function v1230SyncSpotlightBar() {
  const bar = document.getElementById('v1230SpotCtrlBar');
  if (!bar || typeof atcSt === 'undefined' || !atcSt) return;
  const open = Boolean(atcSt.tool === 'spotlight' || atcSt.spotlightPos);
  bar.classList.toggle('open', open);
  const r = Number(atcSt.spotlightRadius || 16);
  const rng = document.getElementById('v1230SpotRadRng'); if (rng) rng.value = r;
  const lbl = document.getElementById('v1230SpotRadLbl'); if (lbl) lbl.textContent = Math.round(r) + ' m';
  const dim = document.getElementById('v1230SpotDimRng'); if (dim) dim.value = Math.round(Number(atcSt.spotlightDim || 0.64) * 100);
}

function v1230SetSpotlightRadius(val) {
  if (typeof atcSt === 'undefined' || !atcSt) return;
  atcSt.spotlightRadius = Math.max(6, Math.min(42, Number(val || 16)));
  if (!atcSt.spotlightPos) atcSt.spotlightPos = { x: (atcSt.ball && atcSt.ball.x) || 50, y: (atcSt.ball && atcSt.ball.y) || 50 };
  v1230SyncSpotlightBar();
  if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
}

function v1230NudgeSpotlight(delta) {
  const cur = (typeof atcSt !== 'undefined' && atcSt && atcSt.spotlightRadius) ? Number(atcSt.spotlightRadius) : 16;
  v1230SetSpotlightRadius(cur + Number(delta || 0));
}

function v1230SetSpotlightDim(pct) {
  if (typeof atcSt === 'undefined' || !atcSt) return;
  atcSt.spotlightDim = Math.max(0.25, Math.min(0.88, Number(pct || 64) / 100));
  if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
}

function v1230ClearSpotlight() {
  if (typeof atcSt !== 'undefined' && atcSt) {
    atcSt.spotlightPos = null;
    if (atcSt.tool === 'spotlight' && typeof atcSetTool === 'function') atcSetTool('pointer');
  }
  v1230SyncSpotlightBar();
  if (typeof atcRenderSvg === 'function' && typeof atcSt !== 'undefined') {
    atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
  }
}

// Podepnij pokazywanie paska reflektora po wybraniu narzędzia + kółko myszy na tablicy!
if (typeof atcSetTool === 'function') {
  const __v1230OrigSetTool = atcSetTool;
  atcSetTool = function(t) {
    __v1230OrigSetTool(t);
    if (t === 'spotlight' && typeof atcSt !== 'undefined' && !atcSt.spotlightPos) {
      atcSt.spotlightPos = { x: (atcSt.ball && atcSt.ball.x) || 50, y: (atcSt.ball && atcSt.ball.y) || 50 };
      if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
    }
    v1230SyncSpotlightBar();
  };
}

(function() {
  function bindSpotWheel() {
    const wrap = document.getElementById('atcPitchWrap');
    if (!wrap || wrap.__v1230WheelBound) return;
    wrap.__v1230WheelBound = true;
    wrap.addEventListener('wheel', function(e) {
      if (typeof atcSt === 'undefined' || !atcSt) return;
      if (atcSt.tool === 'spotlight' || atcSt.spotlightPos) {
        e.preventDefault();
        v1230NudgeSpotlight(e.deltaY < 0 ? 2 : -2);
      }
    }, { passive: false });
  }
  setTimeout(bindSpotWheel, 800);
})();

// REFLEKTOR ARENY W KAMERZE (STOŻEK ŚWIATŁA + PIERŚCIEŃ Z REGULACJĄ PROMIENIA 4–24 m!)
const v1230ArenaSpotSt = { active: false, radiusM: 10, target: 'ball' }; // 'ball' | 'selected'

function v1230ToggleArenaSpotlight(forceVal) {
  v1230ArenaSpotSt.active = (forceVal !== undefined) ? Boolean(forceVal) : !v1230ArenaSpotSt.active;
  const ctrl = document.getElementById('v1230ArenaSpotCtrl');
  if (ctrl) ctrl.classList.toggle('open', v1230ArenaSpotSt.active);
  const btn = document.getElementById('v1230ArenaSpotLayerBtn');
  if (btn) btn.className = 'btn btn-sm ' + (v1230ArenaSpotSt.active ? 'btn-orange' : '');
  if (!v1230ArenaSpotSt.active && typeof v920St !== 'undefined' && v920St && v920St.v1230SpotGrp) {
    v920St.v1230SpotGrp.visible = false;
  }
}

function v1230SetArenaSpotlightRadius(val) {
  v1230ArenaSpotSt.radiusM = Math.max(4, Math.min(24, Number(val || 10)));
  const rng = document.getElementById('v1230ArenaSpotRng'); if (rng) rng.value = v1230ArenaSpotSt.radiusM;
  const lbl = document.getElementById('v1230ArenaSpotLbl'); if (lbl) lbl.textContent = v1230ArenaSpotSt.radiusM + ' m';
}

function v1230NudgeArenaSpotlight(delta) {
  v1230SetArenaSpotlightRadius(v1230ArenaSpotSt.radiusM + Number(delta || 0));
}

function v1230CycleArenaSpotTarget() {
  v1230ArenaSpotSt.target = v1230ArenaSpotSt.target === 'ball' ? 'selected' : 'ball';
  const b = document.getElementById('v1230ArenaSpotTgtBtn');
  if (b) b.textContent = v1230ArenaSpotSt.target === 'ball' ? '⚽ Piłka' : '👤 Gracz';
}

if (typeof v920RenderWebGLFrame === 'function') {
  const __v1230OrigWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    __v1230OrigWebGL();
    if (!v1230ArenaSpotSt.active || !window.THREE || !v920St || !v920St.scene || !v920St.renderer) return;
    const THREE = window.THREE;
    if (!v920St.v1230SpotGrp) {
      const grp = new THREE.Group();
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1, 24, 36, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
      );
      cone.position.y = 12;
      grp.add(cone);
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1, 36),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
      );
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.085;
      grp.add(disc);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.0, 48),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.095;
      grp.add(ring);
      grp.userData = { cone: cone, disc: disc, ring: ring };
      v920St.scene.add(grp);
      v920St.v1230SpotGrp = grp;
    }
    const sc = v910GetOrbitSceneData();
    let tx = sc.ball ? sc.ball.x : 50, ty = sc.ball ? sc.ball.y : 50;
    if (v1230ArenaSpotSt.target === 'selected' && Array.isArray(sc.players)) {
      const sp = sc.players.find(function(p) { return p.id === (v940GameSt.selectedId || sc.carrierId); });
      if (sp) { tx = sp.x; ty = sp.y; }
    }
    const g = v920St.v1230SpotGrp;
    const r = v1230ArenaSpotSt.radiusM;
    g.visible = true;
    g.position.set((tx - 50) * 0.68, 0, (ty - 50) * 1.05);
    g.userData.cone.scale.set(r, 1, r);
    g.userData.disc.scale.set(r, r, 1);
    g.userData.ring.scale.set(r, r, 1);
    // rendered once by v1290
  };
}

// --- 5. AUTO-OCENA WYBRANEJ POZYCJI NA ŻYWO (COACHFORGE LIVE POSITION IQ) ---
const v1230PosCoachSt = { enabled: false };

function v1230TogglePosCoach() {
  v1230PosCoachSt.enabled = !v1230PosCoachSt.enabled;
  const bar = document.getElementById('v1230PosCoachBar');
  if (bar) bar.classList.toggle('open', v1230PosCoachSt.enabled);
  const btn = document.getElementById('v1230PosCoachBtn');
  if (btn) btn.className = 'btn btn-sm ' + (v1230PosCoachSt.enabled ? 'btn-green' : '');
  if (v1230PosCoachSt.enabled) v1230UpdatePosCoach();
}

function v1230UpdatePosCoach() {
  if (!v1230PosCoachSt.enabled || typeof atcSt === 'undefined' || !atcSt) return;
  const bar = document.getElementById('v1230PosCoachBar');
  if (!bar) return;
  const pls = atcSt.players || [];
  const sel = pls.find(function(p) { return p && p.id === atcSt.selectedId; }) || pls.find(function(p) { return p && p.team !== 'D' && Number(p.num) === Number(atcSt.activeRoleNum || 6); }) || pls[0];
  if (!sel) return;

  const isAtk = sel.team !== 'D';
  const opps = pls.filter(function(p) { return p && (p.team === 'D') === isAtk; });
  const mates = pls.filter(function(p) { return p && p.id !== sel.id && (p.team === 'D') !== isAtk; });
  const b = atcSt.ball || { x: 50, y: 50 };

  // 1) Najbliższy przeciwnik (presja w metrach)
  let minOppM = 99;
  opps.forEach(function(o) {
    const d = Math.hypot((o.x - sel.x) * 0.68, (o.y - sel.y) * 1.05);
    if (d < minOppM) minOppM = d;
  });

  // 2) Czy w cieniu krycia od piłki?
  let inShadow = false;
  const distBall = Math.hypot(sel.x - b.x, sel.y - b.y);
  if (distBall > 4 && typeof v1010DistPtToSeg === 'function') {
    opps.forEach(function(o) {
      if (Math.hypot(o.x - b.x, o.y - b.y) < distBall && v1010DistPtToSeg(o.x, o.y, b.x, b.y, sel.x, sel.y) < 3.4) inShadow = true;
    });
  }

  // 3) Otwarte linie podań od wybranego gracza
  let openLanes = 0;
  mates.forEach(function(m) {
    const dm = Math.hypot(m.x - sel.x, m.y - sel.y);
    if (dm < 5 || dm > 42) return;
    let blk = false;
    if (typeof v1010DistPtToSeg === 'function') {
      opps.forEach(function(o) {
        if (Math.hypot(o.x - sel.x, o.y - sel.y) < dm && v1010DistPtToSeg(o.x, o.y, sel.x, sel.y, m.x, m.y) < 3.2) blk = true;
      });
    }
    if (!blk) openLanes++;
  });

  const inHS = (sel.x >= 18 && sel.x <= 36) || (sel.x >= 64 && sel.x <= 82);
  const inZ14 = sel.x >= 33 && sel.x <= 67 && sel.y >= 16 && sel.y <= 34;
  let score = 68 + Math.min(20, openLanes * 6) + (inHS || inZ14 ? 8 : 0) - (inShadow ? 22 : 0) - (minOppM < 3.5 ? 8 : 0);
  score = Math.max(32, Math.min(99, Math.round(score)));
  const col = score >= 80 ? '#34d399' : (score >= 62 ? '#fbbf24' : '#fb7185');

  const tip = inShadow
    ? '🚨 W cieniu krycia rywala! Przesuń się 3–4 m w bok (w korytarz lub półprzestrzeń), aby otworzyć płaską linię podania.'
    : (minOppM < 4
      ? '⚡ Silny pressing (' + minOppM.toFixed(1) + ' m) — wymagane skanowanie przed piłką i gra na 1–2 kontakty!'
      : (inZ14 ? '⭐ Świetna pozycja w Złotej Strefie 14 (' + openLanes + ' otw. opcje) — szukaj podania prostopadłego lub strzału!' : '✅ Czysta linia wsparcia (' + openLanes + ' otw. opcje, dystans do rywala ' + minOppM.toFixed(1) + ' m) — otwórz biodra 45°!'));

  const roleLbl = (typeof V940_POS_SHORT !== 'undefined' && V940_POS_SHORT[String(sel.num)]) || '';
  bar.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:3px;">' +
      '<strong>🧠 Auto-Ocena Pozycji: #' + esc(sel.num) + ' ' + esc(roleLbl) + '</strong>' +
      '<span class="badge" style="background:rgba(2,6,23,0.7);border:1px solid ' + col + ';color:' + col + ';">Ocena ustawienia: ' + score + '/100</span>' +
    '</div><div>' + esc(tip) + '</div>';
}

if (typeof v900RenderAtcKingCanvas === 'function') {
  const __v1230OrigKingR = v900RenderAtcKingCanvas;
  v900RenderAtcKingCanvas = function(tc) {
    __v1230OrigKingR(tc);
    if (!tc && v1230PosCoachSt.enabled) v1230UpdatePosCoach();
  };
}

// --- 6. PORÓWNANIE A vs B (BŁĄD vs KOREKTA) + TRYB PROJEKTORA ---
const v1230AbSt = { A: null, B: null };

function v1230OpenAbCompareModal() {
  openModal('v1230AbCompareModal');
}

function v1230CaptureAbSnap(slot) {
  if (typeof atcSt === 'undefined' || !atcSt) return;
  const cv = document.getElementById('v900AtcKingCanvas');
  let imgData = '';
  if (cv && cv.width > 0) {
    try { imgData = cv.toDataURL('image/png'); } catch (e) {}
  }
  v1230AbSt[slot] = {
    img: imgData,
    players: JSON.parse(JSON.stringify(atcSt.players || [])),
    ball: Object.assign({}, atcSt.ball || { x: 50, y: 50 }),
    drawings: JSON.parse(JSON.stringify(atcSt.drawings || []))
  };
  const box = document.getElementById('v1230AbImg' + slot);
  if (box && imgData) box.innerHTML = '<img src="' + imgData + '" alt="Kadr ' + slot + '">';
  toast('📸 Zapisano Kadr ' + slot + ' do porównania Błąd ⇄ Korekta!');
}

function v1230LoadAbSnapToBoard(slot) {
  const sn = v1230AbSt[slot];
  if (!sn || typeof atcSt === 'undefined') return toast('Najpierw zapisz Kadr ' + slot + '!');
  atcSt.players = JSON.parse(JSON.stringify(sn.players));
  atcSt.ball = Object.assign({}, sn.ball);
  atcSt.drawings = JSON.parse(JSON.stringify(sn.drawings));
  closeModal('v1230AbCompareModal');
  if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
  toast('↩️ Wczytano Kadr ' + slot + ' na Tablicę Taktyczną!');
}

function v1230ToggleProjectorMode(forceVal) {
  const want = (forceVal !== undefined) ? Boolean(forceVal) : !document.body.classList.contains('v1230-projector');
  document.body.classList.toggle('v1230-projector', want);
  if (want) toast('📺 Tryb Projektora / Szatnia TV WŁ. — kółko myszy skaluje Reflektor, Esc zamyka!');
}

window.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && document.body.classList.contains('v1230-projector')) {
    v1230ToggleProjectorMode(false);
  }
});

// Zaktualizuj podpis w Sidebarze: "Mega Studio" -> "Studio Taktyczne"!
if (typeof v1220TidyTacticsSidebar === 'function') {
  const __v1230OrigTidySb = v1220TidyTacticsSidebar;
  v1220TidyTacticsSidebar = function() {
    __v1230OrigTidySb();
    const nav = document.getElementById('v910SidebarNav');
    if (nav) {
      nav.querySelectorAll('.v910-sb-lbl').forEach(function(el) {
        if (el.textContent && el.textContent.trim() === 'Mega Studio') {
          el.textContent = 'Studio Taktyczne';
          if (el.parentElement) el.parentElement.title = 'Studio Taktyczne: Plan (Tablica & xG) + Ruch (Animacja) + SFG + Kamera Arena';
        }
      });
    }
  };
}

setTimeout(function() {
  try {
    v1220SyncToggleUi();
    v1220TidyTacticsSidebar();
    v1230SyncSpotlightBar();
    v1230SyncAllPlayButtons();
  } catch (e) {}
}, 860);


// ============================================================================
// COACHFORGE v141.0 — 5D LOGIN + STUDIO ANIMATIONS INSIDE STUDIO TAKTYCZNE
//                     + PROMINENT 2-WAY BRIDGE + FREE MAN AI + PERFECTED CHARACTERS
// ============================================================================

// --- 1. 5D LOGIN PORTAL INTERACTIVE CARD FOCUS ---
function v1240SelectLoginCard(role) {
  const cP = document.getElementById('v1240CardPlayer');
  const cS = document.getElementById('v1240CardStaff');
  if (cP) cP.classList.toggle('is-selected', role !== 'staff');
  if (cS) cS.classList.toggle('is-selected', role === 'staff');
}
if (typeof setAuthGateMode === 'function') {
  const __v1240OrigAuthMode = setAuthGateMode;
  setAuthGateMode = function(tab) {
    __v1240OrigAuthMode(tab);
    // W układzie 5D obie rozdzielone karty pozostają widoczne równolegle!
    const pp = document.getElementById('gatePanePlayer');
    const ps = document.getElementById('gatePaneStaff');
    if (pp) pp.style.display = 'block';
    if (ps) ps.style.display = 'block';
    v1240SelectLoginCard(tab);
  };
}

// --- 2. WIDOCZNY MOSTEK KAMERA ARENA ⇄ STUDIO TAKTYCZNE ---
function v1240ToggleArenaBridgePop(forceVal) {
  const pop = document.getElementById('v1240ArenaBridgePop');
  if (!pop) return;
  const want = (forceVal !== undefined) ? Boolean(forceVal) : !pop.classList.contains('open');
  if (want && typeof v1110CloseAll3DDrawers === 'function') v1110CloseAll3DDrawers('bridge');
  pop.classList.toggle('open', want);
}

if (typeof v1110CloseAll3DDrawers === 'function') {
  const __v1240OrigClose3D = v1110CloseAll3DDrawers;
  v1110CloseAll3DDrawers = function(exceptKey) {
    __v1240OrigClose3D(exceptKey);
    if (exceptKey !== 'bridge') {
      const pop = document.getElementById('v1240ArenaBridgePop');
      if (pop) pop.classList.remove('open');
    }
  };
}

// --- 3. WSZYSTKIE ANIMACJE ZE STUDIA ANIMACJI DZIAŁAJĄ BEZPOŚREDNIO W STUDIU TAKTYCZNYM (PLAN + RUCH + KAMERA)! ---
function v1240LoadStudioSeqIntoPlanAndPlay(seq, autoPlay) {
  if (!seq || !Array.isArray(seq.frames) || !seq.frames.length || typeof atcSt === 'undefined') return;
  if (typeof atcStopAnim === 'function') atcStopAnim();
  const fl = Boolean(atcSt.flags && atcSt.flags.flipped);

  atcSt.activeQuiz = null;
  atcSt.activeScenarioMeta = { name: seq.title || 'Animacja ze Studia', desc: seq.desc || seq.category || '' };
  atcSt.frames = seq.frames.map(function(fr, idx) {
    return {
      caption: fr.caption || ('Krok ' + (idx + 1)),
      players: (fr.players || []).filter(Boolean).map(function(p) {
        return {
          id: p.id || ('p_' + p.team + '_' + p.num),
          team: (p.team === 'def' || p.team === 'D') ? 'D' : 'A',
          num: Number(p.num || 1),
          name: p.role || p.name || '',
          x: fl ? (100 - Number(p.x || 50)) : Number(p.x || 50),
          y: fl ? (100 - Number(p.y || 50)) : Number(p.y || 50)
        };
      }),
      ball: fr.ball
        ? { x: fl ? (100 - Number(fr.ball.x || 50)) : Number(fr.ball.x || 50), y: fl ? (100 - Number(fr.ball.y || 50)) : Number(fr.ball.y || 50) }
        : { x: 50, y: 50 },
      drawings: (fr.arrows || []).map(function(ar) {
        return {
          id: uid('dr'),
          type: (ar.type === 'loft_pass' || ar.type === 'long') ? 'pass' : (ar.type || 'pass'),
          color: ar.type === 'run' ? '#38bdf8' : (ar.type === 'press' ? '#f43f5e' : '#facc15'),
          p1: { x: fl ? (100 - Number(ar.x1 || 50)) : Number(ar.x1 || 50), y: fl ? (100 - Number(ar.y1 || 50)) : Number(ar.y1 || 50) },
          p2: { x: fl ? (100 - Number(ar.x2 || 50)) : Number(ar.x2 || 50), y: fl ? (100 - Number(ar.y2 || 50)) : Number(ar.y2 || 50) }
        };
      })
    };
  });

  if (typeof atcUpdateBanner === 'function') atcUpdateBanner();
  if (typeof atcApplyFrame === 'function') atcApplyFrame(0);
  if (autoPlay && atcSt.frames.length > 1 && typeof atcPlayFrames === 'function') {
    setTimeout(function() { atcPlayFrames(); }, 220);
  }
  toast('▶️ Załadowano animację „' + (seq.title || 'Sekwencja') + '” (' + atcSt.frames.length + ' kroków) na Tablicę!');
}

function v1240RunStudioAnimInPlan(kind, keyOrId) {
  let seq = null;
  if (kind === 'saved' && typeof v853EnsureAnimsState === 'function') {
    seq = v853EnsureAnimsState().find(function(x) { return x && x.id === keyOrId; });
  } else if (kind === 'preset' && typeof v853BuildPreset === 'function') {
    seq = v853BuildPreset(keyOrId);
  } else if (kind === 'sfg' && typeof V1060_SFG_PLAYBOOK !== 'undefined') {
    seq = V1060_SFG_PLAYBOOK[keyOrId];
  }
  if (!seq) return toast('Nie znaleziono animacji.');
  v1240LoadStudioSeqIntoPlanAndPlay(seq, true);
}

// Rozszerz atcRenderLibraryList o pełną kategorię "🎬 Animacje ze Studia (Moje + Wzory + SFG)"!
if (typeof atcRenderLibraryList === 'function') {
  const __v1240OrigAtcRenderLib = atcRenderLibraryList;
  atcRenderLibraryList = function() {
    const cat = (document.getElementById('atcLibCatSel') && document.getElementById('atcLibCatSel').value) || 'roles';
    if (cat !== 'studio_anims') {
      return __v1240OrigAtcRenderLib();
    }
    const qStr = String((document.getElementById('atcLibSearch') && document.getElementById('atcLibSearch').value) || '').trim().toLowerCase();
    const box = document.getElementById('atcLibList');
    const rp = document.getElementById('atcRolePickerRow');
    if (rp) rp.style.display = 'none';
    if (!box) return;

    const entries = [];
    // 1) Zapisane animacje ze Studia Animacji
    if (typeof v853EnsureAnimsState === 'function') {
      v853EnsureAnimsState().forEach(function(seq) {
        if (!seq || !Array.isArray(seq.frames)) return;
        entries.push({ kind: 'saved', key: seq.id, title: '🎬 ' + (seq.title || 'Animacja'), sub: 'Moja Animacja • ' + seq.frames.length + ' kroków' });
      });
    }
    // 2) 6 gotowych wzorów ze Studia Animacji
    [
      ['overloads_2v1_3v2_6v4', '🔥 Przewagi 2v1 → 3v2 → 6v4 (YouCoach)'],
      ['buildup_1433_third', '⚽ 1-4-3-3: Otwarcie przez #6 (Gra na 3.)'],
      ['halfspace_overlap', '⚡ Półprzestrzeń + Obieg 2v1 na skrzydle'],
      ['high_press_trap', '🛡️ Pressing wysoki — pułapka boczna'],
      ['counter_4v3', '🚀 Przejście O→A: Kontratak 4v3'],
      ['sfg_corner_short', '🎯 SFG: Rzut rożny krótki 2v1']
    ].forEach(function(pr) {
      entries.push({ kind: 'preset', key: pr[0], title: pr[1], sub: 'Gotowy wzór Studia Animacji' });
    });
    // 3) 12 wariantów SFG
    if (typeof V1060_SFG_PLAYBOOK !== 'undefined') {
      Object.keys(V1060_SFG_PLAYBOOK).forEach(function(k) {
        const sf = V1060_SFG_PLAYBOOK[k];
        if (sf) entries.push({ kind: 'sfg', key: k, title: sf.title, sub: 'SFG • ' + (sf.cat === 'def' ? 'Obrona' : 'Atak') + ' • 3 kroki' });
      });
    }

    const filtered = qStr
      ? entries.filter(function(e) { return (e.title + ' ' + e.sub).toLowerCase().indexOf(qStr) >= 0; })
      : entries;

    box.innerHTML = filtered.map(function(e) {
      return '<div class="atc-lib-item" onclick="v1240RunStudioAnimInPlan(\'' + esc(e.kind) + '\',\'' + esc(e.key) + '\')">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong style="font-size:12px;">' + esc(e.title) + '</strong>' +
          '<span class="badge b-green" style="font-size:9.5px;">▶️ Graj</span>' +
        '</div>' +
        '<span style="font-size:10.5px;color:var(--muted);">' + esc(e.sub) + '</span>' +
      '</div>';
    }).join('') || '<div style="font-size:11.5px;color:var(--muted);padding:8px;">Brak animacji pasujących do wyszukiwania.</div>';
  };
}

// Gwarancja działania atcPlayFrames() na Canvas Arena King (60 FPS smooth tween + auto-refresh)!
if (typeof atcPlayFrames === 'function') {
  const __v1240OrigAtcPlay = atcPlayFrames;
  atcPlayFrames = function() {
    if (typeof atcSt !== 'undefined' && atcSt && !atcSt.isPlaying && (!Array.isArray(atcSt.frames) || atcSt.frames.length < 2)) {
      // Jeśli Tablica nie ma klatek, automatycznie wczytaj aktywną animację ze Studia Animacji i odtwórz!
      const activeSeq = (typeof v853GetActiveSeq === 'function') ? v853GetActiveSeq() : null;
      if (activeSeq && Array.isArray(activeSeq.frames) && activeSeq.frames.length >= 2) {
        v1240LoadStudioSeqIntoPlanAndPlay(activeSeq, true);
        return;
      }
    }
    __v1240OrigAtcPlay();
  };
}

// --- 4. INTELIGENTNY RADAR "WOLNY ZAWODNIK" (FREE MAN AI) + SZANSA PODANIA % ---
const v1240FreeManSt = { enabled: true };

function v1240ComputeFreeManAnalysis(players, ball) {
  if (!Array.isArray(players) || players.length < 4 || !ball) return null;
  const norm = players.filter(Boolean).map(function(p) {
    return {
      id: p.id, num: String(p.num || ''), name: p.name || p.role || '',
      isDef: (p.team === 'D' || p.team === 'def'),
      gk: Boolean(p.gk || String(p.num) === '1'),
      x: Number(p.x || 50), y: Number(p.y || 50)
    };
  });
  const atk = norm.filter(function(p) { return !p.isDef; });
  const def = norm.filter(function(p) { return p.isDef; });
  if (atk.length < 2 || !def.length) return null;

  // Znajdź posiadacza piłki
  let carrier = atk[0], bestB = 999;
  atk.forEach(function(p) {
    const d = Math.hypot(p.x - Number(ball.x), p.y - Number(ball.y));
    if (d < bestB) { bestB = d; carrier = p; }
  });

  const ranked = atk.filter(function(p) { return p.id !== carrier.id && !p.gk; }).map(function(m) {
    const distC = Math.hypot((m.x - carrier.x) * 0.68, (m.y - carrier.y) * 1.05);
    let minDefM = 99, laneClear = 99;
    def.forEach(function(o) {
      const dm = Math.hypot((o.x - m.x) * 0.68, (o.y - m.y) * 1.05);
      if (dm < minDefM) minDefM = dm;
      if (typeof v1010DistPtToSeg === 'function') {
        const dSeg = v1010DistPtToSeg(o.x, o.y, carrier.x, carrier.y, m.x, m.y);
        if (Math.hypot(o.x - carrier.x, o.y - carrier.y) < Math.hypot(m.x - carrier.x, m.y - carrier.y)) {
          if (dSeg < laneClear) laneClear = dSeg;
        }
      }
    });
    const prog = carrier.y - m.y; // dodatnie = zdobycie terenu w przód
    const blocked = laneClear < 3.4;
    let prob = Math.round(
      Math.max(12, Math.min(97,
        (blocked ? 32 : 76) + Math.min(18, minDefM * 2.2) - Math.max(0, distC - 26) * 0.7
      ))
    );
    const valScore = prob + prog * 0.8 + (minDefM > 7 ? 10 : 0);
    return { p: m, prob: prob, minDefM: minDefM, prog: prog, blocked: blocked, valScore: valScore };
  }).sort(function(a, b) { return b.valScore - a.valScore; });

  return { carrier: carrier, best: ranked[0] || null, top3: ranked.slice(0, 3) };
}

function v1240ToggleFreeManRadar() {
  v1240FreeManSt.enabled = !v1240FreeManSt.enabled;
  const btn = document.getElementById('v1240FreeManBtn');
  if (btn) btn.className = 'btn btn-sm ' + (v1240FreeManSt.enabled ? 'btn-blue' : '');
  const pill = document.getElementById('v1240FreeManPill');
  if (pill) pill.classList.toggle('open', v1240FreeManSt.enabled);
  if (typeof v900RenderAtcKingCanvas === 'function' && typeof v900St !== 'undefined' && v900St.atcKingEnabled) {
    v900RenderAtcKingCanvas();
  }
  toast(v1240FreeManSt.enabled ? '✨ Radar Wolnego Zawodnika (AI) WŁ.!' : 'Radar Wolnego Zawodnika WYŁ.');
}

// Rysuj świecący pierścień pod Wolnym Zawodnikiem na Canvasie Studio Taktycznego + pasek % szansy podania!
if (typeof v900RenderAtcKingCanvas === 'function') {
  const __v1240OrigKingFM = v900RenderAtcKingCanvas;
  v900RenderAtcKingCanvas = function(tc) {
    __v1240OrigKingFM(tc);
    if (!v1240FreeManSt.enabled || tc || typeof atcSt === 'undefined' || !atcSt) return;
    const cv = document.getElementById('v900AtcKingCanvas');
    if (!cv || !cv.getContext) return;
    const res = v1240ComputeFreeManAnalysis(atcSt.players, atcSt.ball);
    const pill = document.getElementById('v1240FreeManPill');
    if (!res || !res.best) {
      if (pill) pill.classList.remove('open');
      return;
    }
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, k = W / 800;
    const cam = (typeof v900St !== 'undefined' && v900St.atcKingCam) || '2.5d';
    const bPt = v853Project(res.best.p.x, res.best.p.y, W, H, cam);
    const cPt = v853Project(res.carrier.x, res.carrier.y, W, H, cam);

    ctx.save();
    // Przerywana cyjanowa linia sugerowanego podania do Wolnego Zawodnika
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
    ctx.lineWidth = 2.4 * k;
    ctx.setLineDash([7 * k, 5 * k]);
    ctx.beginPath(); ctx.moveTo(cPt.sx, cPt.sy); ctx.lineTo(bPt.sx, bPt.sy); ctx.stroke();
    ctx.setLineDash([]);
    // Świetlisty podwójny pierścień pod Wolnym Zawodnikiem
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6 * k;
    ctx.beginPath(); ctx.ellipse(bPt.sx, bPt.sy + 1.5 * bPt.scale * k, 18 * bPt.scale * k, 9 * bPt.scale * k, 0, 0, Math.PI * 2); ctx.stroke();
    // Etykieta "WOLNY • XX%"
    const lbl = '✨ WOLNY ' + res.best.prob + '%';
    ctx.font = '900 ' + Math.round(9.5 * k) + 'px Inter, Arial, sans-serif';
    const tw = ctx.measureText(lbl).width + 10 * k;
    ctx.fillStyle = 'rgba(8, 51, 68, 0.92)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bPt.sx - tw / 2, bPt.sy - 36 * bPt.scale * k, tw, 15 * k, 6 * k);
    else ctx.rect(bPt.sx - tw / 2, bPt.sy - 36 * bPt.scale * k, tw, 15 * k);
    ctx.fill();
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.2 * k; ctx.stroke();
    ctx.fillStyle = '#67e8f9'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lbl, bPt.sx, bPt.sy - 36 * bPt.scale * k + 7.8 * k);
    ctx.restore();

    if (pill) {
      pill.classList.add('open');
      const roleB = (typeof V940_POS_SHORT !== 'undefined' && V940_POS_SHORT[res.best.p.num]) || '';
      pill.innerHTML =
        '<span>✨ <strong>Wolny Zawodnik AI:</strong> <span style="color:#22d3ee;">#' + esc(res.best.p.num) + ' ' + esc(roleB) + '</span> (Szansa podania: <strong>' + res.best.prob + '%</strong> • Przestrzeń: <strong>' + res.best.minDefM.toFixed(1) + ' m</strong>)</span>' +
        '<span style="font-size:11px;color:var(--muted);">Opcje: ' + res.top3.map(function(o) { return '#' + o.p.num + ' (' + o.prob + '%)'; }).join(' • ') + '</span>';
    }
  };
}

// --- 5. UDOSKONALENIE POSTACI 3D (RĘKAWICE BRAMKARZA, PASKI GETR, ŻYWY ODDECH & POCHYLENIE!) ---
if (typeof v920CreateArticulatedPlayer3D === 'function') {
  const __v1240OrigCreatePl3D = v920CreateArticulatedPlayer3D;
  v920CreateArticulatedPlayer3D = function(THREE, pl, kitHex) {
    const grp = __v1240OrigCreatePl3D(THREE, pl, kitHex);
    const ud = grp && grp.userData;
    if (!ud) return grp;

    // 1) Wyraźne rękawice bramkarskie dla GK (#1 BR) — kontrastowe białe/limonkowe dłonie!
    if (pl && pl.gk && ud.elbowL && ud.elbowR) {
      const gloveMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x38bdf8, emissiveIntensity: 0.14, roughness: 0.42 });
      [ud.elbowL, ud.elbowR].forEach(function(el) {
        const gMesh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), gloveMat);
        gMesh.scale.set(0.92, 1.25, 0.72);
        gMesh.position.set(0, -0.34, 0.02);
        el.add(gMesh);
      });
    }
    // 2) Subtelny sportowy podwójny pasek na getrach (pro wygląd kompletu meczowego)
    if (ud.hipL && ud.hipR) {
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
      [ud.hipL, ud.hipR].forEach(function(hip) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.090, 0.026, 12), stripeMat);
        st.position.set(0, -0.56, 0);
        hip.add(st);
      });
    }
    return grp;
  };
}

// Żywy oddech (idle breathing) + pierścień Wolnego Zawodnika w WebGL 3D Arenie!
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1240OrigWebGLPl = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    __v1240OrigWebGLPl();
    if (!window.THREE || !v920St || !v920St.scene || !v920St.playerMeshes) return;
    const t = performance.now() / 1000;
    const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;

    // 1) Subtelna żywa postawa (oddech + gotowość na ugiętych kolanach, zero sztywnych posągów!)
    if (typeof v950BioSt === 'undefined' || !v950BioSt.mode) {
      Object.keys(v920St.playerMeshes).forEach(function(pid, idx) {
        const mesh = v920St.playerMeshes[pid];
        const ud = mesh && mesh.userData;
        if (!ud || !ud.torsoPivot) return;
        const breathe = Math.sin(t * 2.6 + idx * 1.1) * 0.024;
        ud.torsoPivot.scale.y = 1.0 + breathe;
      });
    }

    // 2) Świetlisty pierścień Wolnego Zawodnika AI w 3D WebGL (gdy włączony i poza Motoryką!)
    if (v1240FreeManSt.enabled && sc && Array.isArray(sc.players) && (!v950BioSt || !v950BioSt.mode)) {
      if (!v920St.v1240FreeManRing) {
        const rMesh = new window.THREE.Mesh(
          new window.THREE.RingGeometry(0.95, 1.30, 36),
          new window.THREE.MeshBasicMaterial({ color: 0x22d3ee, side: window.THREE.DoubleSide, transparent: true, opacity: 0.90, depthWrite: false })
        );
        rMesh.rotation.x = -Math.PI / 2; rMesh.position.y = 0.075;
        v920St.scene.add(rMesh);
        v920St.v1240FreeManRing = rMesh;
      }
      const fm = v1240ComputeFreeManAnalysis(sc.players, sc.ball);
      if (fm && fm.best && fm.best.p) {
        const pulse = 1.0 + Math.sin(t * 5.2) * 0.14;
        v920St.v1240FreeManRing.visible = true;
        v920St.v1240FreeManRing.position.set((fm.best.p.x - 50) * 0.68, 0.075, (fm.best.p.y - 50) * 1.05);
        v920St.v1240FreeManRing.scale.set(pulse, pulse, 1);
        // rendered once by v1290
      } else {
        v920St.v1240FreeManRing.visible = false;
      }
    } else if (v920St.v1240FreeManRing) {
      v920St.v1240FreeManRing.visible = false;
    }
  };
}

setTimeout(function() {
  try {
    v1240SelectLoginCard('player');
    if (typeof atcRenderLibraryList === 'function') atcRenderLibraryList();
  } catch (e) {}
}, 880);


// ============================================================================
// COACHFORGE v141.0 — MOBILE PRO ENGINE
//   - Screen Wake Lock ("Nie gaś ekranu na murawie")
//   - Subtle Haptic Feedback (navigator.vibrate)
//   - Left-Edge Swipe to open/close Menu 4D Sidebar
//   - Swipe-Down on bottom-sheet modal header to dismiss
//   - Soft-Keyboard auto-hide for bottom docks (visualViewport)
//   - Dynamic Mobile Bottom Nav active highlight + Auto Table Scroll Wrapper
//   - Scroll-to-Top FAB + Dynamic theme-color + PWA ?tab= shortcut launcher
// ============================================================================

const v1260MobSt = {
  wakeLockObj: null,
  wakeLockOn: (function() {
    try { return localStorage.getItem('cf_wakelock_v126') !== '0'; } catch (e) { return true; }
  })(),
  wakeManual: false,
  pendingShortcutTab: (function() {
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get('tab') || '';
    } catch (e) { return ''; }
  })()
};

// 1) Gentle haptic micro-feedback
function v1260Haptic(ms) {
  try {
    if (window.innerWidth <= 1024 && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms || 12);
    }
  } catch (e) {}
}

// 2) Screen Wake Lock API (keeps phone awake during LIVE match / Arena / Field Mode)
function v1260SyncWakeLockUi() {
  const active = Boolean(v1260MobSt.wakeLockObj || v1260MobSt.wakeManual);
  document.querySelectorAll('[data-v1260-wl="1"]').forEach(function(b) {
    b.classList.toggle('is-on', active);
    b.textContent = active ? '🔆 Ekran nie gaśnie: WŁ.' : '🌙 Ekran: Auto';
  });
}

async function v1260AcquireWakeLock(quiet) {
  try {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    if (v1260MobSt.wakeLockObj) return;
    const sentinel = await navigator.wakeLock.request('screen');
    v1260MobSt.wakeLockObj = sentinel;
    sentinel.addEventListener('release', function() {
      v1260MobSt.wakeLockObj = null;
      v1260SyncWakeLockUi();
    });
    v1260SyncWakeLockUi();
    if (!quiet) toast('🔆 Ekran pozostanie włączony podczas pracy na murawie.');
  } catch (e) {
    v1260SyncWakeLockUi();
  }
}

async function v1260ReleaseWakeLock() {
  try {
    if (v1260MobSt.wakeLockObj) {
      await v1260MobSt.wakeLockObj.release();
      v1260MobSt.wakeLockObj = null;
    }
  } catch (e) {}
  v1260SyncWakeLockUi();
}

function v1260ToggleWakeLock() {
  v1260Haptic(15);
  if (v1260MobSt.wakeLockObj || v1260MobSt.wakeManual) {
    v1260MobSt.wakeManual = false;
    v1260MobSt.wakeLockOn = false;
    try { localStorage.setItem('cf_wakelock_v126', '0'); } catch (e) {}
    v1260ReleaseWakeLock();
    toast('🌙 Przywrócono automatyczne wygaszanie ekranu.');
  } else {
    v1260MobSt.wakeManual = true;
    v1260MobSt.wakeLockOn = true;
    try { localStorage.setItem('cf_wakelock_v126', '1'); } catch (e) {}
    if ('wakeLock' in navigator) {
      v1260AcquireWakeLock(false);
    } else {
      v1260SyncWakeLockUi();
      toast('ℹ️ Ta przeglądarka nie obsługuje Wake Lock — zwiększ czas wygaszania w ustawieniach telefonu.');
    }
  }
}

document.addEventListener('visibilitychange', function() {
  if (document.visibilityState === 'visible') {
    const needAuto = v1260MobSt.wakeManual || (
      v1260MobSt.wakeLockOn && (
        (typeof activeTabName !== 'undefined' && activeTabName === 'matchIntel') ||
        (typeof v910St !== 'undefined' && v910St.orbitOpen) ||
        Boolean(document.getElementById('v75FieldModeModal') && document.getElementById('v75FieldModeModal').classList.contains('open'))
      )
    );
    if (needAuto) v1260AcquireWakeLock(true);
  }
});

// 3) Dynamic mobile status-bar theme-color sync
function v1260SyncThemeColorMeta() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const isDay = document.body.classList.contains('day-mode');
  meta.setAttribute('content', isDay ? '#f8fafc' : '#0b1220');
}
if (typeof toggleTheme === 'function') {
  const __v1260OrigTheme = toggleTheme;
  toggleTheme = function() {
    __v1260OrigTheme();
    setTimeout(v1260SyncThemeColorMeta, 20);
  };
}

// 4) Auto-wrap bare wide <table> elements inside scrollable mobile containers
function v1260WrapWideTables() {
  if (window.innerWidth > 900) return;
  document.querySelectorAll('#coachMain table').forEach(function(tbl) {
    if (!tbl || tbl.closest('.v1260-tbl-scroll')) return;
    const p = tbl.parentElement;
    if (!p) return;
    const cs = window.getComputedStyle(p);
    if (cs.overflowX === 'auto' || cs.overflowX === 'scroll') return;
    const wrap = document.createElement('div');
    wrap.className = 'v1260-tbl-scroll';
    p.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });
}

// 5) Sync Mobile Bottom Nav active highlight & Wake Lock & table wrap on switchTab
function v1260SyncMobileBottomNav(tab) {
  const mbn = document.getElementById('mobileBottomNav');
  if (!mbn) return;
  const aliasMap = {
    animStudio: 'tactics',
    match: 'matchIntel'
  };
  const key = aliasMap[tab] || tab;
  mbn.querySelectorAll('.mbn-btn[data-tab]').forEach(function(b) {
    b.classList.toggle('active', b.getAttribute('data-tab') === key);
  });
}

if (typeof switchTab === 'function') {
  const __v1260OrigSwitchTab = switchTab;
  switchTab = function(tab) {
    __v1260OrigSwitchTab(tab);
    v1260Haptic(8);
    v1260SyncMobileBottomNav(tab);
    if (tab === 'matchIntel' && v1260MobSt.wakeLockOn && window.innerWidth <= 1024) {
      v1260AcquireWakeLock(true);
    } else if (!v1260MobSt.wakeManual && !(typeof v910St !== 'undefined' && v910St.orbitOpen)) {
      v1260ReleaseWakeLock();
    }
    setTimeout(v1260WrapWideTables, 120);
  };
}

// Hook Arena & Field Mode for automatic Wake Lock
if (typeof v910OpenOrbit3D === 'function') {
  const __v1260OrigOpenOrb = v910OpenOrbit3D;
  v910OpenOrbit3D = function(src) {
    __v1260OrigOpenOrb(src);
    if (v1260MobSt.wakeLockOn && window.innerWidth <= 1024) v1260AcquireWakeLock(true);
  };
}
if (typeof openV75FieldModeModal === 'function') {
  const __v1260OrigOpenFm = openV75FieldModeModal;
  openV75FieldModeModal = function() {
    __v1260OrigOpenFm();
    v1260SyncWakeLockUi();
    if (v1260MobSt.wakeLockOn && window.innerWidth <= 1024) v1260AcquireWakeLock(true);
  };
}

// 6) Left-Edge Swipe to Open/Close Menu 4D Sidebar (< 1024px)
(function() {
  let sx = 0, sy = 0, tracking = false, mode = '';
  document.addEventListener('touchstart', function(e) {
    if (window.innerWidth >= 1024 || !e.touches || e.touches.length !== 1) return;
    if (!document.body.classList.contains('coach-shell-on')) return;
    if (typeof v910St !== 'undefined' && v910St.orbitOpen) return;
    const t = e.touches[0];
    const target = e.target;
    if (target && target.closest && target.closest('canvas, svg#atcPitchSvg, input, select, textarea, .modal-backdrop.open')) return;
    const sbOpen = document.body.classList.contains('v1110-mob-sb-open');
    if (!sbOpen && t.clientX <= 24) {
      sx = t.clientX; sy = t.clientY; tracking = true; mode = 'open';
    } else if (sbOpen && target && target.closest && target.closest('#v910Sidebar, #v1110MobileSbBackdrop')) {
      sx = t.clientX; sy = t.clientY; tracking = true; mode = 'close';
    }
  }, { passive: true });

  document.addEventListener('touchend', function(e) {
    if (!tracking || !e.changedTouches || !e.changedTouches.length) { tracking = false; return; }
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = Math.abs(t.clientY - sy);
    tracking = false;
    if (dy > 48) return;
    if (mode === 'open' && dx > 62 && typeof v1110ToggleMobileSidebar === 'function') {
      v1260Haptic(14);
      v1110ToggleMobileSidebar(true);
    } else if (mode === 'close' && dx < -62 && typeof v1110ToggleMobileSidebar === 'function') {
      v1260Haptic(10);
      v1110ToggleMobileSidebar(false);
    }
  }, { passive: true });
})();

// 7) Swipe-Down on Bottom-Sheet Modal Header to Dismiss (<= 768px)
(function() {
  let startY = 0, activeModal = null, dragging = false;
  document.addEventListener('touchstart', function(e) {
    if (window.innerWidth > 768 || !e.touches || e.touches.length !== 1) return;
    const head = e.target && e.target.closest ? e.target.closest('.modal:not(.v78-field-fs-modal) > .modal-head') : null;
    if (!head || (e.target.closest && e.target.closest('button, a, input, select'))) return;
    activeModal = head.closest('.modal-backdrop.open');
    if (!activeModal) return;
    startY = e.touches[0].clientY;
    dragging = true;
  }, { passive: true });

  document.addEventListener('touchmove', function(e) {
    if (!dragging || !activeModal || !e.touches || !e.touches.length) return;
    const dy = Math.max(0, e.touches[0].clientY - startY);
    const box = activeModal.querySelector('.modal');
    if (box && dy > 6) {
      box.style.transform = 'translateY(' + Math.min(220, dy) + 'px)';
      box.style.transition = 'none';
    }
  }, { passive: true });

  document.addEventListener('touchend', function(e) {
    if (!dragging || !activeModal || !e.changedTouches || !e.changedTouches.length) { dragging = false; activeModal = null; return; }
    const dy = e.changedTouches[0].clientY - startY;
    const box = activeModal.querySelector('.modal');
    const id = activeModal.id;
    dragging = false;
    activeModal = null;
    if (box) {
      box.style.transition = 'transform 0.18s ease';
      box.style.transform = '';
    }
    if (dy > 78 && id && typeof closeModal === 'function') {
      v1260Haptic(10);
      closeModal(id);
    }
  }, { passive: true });
})();

// 8) Virtual Keyboard Detection (visualViewport) — hide fixed bottom docks while typing!
(function() {
  function checkKb() {
    if (window.innerWidth > 768) {
      document.body.classList.remove('v1260-kb-open');
      return;
    }
    const ae = document.activeElement;
    const isTextInp = Boolean(ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && !/^(checkbox|radio|range|button|submit)$/i.test(ae.type || ''));
    const vv = window.visualViewport;
    const shrunk = Boolean(vv && vv.height < window.innerHeight * 0.78);
    document.body.classList.toggle('v1260-kb-open', shrunk || (isTextInp && window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', checkKb);
  }
  document.addEventListener('focusin', function() { setTimeout(checkKb, 120); });
  document.addEventListener('focusout', function() { setTimeout(checkKb, 180); });
})();

// 9) Mobile Scroll-to-Top Floating Button
function v1260InitScrollTopFab() {
  if (document.getElementById('v1260ScrollTopBtn')) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'v1260ScrollTopBtn';
  btn.setAttribute('aria-label', 'Przewiń na górę');
  btn.textContent = '↑';
  btn.onclick = function() {
    v1260Haptic(8);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  document.body.appendChild(btn);

  let tick = false;
  window.addEventListener('scroll', function() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function() {
      const show = window.innerWidth <= 768 && window.scrollY > 460 && !(typeof v910St !== 'undefined' && v910St.orbitOpen);
      btn.classList.toggle('show', show);
      tick = false;
    });
  }, { passive: true });
}

// 10) PWA App Shortcut Launcher (?tab=field|matchIntel|attendance|tactics)
function v1260TryRunShortcutTab() {
  const tgt = v1260MobSt.pendingShortcutTab;
  if (!tgt) return;
  const hdr = document.getElementById('coachHeader');
  const ready = Boolean(hdr && hdr.style.display !== 'none' && document.body.classList.contains('coach-shell-on'));
  if (!ready) return;
  v1260MobSt.pendingShortcutTab = '';
  try {
    const u = new URL(window.location.href);
    u.searchParams.delete('tab');
    window.history.replaceState({}, '', u.pathname + u.search + u.hash);
  } catch (e) {}
  setTimeout(function() {
    if (tgt === 'field' && typeof openV75FieldModeModal === 'function') openV75FieldModeModal();
    else if (typeof switchTab === 'function') switchTab(tgt);
  }, 220);
}

if (v1260MobSt.pendingShortcutTab) { var __v1290ScInt = setInterval(function() { if (!v1260MobSt.pendingShortcutTab) { clearInterval(__v1290ScInt); return; } v1260TryRunShortcutTab(); }, 900); }

setTimeout(function() {
  try {
    v1260SyncThemeColorMeta();
    v1260SyncWakeLockUi();
    v1260InitScrollTopFab();
    v1260WrapWideTables();
    if (typeof activeTabName !== 'undefined' && activeTabName) v1260SyncMobileBottomNav(activeTabName);
    v1260TryRunShortcutTab();
  } catch (e) {}
}, 920);


// ============================================================================
// COACHFORGE v141.0 — MOBILE MATCHDAY PRO ENGINE
//   1) Interactive Game Time Picker (1-4 parts x 5-60 min) + Tap-to-Edit Clock
//   2) Half/Part-End Alert Banner + 1-Tap "Przerwa 2 min" & Next Part
//   3) Floating Mini Live Stopwatch Widget across ALL tabs
//   4) Compact Mobile Match Intel Hero + Outdoor High-Contrast Mode + Thumb FAB+
// ============================================================================

const v1270St = {
  outdoor: (function() {
    try { return localStorage.getItem('cf_outdoor_v127') === '1'; } catch (e) { return false; }
  })(),
  lastAlertedPart: '',
  fabOpen: false
};

// --- 1. FORMAT CZASU GRY (CZĘŚCI × MINUTY) + ZMIANA CZASU NA ŻYWO ---
function v1270GetSessionTimeMeta(s) {
  const halvesCount = Math.max(1, Math.min(4, Number((s && s.halvesCount) || 2)));
  const halfLenMin = Math.max(5, Math.min(60, Number((s && s.halfLenMin) || Math.round(((s && s.duration) || 70) / halvesCount))));
  const totalMin = halvesCount * halfLenMin;
  return { halvesCount: halvesCount, halfLenMin: halfLenMin, totalMin: totalMin };
}

function v1270FormatPartBadge(halfIdx, halvesCount) {
  const h = Math.max(1, Number(halfIdx || 1));
  if (halvesCount === 1) return 'MECZ (1 CZĘŚĆ)';
  if (halvesCount === 2) return h === 1 ? 'I POŁOWA' : 'II POŁOWA';
  if (halvesCount === 3) return 'TERCJA ' + h + '/3';
  return 'KWARTA ' + h + '/4';
}

function v1270OpenMatchTimeModal() {
  if (typeof v1030GetOrCreateSession !== 'function') return;
  const s = v1030GetOrCreateSession();
  const meta = v1270GetSessionTimeMeta(s);
  const hSel = document.getElementById('v1270CustomHalves');
  const mInp = document.getElementById('v1270CustomHalfMin');
  const cMin = document.getElementById('v1270ClockMin');
  const cSec = document.getElementById('v1270ClockSec');
  if (hSel) hSel.value = String(meta.halvesCount);
  if (mInp) mInp.value = String(meta.halfLenMin);
  if (cMin) cMin.value = String(Math.floor((s.tSec || 0) / 60));
  if (cSec) cSec.value = String((s.tSec || 0) % 60);
  v1270UpdateTimeModalPreview();
  if (typeof openModal === 'function') openModal('v1270MatchTimeModal');
}

function v1270PickTimePreset(halves, mins) {
  if (typeof v1260Haptic === 'function') v1260Haptic(10);
  const hSel = document.getElementById('v1270CustomHalves');
  const mInp = document.getElementById('v1270CustomHalfMin');
  if (hSel) hSel.value = String(halves);
  if (mInp) mInp.value = String(mins);
  v1270UpdateTimeModalPreview();
}

function v1270UpdateTimeModalPreview() {
  const h = Math.max(1, Math.min(4, Number((document.getElementById('v1270CustomHalves') || {}).value || 2)));
  const m = Math.max(5, Math.min(60, Number((document.getElementById('v1270CustomHalfMin') || {}).value || 35)));
  const prev = document.getElementById('v1270TimeTotalPreview');
  if (prev) prev.textContent = 'Łączny czas gry: ' + h + '×' + m + ' min (' + (h * m) + ' min)';
  document.querySelectorAll('#v1270TimePresetsGrid .v1270-tp-btn').forEach(function(b) {
    const ok = Number(b.getAttribute('data-h')) === h && Number(b.getAttribute('data-m')) === m;
    b.classList.toggle('active', ok);
  });
}

function v1270ResetClockZero() {
  const cMin = document.getElementById('v1270ClockMin');
  const cSec = document.getElementById('v1270ClockSec');
  if (cMin) cMin.value = '0';
  if (cSec) cSec.value = '0';
  toast('↺ Zegar ustawiony na 00:00 — kliknij „Zapisz”, aby zatwierdzić.');
}

function v1270ApplyMatchTimeSettings() {
  if (typeof v1030GetOrCreateSession !== 'function') return;
  const s = v1030GetOrCreateSession();
  const h = Math.max(1, Math.min(4, Number((document.getElementById('v1270CustomHalves') || {}).value || 2)));
  const m = Math.max(5, Math.min(60, Number((document.getElementById('v1270CustomHalfMin') || {}).value || 35)));
  const cMin = Math.max(0, Math.min(180, Number((document.getElementById('v1270ClockMin') || {}).value || 0)));
  const cSec = Math.max(0, Math.min(59, Number((document.getElementById('v1270ClockSec') || {}).value || 0)));

  s.halvesCount = h;
  s.halfLenMin = m;
  s.duration = h * m;
  if ((s.half || 1) > h) s.half = 1;
  s.tSec = cMin * 60 + cSec;
  v1270St.lastAlertedPart = '';

  // Zsynchronizuj też czas w aktywnym protokole matchday, jeśli istnieje
  if (typeof state !== 'undefined' && state.matchday) {
    state.matchday.duration = s.duration;
  }
  const ban = document.getElementById('v1270HalfEndBanner');
  if (ban) ban.classList.remove('open');

  if (typeof closeModal === 'function') closeModal('v1270MatchTimeModal');
  if (typeof v1030UpdateScoreStripUi === 'function') v1030UpdateScoreStripUi();
  if (typeof saveToCloud === 'function') saveToCloud(false);
  if (typeof v1260Haptic === 'function') v1260Haptic(14);
  toast('⏱️ Ustawiono czas gry: ' + h + '×' + m + ' min (' + s.duration + ' min)!');
}

// Nadpisz v1030ToggleHalf aby wspierało 1, 2, 3 lub 4 części z wybranym halfLenMin!
if (typeof v1030ToggleHalf === 'function') {
  v1030ToggleHalf = function() {
    const s = v1030GetOrCreateSession();
    const meta = v1270GetSessionTimeMeta(s);
    const nextHalf = ((Number(s.half || 1)) % meta.halvesCount) + 1;
    s.half = nextHalf;
    s.tSec = (nextHalf - 1) * meta.halfLenMin * 60;
    v1270St.lastAlertedPart = '';
    const ban = document.getElementById('v1270HalfEndBanner');
    if (ban) ban.classList.remove('open');
    v1030UpdateScoreStripUi();
    if (typeof v1260Haptic === 'function') v1260Haptic(12);
    const startMin = (nextHalf - 1) * meta.halfLenMin;
    toast('⏱️ Przełączono: ' + v1270FormatPartBadge(nextHalf, meta.halvesCount) + ' (' + String(startMin).padStart(2, '0') + ':00)');
  };
}

// --- 2. AKTUALIZACJA PASKA ZEGARA + ALERT KOŃCA POŁOWY + MINI-WIDGET STOPERA ---
function v1270SyncMiniClockAndAlerts() {
  if (typeof v1030GetOrCreateSession !== 'function') return;
  const s = v1030GetOrCreateSession();
  const meta = v1270GetSessionTimeMeta(s);

  // Odśwież badge części oraz klikalny przycisk formatu czasu!
  const hb = document.getElementById('miHalfBadge');
  if (hb) hb.textContent = v1270FormatPartBadge(s.half || 1, meta.halvesCount);
  const mc = document.getElementById('miMatchMetaChip');
  if (mc) mc.textContent = '⏱️ ' + meta.halvesCount + '×' + meta.halfLenMin + ' min ▾';

  // Sprawdź koniec aktualnej połowy/części gdy leci stoper!
  const targetEndSec = Number(s.half || 1) * meta.halfLenMin * 60;
  const partKey = (s.id || 's') + '_' + (s.half || 1) + '_' + meta.halfLenMin;
  if (typeof v1030MiSt !== 'undefined' && v1030MiSt.timerRunning && (s.tSec || 0) >= targetEndSec && v1270St.lastAlertedPart !== partKey) {
    v1270St.lastAlertedPart = partKey;
    if (typeof v1260Haptic === 'function') v1260Haptic([60, 40, 60]);
    const ban = document.getElementById('v1270HalfEndBanner');
    const txt = document.getElementById('v1270HalfEndTxt');
    const isLast = Number(s.half || 1) >= meta.halvesCount;
    if (txt) {
      txt.textContent = isLast
        ? ('🏁 Koniec regulaminowego czasu (' + meta.totalMin + ':00)! Możesz zapisać karty lub otworzyć raport.')
        : ('🔔 Koniec ' + v1270FormatPartBadge(s.half || 1, meta.halvesCount) + ' (' + (Number(s.half || 1) * meta.halfLenMin) + ':00) — czas na przerwę 2 min!');
    }
    if (ban) ban.classList.add('open');
  }

  // Pływający Mini-Widget Stopera LIVE (widoczny gdy stoper działa i jesteśmy na INNEJ zakładce!)
  let pill = document.getElementById('v1270MiniClockPill');
  if (!pill) {
    pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'v1270MiniClockPill';
    pill.onclick = function() {
      if (typeof v1260Haptic === 'function') v1260Haptic(12);
      if (typeof switchTab === 'function') switchTab('matchIntel');
    };
    document.body.appendChild(pill);
  }
  const onMiTab = (typeof activeTabName !== 'undefined' && activeTabName === 'matchIntel');
  const isCoach = document.body.classList.contains('coach-shell-on');
  const inArena = (typeof v910St !== 'undefined' && v910St.orbitOpen);
  const running = Boolean(typeof v1030MiSt !== 'undefined' && v1030MiSt.timerRunning);
  const showPill = running && isCoach && !onMiTab && !inArena;
  pill.classList.toggle('open', showPill);
  if (showPill) {
    const mm = String(Math.floor((s.tSec || 0) / 60)).padStart(2, '0');
    const ss = String((s.tSec || 0) % 60).padStart(2, '0');
    const scUs = (document.getElementById('miScoreUs') || {}).textContent || '0';
    const scTh = (document.getElementById('miScoreThem') || {}).textContent || '0';
    pill.innerHTML = '<span class="v1270-mc-dot"></span><span>' + mm + ':' + ss + '</span><span style="color:#34d399;">' + esc(scUs) + ':' + esc(scTh) + '</span><span style="font-size:10px;color:#94a3b8;">LIVE →</span>';
  }
}

if (typeof v1030UpdateScoreStripUi === 'function') {
  const __v1270OrigUpdateScore = v1030UpdateScoreStripUi;
  v1030UpdateScoreStripUi = function() {
    __v1270OrigUpdateScore();
    v1270SyncMiniClockAndAlerts();
  };
}

if (typeof v1030StopTimer === 'function') {
  const __v1270OrigStopTimer = v1030StopTimer;
  v1030StopTimer = function() {
    __v1270OrigStopTimer();
    v1270SyncMiniClockAndAlerts();
  };
}

// --- 3. ZWIJANY PASEK NARZĘDZI W MATCH INTEL HERO + TRYB BOISKO/SŁOŃCE ---
function v1270ToggleMiHeroExtra() {
  const box = document.getElementById('v1270MiHeroExtra');
  const btn = document.getElementById('v1270MiHeroExtraBtn');
  if (!box) return;
  const open = box.classList.toggle('open');
  if (btn) btn.textContent = open ? '⚙️ Narzędzia ▴' : '⚙️ Narzędzia ▾';
}

function v1270SyncOutdoorUi() {
  document.body.classList.toggle('v1270-outdoor', Boolean(v1270St.outdoor));
  document.querySelectorAll('[data-v1270-outdoor="1"]').forEach(function(b) {
    b.classList.toggle('is-on', Boolean(v1270St.outdoor));
    b.textContent = v1270St.outdoor ? '☀️ Tryb Boisko: WŁ.' : '☀️ Tryb Boisko / Słońce';
  });
}

function v1270ToggleOutdoorMode() {
  v1270St.outdoor = !v1270St.outdoor;
  try { localStorage.setItem('cf_outdoor_v127', v1270St.outdoor ? '1' : '0'); } catch (e) {}
  v1270SyncOutdoorUi();
  if (typeof v1260Haptic === 'function') v1260Haptic(14);
  toast(v1270St.outdoor
    ? '☀️ Tryb Boisko WŁ.: większe kafelki i wyższy kontrast pod słońce/deszcz!'
    : 'Standardowy rozmiar interfejsu przywrócony.');
}

// --- 4. KONTEKSTOWY PRZYCISK FAB+ POD PRAWYM KCIUKIEM (TELEFON) ---
function v1270GetFabActionsForTab(tab) {
  if (tab === 'matchIntel' || tab === 'match') {
    return [
      { ico: '⏱️', lbl: 'Zmień czas gry', fn: function() { v1270OpenMatchTimeModal(); } },
      { ico: '📊', lbl: 'Przerwa 2 min & Raport', fn: function() { switchTab('matchIntel'); if (typeof v1030SetMiMode === 'function') v1030SetMiMode('report'); } },
      { ico: '☀️', lbl: v1270St.outdoor ? 'Wyłącz Tryb Boisko' : 'Tryb Boisko / Słońce', fn: function() { v1270ToggleOutdoorMode(); } },
      { ico: '💾', lbl: 'Zapisz na karty', fn: function() { if (typeof v1030CommitToGafferOSPlayers === 'function') v1030CommitToGafferOSPlayers(); } }
    ];
  }
  if (tab === 'tactics' || tab === 'animStudio') {
    return [
      { ico: '🌐', lbl: 'Mostek ➔ Kamera Arena', fn: function() { if (typeof v1220OpenKameraFromMega === 'function') v1220OpenKameraFromMega(); } },
      { ico: '🎯', lbl: 'Panel SFG (12+)', fn: function() { if (typeof v1210ToggleInlineSfgForCurrentTab === 'function') v1210ToggleInlineSfgForCurrentTab(); } },
      { ico: '📺', lbl: 'Tryb Projektora', fn: function() { if (typeof v1230ToggleProjectorMode === 'function') v1230ToggleProjectorMode(); } }
    ];
  }
  if (tab === 'attendance' || tab === 'training') {
    return [
      { ico: '✅', lbl: 'Obecność 1-Tap', fn: function() { switchTab('attendance'); if (typeof setV54AttViewMode === 'function') setV54AttViewMode('tiles'); } },
      { ico: '🔥', lbl: 'Rozgrzewka RAMP 15\'', fn: function() { if (typeof openV75RampModal === 'function') openV75RampModal(); } },
      { ico: '🎙️', lbl: 'Notatka Głosowa', fn: function() { if (typeof v75QuickVoiceTodo === 'function') v75QuickVoiceTodo(); } }
    ];
  }
  if (tab === 'roster') {
    return [
      { ico: '➕', lbl: 'Dodaj zawodnika', fn: function() { if (typeof openPlayerModal === 'function') openPlayerModal(); } },
      { ico: '🪪', lbl: 'Karta PRO & Mapa', fn: function() { if (typeof v1100OpenCoachFutModal === 'function') v1100OpenCoachFutModal(); } },
      { ico: '⚔️', lbl: 'Porównaj 1v1', fn: function() { if (typeof v1140OpenCompare1v1Modal === 'function') v1140OpenCompare1v1Modal(); } }
    ];
  }
  return [
    { ico: '🏟️', lbl: 'Tryb Na Murawie', fn: function() { if (typeof openV75FieldModeModal === 'function') openV75FieldModeModal(); } },
    { ico: '📡', lbl: 'Mecz LIVE (1-Kciuk)', fn: function() { switchTab('matchIntel'); } },
    { ico: '✅', lbl: 'Obecność 1-Tap', fn: function() { switchTab('attendance'); } },
    { ico: '🎙️', lbl: 'Notatka Głosowa', fn: function() { if (typeof v75QuickVoiceTodo === 'function') v75QuickVoiceTodo(); } }
  ];
}

function v1270ToggleMobFab(forceVal) {
  const wrap = document.getElementById('v1270MobFabWrap');
  if (!wrap) return;
  const menu = wrap.querySelector('.v1270-fab-menu');
  const main = wrap.querySelector('.v1270-fab-main');
  const want = (forceVal !== undefined) ? Boolean(forceVal) : !v1270St.fabOpen;
  v1270St.fabOpen = want;
  if (main) main.classList.toggle('open', want);
  if (menu) {
    if (want) {
      const tab = (typeof activeTabName !== 'undefined' && activeTabName) ? activeTabName : 'start';
      const items = v1270GetFabActionsForTab(tab);
      menu.innerHTML = '';
      items.forEach(function(it) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'v1270-fab-item';
        b.innerHTML = '<span>' + it.ico + '</span><span>' + esc(it.lbl) + '</span>';
        b.onclick = function() {
          v1270ToggleMobFab(false);
          if (typeof v1260Haptic === 'function') v1260Haptic(12);
          it.fn();
        };
        menu.appendChild(b);
      });
    }
    menu.classList.toggle('open', want);
  }
}

function v1270InitMobFab() {
  if (document.getElementById('v1270MobFabWrap')) return;
  const wrap = document.createElement('div');
  wrap.id = 'v1270MobFabWrap';
  wrap.innerHTML =
    '<div class="v1270-fab-menu"></div>' +
    '<button type="button" class="v1270-fab-main" aria-label="Szybkie akcje" onclick="v1270ToggleMobFab()">+</button>';
  document.body.appendChild(wrap);
}

if (typeof switchTab === 'function') {
  const __v1270OrigSwitch = switchTab;
  switchTab = function(tab) {
    __v1270OrigSwitch(tab);
    v1270ToggleMobFab(false);
    v1270SyncMiniClockAndAlerts();
  };
}

setTimeout(function() {
  try {
    v1270SyncOutdoorUi();
    v1270InitMobFab();
    v1270SyncMiniClockAndAlerts();
  } catch (e) {}
}, 960);


// ============================================================================
// COACHFORGE v141.0 — MOBILE FIELD MASTER ENGINE
//   1) Instant Inline Quick Time Selector (#v1280QuickTimeSel) + Sync
//   2) Camera QR / Barcode Scanner (BarcodeDetector + HDWR scanner input)
//      for Player Login & 1-Tap Attendance
//   3) Voice Match Logger 2.0 (Jersey Numbers, Goal + Assist, Live Subs, Clock)
//   4) Fair-Play Live Bench Minute Progress Bars + Recommended Next Sub
//   5) One-Tap Match Scorecard Share (WhatsApp Text + 1080x1080 PNG Graphic)
// ============================================================================

// --- 1. INSTANT INLINE QUICK TIME SELECTOR ---
function v1280SyncQuickTimeSel() {
  const sel = document.getElementById('v1280QuickTimeSel');
  if (!sel || typeof v1030GetOrCreateSession !== 'function' || typeof v1270GetSessionTimeMeta !== 'function') return;
  const s = v1030GetOrCreateSession();
  const meta = v1270GetSessionTimeMeta(s);
  const key = meta.halvesCount + 'x' + meta.halfLenMin;
  let found = false;
  Array.from(sel.options).forEach(function(opt) {
    if (opt.value === key) found = true;
  });
  if (!found && key !== 'custom') {
    const dyn = sel.querySelector('option[data-dyn="1"]') || document.createElement('option');
    dyn.setAttribute('data-dyn', '1');
    dyn.value = key;
    dyn.textContent = '⏱️ ' + meta.halvesCount + '×' + meta.halfLenMin + "'";
    sel.insertBefore(dyn, sel.lastElementChild);
  }
  sel.value = key;
}

function v1280OnQuickTimeChange(val) {
  if (!val) return;
  if (val === 'custom') {
    v1280SyncQuickTimeSel();
    if (typeof v1270OpenMatchTimeModal === 'function') v1270OpenMatchTimeModal();
    return;
  }
  const m = String(val).match(/^(\d+)x(\d+)$/);
  if (!m || typeof v1030GetOrCreateSession !== 'function') return;
  const h = Math.max(1, Math.min(4, Number(m[1])));
  const mins = Math.max(5, Math.min(60, Number(m[2])));
  const s = v1030GetOrCreateSession();
  s.halvesCount = h;
  s.halfLenMin = mins;
  s.duration = h * mins;
  if ((s.half || 1) > h) s.half = 1;
  if (typeof v1270St !== 'undefined') v1270St.lastAlertedPart = '';
  if (typeof state !== 'undefined' && state.matchday) state.matchday.duration = s.duration;
  if (typeof v1030UpdateScoreStripUi === 'function') v1030UpdateScoreStripUi();
  if (typeof saveToCloud === 'function') saveToCloud(false);
  if (typeof v1260Haptic === 'function') v1260Haptic(12);
  toast('⏱️ Czas gry zmieniony na ' + h + '×' + mins + ' min (' + s.duration + ' min)!');
}

if (typeof v1270SyncMiniClockAndAlerts === 'function') {
  const __v1280OrigSyncMini = v1270SyncMiniClockAndAlerts;
  v1270SyncMiniClockAndAlerts = function() {
    __v1280OrigSyncMini();
    v1280SyncQuickTimeSel();
  };
}

// --- 2. CAMERA QR / BARCODE SCANNER (LOGIN & ATTENDANCE) ---
const v1280QrSt = {
  mode: 'attendance', // 'login' | 'attendance'
  stream: null,
  rafId: 0,
  detector: null,
  lastCode: '',
  lastTs: 0,
  scannedSet: new Set()
};

function v1280ExtractCodeFromQr(raw) {
  const txt = String(raw || '').trim();
  if (!txt) return '';
  try {
    if (/^https?:\/\//i.test(txt)) {
      const u = new URL(txt);
      const qk = u.searchParams.get('kod') || u.searchParams.get('code') || u.searchParams.get('k');
      if (qk) return qk.trim().toUpperCase();
    }
  } catch (e) {}
  const m = txt.match(/(?:kod|code)=([A-Za-z0-9_-]+)/i);
  if (m && m[1]) return m[1].trim().toUpperCase();
  return txt.toUpperCase();
}

function v1280BeepOk() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = 920;
    g.gain.setValueAtTime(0.14, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
}

function v1280HandleScannedCode(raw) {
  const code = v1280ExtractCodeFromQr(raw);
  if (!code) return;
  const now = Date.now();
  if (code === v1280QrSt.lastCode && (now - v1280QrSt.lastTs) < 1800) return;
  v1280QrSt.lastCode = code;
  v1280QrSt.lastTs = now;

  const log = document.getElementById('v1280QrStatusLog');
  if (v1280QrSt.mode === 'login') {
    v1280BeepOk();
    if (typeof v1260Haptic === 'function') v1260Haptic(22);
    const inp = document.getElementById('gatePlayerCode');
    if (inp) inp.value = code;
    v1280CloseQrScanner();
    toast('✅ Zeskanowano kod: ' + code);
    if (typeof submitGatePlayerLogin === 'function') setTimeout(submitGatePlayerLogin, 180);
    return;
  }

  // Tryb Obecności (Frekwencja): znajdź zawodnika po kodzie dostępu, ID lub nazwisku!
  const pls = (typeof state !== 'undefined' && Array.isArray(state.players)) ? state.players : [];
  const norm = function(v) { return String(v || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase(); };
  const target = norm(code);
  const pl = pls.find(function(p) {
    if (!p) return false;
    return norm(p.accessCode) === target || norm(p.id) === target || norm(p.name) === target;
  });

  if (!pl) {
    if (log) log.innerHTML = '<span style="color:#fb7185;font-weight:800;">⚠️ Nie rozpoznano kodu: ' + esc(code) + '</span>';
    if (typeof v1260Haptic === 'function') v1260Haptic([30, 30, 30]);
    return;
  }

  if (typeof draftAttRecords !== 'undefined') {
    draftAttRecords[pl.id] = 'O';
    if (typeof drawAttendanceRollDom === 'function') {
      const dtEl = document.getElementById('attDate');
      drawAttendanceRollDom((dtEl && dtEl.value) || getTodayIso());
    }
  }
  v1280QrSt.scannedSet.add(pl.id);
  v1280BeepOk();
  if (typeof v1260Haptic === 'function') v1260Haptic(25);
  const bdg = document.getElementById('v1280QrCountBadge');
  if (bdg) { bdg.style.display = 'inline-flex'; bdg.textContent = '✅ Obecni: ' + v1280QrSt.scannedSet.size; }
  if (log) log.innerHTML = '<strong style="color:#34d399;">✅ OBECNY: ' + esc(pl.name) + '</strong> <small>(' + esc(code) + ')</small>';
  toast('✅ Obecny: ' + pl.name);
}

async function v1280OpenQrScanner(mode) {
  v1280QrSt.mode = mode === 'login' ? 'login' : 'attendance';
  v1280QrSt.lastCode = '';
  v1280QrSt.lastTs = 0;
  v1280QrSt.scannedSet = new Set();

  const title = document.getElementById('v1280QrModalTitle');
  const msg = document.getElementById('v1280QrCamMsg');
  const log = document.getElementById('v1280QrStatusLog');
  const bdg = document.getElementById('v1280QrCountBadge');
  if (title) title.textContent = v1280QrSt.mode === 'login' ? '📷 Skanuj Kod Logowania (QR)' : '📷 Skanuj Obecność z Kart DYMO';
  if (bdg) bdg.style.display = 'none';
  if (log) log.textContent = v1280QrSt.mode === 'login' ? 'Skieruj aparat na swój kod QR od trenera.' : 'Skanuj kolejne karty DYMO zawodników — każdy zostanie oznaczony jako OBECNY.';
  if (msg) { msg.style.display = 'flex'; msg.textContent = 'Uruchamianie aparatu...'; }

  if (typeof openModal === 'function') openModal('v1280QrModal');

  const mInp = document.getElementById('v1280QrManualInp');
  if (mInp) mInp.value = '';

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (msg) msg.textContent = 'Aparat niedostępny w tej przeglądarce — użyj pola poniżej lub czytnika kodów HDWR.';
      if (mInp) mInp.focus();
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    v1280QrSt.stream = stream;
    const vid = document.getElementById('v1280QrVideo');
    if (vid) {
      vid.srcObject = stream;
      await vid.play().catch(function() {});
    }

    if ('BarcodeDetector' in window) {
      try {
        v1280QrSt.detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'code_39', 'ean_13'] });
      } catch (e) {
        v1280QrSt.detector = new window.BarcodeDetector();
      }
      if (msg) msg.style.display = 'none';
      const scanLoop = async function() {
        if (!v1280QrSt.stream) return;
        try {
          if (vid && vid.readyState >= 2 && v1280QrSt.detector) {
            const codes = await v1280QrSt.detector.detect(vid);
            if (codes && codes.length && codes[0].rawValue) {
              v1280HandleScannedCode(codes[0].rawValue);
            }
          }
        } catch (e) {}
        v1280QrSt.rafId = requestAnimationFrame(scanLoop);
      };
      v1280QrSt.rafId = requestAnimationFrame(scanLoop);
    } else {
      if (msg) msg.textContent = 'Aparat aktywny, ale przeglądarka (np. iOS Safari) nie wspiera natywnego BarcodeDetector — wpisz kod lub zeskanuj czytnikiem HDWR poniżej.';
      if (mInp) mInp.focus();
    }
  } catch (err) {
    if (msg) msg.textContent = 'Brak dostępu do aparatu — sprawdź uprawnienia lub użyj pola kodów / czytnika HDWR poniżej.';
    if (mInp) mInp.focus();
  }
}

function v1280CloseQrScanner() {
  if (v1280QrSt.rafId) { cancelAnimationFrame(v1280QrSt.rafId); v1280QrSt.rafId = 0; }
  if (v1280QrSt.stream) {
    v1280QrSt.stream.getTracks().forEach(function(t) { try { t.stop(); } catch (e) {} });
    v1280QrSt.stream = null;
  }
  const vid = document.getElementById('v1280QrVideo');
  if (vid) vid.srcObject = null;
  if (typeof closeModal === 'function') closeModal('v1280QrModal');
}

// --- 3. VOICE MATCH LOGGER 2.0 (NUMERY, GOL + ASYSTA, ZMIANY GŁOSEM, ZEGAR) ---
function v1280FindPlayerInVoiceText(txt, s, skipId) {
  if (!txt || !s) return '';
  const allIds = (s.onPitch || []).map(function(o) { return o.playerId; }).concat(s.bench || []);
  const wordNumMap = {
    'jedynk': 1, 'jeden': 1, 'dwójk': 2, 'dwojk': 2, 'dwa': 2, 'trójk': 3, 'trojk': 3, 'trzy': 3,
    'czwórk': 4, 'czwork': 4, 'cztery': 4, 'piątk': 5, 'piatk': 5, 'pięć': 5, 'szóstk': 6, 'szostk': 6, 'sześć': 6,
    'siódemk': 7, 'siodemk': 7, 'siedem': 7, 'ósemk': 8, 'osemk': 8, 'osiem': 8, 'dziewiątk': 9, 'dziewiatk': 9, 'dziewięć': 9,
    'dziesiątk': 10, 'dziesiatk': 10, 'dziesięć': 10, 'jedenastk': 11, 'jedenaście': 11, 'dwunastk': 12, 'dwanaście': 12
  };
  // 1) Szukaj po nazwisku / imieniu
  for (let i = 0; i < allIds.length; i++) {
    const id = allIds[i];
    if (skipId && id === skipId) continue;
    const p = v1030GetPlayerById(id);
    if (!p || !p.name) continue;
    const parts = p.name.toLowerCase().split(/\s+/);
    if (parts.some(function(w) { return w.length >= 3 && txt.indexOf(w) >= 0; })) return id;
  }
  // 2) Szukaj po numerze pozycji / koszulki (cyfra lub słowo!)
  let foundNum = 0;
  const numM = txt.match(/(?:numer\s*|nr\s*|#|\b)(\d{1,2})\b/);
  if (numM) foundNum = Number(numM[1]);
  if (!foundNum) {
    Object.keys(wordNumMap).forEach(function(wk) {
      if (!foundNum && txt.indexOf(wk) >= 0) foundNum = wordNumMap[wk];
    });
  }
  if (foundNum > 0) {
    const onP = (s.onPitch || []).find(function(o) { return Number(o.posNum) === foundNum && o.playerId !== skipId; });
    if (onP) return onP.playerId;
    const byJersey = allIds.find(function(id) {
      if (id === skipId) return false;
      const p = v1030GetPlayerById(id);
      return p && (Number(p.number) === foundNum || Number(p.mainPos) === foundNum);
    });
    if (byJersey) return byJersey;
  }
  return '';
}

v1030StartVoiceLog = function() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return toast('⚠️ Przeglądarka nie obsługuje rozpoznawania mowy (użyj Chrome/Edge).');
  const rec = new SR();
  rec.lang = 'pl-PL';
  rec.interimResults = false;
  const btn = document.getElementById('miVoiceBtn');
  if (btn) btn.textContent = '🔴 Słucham...';

  rec.onresult = function(ev) {
    const txt = String(ev.results[0][0].transcript || '').toLowerCase();
    const s = v1030GetOrCreateSession();

    // Komendy zegara!
    if (txt.indexOf('start zegar') >= 0 || txt === 'start') {
      if (!v1030MiSt.timerRunning) v1030ToggleTimer();
      toast('🎙️ ▶️ Zegar uruchomiony!');
      return;
    }
    if (txt.indexOf('pauza') >= 0 || txt.indexOf('stop zegar') >= 0) {
      if (v1030MiSt.timerRunning) v1030ToggleTimer();
      toast('🎙️ ⏸️ Zegar zatrzymany!');
      return;
    }
    if (txt.indexOf('zmień połow') >= 0 || txt.indexOf('koniec połow') >= 0 || txt.indexOf('druga połow') >= 0) {
      v1030ToggleHalf();
      return;
    }

    // Komenda ZMIANY: "zmiana [wchodzący] za [schodzący]"
    if (txt.indexOf('zmian') >= 0 && txt.indexOf(' za ') >= 0) {
      const segs = txt.split(' za ');
      const inPid = v1280FindPlayerInVoiceText(segs[0], s, '');
      const outPid = v1280FindPlayerInVoiceText(segs[1], s, inPid);
      if (inPid && outPid) {
        const outSlot = (s.onPitch || []).find(function(o) { return o.playerId === outPid; });
        if (outSlot) {
          v1030MiSt.pendingSubInId = inPid;
          v1030TapPitchPlayer(null, outPid);
          toast('🎙️ 🔄 Zmiana: ' + (v1030GetPlayerById(inPid) ? v1030GetPlayerById(inPid).name : '') + ' za ' + (v1030GetPlayerById(outPid) ? v1030GetPlayerById(outPid).name : ''));
          return;
        }
      }
    }

    // Komenda GOL + ASYSTA: "gol [strzelec] asysta [asystujący]"
    const team = (txt.indexOf('rywal') >= 0 || txt.indexOf('przeciwnik') >= 0) ? 'them' : 'us';
    const mZone = txt.match(/(?:strefa\s*|s)(\d{1,2})/);
    const zCode = (mZone && Number(mZone[1]) >= 1 && Number(mZone[1]) <= 12) ? ('S' + Number(mZone[1])) : '';
    const txtNoZone = txt.replace(/(?:strefa\s*|s)\d{1,2}/g, '');

    if ((txtNoZone.indexOf('gol') >= 0 || txtNoZone.indexOf('bramk') >= 0) && txtNoZone.indexOf('asyst') >= 0) {
      const parts = txtNoZone.split('asyst');
      const scorerPid = v1280FindPlayerInVoiceText(parts[0], s, '') || v1030MiSt.selectedPlayerId;
      const assistPid = v1280FindPlayerInVoiceText(parts[1], s, scorerPid);
      v1030QuickLogAction(team, 'goal', scorerPid, zCode);
      if (assistPid && team === 'us') {
        setTimeout(function() { v1030QuickLogAction('us', 'assist1', assistPid, zCode); }, 120);
      }
      toast('🎙️ ⚽ GOL + ASYSTA zapisane („' + txt + '”)!');
      return;
    }

    const matchedPid = v1280FindPlayerInVoiceText(txtNoZone, s, '') || v1030MiSt.selectedPlayerId;
    let type = 'recovery';
    if (txtNoZone.indexOf('gol') >= 0 || txtNoZone.indexOf('bramk') >= 0) type = 'goal';
    else if (txtNoZone.indexOf('asyst') >= 0) type = 'assist1';
    else if (txtNoZone.indexOf('nieceln') >= 0) type = 'shot_off';
    else if (txtNoZone.indexOf('strza') >= 0) type = 'shot_on';
    else if (txtNoZone.indexOf('zdobyw') >= 0 || txtNoZone.indexOf('prostopad') >= 0) type = 'pass_prog';
    else if (txtNoZone.indexOf('przerzut') >= 0 || txtNoZone.indexOf('zmiana stron') >= 0) type = 'switch';
    else if (txtNoZone.indexOf('strat') >= 0) type = 'loss';
    else if (txtNoZone.indexOf('odbi') >= 0 || txtNoZone.indexOf('press') >= 0) type = 'recovery';
    else if (txtNoZone.indexOf('faul') >= 0) type = 'foul';
    else if (txtNoZone.indexOf('rożn') >= 0 || txtNoZone.indexOf('rozn') >= 0) type = 'corner';
    else if (txtNoZone.indexOf('spalon') >= 0) type = 'offside';
    else if (txtNoZone.indexOf('jeden na jeden') >= 0 || txtNoZone.indexOf('1 na 1') >= 0 || txtNoZone.indexOf('drybl') >= 0) type = 'duel_won';

    v1030QuickLogAction(team, type, matchedPid, zCode);
    toast('🎙️ Zapisano: „' + txt + '”');
  };
  rec.onerror = function() { toast('⚠️ Nie rozpoznałem komendy — spróbuj jeszcze raz.'); };
  rec.onend = function() { if (btn) btn.textContent = '🎙️ Dyktuj'; };
  rec.start();
};

// --- 4. FAIR-PLAY BENCH PROGRESS BARS & NEXT-SUB HIGHLIGHT ---
if (typeof v1030RenderLivePitch === 'function') {
  const __v1280OrigRenderPitch = v1030RenderLivePitch;
  v1030RenderLivePitch = function() {
    __v1280OrigRenderPitch();
    const benchBox = document.getElementById('miBenchStrip');
    if (!benchBox || typeof v1030GetOrCreateSession !== 'function') return;
    const s = v1030GetOrCreateSession();
    const benchIds = Array.isArray(s.bench) ? s.bench : [];
    if (!benchIds.length) return;
    const targetMin = Math.max(10, Math.round((s.duration || 70) * 0.5));
    let minSec = 999999, nextId = '';
    benchIds.forEach(function(pid) {
      const sec = (s.playerTime[pid] && s.playerTime[pid].totalSec) || 0;
      if (sec < minSec) { minSec = sec; nextId = pid; }
    });
    const chips = benchBox.children;
    benchIds.forEach(function(pid, idx) {
      const el = chips[idx];
      if (!el || el.querySelector('.v1280-bench-bar')) return;
      const mins = Math.round(((s.playerTime[pid] && s.playerTime[pid].totalSec) || 0) / 60);
      const pct = Math.min(100, Math.round((mins / targetMin) * 100));
      const bar = document.createElement('span');
      bar.className = 'v1280-bench-bar';
      bar.innerHTML = '<i style="width:' + pct + '%;"></i>';
      el.appendChild(bar);
      if (pid === nextId && (s.tSec || 0) >= 300) {
        el.classList.add('v1280-bench-next');
        el.title = '⚡ Sugerowana następna zmiana Fair-Play (' + mins + '\' / cel ' + targetMin + '\')';
      }
    });
  };
}

// --- 5. ONE-TAP MATCH SCORECARD SHARE (WHATSAPP + 1080x1080 BROADCAST PNG) ---
function v1280CopyMatchWhatsappSummary() {
  if (typeof v1030GetOrCreateSession !== 'function') return;
  const s = v1030GetOrCreateSession();
  const us = v1030ComputeTeamAnalytics(s, 'us', 'ALL');
  const th = v1030ComputeTeamAnalytics(s, 'them', 'ALL');
  const hTot = (s.poss.h1.us + s.poss.h2.us) + (s.poss.h1.them + s.poss.h2.them);
  const possUs = hTot > 0 ? Math.round(((s.poss.h1.us + s.poss.h2.us) / hTot) * 100) : 50;
  const scorers = (s.events || []).filter(function(e) { return e && e.team === 'us' && e.type === 'goal'; })
    .map(function(e) { return (e.playerName || 'Zawodnik') + ' (' + e.min + "')"; });
  const meta = (typeof v1270GetSessionTimeMeta === 'function') ? v1270GetSessionTimeMeta(s) : { halvesCount: 2, halfLenMin: 35 };

  const txt =
    '⚽ ' + (s.title || 'Mecz') + ' (' + (s.date || getTodayIso()) + ')\n' +
    '🏆 WYNIK: ' + us.goals + ' : ' + th.goals + '  (' + meta.halvesCount + '×' + meta.halfLenMin + ' min)\n' +
    (scorers.length ? ('🥅 Bramki: ' + scorers.join(', ') + '\n') : '') +
    '📊 xG: ' + us.xg.toFixed(2) + ' : ' + th.xg.toFixed(2) + ' | Posiadanie: ' + possUs + '% : ' + (100 - possUs) + '%\n' +
    '🎯 Strzały celne: ' + us.shotOn + ' : ' + th.shotOn + ' | Field Tilt: ' + us.tilt + '%\n' +
    '— Wygenerowano w CoachForge PRO';

  if (navigator.share && window.innerWidth <= 900) {
    navigator.share({ title: s.title || 'Wynik meczu', text: txt }).catch(function() {
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      toast('📲 Skopiowano relację meczu (WhatsApp)!');
    });
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function() { toast('📲 Skopiowano relację meczu na WhatsApp!'); });
  } else {
    prompt('Skopiuj relację:', txt);
  }
}

function v1280ExportScorecardPng() {
  if (typeof v1030GetOrCreateSession !== 'function') return;
  const s = v1030GetOrCreateSession();
  const us = v1030ComputeTeamAnalytics(s, 'us', 'ALL');
  const th = v1030ComputeTeamAnalytics(s, 'them', 'ALL');
  const hTot = (s.poss.h1.us + s.poss.h2.us) + (s.poss.h1.them + s.poss.h2.them);
  const possUs = hTot > 0 ? Math.round(((s.poss.h1.us + s.poss.h2.us) / hTot) * 100) : 50;
  const scorers = (s.events || []).filter(function(e) { return e && e.team === 'us' && e.type === 'goal'; })
    .map(function(e) { return (e.playerName || 'Gracz') + ' ' + e.min + "'"; }).slice(0, 6);
  const meta = (typeof v1270GetSessionTimeMeta === 'function') ? v1270GetSessionTimeMeta(s) : { halvesCount: 2, halfLenMin: 35 };

  const cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1080;
  const ctx = cv.getContext('2d');

  // Dark stadium gradient background
  const bg = ctx.createLinearGradient(0, 0, 1080, 1080);
  bg.addColorStop(0, '#030712'); bg.addColorStop(0.5, '#0f172a'); bg.addColorStop(1, '#06202a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1080);

  // Accent glow bars
  ctx.fillStyle = '#f97316'; ctx.fillRect(0, 0, 1080, 14);
  ctx.fillStyle = '#10b981'; ctx.fillRect(0, 1066, 1080, 14);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#38bdf8'; ctx.font = '900 28px Arial, sans-serif';
  ctx.fillText('COACHFORGE • RAPORT WYNIKU MECZU', 540, 108);
  ctx.fillStyle = '#f8fafc'; ctx.font = '900 44px Arial, sans-serif';
  ctx.fillText(String(s.title || 'Mecz').slice(0, 34), 540, 174);
  ctx.fillStyle = '#94a3b8'; ctx.font = '700 26px Arial, sans-serif';
  ctx.fillText((s.date || getTodayIso()) + '  •  Format ' + meta.halvesCount + '×' + meta.halfLenMin + ' min', 540, 222);

  // Big Score Box
  ctx.fillStyle = 'rgba(30,41,59,0.88)';
  ctx.strokeStyle = 'rgba(56,189,248,0.65)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(120, 270, 840, 240, 32); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#10b981'; ctx.font = '900 156px Arial, sans-serif';
  ctx.fillText(String(us.goals), 360, 442);
  ctx.fillStyle = '#94a3b8'; ctx.font = '900 118px Arial, sans-serif';
  ctx.fillText(':', 540, 428);
  ctx.fillStyle = '#f43f5e'; ctx.font = '900 156px Arial, sans-serif';
  ctx.fillText(String(th.goals), 720, 442);

  // Scorers strip
  ctx.fillStyle = '#fde68a'; ctx.font = '800 28px Arial, sans-serif';
  ctx.fillText(scorers.length ? ('⚽ ' + scorers.join('  •  ')) : '⚽ Czysta walka na boisku!', 540, 578);

  // 3 KPI tiles
  const kpis = [
    ['xG', us.xg.toFixed(2) + ' : ' + th.xg.toFixed(2), '#38bdf8'],
    ['POSIADANIE', possUs + '% : ' + (100 - possUs) + '%', '#10b981'],
    ['FIELD TILT', us.tilt + '%', '#f97316']
  ];
  kpis.forEach(function(kp, idx) {
    const x = 90 + idx * 310;
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, 636, 280, 170, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; ctx.font = '800 22px Arial, sans-serif';
    ctx.fillText(kp[0], x + 140, 690);
    ctx.fillStyle = kp[2]; ctx.font = '900 44px Arial, sans-serif';
    ctx.fillText(kp[1], x + 140, 764);
  });

  // Possession bar
  ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(90, 860, 900, 34, 17); ctx.fill();
  ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.roundRect(90, 860, Math.max(40, Math.round(900 * possUs / 100)), 34, 17); ctx.fill();

  ctx.fillStyle = '#64748b'; ctx.font = '700 22px Arial, sans-serif';
  ctx.fillText('CoachForge v141.0 • Match Intelligence OS', 540, 995);

  cv.toBlob(function(blob) {
    if (!blob) return;
    const fname = 'CoachForge_Wynik_' + getTodayIso() + '.png';
    if (navigator.share && navigator.canShare) {
      const f = new File([blob], fname, { type: 'image/png' });
      if (navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: s.title || 'Wynik meczu' }).catch(function() {});
        return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = fname; a.click();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
    toast('🖼️ Pobrano Kartę Wyniku PNG (1080×1080)!');
  }, 'image/png');
}

// Dopnij skróty v128 do kontekstowego FAB+ na telefonie!
if (typeof v1270GetFabActionsForTab === 'function') {
  const __v1280OrigFabActs = v1270GetFabActionsForTab;
  v1270GetFabActionsForTab = function(tab) {
    const arr = __v1280OrigFabActs(tab) || [];
    if (tab === 'attendance') {
      arr.unshift({ ico: '📷', lbl: 'Skanuj Obecność (QR)', fn: function() { v1280OpenQrScanner('attendance'); } });
    } else if (tab === 'matchIntel' || tab === 'match') {
      arr.push({ ico: '🖼️', lbl: 'Karta Wyniku PNG', fn: function() { v1280ExportScorecardPng(); } });
    }
    return arr;
  };
}

setTimeout(function() {
  try { v1280SyncQuickTimeSel(); } catch (e) {}
}, 1020);


// ============================================================================
// COACHFORGE v141.0 — TURBO MASTER ENGINE
//   - Two-Step Role-First Login Portal
//   - Vertical Scroll Rescue & Mobile Performance Accelerator
//   - Optional Ball-Zone Highlight + Clean Law-11 Offside Line (Zero Blocking!)
//   - Fixed SFG 3-Frame Playback & Direct Transfer to Kamera Arena
//   - Memoized Athlete OS Rendering (Zero Stutter on Phone!)
// ============================================================================

const v1290St = {
  ballZoneOn: false,      // opcjonalne podświetlanie strefy, w której jest piłka (domyślnie WYŁ.)
  offsideOn: true,        // wyraźna linia spalonego zgodnie z Przepisem 11
  showSitRing3D: false,   // wielkie koło i baner PRZEWAGA 4v2 domyślnie ukryte (nie zasłaniają graczy!)
  lastHudTs: 0,
  lastFmTs: 0,
  lastFmRes: null,
  futCache: {}            // { pid: { ts, prof } } — memoizacja profilu w Panelu Zawodnika!
};

// --- 1. DWUETAPOWE LOGOWANIE (NAJPIERW WYBÓR ROLI -> POTEM FORMULARZ) ---
function v1290ChooseLoginRole(role) {
  const isStaff = (role === 'staff');
  const s1 = document.getElementById('v1290LoginStep1');
  const s2 = document.getElementById('v1290LoginStep2');
  const cP = document.getElementById('v1240CardPlayer');
  const cS = document.getElementById('v1240CardStaff');
  if (s1) s1.style.display = 'none';
  if (s2) s2.style.display = 'flex';
  if (cP) cP.style.display = isStaff ? 'none' : 'flex';
  if (cS) cS.style.display = isStaff ? 'flex' : 'none';
  if (typeof v1240SelectLoginCard === 'function') v1240SelectLoginCard(isStaff ? 'staff' : 'player');
  if (typeof v1260Haptic === 'function') v1260Haptic(10);
  setTimeout(function() {
    const inp = document.getElementById(isStaff ? 'gateStaffPass' : 'gatePlayerCode');
    if (inp) { try { inp.focus(); } catch (e) {} }
  }, 80);
}

function v1290BackToRolePicker() {
  const s1 = document.getElementById('v1290LoginStep1');
  const s2 = document.getElementById('v1290LoginStep2');
  if (s2) s2.style.display = 'none';
  if (s1) s1.style.display = 'flex';
  if (typeof v1260Haptic === 'function') v1260Haptic(8);
}

// Zachowaj pełną zgodność z setAuthGateMode (np. gdy link ?kod=... wchodzi bezpośrednio w zawodnika!)
if (typeof setAuthGateMode === 'function') {
  const __v1290OrigAuthMode = setAuthGateMode;
  setAuthGateMode = function(tab) {
    __v1290OrigAuthMode(tab);
    const hasCodeInUrl = /[?&](?:kod|code)=/i.test(window.location.search || '');
    if (hasCodeInUrl) v1290ChooseLoginRole('player');
  };
}

// --- 2. NAPRAWA SCROLLA NA KOMPUTERZE I TELEFONIE (ZERO ZABLOKOWANEGO OVERFLOW!) ---
function v1290EnsureScrollUnlocked() {
  if (document.body.classList.contains('v1110-mob-sb-open') && window.innerWidth >= 1024) {
    document.body.classList.remove('v1110-mob-sb-open');
  }
  const apActive = (typeof activeTabName !== 'undefined' && activeTabName === 'aeroplan');
  if (!apActive && document.body.classList.contains('ap-docked-mode')) {
    document.body.classList.remove('ap-docked-mode');
  }
  document.documentElement.style.overflowY = 'auto';
  if (!document.body.classList.contains('v1110-mob-sb-open') && !apActive) {
    document.body.style.overflowY = 'visible';
  }
}
window.addEventListener('resize', v1290EnsureScrollUnlocked);
if (typeof switchTab === 'function') {
  const __v1290OrigSw = switchTab;
  switchTab = function(tab) {
    if (document.body.classList.contains('v1110-mob-sb-open') && typeof v1110ToggleMobileSidebar === 'function') {
      v1110ToggleMobileSidebar(false);
    }
    __v1290OrigSw(tab);
    v1290EnsureScrollUnlocked();
  };
}

// Wyłącz domyślnie ciężki radar FreeMan 60fps w WebGL (użytkownik może włączyć go 1 klikiem na tablicy!)
if (typeof v1240FreeManSt !== 'undefined') {
  v1240FreeManSt.enabled = false;
}

// --- 3. OPCJONALNA „STREFA PIŁKI” (S1-S12 + KORYTARZ + TERCJA) + LINIA SPALONEGO (PRZEPIS 11) ---
function v1290DescribeBallZone(ball) {
  const bx = Math.max(0, Math.min(100, Number((ball && ball.x) || 50)));
  const by = Math.max(0, Math.min(100, Number((ball && ball.y) || 50)));

  // 12 stref (3 kolumny x 4 rzędy, S1-S3 własna tercja ... S10-S12 pole karne rywala)
  const col = bx < 33.33 ? 0 : (bx < 66.67 ? 1 : 2);
  const rowFromBottom = by >= 75 ? 0 : (by >= 50 ? 1 : (by >= 25 ? 2 : 3));
  const sNum = rowFromBottom * 3 + col + 1;
  const x1 = col * 33.33, w = 33.34;
  const y1 = (3 - rowFromBottom) * 25, h = 25;

  const corridor = bx < 18 ? 'Skrzydło L' : (bx < 36 ? 'Półprzestrzeń L' : (bx <= 64 ? 'Środek' : (bx <= 82 ? 'Półprzestrzeń P' : 'Skrzydło P')));
  const third = by < 34 ? 'Tercja Ataku' : (by < 66 ? 'Tercja Środkowa' : 'Tercja Obronna');
  const isZ14 = (bx >= 33 && bx <= 67 && by >= 16 && by <= 34);
  const label = 'S' + sNum + (isZ14 ? ' ⭐ Strefa 14' : '') + ' • ' + corridor + ' • ' + third;

  return { sNum: sNum, x: x1, y: y1, w: w, h: h, corridor: corridor, third: third, isZ14: isZ14, label: label };
}

function v1290ComputeLaw11Offside(players, ball) {
  if (!Array.isArray(players) || !players.length) return null;
  const bY = Number((ball && ball.y) || 50);
  const defs = players.filter(function(p) { return p && (p.team === 'def' || p.team === 'D'); })
    .map(function(p) { return Number(p.y); }).sort(function(a, b) { return a - b; });
  if (defs.length < 2) return null;
  // Przepis 11: przedostatni obrońca (defs[1] bo bramkarz rywala jest najbliżej y=0), nie niżej niż piłka ani linia środkowa (y=50)
  const secondLastDefY = defs[1];
  const offY = Math.min(50, secondLastDefY, bY);
  const offsidePlayers = players.filter(function(p) {
    return p && (p.team === 'atk' || p.team === 'A') && !p.gk && String(p.num) !== '1' && Number(p.y) < (offY - 0.6);
  });
  return { offY: offY, offsidePlayers: offsidePlayers };
}

function v1290SyncZoneButtonsUi() {
  document.querySelectorAll('[data-v1290-bz="1"]').forEach(function(b) {
    b.className = 'btn btn-sm ' + (v1290St.ballZoneOn ? 'btn-green' : '');
    b.textContent = v1290St.ballZoneOn ? '📍 Strefa Piłki: WŁ.' : '📍 Strefa Piłki';
  });
  document.querySelectorAll('[data-v1290-off="1"]').forEach(function(b) {
    b.className = 'btn btn-sm ' + (v1290St.offsideOn ? 'btn-rose' : '');
    b.textContent = v1290St.offsideOn ? '🚩 Spalony: WŁ.' : '🚩 Linia Spalonego';
  });
  const pill = document.getElementById('v1290BallZonePill');
  if (pill) pill.classList.toggle('open', v1290St.ballZoneOn);
}

function v1290ToggleBallZone() {
  v1290St.ballZoneOn = !v1290St.ballZoneOn;
  v1290SyncZoneButtonsUi();
  if (typeof v900RenderAtcKingCanvas === 'function' && typeof v900St !== 'undefined' && v900St.atcKingEnabled) v900RenderAtcKingCanvas();
  if (typeof v853DrawCoachCanvas === 'function') v853DrawCoachCanvas();
  toast(v1290St.ballZoneOn ? '📍 Podświetlanie aktywnej Strefy Piłki WŁ. (bez zasłaniania graczy!)' : '📍 Strefa Piłki WYŁ.');
}

function v1290ToggleOffsideLine() {
  v1290St.offsideOn = !v1290St.offsideOn;
  if (typeof v990St !== 'undefined' && v990St.manualZones) v990St.manualZones.offside = v1290St.offsideOn;
  v1290SyncZoneButtonsUi();
  if (typeof v900RenderAtcKingCanvas === 'function' && typeof v900St !== 'undefined' && v900St.atcKingEnabled) v900RenderAtcKingCanvas();
  if (typeof v853DrawCoachCanvas === 'function') v853DrawCoachCanvas();
  toast(v1290St.offsideOn ? '🚩 Linia Spalonego (Przepis 11) WŁ.!' : '🚩 Linia Spalonego WYŁ.');
}

// Rysuj opcjonalną Strefę Piłki + Linię Spalonego na Canvasie Studio Taktycznego (2.5D/Arena King)!
if (typeof v900RenderAtcKingCanvas === 'function') {
  const __v1290OrigAtcKing = v900RenderAtcKingCanvas;
  v900RenderAtcKingCanvas = function(tc) {
    __v1290OrigAtcKing(tc);
    if (tc || typeof atcSt === 'undefined' || !atcSt) return;
    const cv = document.getElementById('v900AtcKingCanvas');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height, k = W / 800;
    const cam = (typeof v900St !== 'undefined' && v900St.atcKingCam) || '2.5d';
    const ball = atcSt.ball || { x: 50, y: 50 };

    // A) Opcjonalna delikatna Strefa Piłki (zero zasłaniania!)
    if (v1290St.ballZoneOn) {
      const bz = v1290DescribeBallZone(ball);
      const tl = v853Project(bz.x, bz.y, W, H, cam);
      const tr = v853Project(bz.x + bz.w, bz.y, W, H, cam);
      const br = v853Project(bz.x + bz.w, bz.y + bz.h, W, H, cam);
      const bl = v853Project(bz.x, bz.y + bz.h, W, H, cam);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(tl.sx, tl.sy); ctx.lineTo(tr.sx, tr.sy); ctx.lineTo(br.sx, br.sy); ctx.lineTo(bl.sx, bl.sy); ctx.closePath();
      ctx.fillStyle = bz.isZ14 ? 'rgba(250, 204, 21, 0.14)' : 'rgba(16, 185, 129, 0.13)';
      ctx.fill();
      ctx.strokeStyle = bz.isZ14 ? 'rgba(250, 204, 21, 0.85)' : 'rgba(52, 211, 153, 0.85)';
      ctx.lineWidth = 2.0 * k;
      ctx.setLineDash([6 * k, 4 * k]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      const pill = document.getElementById('v1290BallZonePill');
      if (pill) {
        pill.classList.add('open');
        pill.innerHTML = '<span>📍 <strong>Strefa Piłki:</strong> ' + esc(bz.label) + '</span>';
      }
    }

    // B) Czysta Linia Spalonego (Przepis 11) + flaga przy spalonym zawodniku
    if (v1290St.offsideOn) {
      const off = v1290ComputeLaw11Offside(atcSt.players, ball);
      if (off) {
        const lPt = v853Project(2, off.offY, W, H, cam), rPt = v853Project(98, off.offY, W, H, cam);
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.88)';
        ctx.lineWidth = 2.0 * k;
        ctx.setLineDash([7 * k, 5 * k]);
        ctx.beginPath(); ctx.moveTo(lPt.sx, lPt.sy); ctx.lineTo(rPt.sx, rPt.sy); ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '900 ' + Math.round(9 * k) + 'px Inter, Arial, sans-serif';
        ctx.fillStyle = '#fca5a5';
        ctx.textAlign = 'left';
        ctx.fillText('🚩 SPALONY', lPt.sx + 6 * k, lPt.sy - 6 * k);
        off.offsidePlayers.forEach(function(op) {
          const pPt = v853Project(op.x, op.y, W, H, cam);
          ctx.fillStyle = '#ef4444';
          ctx.beginPath(); ctx.arc(pPt.sx + 10 * k, pPt.sy - 16 * k, 6 * k, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('!', pPt.sx + 10 * k, pPt.sy - 15.5 * k);
        });
        ctx.restore();
      }
    }
  };
}

// --- 4. NAPRAWA SFG (WSZYSTKIE 3 KLATKI NA TABLICĘ + NATYCHMIASTOWY PEWNY TRANSFER DO KAMERY!) ---
if (typeof v1080SelectInlineSfg === 'function') {
  v1080SelectInlineSfg = function(ctx, key) {
    v1080InlineSfgSt.activeKey[ctx] = key;
    v1080InlineSfgSt.tacticsPhasePct = 0;
    v1060SfgSt.activeKey = key;
    const seq = (typeof V1060_SFG_PLAYBOOK !== 'undefined') ? V1060_SFG_PLAYBOOK[key] : null;
    if (ctx === 'tactics' && seq && typeof v1240LoadStudioSeqIntoPlanAndPlay === 'function') {
      // Załaduj PEŁNE 3 klatki SFG do atcSt.frames (bez auto-play żeby suwak też działał, ale z przyciskiem Play!)
      v1240LoadStudioSeqIntoPlanAndPlay(seq, false);
      if (typeof atcSt !== 'undefined') atcSt.activeSfgKey = key;
    } else if (ctx === 'tactics') {
      v1080ScrubTacticsSfg(0);
    } else if (ctx === 'anim') {
      v1080LoadSfgIntoAnimStudio(key);
    }
    v1080RenderInlineSfg(ctx);
  };
}

// Pewny, natychmiastowy transfer SFG do Kamery Areny (ZERO wyścigu setTimeout!)
function v1290OpenSfgDirectlyInArena(key) {
  const k = key || (typeof v1060SfgSt !== 'undefined' && v1060SfgSt.activeKey) || 'sfg_corner_in';
  const seq = (typeof V1060_SFG_PLAYBOOK !== 'undefined') ? V1060_SFG_PLAYBOOK[k] : null;
  if (!seq) return toast('⚠️ Nie znaleziono wariantu SFG: ' + k);
  if (typeof v910OpenOrbit3D === 'function') {
    v910OpenOrbit3D('principle');
  }
  if (typeof v1060PlaySfg3D === 'function') {
    v1060PlaySfg3D(k);
  }
  if (typeof v1060ToggleSfgDrawer === 'function') {
    v1060ToggleSfgDrawer(false);
  }
  if (typeof v1230SyncAllPlayButtons === 'function') v1230SyncAllPlayButtons();
  if (typeof v1210UpdateSituationPanel === 'function') v1210UpdateSituationPanel(true);
}

v1080OpenActiveSfgIn3D = function(ctx) {
  const key = (typeof v1080InlineSfgSt !== 'undefined' && v1080InlineSfgSt.activeKey && v1080InlineSfgSt.activeKey[ctx]) || (typeof v1060SfgSt !== 'undefined' && v1060SfgSt.activeKey) || 'sfg_corner_in';
  v1290OpenSfgDirectlyInArena(key);
};

v1070OpenSfgHubFromAnyTab = function(preKey) {
  const k = preKey || (typeof v1060SfgSt !== 'undefined' && v1060SfgSt.activeKey) || 'sfg_corner_in';
  v1290OpenSfgDirectlyInArena(k);
  if (typeof v1060ToggleSfgDrawer === 'function') {
    setTimeout(function() { v1060ToggleSfgDrawer(true); }, 60);
  }
};

// Jeśli w Studio Taktycznym był załadowany wariant SFG -> Mostek przenosi go natychmiast do Kamery!
if (typeof v1220OpenKameraFromMega === 'function') {
  const __v1290OrigOpenKam = v1220OpenKameraFromMega;
  v1220OpenKameraFromMega = function(srcHint) {
    if (srcHint === 'tactics' && typeof atcSt !== 'undefined' && atcSt && atcSt.activeSfgKey && typeof V1060_SFG_PLAYBOOK !== 'undefined' && V1060_SFG_PLAYBOOK[atcSt.activeSfgKey]) {
      v1290OpenSfgDirectlyInArena(atcSt.activeSfgKey);
      return;
    }
    __v1290OrigOpenKam(srcHint);
  };
}

// --- 5. TURBO-OPTYMALIZACJA KAMERY ARENY (1 RENDER/KLATKĘ + CZYSTA STREFA PIŁKI + LINIA SPALONEGO) ---
if (typeof v1210UpdateSituationPanel === 'function') {
  const __v1290OrigUpdSit = v1210UpdateSituationPanel;
  v1210UpdateSituationPanel = function(force) {
    const now = performance.now();
    if (!force && (now - v1290St.lastHudTs) < 180) return; // max ~5.5 Hz zamiast 60 Hz!
    v1290St.lastHudTs = now;
    __v1290OrigUpdSit(force);
  };
}

// Jednolita warstwa nakładek 3D (ukrywa zasłaniający baner PRZEWAGA 4v2 + rysuje opcjonalną Strefę Piłki + Linię Spalonego)
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1290OrigWebGLFinal = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    const THREE = window.THREE;
    const hasRenderer = Boolean(THREE && v920St && v920St.renderer && v920St.scene && v920St.camera);
    const realRender = hasRenderer ? (v920St.renderer.__v1010RealRender || v920St.renderer.render.bind(v920St.renderer)) : null;
    if (hasRenderer) {
      v920St.renderer.__v1010RealRender = realRender;
      // Zablokuj pośrednie podwójne rendery z v1230/v1240 — wyrenderuj scenę DOKŁADNIE RAZ na końcu!
      v920St.renderer.render = function() {};
    }
    try {
      __v1290OrigWebGLFinal();
      if (hasRenderer) {
        // 1) Nigdy nie zasłaniaj piłkarzy wielkim czarnym banerem "PRZEWAGA 4v2" ani 27-metrowym kołem!
        if (!v1290St.showSitRing3D) {
          if (v920St.sitZoneSprite) v920St.sitZoneSprite.visible = false;
          if (v920St.sitZoneRing) v920St.sitZoneRing.visible = false;
          if (v920St.sitZoneFill) v920St.sitZoneFill.visible = false;
        }

        const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;

        // 2) Opcjonalne podświetlenie TYLKO Strefy Piłki na murawie 3D (bez zasłaniania!)
        if (v1290St.ballZoneOn && sc && sc.ball) {
          const bz = v1290DescribeBallZone(sc.ball);
          if (!v920St.v1290BallZoneMesh) {
            const grp = new THREE.Group();
            const fill = new THREE.Mesh(
              new THREE.PlaneGeometry(1, 1),
              new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })
            );
            fill.rotation.x = -Math.PI / 2; fill.position.y = 0.06;
            const edges = new THREE.LineSegments(
              new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 1)),
              new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.88 })
            );
            edges.rotation.x = -Math.PI / 2; edges.position.y = 0.075;
            grp.add(fill); grp.add(edges);
            grp.userData = { fill: fill, edges: edges };
            v920St.scene.add(grp);
            v920St.v1290BallZoneMesh = grp;
          }
          const g = v920St.v1290BallZoneMesh;
          const ww = bz.w * 0.68, dd = bz.h * 1.05;
          const cx = ((bz.x + bz.w * 0.5) - 50) * 0.68;
          const cz = ((bz.y + bz.h * 0.5) - 50) * 1.05;
          g.visible = true;
          g.position.set(cx, 0, cz);
          g.scale.set(ww, 1, dd);
          const col = bz.isZ14 ? 0xfacc15 : 0x10b981;
          g.userData.fill.material.color.setHex(col);
          g.userData.edges.material.color.setHex(col);
          const bdg = document.getElementById('v950SituationBadge');
          if (bdg) bdg.textContent = '📍 ' + bz.label;
        } else if (v920St.v1290BallZoneMesh) {
          v920St.v1290BallZoneMesh.visible = false;
        }

        // 3) Czysta Linia Spalonego 3D (Przepis 11)
        if (v1290St.offsideOn && sc && Array.isArray(sc.players) && (!v950BioSt || !v950BioSt.mode)) {
          const off = v1290ComputeLaw11Offside(sc.players, sc.ball);
          if (off) {
            if (!v920St.v1290OffsideLine) {
              const ln = new THREE.Mesh(
                new THREE.PlaneGeometry(68, 0.22),
                new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false })
              );
              ln.rotation.x = -Math.PI / 2;
              v920St.scene.add(ln);
              v920St.v1290OffsideLine = ln;
            }
            v920St.v1290OffsideLine.visible = true;
            v920St.v1290OffsideLine.position.set(0, 0.088, (off.offY - 50) * 1.05);
          } else if (v920St.v1290OffsideLine) {
            v920St.v1290OffsideLine.visible = false;
          }
        } else if (v920St.v1290OffsideLine) {
          v920St.v1290OffsideLine.visible = false;
        }
      }
    } finally {
      if (hasRenderer && realRender) {
        v920St.renderer.render = realRender;
        realRender(v920St.scene, v920St.camera);
      }
    }
  };
}

// --- 6. TURBO-OPTYMALIZACJA PANELU ZAWODNIKA (KONIEC PRZERYWANIA I ZACINANIA!) ---
if (typeof v1100GatherFullProfileByPid === 'function') {
  const __v1290OrigGatherProf = v1100GatherFullProfileByPid;
  v1100GatherFullProfileByPid = function(pid) {
    const now = performance.now();
    const c = v1290St.futCache[pid];
    if (c && (now - c.ts) < 550) return c.prof;
    const res = __v1290OrigGatherProf(pid);
    v1290St.futCache[pid] = { ts: now, prof: res };
    return res;
  };
}

// Renderuj ciężkie sekcje Athlete OS TYLKO dla aktualnie otwartej zakładki!
if (typeof v1140RenderAthleteOs4Extras === 'function') {
  const __v1290OrigOs4 = v1140RenderAthleteOs4Extras;
  v1140RenderAthleteOs4Extras = function() {
    const tab = (typeof ppActiveTab !== 'undefined' && ppActiveTab) ? ppActiveTab : 'calendar';
    if (tab !== 'calendar' && tab !== 'stats' && tab !== 'comms') return;
    __v1290OrigOs4();
  };
}
if (typeof v1160RenderAthleteOs5 === 'function') {
  const __v1290OrigOs5 = v1160RenderAthleteOs5;
  v1160RenderAthleteOs5 = function() {
    const tab = (typeof ppActiveTab !== 'undefined' && ppActiveTab) ? ppActiveTab : 'calendar';
    if (tab !== 'calendar' && tab !== 'stats') return;
    __v1290OrigOs5();
  };
}
if (typeof v1200RenderAutumnVsSpringAndTotw === 'function') {
  const __v1290OrigEvo = v1200RenderAutumnVsSpringAndTotw;
  v1200RenderAutumnVsSpringAndTotw = function() {
    const ppRoot = document.getElementById('playerPortalRoot');
    const inPp = Boolean(ppRoot && ppRoot.style.display !== 'none');
    const tab = (typeof ppActiveTab !== 'undefined' && ppActiveTab) ? ppActiveTab : 'calendar';
    if (inPp && tab !== 'stats' && tab !== 'comms') return;
    __v1290OrigEvo();
  };
}

// Debounce wielokrotnego wywoływania v1080RenderAthleteHero w tej samej klatce!
if (typeof v1080RenderAthleteHero === 'function') {
  const __v1290OrigHeroAll = v1080RenderAthleteHero;
  let __v1290HeroRaf = 0;
  v1080RenderAthleteHero = function() {
    if (__v1290HeroRaf) cancelAnimationFrame(__v1290HeroRaf);
    __v1290HeroRaf = requestAnimationFrame(function() {
      __v1290HeroRaf = 0;
      v1290St.futCache = {};
      try { __v1290OrigHeroAll(); } catch (e) {}
    });
  };
}

setTimeout(function() {
  try {
    v1290EnsureScrollUnlocked();
    v1290SyncZoneButtonsUi();
    // Na ekranie logowania pokaż od razu czysty Krok 1 (chyba że link ma ?kod=...)
    const hasCode = /[?&](?:kod|code)=/i.test(window.location.search || '');
    if (hasCode) v1290ChooseLoginRole('player');
  } catch (e) {}
}, 420);


// ============================================================================
// COACHFORGE v141.0 — HYPER ARENA & MOBILE TURBO ENGINE
//   1) Fixed Full-Stage WebGL Canvas Sizing (100% stage, zero top-left shrink!)
//   2) 12 Broadcast Camera Modes (TV, Stadium, Pitch-Level, Drone, Spider-Cam,
//      Top-Down, Behind Atk/Def, Corner/SFG, Coach Bench, Ball-Cam, POV)
//   3) Real Law-11 Offside Engine & Active Blocker (Studio + Animacje + AI)
//   4) Mobile & Player Portal Turbo Accelerator (rAF Canvas Coalescing + Mem Cache)
// ============================================================================

const v1300St = {
  camMode: 'tv',
  offsideBlock: true, // Domyślnie aktywna blokada nielegalnych podań na spalonym!
  droneAngle: 0,
  lastRenderCheckTs: 0,
  atcRafPending: false,
  ppRenderRaf: 0
};

// --- 1. NAPRAWA ROZMIARU KAMERY ARENY (PEŁNY EKRAN 100% + SZYBKI DPR NA TELEFONIE) ---
v1110ResizeWebGLStage = function() {
  const mount = document.getElementById('v920WebGLMount');
  const stage = document.querySelector('.v910-orbit-stage');
  const cv2d = document.getElementById('v910Orbit3DCanvas');
  if (!stage) return;
  const rect = stage.getBoundingClientRect();
  const W = Math.max(260, Math.round(rect.width || stage.clientWidth || window.innerWidth));
  const H = Math.max(200, Math.round(rect.height || stage.clientHeight || window.innerHeight * 0.72));
  const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth <= 768 ? 1.35 : 2);

  if (cv2d) {
    const tw = Math.round(W * dpr), th = Math.round(H * dpr);
    if (cv2d.width !== tw || cv2d.height !== th) { cv2d.width = tw; cv2d.height = th; }
    cv2d.style.width = '100%';
    cv2d.style.height = '100%';
  }
  if (typeof v920St !== 'undefined' && v920St && v920St.renderer && v920St.camera && mount) {
    v920St.renderer.setPixelRatio(dpr);
    v920St.renderer.setSize(W, H, true);
    v920St.renderer.setViewport(0, 0, W, H);
    v920St.renderer.domElement.style.width = '100%';
    v920St.renderer.domElement.style.height = '100%';
    v920St.camera.aspect = W / H;
    v920St.camera.updateProjectionMatrix();
  }
};

// Wywołaj pełny resize wielokrotnie przy otwarciu Areny (po animacji layoutu)
if (typeof v910OpenOrbit3D === 'function') {
  const __v1300OrigOpenOrbit = v910OpenOrbit3D;
  v910OpenOrbit3D = function(src) {
    __v1300OrigOpenOrbit(src);
    if (typeof v920St !== 'undefined' && v920St && v920St.renderer && window.innerWidth <= 768) {
      v920St.renderer.shadowMap.enabled = false; // 2x szybszy WebGL na telefonach!
    }
    requestAnimationFrame(v1110ResizeWebGLStage);
    setTimeout(v1110ResizeWebGLStage, 120);
    setTimeout(v1110ResizeWebGLStage, 380);
  };
}

// --- 2. 12 PROFESJONALNYCH KAMER ARENY (TV, NAD STADIONEM, Z BOISKA, DRON, SPIDER-CAM...) ---
function v1300ToggleCamPop(forceVal) {
  const pop = document.getElementById('v1300CamPop');
  if (!pop) return;
  const want = (forceVal !== undefined) ? Boolean(forceVal) : !pop.classList.contains('open');
  if (want && typeof v1110CloseAll3DDrawers === 'function') v1110CloseAll3DDrawers('campop');
  pop.classList.toggle('open', want);
  setTimeout(v1110ResizeWebGLStage, 50);
}

if (typeof v1110CloseAll3DDrawers === 'function') {
  const __v1300OrigCloseAll = v1110CloseAll3DDrawers;
  v1110CloseAll3DDrawers = function(exceptKey) {
    __v1300OrigCloseAll(exceptKey);
    if (exceptKey !== 'campop') {
      const pop = document.getElementById('v1300CamPop');
      if (pop) pop.classList.remove('open');
    }
  };
}

function v1300SyncCamCardsUi() {
  document.querySelectorAll('#v1300CamPop .v1300-cam-card, #v1110OrbitDrawer [data-cam]').forEach(function(b) {
    b.classList.toggle('active', b.getAttribute('data-cam') === v1300St.camMode);
  });
  const btn = document.getElementById('v1300CamPopBtn');
  const names = {
    tv: '🎥 TV', stadium: '🏟️ Stadion', pitch: '🌱 Boisko', drone: '🚁 Dron',
    spider: '🕷️ Spider', top: '🦅 Góra', behind_atk: '🥅 Atak', behind_def: '🧤 Obrona',
    corner: '🚩 SFG', coach: '👔 Ławka', ball: '⚽ Piłka', pov: '👁️ POV'
  };
  if (btn) btn.textContent = (names[v1300St.camMode] || '🎥 Kamery') + ' ▴';
}

function v1300SetArenaCamera(mode) {
  v1300St.camMode = mode || 'tv';
  v1300ToggleCamPop(false);

  // Wyłącz tryby specjalne przed przełączeniem
  if (typeof v970CamSt !== 'undefined') v970CamSt.coachView = false;
  v910St.orbitPovPlayerId = '';
  v910St.orbitAutoSpin = false;
  v932ArenaCfg.ballCam = false;
  const povSel = document.getElementById('v910OrbitPovSel'); if (povSel) povSel.value = '';
  const povB = document.getElementById('v910OrbitPovBadge'); if (povB) povB.style.display = 'none';

  const cfgMap = {
    tv:         { yaw: 78,  pitch: 30, zoom: 1.08, ballCam: true,  lbl: '🎥 Kamera TV Broadcast (Trybuna główna)' },
    stadium:    { yaw: 24,  pitch: 58, zoom: 0.72, ballCam: false, lbl: '🏟️ Kamera Nad Stadionem (Heli-Cam Panorama)' },
    pitch:      { yaw: 0,   pitch: 10, zoom: 1.65, ballCam: true,  lbl: '🌱 Kamera z Boiska (Pitch-Level przy murawie)' },
    drone:      { yaw: 35,  pitch: 40, zoom: 1.18, ballCam: true,  lbl: '🚁 Dron Taktyczny (Dynamiczny przelot nad akcją)' },
    spider:     { yaw: 0,   pitch: 24, zoom: 1.48, ballCam: true,  lbl: '🕷️ Spider-Cam (Kamera linowa nad piłką)' },
    top:        { yaw: 0,   pitch: 84, zoom: 0.94, ballCam: false, lbl: '🦅 Taktyczna Góra 90° (Pełna geometria)' },
    behind_atk: { yaw: 0,   pitch: 20, zoom: 1.24, ballCam: false, lbl: '🥅 Kamera Za Bramką (Perspektywa Ataku)' },
    behind_def: { yaw: 180, pitch: 22, zoom: 1.24, ballCam: false, lbl: '🧤 Kamera Za Bramką Rywala (Perspektywa Obrony)' },
    corner:     { yaw: 42,  pitch: 26, zoom: 1.44, ballCam: true,  lbl: '🚩 Kamera Narożnik / SFG (Pole karne)' },
    ball:       { yaw: 14,  pitch: 28, zoom: 1.60, ballCam: true,  lbl: '⚽ Ball-Cam LIVE (Bliskie śledzenie piłki)' }
  };

  if (mode === 'coach') {
    if (typeof v970ToggleCoachView === 'function') v970ToggleCoachView();
    v1300SyncCamCardsUi();
    return;
  }
  if (mode === 'pov') {
    const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
    const pid = (sc && sc.carrierId) || (sc && sc.players && sc.players[0] && sc.players[0].id) || '';
    if (pid && typeof v910OrbitSetPovPlayer === 'function') {
      v910OrbitSetPovPlayer(pid);
      if (povSel) povSel.value = pid;
    }
    v1300SyncCamCardsUi();
    toast('👁️ Kamera POV — widok z oczu zawodnika przy piłce!');
    return;
  }

  const c = cfgMap[mode] || cfgMap.tv;
  v910St.orbitYaw = c.yaw;
  v910St.orbitPitch = c.pitch;
  v910St.orbitZoom = c.zoom;
  v932ArenaCfg.ballCam = Boolean(c.ballCam);
  if (mode === 'drone') v910St.orbitAutoSpin = true;
  if (typeof v960SyncZoomUi === 'function') v960SyncZoomUi();
  v1300SyncCamCardsUi();
  toast(c.lbl);
}

// Niestandardowa fizyka dla kamer Pitch-Level (z boiska) i Spider-Cam wewnątrz WebGL!
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1300OrigWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    const THREE = window.THREE;
    const hasR = Boolean(THREE && v920St && v920St.renderer && v920St.scene && v920St.camera);
    const realRender = hasR ? (v920St.renderer.__v1010RealRender || v920St.renderer.render.bind(v920St.renderer)) : null;

    // Pilnuj pełnego rozmiaru płótna WebGL (naprawia błąd ćwiartki ekranu!)
    if (hasR) {
      const now = performance.now();
      if ((now - v1300St.lastRenderCheckTs) > 250) {
        v1300St.lastRenderCheckTs = now;
        const stg = document.querySelector('.v910-orbit-stage');
        if (stg && stg.clientWidth > 0 && stg.clientHeight > 0) {
          const dom = v920St.renderer.domElement;
          const expectW = Math.round(stg.clientWidth * v920St.renderer.getPixelRatio());
          if (Math.abs(dom.width - expectW) > 4 || dom.style.width !== '100%') {
            v1110ResizeWebGLStage();
          }
        }
      }
      v920St.renderer.__v1010RealRender = realRender;
      v920St.renderer.render = function() {};
    }

    try {
      __v1300OrigWebGL();
      if (hasR && (!v950BioSt || !v950BioSt.mode) && !v910St.orbitPovPlayerId && !(typeof v970CamSt !== 'undefined' && v970CamSt.coachView)) {
        const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
        const bx = sc && sc.ball ? (sc.ball.x - 50) * 0.68 : 0;
        const bz = sc && sc.ball ? (sc.ball.y - 50) * 1.05 : 0;

        if (v1300St.camMode === 'pitch') {
          // Niska kamera z poziomu murawy (y = 2.6m) z głębią na akcję!
          const yawRad = (v932ArenaCfg.curYaw * Math.PI) / 180;
          const dist = Math.max(12, Math.min(34, 24 / Math.max(0.5, v932ArenaCfg.curZoom)));
          v920St.camera.position.set(
            bx + Math.sin(yawRad) * dist,
            2.65,
            Math.min(54, bz + Math.cos(yawRad) * dist)
          );
          v920St.camera.lookAt(bx, 1.35, bz - 8);
        } else if (v1300St.camMode === 'spider') {
          // Spider-Cam: płynny lot linowy nad osią akcji!
          const t = performance.now() / 1000;
          const sx = bx * 0.65 + Math.sin(t * 0.45) * 8;
          const sz = Math.min(48, bz + 20);
          v920St.camera.position.set(sx, 12.5, sz);
          v920St.camera.lookAt(bx, 0.9, bz - 10);
        } else if (v1300St.camMode === 'stadium') {
          // Wysoka panorama znad dachu stadionu!
          const yawRad = (v932ArenaCfg.curYaw * Math.PI) / 180;
          v920St.camera.position.set(Math.sin(yawRad) * 92, 118 / Math.max(0.6, v932ArenaCfg.curZoom), Math.cos(yawRad) * 92);
          v920St.camera.lookAt(0, 0, 0);
        }
      }
    } finally {
      if (hasR && realRender) {
        v920St.renderer.render = realRender;
        realRender(v920St.scene, v920St.camera);
      }
    }
  };
}

// --- 3. PRAWDZIWA BLOKADA SPALONEGO (PRZEPIS 11) W TAKTYCE, ANIMACJI I STRZAŁKACH ---
function v1300SyncOffsideBlockUi() {
  document.querySelectorAll('[data-v1300-ob="1"]').forEach(function(b) {
    b.className = 'btn btn-sm ' + (v1300St.offsideBlock ? 'btn-orange' : '');
    b.textContent = v1300St.offsideBlock ? '🛡️ Blok. Spalonego: WŁ.' : '🛡️ Blok. Spalonego: WYŁ.';
  });
}

function v1300ToggleOffsideBlock() {
  v1300St.offsideBlock = !v1300St.offsideBlock;
  if (typeof atcSt !== 'undefined' && atcSt && atcSt.flags) {
    atcSt.flags.offsideLock = v1300St.offsideBlock;
  }
  v1300SyncOffsideBlockUi();
  if (v1300St.offsideBlock) v1300AutoFixOffsideOnBoard(false);
  toast(v1300St.offsideBlock
    ? '🛡️ Blokada Spalonego WŁ.: atakujący i podania automatycznie respektują linię spalonego!'
    : '🔓 Blokada Spalonego WYŁ.: możesz swobodnie ustawiać błędy spalonego do analizy.');
}

// Ulepszony Przepis 11 (działa też w małych grach bez bramkarza i przy odwróconym boisku!)
v1290ComputeLaw11Offside = function(players, ball) {
  if (!Array.isArray(players) || !players.length) return null;
  const bY = Number((ball && ball.y) || 50);
  const defs = players.filter(function(p) { return p && (p.team === 'def' || p.team === 'D'); })
    .map(function(p) { return { y: Number(p.y), gk: Boolean(p.gk || String(p.num) === '1') }; })
    .sort(function(a, b) { return a.y - b.y; });
  if (!defs.length) return null;
  // Jeśli jest bramkarz rywala (defs[0] blisko y=0..18) i min. 2 obrońców -> bierzemy 2. od końca; jeśli brak BR (mała gra) -> bierzemy ostatniego!
  const hasGk = defs[0].gk || defs[0].y < 14;
  const refDefY = (hasGk && defs.length >= 2) ? defs[1].y : defs[0].y;
  const offY = Math.min(50, refDefY, bY);
  const offsidePlayers = players.filter(function(p) {
    if (!p || (p.team !== 'atk' && p.team !== 'A')) return false;
    if (p.gk || String(p.num) === '1') return false;
    // Gracz bezpośrednio przy piłce (posiadacz) nie jest na spalonym
    if (Math.hypot(Number(p.x) - Number((ball && ball.x) || 50), Number(p.y) - bY) < 3.6) return false;
    return Number(p.y) < (offY - 0.5);
  });
  return { offY: offY, offsidePlayers: offsidePlayers };
};

// Automatycznie cofa zawodników ze spalonego o 1.5m za linię (na Tablicy lub w dowolnej klatce!)
function v1300AutoFixOffsideOnBoard(showToast) {
  if (typeof atcSt === 'undefined' || !atcSt || !Array.isArray(atcSt.players)) return;
  const off = v1290ComputeLaw11Offside(atcSt.players, atcSt.ball);
  if (!off || !off.offsidePlayers.length) {
    const bar = document.getElementById('v1300OffsideAlertBar');
    if (bar) bar.classList.remove('open');
    return;
  }
  off.offsidePlayers.forEach(function(p) {
    p.y = Math.min(94, off.offY + 1.4);
  });
  // Popraw również strzałki podania celujące za linię spalonego!
  (atcSt.drawings || []).forEach(function(dr) {
    if (!dr || !dr.p2 || typeof dr.p2 !== 'object') return;
    if (['pass', 'straight_arrow', 'long', 'loft_pass'].indexOf(dr.type) >= 0 && Number(dr.p2.y) < off.offY) {
      dr.p2.y = Math.min(94, off.offY + 1.4);
    }
  });
  const bar = document.getElementById('v1300OffsideAlertBar');
  if (bar) bar.classList.remove('open');
  if (typeof atcRenderSvg === 'function') atcRenderSvg('atcPitchSvg', atcSt.players, atcSt.ball, atcSt.drawings, atcSt.gears, true);
  if (showToast) toast('✅ Cofnięto ' + off.offsidePlayers.length + ' graczy na linię spalonego (ONSIDE)!');
}

// Podepnij automatyczną kontrolę spalonego przy wykonywaniu strzałek w Studiu Taktycznym!
if (typeof atcExecuteArrowsList === 'function') {
  const __v1300OrigExecArrows = atcExecuteArrowsList;
  atcExecuteArrowsList = function(arrows) {
    if (v1300St.offsideBlock && typeof atcSt !== 'undefined' && atcSt) {
      const off = v1290ComputeLaw11Offside(atcSt.players, atcSt.ball);
      if (off && off.offsidePlayers.length && Array.isArray(arrows)) {
        const hasPassToOffside = arrows.some(function(dr) {
          if (!dr || ['pass', 'straight_arrow', 'long', 'loft_pass'].indexOf(dr.type) < 0) return false;
          const p2 = (typeof atcResolvePt === 'function') ? atcResolvePt(dr.p2, atcSt.players, atcSt.ball) : dr.p2;
          return p2 && Number(p2.y) < (off.offY - 0.5);
        });
        if (hasPassToOffside) {
          // Automatycznie utrzymaj adresata podania ONSIDE zanim zagrasz piłkę!
          v1300AutoFixOffsideOnBoard(false);
          toast('🚩 Spalony zablokowany (Przepis 11) — zawodnik utrzymany na linii obrony!');
        }
      }
    }
    return __v1300OrigExecArrows(arrows);
  };
}

// Pokazuj wyraźny baner ostrzegawczy na Tablicy gdy ktoś stoi na spalonym (z przyciskiem 1-klik "Cofnij ONSIDE"!)
if (typeof v900RenderAtcKingCanvas === 'function') {
  const __v1300OrigAtcKingOff = v900RenderAtcKingCanvas;
  v900RenderAtcKingCanvas = function(tc) {
    if (!tc && v1300St.offsideBlock && typeof atcSt !== 'undefined' && atcSt && !atcSt.isPlaying) {
      const offCheck = v1290ComputeLaw11Offside(atcSt.players, atcSt.ball);
      const bar = document.getElementById('v1300OffsideAlertBar');
      if (bar) {
        if (offCheck && offCheck.offsidePlayers.length) {
          bar.classList.add('open');
          bar.innerHTML =
            '<span>🚩 <strong>SPALONY (Przepis 11):</strong> ' +
              offCheck.offsidePlayers.map(function(p) { return '#' + p.num; }).join(', ') +
              ' za linią spalonego!</span>' +
            '<button type="button" class="btn btn-sm btn-green" onclick="v1300AutoFixOffsideOnBoard(true)">✅ Cofnij ONSIDE</button>';
        } else {
          bar.classList.remove('open');
        }
      }
    }
    __v1300OrigAtcKingOff(tc);
  };
}

// --- 4. TURBO ACCELERATOR DLA TELEFONU I PANELU ZAWODNIKA (ZERO PRZERYWANIA!) ---
// Coalesce renderPlayerPortalView w 1 klatkę rAF (zamiast wielokrotnych synchronicznych przebudów DOM!)
if (typeof renderPlayerPortalView === 'function') {
  const __v1300OrigRenderPP = renderPlayerPortalView;
  let __v1300PpLastTs = 0;
  renderPlayerPortalView = function() {
    const now = performance.now();
    if ((now - __v1300PpLastTs) < 40) {
      if (v1300St.ppRenderRaf) cancelAnimationFrame(v1300St.ppRenderRaf);
      v1300St.ppRenderRaf = requestAnimationFrame(function() {
        v1300St.ppRenderRaf = 0;
        __v1300PpLastTs = performance.now();
        __v1300OrigRenderPP();
      });
      return;
    }
    __v1300PpLastTs = now;
    __v1300OrigRenderPP();
  };
}

setTimeout(function() {
  try {
    v1300SyncCamCardsUi();
    v1300SyncOffsideBlockUi();
    if (typeof atcSt !== 'undefined' && atcSt && atcSt.flags) atcSt.flags.offsideLock = true;
  } catch (e) {}
}, 480);


// ============================================================================
// COACHFORGE v141.0 — ULTRA CLEAN TURBO ENGINE
//   1) 18 Professional Cameras with Universal Zoom (35%–450%) & Smart Stand Cutaway
//   2) Auto-TV Broadcast Director (cycles cinematic angles every 6s)
//   3) FIFA Law 11 Corner/Throw-In Offside Suppression (no offside on corners!)
//   4) Athlete OS 1-Thumb Express Bar & Coach Mobile Quick-Strip
// ============================================================================

const v1310St = {
  autoTv: false,
  autoTvTimer: 0,
  autoTvIdx: 0,
  autoTvOrder: ['tv', 'spider', 'pitch', 'behind_atk', 'drone', 'tv_high', 'box_atk']
};

// Synchronizuj licznik zoomu na głównym dolnym pasku Areny!
if (typeof v960SyncZoomUi === 'function') {
  const __v1310OrigSyncZoom = v960SyncZoomUi;
  v960SyncZoomUi = function() {
    __v1310OrigSyncZoom();
    const mini = document.getElementById('v1310MiniZoomPct');
    if (mini && typeof v910St !== 'undefined') {
      mini.textContent = Math.round((v910St.orbitZoom || 1) * 100) + '%';
    }
  };
}

// 18-kamerowy selektor z działającym ZOOMEM na KAŻDEJ kamerze!
v1300SyncCamCardsUi = function() {
  document.querySelectorAll('#v1300CamPop .v1300-cam-card, #v1110OrbitDrawer [data-cam]').forEach(function(b) {
    const k = b.getAttribute('data-cam');
    b.classList.toggle('active', k === v1300St.camMode || (k === 'auto_tv' && v1310St.autoTv));
  });
  const btn = document.getElementById('v1300CamPopBtn');
  const names = {
    tv: '🎥 TV', tv_high: '📺 TV Wys.', stadium: '🏟️ Stadion', pitch: '🌱 Boisko',
    drone: '🚁 Dron', spider: '🕷️ Spider', top: '🦅 Góra', behind_atk: '🥅 Atak',
    behind_def: '🧤 Obrona', corner_l: '🚩 Róg L', corner_r: '🚩 Róg P',
    box_atk: '🎯 16-tka', offside_cam: '🚩 VAR', zone14: '⭐ S14',
    coach: '👔 Ławka', ball: '⚽ Piłka', pov: '👁️ POV'
  };
  if (btn) btn.textContent = (v1310St.autoTv ? '🎬 Auto TV' : (names[v1300St.camMode] || '🎥 Kamery')) + ' ▴';
  const adBtn = document.getElementById('v1310AutoDirBtn');
  if (adBtn) {
    adBtn.className = 'btn btn-sm ' + (v1310St.autoTv ? 'btn-orange' : 'btn-violet');
    adBtn.textContent = v1310St.autoTv ? '🎬 Auto-TV: WŁ.' : '🎬 Auto-Reżyser TV';
  }
};

function v1310StopAutoTvDirector() {
  v1310St.autoTv = false;
  if (v1310St.autoTvTimer) { clearInterval(v1310St.autoTvTimer); v1310St.autoTvTimer = 0; }
}

function v1310ToggleAutoTvDirector() {
  if (v1310St.autoTv) {
    v1310StopAutoTvDirector();
    v1300SyncCamCardsUi();
    toast('🎬 Auto-Reżyser TV wyłączony.');
    return;
  }
  v1310St.autoTv = true;
  v1310St.autoTvIdx = 0;
  v1300SetArenaCamera(v1310St.autoTvOrder[0], true);
  v1310St.autoTvTimer = setInterval(function() {
    if (!v1310St.autoTv || typeof v910St === 'undefined' || !v910St.orbitOpen) {
      v1310StopAutoTvDirector();
      return;
    }
    v1310St.autoTvIdx = (v1310St.autoTvIdx + 1) % v1310St.autoTvOrder.length;
    v1300SetArenaCamera(v1310St.autoTvOrder[v1310St.autoTvIdx], true);
  }, 6000);
  v1300ToggleCamPop(false);
  v1300SyncCamCardsUi();
  toast('🎬 Auto-Reżyser TV WŁ. — ujęcia zmieniają się automatycznie co 6 sekund!');
}

v1300SetArenaCamera = function(mode, fromAutoTv) {
  if (!fromAutoTv) v1310StopAutoTvDirector();
  v1300St.camMode = mode || 'tv';
  if (!fromAutoTv) v1300ToggleCamPop(false);

  if (typeof v970CamSt !== 'undefined') v970CamSt.coachView = false;
  v910St.orbitPovPlayerId = '';
  v910St.orbitAutoSpin = false;
  v932ArenaCfg.ballCam = false;
  const povSel = document.getElementById('v910OrbitPovSel'); if (povSel) povSel.value = '';
  const povB = document.getElementById('v910OrbitPovBadge'); if (povB) povB.style.display = 'none';

  const cfgMap = {
    tv:          { yaw: 90,  pitch: 34, zoom: 1.15, ballCam: true,  lbl: '🎥 TV Broadcast (Główna trybuna)' },
    tv_high:     { yaw: 90,  pitch: 50, zoom: 0.98, ballCam: false, lbl: '📺 TV Taktyczna Wysoka (Całe 11v11)' },
    stadium:     { yaw: 24,  pitch: 56, zoom: 0.85, ballCam: false, lbl: '🏟️ Nad Stadionem (Heli-Cam)' },
    pitch:       { yaw: 0,   pitch: 12, zoom: 1.25, ballCam: true,  lbl: '🌱 Kamera z Boiska (Przy murawie)' },
    drone:       { yaw: 35,  pitch: 38, zoom: 1.22, ballCam: true,  lbl: '🚁 Dron Orbit 360°' },
    spider:      { yaw: 0,   pitch: 24, zoom: 1.25, ballCam: true,  lbl: '🕷️ Spider-Cam (Linowa nad akcją)' },
    top:         { yaw: 0,   pitch: 84, zoom: 0.96, ballCam: false, lbl: '🦅 Taktyczna Góra 90°' },
    behind_atk:  { yaw: 0,   pitch: 22, zoom: 1.26, ballCam: false, lbl: '🥅 Za Bramką (Atak)' },
    behind_def:  { yaw: 180, pitch: 22, zoom: 1.26, ballCam: false, lbl: '🧤 Za Bramką (Obrona)' },
    corner_l:    { yaw: -38, pitch: 26, zoom: 1.48, ballCam: false, lbl: '🚩 Narożnik Lewy / SFG' },
    corner_r:    { yaw: 38,  pitch: 26, zoom: 1.48, ballCam: false, lbl: '🚩 Narożnik Prawy / SFG' },
    box_atk:     { yaw: 12,  pitch: 30, zoom: 1.55, ballCam: false, lbl: '🎯 Pole Karne — Finalizacja' },
    offside_cam: { yaw: 90,  pitch: 20, zoom: 1.45, ballCam: false, lbl: '🚩 Kamera Linii Spalonego (VAR)' },
    zone14:      { yaw: 0,   pitch: 32, zoom: 1.50, ballCam: false, lbl: '⭐ Strefa 14 — Kreacja' },
    ball:        { yaw: 18,  pitch: 28, zoom: 1.65, ballCam: true,  lbl: '⚽ Ball-Cam LIVE' }
  };

  if (mode === 'coach') {
    if (typeof v970ToggleCoachView === 'function') v970ToggleCoachView();
    v1300SyncCamCardsUi();
    return;
  }
  if (mode === 'pov') {
    const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
    const pid = (sc && sc.carrierId) || (sc && sc.players && sc.players[0] && sc.players[0].id) || '';
    if (pid && typeof v910OrbitSetPovPlayer === 'function') {
      v910OrbitSetPovPlayer(pid);
      if (povSel) povSel.value = pid;
    }
    v1300SyncCamCardsUi();
    if (!fromAutoTv) toast('👁️ Kamera POV — widok z oczu zawodnika!');
    return;
  }

  const c = cfgMap[mode] || cfgMap.tv;
  v910St.orbitYaw = c.yaw;
  v910St.orbitPitch = c.pitch;
  v910St.orbitZoom = c.zoom;
  v932ArenaCfg.ballCam = Boolean(c.ballCam);
  if (mode === 'drone') v910St.orbitAutoSpin = true;
  if (typeof v960SyncZoomUi === 'function') v960SyncZoomUi();
  v1300SyncCamCardsUi();
  if (!fromAutoTv) toast(c.lbl);
};

// Inteligentne pozycjonowanie kamer specjalnych (WSZYSTKIE Z ZOOMEM!) + FINAL-PASS STAND CUTAWAY (ZERO ZASŁANIANIA!)
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1310OrigWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    const THREE = window.THREE;
    const hasR = Boolean(THREE && v920St && v920St.renderer && v920St.scene && v920St.camera);
    const realRender = hasR ? (v920St.renderer.__v1010RealRender || v920St.renderer.render.bind(v920St.renderer)) : null;
    if (hasR) {
      v920St.renderer.__v1010RealRender = realRender;
      v920St.renderer.render = function() {};
    }

    try {
      __v1310OrigWebGL();
      if (hasR && (!v950BioSt || !v950BioSt.mode)) {
        const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
        const bx = sc && sc.ball ? (sc.ball.x - 50) * 0.68 : 0;
        const bz = sc && sc.ball ? (sc.ball.y - 50) * 1.05 : 0;
        const z = Math.max(0.35, Math.min(4.5, Number(v932ArenaCfg.curZoom || 1)));
        const yawRad = (v932ArenaCfg.curYaw * Math.PI) / 180;
        const cm = v1300St.camMode;

        // 1) FIFA Law 11: brak linii spalonego podczas rzutów rożnych i autów!
        const isCornerOrThrow = Boolean(
          v940GameSt && v940GameSt.scenarioKey &&
          /sfg_corner|sfg_throw/.test(v940GameSt.scenarioKey)
        );
        if (isCornerOrThrow && v920St.v1290OffsideLine) {
          v920St.v1290OffsideLine.visible = false;
        }

        // 2) Precyzyjne kamery specjalne — KAŻDA płynnie reaguje na zoom (z) i obrót (yawRad)!
        if (!v910St.orbitPovPlayerId && !(typeof v970CamSt !== 'undefined' && v970CamSt.coachView)) {
          if (cm === 'pitch') {
            const dist = Math.max(6.5, Math.min(44, 24 / z));
            const h = Math.max(1.8, Math.min(6.5, 2.8 / Math.sqrt(z)));
            v920St.camera.position.set(bx + Math.sin(yawRad) * dist, h, Math.max(-54, Math.min(54, bz + Math.cos(yawRad) * dist)));
            v920St.camera.lookAt(bx, 1.25, bz - Math.cos(yawRad) * 8);
          } else if (cm === 'spider') {
            const t = performance.now() / 1000;
            const dist = Math.max(8, Math.min(48, 22 / z));
            const h = Math.max(5.5, Math.min(28, 13 / Math.pow(z, 0.7)));
            const sx = bx * 0.7 + Math.sin(t * 0.45 + yawRad) * (dist * 0.45);
            const sz = Math.max(-46, Math.min(50, bz + dist));
            v920St.camera.position.set(sx, h, sz);
            v920St.camera.lookAt(bx, 0.9, bz - 8);
          } else if (cm === 'stadium') {
            const dist = Math.max(36, Math.min(185, 92 / Math.pow(z, 0.9)));
            const h = Math.max(34, Math.min(175, 112 / Math.pow(z, 0.9)));
            v920St.camera.position.set(Math.sin(yawRad) * dist, h, Math.cos(yawRad) * dist);
            v920St.camera.lookAt(0, 0, 0);
          } else if (cm === 'corner_l' || cm === 'corner_r') {
            const side = cm === 'corner_l' ? -1 : 1;
            const dist = Math.max(10, Math.min(62, 34 / z));
            const tgtX = side * 12, tgtZ = -40;
            v920St.camera.position.set(tgtX + Math.sin(yawRad) * dist, Math.max(6, 20 / Math.pow(z, 0.7)), tgtZ + Math.cos(yawRad) * dist);
            v920St.camera.lookAt(side * 4, 1.0, -45);
          } else if (cm === 'box_atk') {
            const dist = Math.max(10, Math.min(60, 32 / z));
            v920St.camera.position.set(Math.sin(yawRad) * dist, Math.max(7, 22 / Math.pow(z, 0.7)), -38 + Math.cos(yawRad) * dist);
            v920St.camera.lookAt(0, 1.0, -44);
          } else if (cm === 'zone14') {
            const dist = Math.max(10, Math.min(60, 34 / z));
            v920St.camera.position.set(Math.sin(yawRad) * dist, Math.max(8, 24 / Math.pow(z, 0.7)), -24 + Math.cos(yawRad) * dist);
            v920St.camera.lookAt(0, 0.8, -28);
          } else if (cm === 'offside_cam') {
            const off = (sc && sc.players && typeof v1290ComputeLaw11Offside === 'function') ? v1290ComputeLaw11Offside(sc.players, sc.ball) : null;
            const oz = off ? (off.offY - 50) * 1.05 : -24;
            const dist = Math.max(18, Math.min(68, 42 / z));
            v920St.camera.position.set(Math.sin(yawRad) * dist, Math.max(5, 14 / Math.pow(z, 0.65)), oz + Math.cos(yawRad) * 6);
            v920St.camera.lookAt(0, 1.0, oz);
          }
        }

        // 3) FINAL-PASS SMART STAND CUTAWAY (po ustawieniu końcowej pozycji kamery -> ZERO ZASŁANIANIA PRZEZ TRYBUNY I DACH!)
        const camP = v920St.camera.position;
        const isPov = Boolean(v910St.orbitPovPlayerId);
        const insideBowl = (Math.abs(camP.x) < 33 && Math.abs(camP.z) < 51 && camP.y < 14);
        const cLen = Math.hypot(camP.x, camP.z) || 1;
        const cnx = camP.x / cLen, cnz = camP.z / cLen;
        (v920St.stands || []).forEach(function(st) {
          if (!st || !st.group) return;
          if (isPov || insideBowl) {
            st.group.visible = true;
            return;
          }
          const dot = cnx * (st.nx || 0) + cnz * (st.nz || 0);
          // Jeśli kamera jest wysoko lub z boku/rogu, chowaj każdą trybunę stojącą po stronie kamery (dot > 0.14)!
          st.group.visible = (dot < 0.14);
        });
      }
    } finally {
      if (hasR && realRender) {
        v920St.renderer.render = realRender;
        realRender(v920St.scene, v920St.camera);
      }
    }
  };
}

// Zatrzymaj Auto-Reżysera przy zamknięciu Areny
if (typeof v910CloseOrbit3D === 'function') {
  const __v1310OrigCloseOrb = v910CloseOrbit3D;
  v910CloseOrbit3D = function() {
    v1310StopAutoTvDirector();
    __v1310OrigCloseOrb();
  };
}

// --- 2. ATHLETE OS 1-THUMB EXPRESS BAR + COACH MOBILE QUICK-STRIP ---
function v1310InjectExpressBars() {
  // A) Athlete OS 1-Thumb Express Bar (na samej górze Panelu Zawodnika!)
  const ppHero = document.getElementById('v1080AthleteHeroBox');
  if (ppHero && !document.getElementById('v1310PpExpressBar')) {
    const bar = document.createElement('div');
    bar.id = 'v1310PpExpressBar';
    bar.className = 'v1310-pp-express';
    bar.innerHTML =
      '<button type="button" class="v1310-ppe-btn e-green" onclick="if(typeof v910PpSelectZone===\'function\')v910PpSelectZone(\'today\');var q=document.getElementById(\'ppQuickConfirmBox\');if(q)q.scrollIntoView({behavior:\'smooth\',block:\'center\'});"><span class="v1310-ppe-ico">✅</span><span>Obecność<br><small style="color:var(--muted);font-weight:600;">Potwierdź 1 tap</small></span></button>' +
      '<button type="button" class="v1310-ppe-btn e-orange" onclick="if(typeof v1140OpenMindDrillModal===\'function\')v1140OpenMindDrillModal();"><span class="v1310-ppe-ico">⚡</span><span>Misja 5 min<br><small style="color:var(--muted);font-weight:600;">IQ + Streak</small></span></button>' +
      '<button type="button" class="v1310-ppe-btn e-blue" onclick="if(typeof v910PpSelectZone===\'function\')v910PpSelectZone(\'dev\');"><span class="v1310-ppe-ico">🪪</span><span>Moja Karta<br><small style="color:var(--muted);font-weight:600;">FUT &amp; Mapa</small></span></button>' +
      '<button type="button" class="v1310-ppe-btn e-violet" onclick="if(typeof v910PpSelectZone===\'function\')v910PpSelectZone(\'train\');"><span class="v1310-ppe-ico">🎯</span><span>Taktyka &amp; SFG<br><small style="color:var(--muted);font-weight:600;">Animacje &amp; Wideo</small></span></button>';
    ppHero.parentNode.insertBefore(bar, ppHero.nextSibling);
  }

  // B) Coach Mobile Quick-Strip on Start Dashboard
  const vStart = document.getElementById('view-start');
  if (vStart && !document.getElementById('v1310CoachMobStrip')) {
    const strip = document.createElement('div');
    strip.id = 'v1310CoachMobStrip';
    strip.className = 'v1310-coach-mob-strip';
    strip.innerHTML =
      '<button type="button" class="v1310-cms-btn c-live" onclick="switchTab(\'matchIntel\')"><span>📡</span><span>Mecz LIVE</span></button>' +
      '<button type="button" class="v1310-cms-btn c-att" onclick="switchTab(\'attendance\');if(typeof setV54AttViewMode===\'function\')setV54AttViewMode(\'tiles\');"><span>✅</span><span>Obecność 1-Tap</span></button>' +
      '<button type="button" class="v1310-cms-btn" onclick="switchTab(\'tactics\')"><span>🎯</span><span>Studio Taktyczne</span></button>' +
      '<button type="button" class="v1310-cms-btn" onclick="v910OpenOrbit3D(\'anim\')"><span>🌐</span><span>Kamera Arena</span></button>';
    vStart.insertBefore(strip, vStart.firstChild);
  }
}

setTimeout(function() {
  try {
    v1310InjectExpressBars();
    v1300SyncCamCardsUi();
    if (typeof v960SyncZoomUi === 'function') v960SyncZoomUi();
  } catch (e) {}
}, 520);


// ============================================================================
// COACHFORGE v141.0 — REAL PASS ENGINE & PLAYER PORTAL LAZY SPEEDUP
//   1) Clean Loop Reset (zero backwards ball/camera glide when animation loops!)
//   2) Live Passer -> Receiver Target Ring & HUD Pill ("#11 LS -> #8 ŚP")
//   3) Boot-Locked Carrier Attachment (no orphaned ball in empty space)
//   4) Player Portal Lazy Video/Stats Guard (faster mobile switching)
// ============================================================================

const v1320St = {
  lastLoopT: 0,
  lastPassSig: '',
  targetPlayer: null,
  passLabel: ''
};

function v1320FindClosestPlayer(players, x, y, teamFilter, maxDist) {
  if (!Array.isArray(players)) return null;
  let best = null, bestD = maxDist || 12;
  players.forEach(function(p) {
    if (!p) return;
    if (teamFilter && p.team !== teamFilter) return;
    const d = Math.hypot(Number(p.x) - Number(x), Number(p.y) - Number(y));
    if (d < bestD) { bestD = d; best = p; }
  });
  return best;
}

// 1) Analiza aktywnego podania (kto komu podaje?) + czysty reset pętli bez cofania piłki!
const __v1320OrigGetOrbit = v910GetOrbitSceneData;
v910GetOrbitSceneData = function() {
  const sc = __v1320OrigGetOrbit();
  v1320St.targetPlayer = null;
  v1320St.passLabel = '';

  if (!sc || !sc.ball || !Array.isArray(sc.players) || !sc.players.length) return sc;

  // Wykryj zapętlenie (wrap) sekwencji -> natychmiast wyczyść ślad lotu piłki!
  const curT = Number(sc.playTime || 0);
  if (v1320St.lastLoopT > 1.2 && curT < 0.35) {
    if (typeof v920St !== 'undefined' && v920St) v920St.trailPts = [];
    if (typeof v932ArenaCfg !== 'undefined' && v932ArenaCfg) {
      v932ArenaCfg.ballTrail2D = [];
      v932ArenaCfg.curTargetX = v932ArenaCfg.ballCam ? Math.max(-22, Math.min(22, (sc.ball.x - 50) * 0.48)) : 0;
      v932ArenaCfg.curTargetZ = v932ArenaCfg.ballCam ? Math.max(-34, Math.min(34, (sc.ball.y - 50) * 0.72)) : 0;
    }
  }
  v1320St.lastLoopT = curT;

  // Tryb AI Meczu LIVE: podświetl bezpośredniego adresata podania (passTargetId)!
  if (typeof v1010BrainSt !== 'undefined' && v1010BrainSt.active && v1010BrainSt.passTargetId) {
    const tgt = sc.players.find(function(p) { return p && p.id === v1010BrainSt.passTargetId; });
    const srcP = sc.players.find(function(p) { return p && p.id === v1010BrainSt.lastPasserId; });
    if (tgt) {
      v1320St.targetPlayer = tgt;
      if (srcP && typeof v940FormatPlayerTag === 'function') {
        v1320St.passLabel = '🎯 ' + v940FormatPlayerTag(srcP) + ' ➔ ' + v940FormatPlayerTag(tgt);
      }
    }
    return sc;
  }

  // Tryb Scenariusza / SFG / Animacji: wykryj nadawcę (Krok A) i odbiorcę (Krok B)!
  let activeSeq = null;
  if (v910St.orbitSource === 'principle' && typeof v940GameSt !== 'undefined' && v940GameSt.principleSeq) {
    activeSeq = v940GameSt.principleSeq;
  } else if (v910St.orbitSource === 'anim' && typeof v853GetActiveSeq === 'function') {
    activeSeq = v853GetActiveSeq();
  }
  if (activeSeq && Array.isArray(activeSeq.frames) && activeSeq.frames.length >= 2) {
    const sIdx = Math.max(0, Math.min(activeSeq.frames.length - 1, Number(sc.stepIdx || 0)));
    const fA = activeSeq.frames[sIdx];
    const fB = activeSeq.frames[sIdx + 1];
    if (fA && fB && fA.ball && fB.ball) {
      const dist = Math.hypot(Number(fB.ball.x) - Number(fA.ball.x), Number(fB.ball.y) - Number(fA.ball.y));
      if (dist > 6) {
        const passer = v1320FindClosestPlayer(fA.players, fA.ball.x, fA.ball.y, 'atk', 10) || v1320FindClosestPlayer(fA.players, fA.ball.x, fA.ball.y, '', 10);
        const receiver = v1320FindClosestPlayer(fB.players, fB.ball.x, fB.ball.y, passer ? passer.team : 'atk', 11);
        if (passer && receiver && passer.id !== receiver.id) {
          const liveRec = sc.players.find(function(p) { return p && p.id === receiver.id; });
          if (liveRec) {
            v1320St.targetPlayer = liveRec;
            if (typeof v940FormatPlayerTag === 'function') {
              v1320St.passLabel = '🎯 ' + v940FormatPlayerTag(passer) + ' ➔ ' + v940FormatPlayerTag(liveRec);
            }
          }
        }
      }
    }
  }
  return sc;
};

// 2) Rysuj świetlisty pierścień odbiorcy podania w WebGL (Target Lock) + pigułkę HUD (max 6 Hz)!
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1320OrigWebGL = v920RenderWebGLFrame;
  let __v1320HudTs = 0;
  v920RenderWebGLFrame = function() {
    const THREE = window.THREE;
    const hasR = Boolean(THREE && v920St && v920St.renderer && v920St.scene && v920St.camera);
    const realRender = hasR ? (v920St.renderer.__v1010RealRender || v920St.renderer.render.bind(v920St.renderer)) : null;
    if (hasR) {
      v920St.renderer.__v1010RealRender = realRender;
      v920St.renderer.render = function() {};
    }
    try {
      __v1320OrigWebGL();
      if (hasR) {
        const tgt = (!v950BioSt || !v950BioSt.mode) ? v1320St.targetPlayer : null;
        if (tgt) {
          if (!v920St.v1320TargetRing) {
            const mesh = new THREE.Mesh(
              new THREE.RingGeometry(1.02, 1.36, 36),
              new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false })
            );
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.y = 0.082;
            v920St.scene.add(mesh);
            v920St.v1320TargetRing = mesh;
          }
          const pulse = 1.0 + Math.sin(performance.now() * 0.009) * 0.16;
          v920St.v1320TargetRing.visible = true;
          v920St.v1320TargetRing.position.set((Number(tgt.x) - 50) * 0.68, 0.082, (Number(tgt.y) - 50) * 1.05);
          v920St.v1320TargetRing.scale.set(pulse, pulse, 1);
        } else if (v920St.v1320TargetRing) {
          v920St.v1320TargetRing.visible = false;
        }
      }
      const now = performance.now();
      if ((now - __v1320HudTs) > 160) {
        __v1320HudTs = now;
        const pill = document.getElementById('v1320PassIntentPill');
        if (pill) {
          const txt = v1320St.passLabel || '';
          pill.classList.toggle('open', Boolean(txt));
          if (txt && pill.textContent !== txt) pill.textContent = txt;
        }
      }
    } finally {
      if (hasR && realRender) {
        v920St.renderer.render = realRender;
        realRender(v920St.scene, v920St.camera);
      }
    }
  };
}

// 3) Player Portal Lazy Guard: pomijaj ciężkie odświeżanie Karty FUT i Huba Wideo na zakładce Dziś!
if (typeof v1100RenderPpSeasonAndVideos === 'function') {
  const __v1320OrigPpSeason = v1100RenderPpSeasonAndVideos;
  v1100RenderPpSeasonAndVideos = function() {
    const ppRoot = document.getElementById('playerPortalRoot');
    const inPp = Boolean(ppRoot && ppRoot.style.display !== 'none');
    const tab = (typeof ppActiveTab !== 'undefined' && ppActiveTab) ? ppActiveTab : 'calendar';
    if (inPp && tab !== 'stats' && tab !== 'videos' && tab !== 'comms') return;
    __v1320OrigPpSeason();
  };
}


// ============================================================================
// COACHFORGE v141.0 — OCENA 360° PRO ENGINE
//   1) Period Metadata Modal (+ Nowy Okres / Opis okresu: temat, typ, daty, notatka)
//   2) Per-Card Metadata (Czego dotyczy, Typ oceny, Kto ocenia, Data) + Quick Tags
//   3) Multi-Card Saving by Unique ID (Zapisz / Zapisz jako NOWĄ / Nowa czysta / Duplikuj)
//   4) Crash-Proof Exports (Deep Normalization + Per-Row Excel/PDF/JSON + Full Multi-Tab Period .xlsx)
//   5) Player & Coach Saved Registries (Filters + Search + Direct Load by ID + WhatsApp Share)
//   6) Unsaved Changes Indicator + Local Draft Auto-Recovery
// ============================================================================

const v1330EvSt = {
  coachFilterPeriod: 'ALL',
  coachSearch: '',
  playerFilterPeriod: 'ALL',
  playerSearch: '',
  dirtyCoach: false,
  dirtyPlayer: false,
  backupKey: 'cf_ev360_draft_backup_v133'
};

const V1330_EVAL_TYPES = [
  'Samoocena',
  'Ocena Trenera',
  'Ocena Dyrektora / Koordynatora',
  'Ocena po rundzie',
  'Ocena po turnieju / obozie',
  'Ocena kontrolna / rozwojowa',
  'Weryfikacja 11v11 / Kwalifikacja',
  'Inna'
];

const V1330_QUICK_TOPICS_COACH = [
  'Samoocena po rundzie',
  'Ocena po turnieju',
  'Ocena Koordynatora',
  'Podsumowanie miesiąca',
  'Cele przed nową rundą',
  'Po stażu trenerskim'
];

const V1330_QUICK_TOPICS_PLAYER = [
  'Ocena po rundzie',
  'Weryfikacja 11v11',
  'Ocena po turnieju',
  'Postęp indywidualny (IDP)',
  'Kwalifikacja grupowa',
  'Rozmowa z rodzicem'
];

function v1330EnsurePeriodMeta() {
  if (typeof state === 'undefined' || !state) return {};
  if (!state.eval360PeriodMeta || typeof state.eval360PeriodMeta !== 'object') {
    state.eval360PeriodMeta = {};
  }
  return state.eval360PeriodMeta;
}

function v1330GetPeriodMeta(periodName) {
  const map = v1330EnsurePeriodMeta();
  const p = String(periodName || (state && state.activeEval360Period) || '');
  return (p && map[p]) ? map[p] : { topic: '', type: 'Runda / Półrocze', cohort: String((state && state.activeCohortYear) || '2013'), dateFrom: '', dateTo: '', note: '' };
}

// --- 1. DEEP NORMALIZATION (ELIMINATES ALL SILENT XLSX / PDF CRASHES!) ---
function v1330NormalizeCard(evObj, kind) {
  if (!evObj || typeof evObj !== 'object') return evObj;
  const isCoach = (kind === 'coach');
  const struct = isCoach ? (typeof EV360_COACH_STRUCT !== 'undefined' ? EV360_COACH_STRUCT : null) : (typeof EV360_PLAYER_STRUCT !== 'undefined' ? EV360_PLAYER_STRUCT : null);
  const cats = isCoach ? (typeof EV360_COACH_CATS !== 'undefined' ? EV360_COACH_CATS : []) : (typeof EV360_PLAYER_CATS !== 'undefined' ? EV360_PLAYER_CATS : []);
  if (!evObj.id) evObj.id = uid(isCoach ? 'ev360c' : 'ev360p');
  if (!evObj.date) evObj.date = getTodayIso();
  if (evObj.topic === undefined) evObj.topic = '';
  if (!evObj.evalType) evObj.evalType = isCoach ? 'Samoocena' : 'Ocena Trenera';
  if (!evObj.evaluator) evObj.evaluator = (typeof staffUser !== 'undefined' && staffUser && staffUser.name) ? staffUser.name : (isCoach ? (evObj.coachName || 'Trener') : 'Trener');

  if (!evObj.scores || typeof evObj.scores !== 'object') evObj.scores = {};
  if (struct) {
    Object.keys(struct).forEach(function(cat) {
      if (!evObj.scores[cat] || typeof evObj.scores[cat] !== 'object') evObj.scores[cat] = {};
      Object.keys(struct[cat]).forEach(function(sub) {
        if (!evObj.scores[cat][sub] || typeof evObj.scores[cat][sub] !== 'object') evObj.scores[cat][sub] = {};
        (struct[cat][sub] || []).forEach(function(it) {
          if (evObj.scores[cat][sub][it] === undefined || evObj.scores[cat][sub][it] === null) {
            evObj.scores[cat][sub][it] = '';
          }
        });
      });
    });
  }
  if (!evObj.texts || typeof evObj.texts !== 'object') evObj.texts = {};
  ['Podsumowanie'].concat(cats).forEach(function(c) {
    if (!evObj.texts[c] || typeof evObj.texts[c] !== 'object') {
      evObj.texts[c] = { analiza: '', zalecenia: '', wlasna_analiza: '', wlasna_zalecenia: '' };
    }
  });
  return evObj;
}

// --- 2. UNSAVED INDICATOR & AUTO-DRAFT BACKUP IN LOCALSTORAGE ---
function v1330MarkDirty(kind, isDirty) {
  if (kind === 'coach') v1330EvSt.dirtyCoach = Boolean(isDirty);
  else v1330EvSt.dirtyPlayer = Boolean(isDirty);

  const el = document.getElementById(kind === 'coach' ? 'v1330DirtyCoach' : 'v1330DirtyPlayer');
  if (el) el.classList.toggle('show', Boolean(isDirty));

  try {
    const raw = JSON.parse(localStorage.getItem(v1330EvSt.backupKey) || '{}') || {};
    if (isDirty) {
      const dr = kind === 'coach' ? ev360DraftCoach : ev360DraftPlayer;
      if (dr) raw[kind] = { ts: Date.now(), card: JSON.parse(JSON.stringify(dr)) };
    } else {
      delete raw[kind];
    }
    localStorage.setItem(v1330EvSt.backupKey, JSON.stringify(raw));
  } catch (e) {}
}

function v1330CheckDraftRecovery(kind) {
  const bar = document.getElementById(kind === 'coach' ? 'v1330RecoveryCoach' : 'v1330RecoveryPlayer');
  if (!bar) return;
  try {
    const raw = JSON.parse(localStorage.getItem(v1330EvSt.backupKey) || '{}') || {};
    const bk = raw[kind];
    const cur = kind === 'coach' ? ev360DraftCoach : ev360DraftPlayer;
    if (bk && bk.card && (Date.now() - Number(bk.ts || 0)) < 1000 * 60 * 60 * 48) {
      const sameId = cur && bk.card.id === cur.id;
      const isDirtyNow = kind === 'coach' ? v1330EvSt.dirtyCoach : v1330EvSt.dirtyPlayer;
      if (!isDirtyNow && (!sameId || JSON.stringify(bk.card.scores) !== JSON.stringify(cur.scores))) {
        const who = kind === 'coach' ? (bk.card.coachName || 'Trener') : (bk.card.playerName || 'Zawodnik');
        bar.classList.add('show');
        bar.innerHTML =
          '<span>🛟 Wykryto niezapisaną kopię roboczą: <strong>' + esc(who) + '</strong>' + (bk.card.topic ? (' — ' + esc(bk.card.topic)) : '') + ' (' + esc(bk.card.period || '') + ')</span>' +
          '<div style="display:flex;gap:5px;">' +
            '<button type="button" class="btn btn-sm btn-green" onclick="v1330RestoreDraftBackup(\'' + kind + '\')">↩️ Przywróć kopię</button>' +
            '<button type="button" class="btn btn-sm" onclick="v1330DismissDraftBackup(\'' + kind + '\')">✕ Odrzuć</button>' +
          '</div>';
        return;
      }
    }
  } catch (e) {}
  bar.classList.remove('show');
}

function v1330RestoreDraftBackup(kind) {
  try {
    const raw = JSON.parse(localStorage.getItem(v1330EvSt.backupKey) || '{}') || {};
    const bk = raw[kind];
    if (!bk || !bk.card) return;
    if (kind === 'coach') {
      ev360DraftCoach = v1330NormalizeCard(bk.card, 'coach');
      ev360SelectedCoachId = ev360DraftCoach.coachId;
      if (ev360DraftCoach.period && state.eval360Periods.indexOf(ev360DraftCoach.period) >= 0) state.activeEval360Period = ev360DraftCoach.period;
      renderEv360CoachPane();
    } else {
      ev360DraftPlayer = v1330NormalizeCard(bk.card, 'player');
      ev360SelectedPlayerId = ev360DraftPlayer.playerId;
      if (ev360DraftPlayer.period && state.eval360Periods.indexOf(ev360DraftPlayer.period) >= 0) state.activeEval360Period = ev360DraftPlayer.period;
      renderEv360PlayerWorkspace();
    }
    v1330MarkDirty(kind, true);
    const bar = document.getElementById(kind === 'coach' ? 'v1330RecoveryCoach' : 'v1330RecoveryPlayer');
    if (bar) bar.classList.remove('show');
    toast('🛟 Przywrócono niezapisaną kopię roboczą — kliknij „Zapisz”, aby utrwalić ją w bazie!');
  } catch (e) {}
}

function v1330DismissDraftBackup(kind) {
  v1330MarkDirty(kind, false);
  const bar = document.getElementById(kind === 'coach' ? 'v1330RecoveryCoach' : 'v1330RecoveryPlayer');
  if (bar) bar.classList.remove('show');
}

// --- 3. PERIOD METADATA MODAL & CONTEXT STRIP ---
function v1330RenderPeriodContextStrip() {
  const box = document.getElementById('v1330PeriodContextStrip');
  if (!box || typeof state === 'undefined') return;
  const per = state.activeEval360Period || '';
  const m = v1330GetPeriodMeta(per);
  const pCnt = (state.eval360Players || []).filter(function(x) { return x && x.period === per; }).length;
  const cCnt = (state.eval360Coaches || []).filter(function(x) { return x && x.period === per; }).length;
  const dateRange = (m.dateFrom || m.dateTo) ? ((m.dateFrom || '…') + ' → ' + (m.dateTo || '…')) : '';

  box.innerHTML =
    '<div style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:220px;">' +
      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<span class="v1330-chip" style="border-color:rgba(59,130,246,0.55);">📌 ' + esc(m.type || 'Runda / Półrocze') + '</span>' +
        (m.cohort ? '<span class="v1330-chip">🏟️ ' + esc(m.cohort) + '</span>' : '') +
        (dateRange ? '<span class="v1330-chip">📅 ' + esc(dateRange) + '</span>' : '') +
        '<span class="v1330-chip">🏃 Zawodnicy: ' + pCnt + '</span>' +
        '<span class="v1330-chip">🧑‍🏫 Sztab: ' + cCnt + '</span>' +
      '</div>' +
      '<div style="font-size:12px;color:var(--muted);">' +
        (m.topic ? ('<strong>Czego dotyczy okres:</strong> ' + esc(m.topic)) : '<em>Nie wpisano jeszcze opisu, czego dotyczy ten okres — kliknij „✏️ Opis okresu”.</em>') +
        (m.note ? (' • <span style="color:var(--text);">' + esc(m.note) + '</span>') : '') +
      '</div>' +
    '</div>' +
    '<button type="button" class="btn btn-sm btn-blue" onclick="v1330OpenPeriodModal(true)">✏️ Opis okresu</button>';
}

function v1330OpenPeriodModal(editCurrent) {
  if (!requireCoach()) return;
  const isEdit = Boolean(editCurrent);
  const per = state.activeEval360Period || '';
  const m = isEdit ? v1330GetPeriodMeta(per) : { topic: '', type: 'Runda / Półrocze', cohort: String(state.activeCohortYear || '2013'), dateFrom: getTodayIso(), dateTo: '', note: '' };

  const ttl = document.getElementById('v1330PeriodModalTitle');
  if (ttl) ttl.textContent = isEdit ? ('✏️ Opis okresu: ' + per) : '⭐ Nowy Okres Oceny 360°';
  document.getElementById('v1330PerEditOrigName').value = isEdit ? per : '';
  document.getElementById('v1330PerName').value = isEdit ? per : '';
  document.getElementById('v1330PerType').value = m.type || 'Runda / Półrocze';
  document.getElementById('v1330PerTopic').value = m.topic || '';
  document.getElementById('v1330PerCohort').value = m.cohort || String(state.activeCohortYear || '2013');
  document.getElementById('v1330PerFrom').value = m.dateFrom || '';
  document.getElementById('v1330PerTo').value = m.dateTo || '';
  document.getElementById('v1330PerNote').value = m.note || '';
  const delBtn = document.getElementById('v1330PerDelBtn');
  if (delBtn) delBtn.style.display = (isEdit && Array.isArray(state.eval360Periods) && state.eval360Periods.length > 1) ? '' : 'none';
  openModal('v1330PeriodMetaModal');
}

function v1330SavePeriodModal() {
  if (!requireCoach()) return;
  const orig = String(document.getElementById('v1330PerEditOrigName').value || '').trim();
  const clean = String(document.getElementById('v1330PerName').value || '').trim();
  if (!clean) return toast('⚠️ Wpisz nazwę okresu oceny (np. Zima 2026/27).');

  const metaObj = {
    type: document.getElementById('v1330PerType').value || 'Runda / Półrocze',
    topic: String(document.getElementById('v1330PerTopic').value || '').trim(),
    cohort: String(document.getElementById('v1330PerCohort').value || '').trim(),
    dateFrom: document.getElementById('v1330PerFrom').value || '',
    dateTo: document.getElementById('v1330PerTo').value || '',
    note: String(document.getElementById('v1330PerNote').value || '').trim()
  };

  const map = v1330EnsurePeriodMeta();
  if (orig && orig !== clean) {
    // Rename existing period across all records!
    const idx = state.eval360Periods.indexOf(orig);
    if (idx >= 0) state.eval360Periods[idx] = clean;
    else if (state.eval360Periods.indexOf(clean) === -1) state.eval360Periods.push(clean);
    (state.eval360Players || []).forEach(function(e) { if (e && e.period === orig) e.period = clean; });
    (state.eval360Coaches || []).forEach(function(e) { if (e && e.period === orig) e.period = clean; });
    delete map[orig];
  } else if (state.eval360Periods.indexOf(clean) === -1) {
    state.eval360Periods.push(clean);
  }
  map[clean] = metaObj;
  state.activeEval360Period = clean;
  if (!orig) {
    ev360DraftPlayer = null;
    ev360DraftCoach = null;
  } else {
    if (ev360DraftPlayer && ev360DraftPlayer.period === orig) ev360DraftPlayer.period = clean;
    if (ev360DraftCoach && ev360DraftCoach.period === orig) ev360DraftCoach.period = clean;
  }

  closeModal('v1330PeriodMetaModal');
  renderEval360Tab();
  saveToCloud(true);
  toast('✅ Zapisano okres Oceny 360°: ' + clean);
}

function v1330DeleteActivePeriod() {
  const orig = String(document.getElementById('v1330PerEditOrigName').value || '').trim();
  if (!orig || !Array.isArray(state.eval360Periods) || state.eval360Periods.length <= 1) return;
  if (!confirm('Usunąć okres „' + orig + '” z listy okresów? (Zapisane karty z tego okresu pozostaną w bazie do wglądu pod filtrem „Wszystkie okresy”.)')) return;
  state.eval360Periods = state.eval360Periods.filter(function(p) { return p !== orig; });
  state.activeEval360Period = state.eval360Periods[0];
  closeModal('v1330PeriodMetaModal');
  renderEval360Tab();
  saveToCloud(true);
  toast('🗑️ Usunięto okres: ' + orig);
}

// Podmień stare window.prompt() w ev360AddPeriod oraz ev360AddManualCoach na czyste modale!
ev360AddPeriod = function() { v1330OpenPeriodModal(false); };

ev360AddManualCoach = function() {
  if (!requireCoach()) return;
  document.getElementById('v1330NewCoachName').value = '';
  document.getElementById('v1330NewCoachTeams').value = String((state && state.activeCohortYear) || '2013');
  document.getElementById('v1330NewCoachTopic').value = v1330GetPeriodMeta(state.activeEval360Period).topic || '';
  openModal('v1330AddCoachModal');
};

function v1330ConfirmAddManualCoach() {
  const name = String(document.getElementById('v1330NewCoachName').value || '').trim();
  if (!name) return toast('⚠️ Wpisz imię i nazwisko trenera.');
  const cid = uid('c_ext');
  ev360SelectedCoachId = cid;
  ev360DraftCoach = v1330NormalizeCard({
    id: uid('ev360c'),
    coachId: cid,
    coachName: name,
    teams: String(document.getElementById('v1330NewCoachTeams').value || '2013').trim(),
    role: document.getElementById('v1330NewCoachRole').value || 'Trener',
    license: document.getElementById('v1330NewCoachLic').value || '',
    period: state.activeEval360Period,
    date: getTodayIso(),
    topic: String(document.getElementById('v1330NewCoachTopic').value || '').trim(),
    evalType: 'Ocena Koordynatora',
    evaluator: (typeof staffUser !== 'undefined' && staffUser && staffUser.name) ? staffUser.name : 'Administrator',
    includeScouting: true,
    scores: ev360MakeEmptyScores(EV360_COACH_STRUCT),
    texts: ev360MakeEmptyTexts(EV360_COACH_CATS),
    catAvgs: {},
    globalAvg: 0
  }, 'coach');
  closeModal('v1330AddCoachModal');
  ev360SaveCoachEval(true, false);
  renderEv360CoachPane();
}

// --- 4. PER-CARD METADATA BAR (CZEGO DOTYCZY / TYP / KTO OCENIA / DATA) ---
function v1330RenderCardMetaBar(kind) {
  const isCoach = (kind === 'coach');
  const box = document.getElementById(isCoach ? 'v1330CoachCardMetaBox' : 'v1330PlayerCardMetaBox');
  const draft = isCoach ? ev360DraftCoach : ev360DraftPlayer;
  if (!box || !draft) return;
  v1330NormalizeCard(draft, kind);

  const curType = draft.evalType || (isCoach ? 'Samoocena' : 'Ocena Trenera');
  const types = V1330_EVAL_TYPES.indexOf(curType) >= 0 ? V1330_EVAL_TYPES : [curType].concat(V1330_EVAL_TYPES);
  const qTags = isCoach ? V1330_QUICK_TOPICS_COACH : V1330_QUICK_TOPICS_PLAYER;
  const inDb = (isCoach ? state.eval360Coaches : state.eval360Players).some(function(e) { return e && e.id === draft.id; });

  box.innerHTML =
    '<div class="field">' +
      '<label>📌 Czego dotyczy ta ocena / Tytuł karty ' + (inDb ? '<span class="badge b-green" style="font-size:9.5px;margin-left:4px;">W bazie</span>' : '<span class="badge b-orange" style="font-size:9.5px;margin-left:4px;">Nowa karta</span>') + '</label>' +
      '<input id="v1330TopicInp_' + kind + '" value="' + esc(draft.topic || '') + '" placeholder="np. Samoocena po rundzie jesiennej, Turniej Białystok..." oninput="v1330UpdateCardMeta(\'' + kind + '\',\'topic\',this.value)">' +
    '</div>' +
    '<div class="field">' +
      '<label>🏷️ Typ oceny</label>' +
      '<select onchange="v1330UpdateCardMeta(\'' + kind + '\',\'evalType\',this.value)">' +
        types.map(function(t) { return '<option value="' + esc(t) + '"' + (t === curType ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') +
      '</select>' +
    '</div>' +
    '<div class="field">' +
      '<label>✍️ Kto ocenia</label>' +
      '<input value="' + esc(draft.evaluator || '') + '" placeholder="Imię / rola oceniającego" oninput="v1330UpdateCardMeta(\'' + kind + '\',\'evaluator\',this.value)">' +
    '</div>' +
    '<div class="field">' +
      '<label>📅 Data oceny</label>' +
      '<input type="date" value="' + esc(draft.date || getTodayIso()) + '" onchange="v1330UpdateCardMeta(\'' + kind + '\',\'date\',this.value)">' +
    '</div>' +
    '<div class="v1330-quick-tags">' +
      '<span style="font-size:10.5px;color:var(--muted);font-weight:700;">Szybki temat:</span>' +
      qTags.map(function(tg) {
        return '<button type="button" class="v1330-qtag" onclick="v1330ApplyQuickTopic(\'' + kind + '\',' + q(tg) + ')">+ ' + esc(tg) + '</button>';
      }).join('') +
      '<button type="button" class="v1330-qtag" style="border-color:rgba(56,189,248,0.55);color:#38bdf8;" onclick="v1330DuplicateCardAsNew(\'' + kind + '\')" title="Utwórz kopię bieżącej karty jako nowy, niezależny zapis">📋 Duplikuj jako nową</button>' +
    '</div>';
}

function v1330UpdateCardMeta(kind, field, val) {
  const draft = (kind === 'coach') ? ev360DraftCoach : ev360DraftPlayer;
  if (!draft) return;
  draft[field] = val;
  v1330MarkDirty(kind, true);
}

function v1330ApplyQuickTopic(kind, tagTxt) {
  const inp = document.getElementById('v1330TopicInp_' + kind);
  if (inp) inp.value = tagTxt;
  v1330UpdateCardMeta(kind, 'topic', tagTxt);
}

function v1330StartBlankCard(kind) {
  if (!requireCoach()) return;
  const per = state.activeEval360Period;
  const pMeta = v1330GetPeriodMeta(per);
  if (kind === 'coach') {
    const cid = ev360SelectedCoachId || 'admin';
    const meta = ev360GetStaffPool().find(function(x) { return x.id === cid; }) || { name: 'Trener', role: 'Trener', license: '' };
    ev360DraftCoach = v1330NormalizeCard({
      id: uid('ev360c'),
      coachId: cid,
      coachName: meta.name,
      teams: meta.groupScope && meta.groupScope !== 'ALL' ? meta.groupScope : String(state.activeCohortYear || '2013'),
      role: meta.role || 'Trener',
      license: meta.license || '',
      period: per,
      date: getTodayIso(),
      topic: pMeta.topic || '',
      evalType: 'Samoocena',
      evaluator: (typeof staffUser !== 'undefined' && staffUser && staffUser.name) ? staffUser.name : meta.name,
      includeScouting: true,
      scores: ev360MakeEmptyScores(EV360_COACH_STRUCT),
      texts: ev360MakeEmptyTexts(EV360_COACH_CATS),
      catAvgs: {},
      globalAvg: 0
    }, 'coach');
    v1330MarkDirty('coach', false);
    renderEv360CoachPane();
    toast('🆕 Otwarto nową czystą kartę trenera — po wypełnieniu kliknij „💾 Zapisz”!');
  } else {
    const pid = ev360SelectedPlayerId;
    const pl = (state.players || []).find(function(x) { return x.id === pid; });
    ev360DraftPlayer = v1330NormalizeCard({
      id: uid('ev360p'),
      playerId: pid,
      playerName: pl ? pl.name : pid,
      period: per,
      date: getTodayIso(),
      topic: pMeta.topic || '',
      evalType: 'Ocena Trenera',
      evaluator: (typeof staffUser !== 'undefined' && staffUser && staffUser.name) ? staffUser.name : 'Trener',
      coachName: (typeof staffUser !== 'undefined' && staffUser && staffUser.name) ? staffUser.name : 'Trener',
      publishedToPlayer: false,
      scores: ev360MakeEmptyScores(EV360_PLAYER_STRUCT),
      texts: ev360MakeEmptyTexts(EV360_PLAYER_CATS),
      catAvgs: {},
      globalAvg: 0
    }, 'player');
    v1330MarkDirty('player', false);
    renderEv360PlayerWorkspace();
    toast('🆕 Otwarto nową czystą kartę zawodnika — po wypełnieniu kliknij „💾 Zapisz”!');
  }
}

function v1330DuplicateCardAsNew(kind) {
  const draft = (kind === 'coach') ? ev360DraftCoach : ev360DraftPlayer;
  if (!draft) return;
  draft.id = uid(kind === 'coach' ? 'ev360c' : 'ev360p');
  draft.date = getTodayIso();
  draft.topic = (draft.topic ? (draft.topic + ' (kopia)') : 'Nowa ocena');
  v1330MarkDirty(kind, true);
  v1330RenderCardMetaBar(kind);
  toast('📋 Utworzono roboczą kopię jako NOWĄ kartę — zmień opis i kliknij „💾 Zapisz”!');
}

// --- 5. FIXED SAVING BY UNIQUE ID (COACH & PLAYER — SUPPORTS MULTIPLE CARDS PER PERIOD!) ---
ev360SaveCoachEval = function(showMsg, forceNew) {
  if (!requireCoach() || !ev360DraftCoach) return;
  if (!ev360IsAdmin() && staffUser && staffUser.id && ev360DraftCoach.coachId !== staffUser.id) {
    return toast('🔒 Możesz zapisać wyłącznie własną kartę samooceny.');
  }
  v1330NormalizeCard(ev360DraftCoach, 'coach');
  ev360DraftCoach.period = state.activeEval360Period || ev360DraftCoach.period || 'Jesień 2026';
  if (forceNew) {
    ev360DraftCoach.id = uid('ev360c');
  }
  const calc = ev360CalcAvgs(ev360DraftCoach.scores, EV360_COACH_CATS, ev360DraftCoach.includeScouting === false ? 'Scouting' : null);
  ev360DraftCoach.catAvgs = calc.catAvgs;
  ev360DraftCoach.globalAvg = calc.globalAvg;
  ev360DraftCoach.updatedAt = getTodayIso() + ' ' + getNowTime();

  const copy = JSON.parse(JSON.stringify(ev360DraftCoach));
  if (!Array.isArray(state.eval360Coaches)) state.eval360Coaches = [];
  const idx = forceNew ? -1 : state.eval360Coaches.findIndex(function(e) { return e && e.id === copy.id; });
  if (idx >= 0) state.eval360Coaches[idx] = copy;
  else state.eval360Coaches.unshift(copy);

  v1330MarkDirty('coach', false);
  v1330RenderCardMetaBar('coach');
  v1330RenderPeriodContextStrip();
  renderEv360CoachDbTable();
  if (typeof renderEv360ProgressPane === 'function') { try { renderEv360ProgressPane(); } catch (e) {} }
  saveToCloud(true);
  if (showMsg) {
    toast((forceNew ? '➕ Zapisano jako NOWĄ kartę trenera: ' : '💾 Zapisano kartę trenera: ') + copy.coachName + (copy.topic ? (' — ' + copy.topic) : '') + ' (' + copy.globalAvg.toFixed(2) + '/10)');
  }
};

ev360SavePlayerEval = function(showMsg, forceNew) {
  if (!requireCoach() || !ev360DraftPlayer) return;
  v1330NormalizeCard(ev360DraftPlayer, 'player');
  ev360DraftPlayer.period = state.activeEval360Period || ev360DraftPlayer.period || 'Jesień 2026';
  if (forceNew) {
    ev360DraftPlayer.id = uid('ev360p');
  }
  const calc = ev360CalcAvgs(ev360DraftPlayer.scores, EV360_PLAYER_CATS, null);
  ev360DraftPlayer.catAvgs = calc.catAvgs;
  ev360DraftPlayer.globalAvg = calc.globalAvg;
  ev360DraftPlayer.updatedAt = getTodayIso() + ' ' + getNowTime();
  const pl = (state.players || []).find(function(x) { return x.id === ev360DraftPlayer.playerId; });
  if (pl) ev360DraftPlayer.playerName = pl.name;

  const copy = JSON.parse(JSON.stringify(ev360DraftPlayer));
  if (!Array.isArray(state.eval360Players)) state.eval360Players = [];
  const idx = forceNew ? -1 : state.eval360Players.findIndex(function(e) { return e && e.id === copy.id; });
  if (idx >= 0) state.eval360Players[idx] = copy;
  else state.eval360Players.unshift(copy);

  v1330MarkDirty('player', false);
  v1330RenderCardMetaBar('player');
  v1330RenderPeriodContextStrip();
  renderEv360PlayerSelector();
  v1330RenderPlayerDbTable();
  if (typeof renderEv360ProgressPane === 'function') { try { renderEv360ProgressPane(); } catch (e) {} }
  saveToCloud(true);
  if (showMsg) {
    toast((forceNew ? '➕ Zapisano jako NOWĄ kartę zawodnika: ' : '💾 Zapisano kartę 360°: ') + copy.playerName + (copy.topic ? (' — ' + copy.topic) : '') + ' (' + copy.globalAvg.toFixed(2) + '/10)');
  }
};

// Oznaczaj kartę jako zmienioną przy każdej edycji oceny lub opisu
if (typeof ev360UpdateCoachScore === 'function') {
  const __v1330OrigUCS = ev360UpdateCoachScore;
  ev360UpdateCoachScore = function(cat, sub, item, rawVal, delta) {
    __v1330OrigUCS(cat, sub, item, rawVal, delta);
    v1330MarkDirty('coach', true);
  };
}
if (typeof ev360UpdateCoachText === 'function') {
  const __v1330OrigUCT = ev360UpdateCoachText;
  ev360UpdateCoachText = function(cat, field, val) {
    __v1330OrigUCT(cat, field, val);
    v1330MarkDirty('coach', true);
  };
}
if (typeof ev360UpdatePlayerScore === 'function') {
  const __v1330OrigUPS = ev360UpdatePlayerScore;
  ev360UpdatePlayerScore = function(cat, sub, item, rawVal, delta) {
    __v1330OrigUPS(cat, sub, item, rawVal, delta);
    v1330MarkDirty('player', true);
  };
}
if (typeof ev360UpdatePlayerText === 'function') {
  const __v1330OrigUPT = ev360UpdatePlayerText;
  ev360UpdatePlayerText = function(cat, field, val) {
    __v1330OrigUPT(cat, field, val);
    v1330MarkDirty('player', true);
  };
}

// --- 6. LOAD EXACT CARD BY ID (FIXES PERIOD DROPDOWN SYNC + MULTI-CARDS!) ---
function v1330LoadCoachById(id) {
  const rec = (state.eval360Coaches || []).find(function(c) { return c && c.id === id; });
  if (!rec) return toast('Nie znaleziono zapisanej karty trenera.');
  if (rec.period) {
    if (state.eval360Periods.indexOf(rec.period) === -1) state.eval360Periods.push(rec.period);
    state.activeEval360Period = rec.period;
    const perSel = document.getElementById('ev360PeriodSel');
    if (perSel) {
      perSel.innerHTML = state.eval360Periods.map(function(p) {
        return '<option value="' + esc(p) + '"' + (p === state.activeEval360Period ? ' selected' : '') + '>' + esc(p) + '</option>';
      }).join('');
      perSel.value = rec.period;
    }
  }
  ev360SelectedCoachId = rec.coachId;
  ev360DraftCoach = v1330NormalizeCard(JSON.parse(JSON.stringify(rec)), 'coach');
  v1330MarkDirty('coach', false);
  v1330RenderPeriodContextStrip();
  renderEv360CoachPane();
  const wrap = document.getElementById('ev360CoachMainWrap');
  if (wrap) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('✏️ Wczytano kartę: ' + rec.coachName + (rec.topic ? (' — ' + rec.topic) : '') + ' (' + rec.period + ')');
}

function v1330LoadPlayerById(id) {
  const rec = (state.eval360Players || []).find(function(p) { return p && p.id === id; });
  if (!rec) return toast('Nie znaleziono zapisanej karty zawodnika.');
  if (rec.period) {
    if (state.eval360Periods.indexOf(rec.period) === -1) state.eval360Periods.push(rec.period);
    state.activeEval360Period = rec.period;
    const perSel = document.getElementById('ev360PeriodSel');
    if (perSel) {
      perSel.innerHTML = state.eval360Periods.map(function(p) {
        return '<option value="' + esc(p) + '"' + (p === state.activeEval360Period ? ' selected' : '') + '>' + esc(p) + '</option>';
      }).join('');
      perSel.value = rec.period;
    }
  }
  ev360SelectedPlayerId = rec.playerId;
  ev360DraftPlayer = v1330NormalizeCard(JSON.parse(JSON.stringify(rec)), 'player');
  v1330MarkDirty('player', false);
  v1330RenderPeriodContextStrip();
  renderEv360PlayerSelector();
  renderEv360PlayerWorkspace();
  const pane = document.getElementById('ev360Pane-player');
  if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
  toast('✏️ Wczytano kartę: ' + rec.playerName + (rec.topic ? (' — ' + rec.topic) : '') + ' (' + rec.period + ')');
}

// --- 7. SAFE WRAPPERS FOR EXACT XLSX / PDF / JSON EXPORTS + DIRECT EXPORT BY ID ---
if (typeof ev360BuildCoachExactXlsxBlob === 'function') {
  const __v1330OrigBuildCoachXlsx = ev360BuildCoachExactXlsxBlob;
  ev360BuildCoachExactXlsxBlob = function(evObj) {
    const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(evObj || {})), 'coach');
    if (clean.topic && clean.period && clean.period.indexOf(clean.topic) === -1) {
      clean.period = clean.period + ' — ' + clean.topic;
    }
    return __v1330OrigBuildCoachXlsx(clean);
  };
}
if (typeof ev360BuildPlayerExactXlsxBlob === 'function') {
  const __v1330OrigBuildPlayerXlsx = ev360BuildPlayerExactXlsxBlob;
  ev360BuildPlayerExactXlsxBlob = function(evObj, plObj) {
    const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(evObj || {})), 'player');
    if (clean.topic && clean.period && clean.period.indexOf(clean.topic) === -1) {
      clean.period = clean.period + ' — ' + clean.topic;
    }
    return __v1330OrigBuildPlayerXlsx(clean, plObj);
  };
}

ev360ExportSingleCoachExactXlsx = function(targetObj) {
  const obj = targetObj || ev360DraftCoach;
  if (!obj) return toast('Wybierz trenera');
  try {
    const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(obj)), 'coach');
    const blob = ev360BuildCoachExactXlsxBlob(clean);
    const fn = ev360SafeFilePart(clean.coachName, 'Trener') + '_karta_TRENERA_' + ev360SafeFilePart(clean.period, '') + (clean.topic ? ('_' + ev360SafeFilePart(clean.topic, '').slice(0, 24)) : '') + '.xlsx';
    downloadBlobFile(blob, fn);
    toast('📑 Pobrano kartę Excel 1:1 (Trener): ' + fn);
  } catch (err) {
    toast('⚠️ Błąd eksportu Excel: ' + (err && err.message ? err.message : err));
  }
};

ev360ExportSinglePlayerExactXlsx = function(targetObj) {
  const obj = targetObj || ev360DraftPlayer;
  if (!obj) return toast('Wybierz zawodnika');
  try {
    const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(obj)), 'player');
    const pl = (state.players || []).find(function(x) { return x.id === clean.playerId; });
    const blob = ev360BuildPlayerExactXlsxBlob(clean, pl);
    const fn = ev360SafeFilePart((pl && pl.name) || clean.playerName, 'Zawodnik') + '_karta_ZAWODNIKA_' + ev360SafeFilePart(clean.period, '') + (clean.topic ? ('_' + ev360SafeFilePart(clean.topic, '').slice(0, 24)) : '') + '.xlsx';
    downloadBlobFile(blob, fn);
    toast('📑 Pobrano kartę Excel 1:1 (Zawodnik): ' + fn);
  } catch (err) {
    toast('⚠️ Błąd eksportu Excel: ' + (err && err.message ? err.message : err));
  }
};

ev360ExportSingleCoachJson = function(targetObj) {
  const obj = targetObj || ev360DraftCoach;
  if (!obj) return toast('Wybierz trenera');
  const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(obj)), 'coach');
  const payload = {
    exportType: 'TRENER',
    id: clean.id,
    period: clean.period,
    periodMeta: v1330GetPeriodMeta(clean.period),
    date: clean.date || getTodayIso(),
    topic: clean.topic || '',
    evalType: clean.evalType || 'Samoocena',
    evaluator: clean.evaluator || '',
    coachId: clean.coachId,
    coachName: clean.coachName,
    coachInfo: { imieNazwisko: clean.coachName, roczniki: clean.teams || '', rola: clean.role || '', uprawnienia: clean.license || '' },
    includeScouting: clean.includeScouting !== false,
    scores: clean.scores,
    texts: clean.texts,
    catAvgs: clean.catAvgs,
    globalAvg: clean.globalAvg
  };
  downloadBlobFile(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'Karta_TRENERA_' + ev360SafeFilePart(clean.coachName, 'Trener') + '_' + ev360SafeFilePart(clean.period, '') + '.json');
  toast('💽 Pobrano kartę Trenera (JSON)!');
};

ev360ExportSinglePlayerJson = function(targetObj) {
  const obj = targetObj || ev360DraftPlayer;
  if (!obj) return toast('Wybierz zawodnika');
  const clean = v1330NormalizeCard(JSON.parse(JSON.stringify(obj)), 'player');
  const pl = (state.players || []).find(function(x) { return x.id === clean.playerId; }) || {};
  const payload = {
    exportType: 'ZAWODNIK',
    id: clean.id,
    period: clean.period,
    periodMeta: v1330GetPeriodMeta(clean.period),
    date: clean.date || getTodayIso(),
    topic: clean.topic || '',
    evalType: clean.evalType || 'Ocena Trenera',
    evaluator: clean.evaluator || '',
    playerId: clean.playerId,
    playerName: pl.name || clean.playerName,
    playerInfo: { imieNazwisko: pl.name || clean.playerName, rocznik: String(state.activeCohortYear || '2013'), grupa: getPlayerGroup(pl), imieNazwiskoTrenera: clean.evaluator || clean.coachName || '' },
    scores: clean.scores,
    texts: clean.texts,
    catAvgs: clean.catAvgs,
    globalAvg: clean.globalAvg,
    publishedToPlayer: Boolean(clean.publishedToPlayer)
  };
  downloadBlobFile(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'Karta_ZAWODNIKA_' + ev360SafeFilePart(payload.playerName, 'Zawodnik') + '_' + ev360SafeFilePart(clean.period, '') + '.json');
  toast('💽 Pobrano kartę Zawodnika (JSON)!');
};

function v1330ExportSavedCard(kind, id, fmt) {
  const list = (kind === 'coach') ? (state.eval360Coaches || []) : (state.eval360Players || []);
  const rec = list.find(function(x) { return x && x.id === id; });
  if (!rec) return toast('Nie znaleziono zapisanej karty.');
  if (fmt === 'xlsx') {
    if (kind === 'coach') ev360ExportSingleCoachExactXlsx(rec);
    else ev360ExportSinglePlayerExactXlsx(rec);
  } else if (fmt === 'json') {
    if (kind === 'coach') ev360ExportSingleCoachJson(rec);
    else ev360ExportSinglePlayerJson(rec);
  } else if (fmt === 'pdf') {
    if (kind === 'coach') {
      const prev = ev360DraftCoach;
      ev360DraftCoach = v1330NormalizeCard(JSON.parse(JSON.stringify(rec)), 'coach');
      try { ev360PrintCoachPdf(); } finally { ev360DraftCoach = prev; }
    } else {
      const prev = ev360DraftPlayer;
      ev360DraftPlayer = v1330NormalizeCard(JSON.parse(JSON.stringify(rec)), 'player');
      try { ev360PrintPlayerPdf(); } finally { ev360DraftPlayer = prev; }
    }
  }
}

// --- 8. ENHANCED FULL-PERIOD MULTI-TAB EXCEL & JSON EXPORTS ---
ev360ExportDbExcel = function() {
  try {
    const per = state.activeEval360Period || '';
    const pm = v1330GetPeriodMeta(per);
    const pList = (state.eval360Players || []).filter(function(e) { return e && e.period === per; }).sort(function(a, b) { return (b.globalAvg || 0) - (a.globalAvg || 0); });
    const cList = (state.eval360Coaches || []).filter(function(e) { return e && e.period === per; }).sort(function(a, b) { return (b.globalAvg || 0) - (a.globalAvg || 0); });

    const infoRows = [
      ['Pole', 'Wartość'],
      ['Okres Oceny 360°', per],
      ['Czego dotyczy okres', pm.topic || '—'],
      ['Rodzaj oceny', pm.type || 'Runda / Półrocze'],
      ['Rocznik / Drużyna', pm.cohort || String(state.activeCohortYear || '2013')],
      ['Zakres dat', (pm.dateFrom || '—') + ' do ' + (pm.dateTo || '—')],
      ['Notatka / kryteria', pm.note || '—'],
      ['Liczba ocen zawodników', pList.length],
      ['Liczba ocen sztabu (trenerów)', cList.length],
      ['Data wygenerowania eksportu', getTodayIso()]
    ];

    const pRows = [['Poz.', 'Zawodnik', 'Grupa', 'Data', 'Czego dotyczy', 'Typ oceny', 'Kto ocenia', 'Średnia 360°'].concat(EV360_PLAYER_CATS).concat(['Podsumowanie', 'Zalecenia'])];
    pList.forEach(function(e, i) {
      const pl = (state.players || []).find(function(x) { return x.id === e.playerId; }) || { name: e.playerName };
      pRows.push([i + 1, pl.name || e.playerName || '', getPlayerGroup(pl), e.date || '', e.topic || '', e.evalType || '', e.evaluator || e.coachName || '', Number(e.globalAvg || 0)]
        .concat(EV360_PLAYER_CATS.map(function(c) { return Number((e.catAvgs && e.catAvgs[c]) || 0); }))
        .concat([(e.texts && e.texts.Podsumowanie && e.texts.Podsumowanie.analiza) || '', (e.texts && e.texts.Podsumowanie && e.texts.Podsumowanie.zalecenia) || '']));
    });

    const cRows = [['Okres', 'Data', 'Czego dotyczy', 'Typ oceny', 'Kto ocenia', 'Trener', 'Drużyna', 'Rola', 'Licencja', 'Średnia'].concat(EV360_COACH_CATS).concat(['Podsumowanie', 'Cele i zalecenia'])];
    cList.forEach(function(c) {
      cRows.push([c.period || '', c.date || '', c.topic || '', c.evalType || '', c.evaluator || '', c.coachName || '', c.teams || '', c.role || '', c.license || '', Number(c.globalAvg || 0)]
        .concat(EV360_COACH_CATS.map(function(cat) { return Number((c.catAvgs && c.catAvgs[cat]) || 0); }))
        .concat([
          (c.texts && c.texts.Podsumowanie && (c.texts.Podsumowanie.wlasna_analiza || c.texts.Podsumowanie.analiza)) || '',
          (c.texts && c.texts.Podsumowanie && (c.texts.Podsumowanie.wlasna_zalecenia || c.texts.Podsumowanie.zalecenia)) || ''
        ]));
    });

    const blob = buildXlsxBlob([
      { name: 'Info_Okresu', title: '⭐ OKRES OCENY 360° — ' + per, subtitle: pm.topic || ('Wygenerowano: ' + getTodayIso()), rows: infoRows },
      { name: 'Zawodnicy_360', title: '🏃 OCENY 360° ZAWODNIKÓW — ' + per, subtitle: pm.topic || getTodayIso(), rows: pRows },
      { name: 'Sztab_Trenerzy', title: '🧑‍🏫 EWALUACJA SZTABU — ' + per, subtitle: pm.topic || getTodayIso(), rows: cRows }
    ]);
    downloadBlobFile(blob, 'CoachForge_Ocena360_' + ev360SafeFilePart(per, 'Okres') + '_' + getTodayIso() + '.xlsx');
    toast('📗 Pobrano pełny Excel okresu 360° (Info + Zawodnicy + Sztab)!');
  } catch (err) {
    toast('⚠️ Błąd eksportu bazy Excel: ' + (err && err.message ? err.message : err));
  }
};

ev360ExportCoachDbExcel = function() {
  try {
    const scope = v1330EvSt.coachFilterPeriod;
    const per = state.activeEval360Period || '';
    const list = (state.eval360Coaches || []).filter(function(c) {
      if (!c) return false;
      return scope === 'CURRENT' ? (c.period === per) : true;
    });
    const rows = [['Okres', 'Data', 'Czego dotyczy', 'Typ oceny', 'Kto ocenia', 'Trener', 'Drużyna', 'Rola', 'Licencja', 'Średnia'].concat(EV360_COACH_CATS).concat(['Podsumowanie', 'Cele i zalecenia'])];
    list.forEach(function(c) {
      rows.push([c.period || '', c.date || '', c.topic || '', c.evalType || '', c.evaluator || '', c.coachName || '', c.teams || '', c.role || '', c.license || '', Number(c.globalAvg || 0)]
        .concat(EV360_COACH_CATS.map(function(cat) { return Number((c.catAvgs && c.catAvgs[cat]) || 0); }))
        .concat([
          (c.texts && c.texts.Podsumowanie && (c.texts.Podsumowanie.wlasna_analiza || c.texts.Podsumowanie.analiza)) || '',
          (c.texts && c.texts.Podsumowanie && (c.texts.Podsumowanie.wlasna_zalecenia || c.texts.Podsumowanie.zalecenia)) || ''
        ]));
    });
    const blob = buildXlsxBlob([{ name: 'Ewaluacja_Sztabu', title: '🧑‍🏫 REJESTR OCEN SZTABU SZKOLENIOWEGO', subtitle: (scope === 'CURRENT' ? ('Okres: ' + per) : 'Wszystkie okresy') + ' • ' + getTodayIso(), rows: rows }]);
    downloadBlobFile(blob, 'CoachForge_Sztab_360_' + getTodayIso() + '.xlsx');
    toast('📗 Pobrano Excel Rejestru Sztabu (' + list.length + ' kart)!');
  } catch (err) {
    toast('⚠️ Błąd eksportu Sztabu .xlsx: ' + (err && err.message ? err.message : err));
  }
};

function v1330ExportCoachDbJson() {
  const payload = {
    exportType: 'ESKADRA_EVAL360_COACHES',
    savedAt: getTodayIso(),
    eval360Periods: state.eval360Periods || [],
    eval360PeriodMeta: v1330EnsurePeriodMeta(),
    eval360Coaches: state.eval360Coaches || []
  };
  downloadBlobFile(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'CoachForge_Sztab_360_' + getTodayIso() + '.json');
  toast('💽 Pobrano pełny rejestr Sztabu (JSON)!');
}

function v1330ExportPlayerDbJson() {
  const payload = {
    exportType: 'ESKADRA_EVAL360_PLAYERS',
    savedAt: getTodayIso(),
    eval360Periods: state.eval360Periods || [],
    eval360PeriodMeta: v1330EnsurePeriodMeta(),
    eval360Players: state.eval360Players || []
  };
  downloadBlobFile(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'CoachForge_Zawodnicy_360_' + getTodayIso() + '.json');
  toast('💽 Pobrano pełny rejestr Zawodników (JSON)!');
}

ev360ExportDbJson = function() {
  const payload = {
    exportType: 'ESKADRA_EVAL360',
    savedAt: getTodayIso(),
    eval360Periods: state.eval360Periods || [],
    eval360PeriodMeta: v1330EnsurePeriodMeta(),
    eval360Players: state.eval360Players || [],
    eval360Coaches: ev360IsAdmin() ? (state.eval360Coaches || []) : []
  };
  downloadBlobFile(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'CoachForge_Ocena360_PelnaKopia_' + getTodayIso() + '.json');
  toast('📥 Pobrano pełną kopię JSON Ocen 360° (z opisami okresów i kart)!');
};

// --- 9. WHATSAPP / SYSTEM SHARE TEXT SUMMARY FOR ANY CARD ---
function v1330CopyEvalWhatsapp(kind) {
  const isCoach = (kind === 'coach');
  const draft = isCoach ? ev360DraftCoach : ev360DraftPlayer;
  if (!draft) return toast('Najpierw otwórz kartę.');
  v1330NormalizeCard(draft, kind);
  const cats = isCoach ? (draft.includeScouting === false ? EV360_COACH_CATS.filter(function(c) { return c !== 'Scouting'; }) : EV360_COACH_CATS) : EV360_PLAYER_CATS;
  const calc = ev360CalcAvgs(draft.scores, isCoach ? EV360_COACH_CATS : EV360_PLAYER_CATS, (isCoach && draft.includeScouting === false) ? 'Scouting' : null);
  const who = isCoach ? (draft.coachName || 'Trener') : (draft.playerName || 'Zawodnik');
  const sumA = (draft.texts && draft.texts.Podsumowanie && (draft.texts.Podsumowanie.wlasna_analiza || draft.texts.Podsumowanie.analiza)) || '';
  const sumZ = (draft.texts && draft.texts.Podsumowanie && (draft.texts.Podsumowanie.wlasna_zalecenia || draft.texts.Podsumowanie.zalecenia)) || '';

  const txt =
    (isCoach ? '🧑‍🏫 OCENA TRENERA 360°: ' : '🏃 OCENA ZAWODNIKA 360°: ') + who + '\n' +
    '📅 Okres: ' + (draft.period || '') + (draft.date ? (' (' + draft.date + ')') : '') + '\n' +
    (draft.topic ? ('📌 Dotyczy: ' + draft.topic + '\n') : '') +
    '⭐ Średnia ogólna: ' + calc.globalAvg.toFixed(2) + ' / 10\n' +
    cats.map(function(c) { return '• ' + c + ': ' + Number(calc.catAvgs[c] || 0).toFixed(1) + '/10'; }).join('\n') +
    (sumA ? ('\n\n💬 Podsumowanie:\n' + sumA) : '') +
    (sumZ ? ('\n\n🎯 Cele / Zalecenia:\n' + sumZ) : '');

  if (navigator.share && window.innerWidth <= 900) {
    navigator.share({ title: 'Ocena 360° — ' + who, text: txt }).catch(function() {
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      toast('📲 Skopiowano podsumowanie oceny!');
    });
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function() { toast('📲 Skopiowano podsumowanie oceny do schowka (WhatsApp)!'); });
  } else {
    prompt('Skopiuj podsumowanie:', txt);
  }
}

// --- 10. UPGRADED COACH & PLAYER SAVED REGISTRIES (PER-ROW EXPORT + LOAD BY ID) ---
renderEv360CoachDbTable = function() {
  const box = document.getElementById('ev360CoachDbTable');
  if (!box) return;
  const per = state.activeEval360Period || '';
  const qStr = String(v1330EvSt.coachSearch || '').trim().toLowerCase();
  const list = (state.eval360Coaches || []).filter(function(c) {
    if (!c) return false;
    if (v1330EvSt.coachFilterPeriod === 'CURRENT' && c.period !== per) return false;
    if (qStr) {
      const hay = ((c.period || '') + ' ' + (c.coachName || '') + ' ' + (c.topic || '') + ' ' + (c.evalType || '') + ' ' + (c.role || '')).toLowerCase();
      if (hay.indexOf(qStr) === -1) return false;
    }
    return true;
  }).slice().sort(function(a, b) {
    return String(b.date || '').localeCompare(String(a.date || '')) || ((b.globalAvg || 0) - (a.globalAvg || 0));
  });

  if (!list.length) {
    box.innerHTML = '<p style="font-size:12px;color:var(--muted);margin:0;">Brak zapisanych ocen sztabu dla tego filtru. Wypełnij kartę powyżej i kliknij <strong>💾 Zapisz</strong> lub <strong>➕ Zapisz jako NOWĄ</strong>.</p>';
    return;
  }
  box.innerHTML = '<table class="stats-tbl"><thead><tr><th>Okres / Data</th><th>Czego dotyczy / Typ</th><th>Trener</th><th>Rola / Lic.</th><th>Średnia</th><th>Wczytaj &amp; Eksportuj</th></tr></thead><tbody>' +
    list.map(function(c) {
      const isCur = ev360DraftCoach && ev360DraftCoach.id === c.id;
      return '<tr' + (isCur ? ' style="background:rgba(249,115,22,0.10);"' : '') + '>' +
        '<td><strong>' + esc(c.period || '—') + '</strong><br><small style="color:var(--muted);">' + esc(c.date || '') + '</small></td>' +
        '<td><strong>' + esc(c.topic || '—') + '</strong><br><small style="color:var(--muted);">' + esc(c.evalType || 'Samoocena') + (c.evaluator ? (' • ' + esc(c.evaluator)) : '') + '</small></td>' +
        '<td><strong>' + esc(c.coachName || '') + '</strong>' + (c.teams ? ('<br><small style="color:var(--muted);">' + esc(c.teams) + '</small>') : '') + '</td>' +
        '<td>' + esc((c.role || '') + ' ' + (c.license || '')) + '</td>' +
        '<td><strong style="color:#fbbf24;">' + Number(c.globalAvg || 0).toFixed(2) + ' / 10</strong></td>' +
        '<td><div class="v1330-row-acts">' +
          '<button type="button" class="btn btn-sm btn-blue" onclick="v1330LoadCoachById(' + q(c.id) + ')">✏️ Wczytaj</button>' +
          '<button type="button" class="btn btn-sm btn-green" onclick="v1330ExportSavedCard(\'coach\',' + q(c.id) + ',\'xlsx\')" title="Pobierz kartę Excel (.xlsx)">📑 .xlsx</button>' +
          '<button type="button" class="btn btn-sm btn-orange" onclick="v1330ExportSavedCard(\'coach\',' + q(c.id) + ',\'pdf\')" title="Drukuj / Zapisz PDF A4">🖨️ PDF</button>' +
          '<button type="button" class="btn btn-sm" onclick="v1330ExportSavedCard(\'coach\',' + q(c.id) + ',\'json\')" title="Pobierz plik JSON">💽 JSON</button>' +
          '<button type="button" class="btn btn-sm btn-rose" onclick="ev360DeleteCoachEval(' + q(c.id) + ')" title="Usuń kartę">🗑️</button>' +
        '</div></td></tr>';
    }).join('') + '</tbody></table>';
};

function v1330RenderPlayerDbTable() {
  const box = document.getElementById('v1330PlayerDbTable');
  if (!box) return;
  const per = state.activeEval360Period || '';
  const qStr = String(v1330EvSt.playerSearch || '').trim().toLowerCase();
  const list = (state.eval360Players || []).filter(function(p) {
    if (!p) return false;
    if (v1330EvSt.playerFilterPeriod === 'CURRENT' && p.period !== per) return false;
    if (qStr) {
      const hay = ((p.period || '') + ' ' + (p.playerName || '') + ' ' + (p.topic || '') + ' ' + (p.evalType || '') + ' ' + (p.evaluator || '')).toLowerCase();
      if (hay.indexOf(qStr) === -1) return false;
    }
    return true;
  }).slice().sort(function(a, b) {
    return String(b.date || '').localeCompare(String(a.date || '')) || ((b.globalAvg || 0) - (a.globalAvg || 0));
  });

  if (!list.length) {
    box.innerHTML = '<p style="font-size:12px;color:var(--muted);margin:0;">Brak zapisanych ocen zawodników dla tego filtru. Wypełnij kartę powyżej i kliknij <strong>💾 Zapisz</strong> lub <strong>➕ Zapisz jako NOWĄ</strong>.</p>';
    return;
  }
  box.innerHTML = '<table class="stats-tbl"><thead><tr><th>Okres / Data</th><th>Czego dotyczy / Typ</th><th>Zawodnik</th><th>Średnia</th><th>Wczytaj &amp; Eksportuj</th></tr></thead><tbody>' +
    list.map(function(p) {
      const isCur = ev360DraftPlayer && ev360DraftPlayer.id === p.id;
      return '<tr' + (isCur ? ' style="background:rgba(56,189,248,0.10);"' : '') + '>' +
        '<td><strong>' + esc(p.period || '—') + '</strong><br><small style="color:var(--muted);">' + esc(p.date || '') + '</small></td>' +
        '<td><strong>' + esc(p.topic || '—') + '</strong><br><small style="color:var(--muted);">' + esc(p.evalType || 'Ocena Trenera') + (p.evaluator ? (' • ' + esc(p.evaluator)) : '') + '</small></td>' +
        '<td><strong>' + esc(p.playerName || '') + '</strong>' + (p.publishedToPlayer ? ' <span class="badge b-green" style="font-size:9px;">👁️ Panel</span>' : '') + '</td>' +
        '<td><strong style="color:#38bdf8;">' + Number(p.globalAvg || 0).toFixed(2) + ' / 10</strong></td>' +
        '<td><div class="v1330-row-acts">' +
          '<button type="button" class="btn btn-sm btn-blue" onclick="v1330LoadPlayerById(' + q(p.id) + ')">✏️ Wczytaj</button>' +
          '<button type="button" class="btn btn-sm btn-green" onclick="v1330ExportSavedCard(\'player\',' + q(p.id) + ',\'xlsx\')" title="Pobierz kartę Excel (.xlsx)">📑 .xlsx</button>' +
          '<button type="button" class="btn btn-sm btn-orange" onclick="v1330ExportSavedCard(\'player\',' + q(p.id) + ',\'pdf\')" title="Drukuj / Zapisz PDF A4">🖨️ PDF</button>' +
          '<button type="button" class="btn btn-sm" onclick="v1330ExportSavedCard(\'player\',' + q(p.id) + ',\'json\')" title="Pobierz plik JSON">💽 JSON</button>' +
          '<button type="button" class="btn btn-sm btn-rose" onclick="ev360DeletePlayerEval(' + q(p.id) + ');v1330RenderPlayerDbTable();" title="Usuń kartę">🗑️</button>' +
        '</div></td></tr>';
    }).join('') + '</tbody></table>';
}

// --- 11. HOOK RENDERERS SO METADATA STRIPS & REGISTRIES ALWAYS STAY IN SYNC ---
if (typeof renderEval360Tab === 'function') {
  const __v1330OrigRenderEvTab = renderEval360Tab;
  renderEval360Tab = function() {
    v1330EnsurePeriodMeta();
    __v1330OrigRenderEvTab();
    v1330RenderPeriodContextStrip();
  };
}
if (typeof renderEv360CoachPane === 'function') {
  const __v1330OrigRenderCoachPane = renderEv360CoachPane;
  renderEv360CoachPane = function() {
    __v1330OrigRenderCoachPane();
    v1330RenderCardMetaBar('coach');
    v1330CheckDraftRecovery('coach');
    v1330RenderPeriodContextStrip();
    // Zapewnij widoczność rejestru także dla zalogowanego trenera z własnymi ocenami!
    const dbW = document.getElementById('ev360CoachDbWrap');
    if (dbW && (ev360IsAdmin() || (state.eval360Coaches && state.eval360Coaches.length))) {
      dbW.style.display = 'block';
      renderEv360CoachDbTable();
    }
  };
}
if (typeof renderEv360PlayerWorkspace === 'function') {
  const __v1330OrigRenderPlWs = renderEv360PlayerWorkspace;
  renderEv360PlayerWorkspace = function() {
    __v1330OrigRenderPlWs();
    v1330RenderCardMetaBar('player');
    v1330CheckDraftRecovery('player');
    v1330RenderPlayerDbTable();
    v1330RenderPeriodContextStrip();
  };
}
if (typeof renderEv360ProgressPane === 'function') {
  const __v1330OrigRenderProg = renderEv360ProgressPane;
  renderEv360ProgressPane = function() {
    __v1330OrigRenderProg();
    // Wzbogać opcje w Progresie o opis „Czego dotyczy” i datę!
    ['ev360ProgOldDbSel', 'ev360ProgNewDbSel'].forEach(function(selId) {
      const sel = document.getElementById(selId);
      if (!sel) return;
      Array.from(sel.options).forEach(function(opt) {
        const val = opt.value || '';
        if (val.indexOf('C|') === 0) {
          const rec = (state.eval360Coaches || []).find(function(x) { return x && x.id === val.slice(2); });
          if (rec && (rec.topic || rec.date)) {
            opt.textContent = '🧑‍🏫 ' + (rec.coachName || '') + ' — ' + (rec.period || '') + (rec.topic ? (' [' + rec.topic + ']') : '') + (rec.date ? (' • ' + rec.date) : '') + ' (śr. ' + Number(rec.globalAvg || 0).toFixed(2) + ')';
          }
        } else if (val.indexOf('P|') === 0) {
          const rec = (state.eval360Players || []).find(function(x) { return x && x.id === val.slice(2); });
          if (rec && (rec.topic || rec.date)) {
            opt.textContent = '🏃 ' + (rec.playerName || '') + ' — ' + (rec.period || '') + (rec.topic ? (' [' + rec.topic + ']') : '') + (rec.date ? (' • ' + rec.date) : '') + ' (śr. ' + Number(rec.globalAvg || 0).toFixed(2) + ')';
          }
        }
      });
    });
  };
}

// Dopisz „Czego dotyczy” i „Kto ocenia” w drukowanym PDF Trenera i Zawodnika + fallback jeśli popup zablokowany!
if (typeof v51OpenCleanPdfWindow === 'function') {
  const __v1330OrigPdfWin = v51OpenCleanPdfWindow;
  v51OpenCleanPdfWindow = function(title, bodyHtml, landscape) {
    const w = window.open('', '_blank', 'width=960,height=780');
    if (w) {
      w.close();
      return __v1330OrigPdfWin(title, bodyHtml, landscape);
    }
    // Fallback na telefon/PWA z blokadą popupów: pobierz gotowy plik HTML A4 do druku / zapisu PDF!
    const htmlDoc = '<!DOCTYPE html><html lang="pl"><head><meta charset="UTF-8"><title>' + esc(title) + '</title><style>body{font-family:Segoe UI,Arial,sans-serif;padding:18px;color:#0f172a;max-width:920px;margin:0 auto;}table{width:100%;border-collapse:collapse;margin:10px 0;}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;}.hdr{display:flex;justify-content:space-between;align-items:center;padding:14px;background:#0f172a;color:#fff;border-radius:10px;margin-bottom:14px;}.hdr img{width:46px;height:46px;border-radius:8px;object-fit:cover;}.kpirow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;}.kpibox{border:1px solid #cbd5e1;border-radius:8px;padding:8px;background:#f8fafc;}.kpibox span{display:block;font-size:11px;color:#64748b;}.notebox{margin-top:10px;padding:10px;border-left:4px solid #f97316;background:#fff7ed;border-radius:6px;white-space:pre-wrap;}</style></head><body>' + bodyHtml + '<script>window.onload=function(){window.print();};</' + 'script></body></html>';
    downloadBlobFile(new Blob([htmlDoc], { type: 'text/html;charset=utf-8' }), ev360SafeFilePart(title, 'Raport_360') + '.html');
    toast('📄 Przeglądarka blokowała nowe okno — pobrano gotowy plik raportu A4 (otwórz i wybierz Drukuj → Zapisz jako PDF)!');
  };
}


// ============================================================================
// COACHFORGE v141.0 — LIVE PACKING & xT INTELLIGENCE ENGINE
// ============================================================================
const v1340St = { lastPackTs: 0, lastText: '' };

function v1340EstimateXt(x, y, atkDir) {
  // Uproszczony model Expected Threat (xT 0.01..0.32) — najwyższe w polu karnym i Strefie 14!
  const progY = (atkDir < 0) ? (100 - y) : y; // 0 = własna bramka, 100 = bramka rywala
  const centerBonus = Math.max(0, 1 - Math.abs(x - 50) / 38);
  let xt = 0.008 + Math.pow(Math.max(0, progY) / 100, 2.3) * 0.14 * (0.45 + 0.55 * centerBonus);
  if (progY >= 82 && Math.abs(x - 50) <= 22) xt += 0.14 * centerBonus; // Pole karne!
  else if (progY >= 68 && progY < 82 && Math.abs(x - 50) <= 18) xt += 0.05; // Strefa 14!
  return Math.min(0.38, xt);
}

function v1340ComputeLivePacking(sc) {
  if (!sc || !Array.isArray(sc.players) || !sc.ball) return null;
  if (typeof v1320St === 'undefined' || !v1320St.targetPlayer) return null;
  const tgt = v1320St.targetPlayer;
  const atkTeam = tgt.team || 'atk';
  const defTeam = (atkTeam === 'atk') ? 'def' : 'atk';
  const atkDir = (atkTeam === 'atk') ? -1 : 1;

  const bx = Number(sc.ball.x), by = Number(sc.ball.y);
  const tx = Number(tgt.x), ty = Number(tgt.y);
  const defs = sc.players.filter(function(p) { return p && p.team === defTeam && !p.gk; });
  let packed = 0;
  defs.forEach(function(d) {
    const dy = Number(d.y);
    const between = (atkDir < 0) ? (dy < by && dy > ty) : (dy > by && dy < ty);
    if (between) packed++;
  });
  const dXt = v1340EstimateXt(tx, ty, atkDir) - v1340EstimateXt(bx, by, atkDir);
  if (packed <= 0 && dXt < 0.015) return null;
  return { packed: packed, dXt: dXt };
}

if (typeof v920RenderWebGLFrame === 'function') {
  const __v1340OrigWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    __v1340OrigWebGL();
    const now = performance.now();
    if ((now - v1340St.lastPackTs) < 220) return;
    v1340St.lastPackTs = now;
    const pill = document.getElementById('v1340PackingPill');
    if (!pill) return;
    const sc = (typeof v910GetOrbitSceneData === 'function') ? v910GetOrbitSceneData() : null;
    const res = v1340ComputeLivePacking(sc);
    if (res) {
      const txt = '⚡ Packing: +' + res.packed + ' ryw. • xT ' + (res.dXt >= 0 ? '+' : '') + res.dXt.toFixed(2);
      pill.classList.add('open');
      if (pill.textContent !== txt) pill.textContent = txt;
    } else {
      pill.classList.remove('open');
    }
  };
}


// ============================================================================
// COACHFORGE v141.0 — COACH "DZIŚ NA BOISKU" CARD + ATHLETE POSITION FOCUS
//                     + 3D GOALKEEPER DIVE ANIMATION
// ============================================================================

function v1350RenderCoachTodayCard() {
  const vStart = document.getElementById('view-start');
  if (!vStart || typeof state === 'undefined' || !state) return;
  let card = document.getElementById('v1350CoachTodayCard');
  if (!card) {
    card = document.createElement('div');
    card.id = 'v1350CoachTodayCard';
    card.className = 'v1350-today-card';
    vStart.insertBefore(card, vStart.firstChild);
  }
  const today = (typeof getTodayIso === 'function') ? getTodayIso() : '';
  const yr = state.activeCohortYear || 2013;
  const evs = Array.isArray(state.events) ? state.events : [];
  const todayEv = evs.find(function(e) { return e && e.date === today; });
  const nextEv = todayEv || evs.filter(function(e) { return e && e.date >= today; }).sort(function(a, b) { return String(a.date).localeCompare(String(b.date)); })[0];

  const topicTxt = todayEv
    ? ('<strong>Dziś:</strong> ' + esc(todayEv.title || todayEv.type || 'Trening') + (todayEv.time ? (' • ' + esc(todayEv.time)) : ''))
    : (nextEv
      ? ('<strong>Najbliższe:</strong> ' + esc(nextEv.date) + ' — ' + esc(nextEv.title || nextEv.type || 'Zajęcia'))
      : 'Brak zaplanowanych zajęć w najbliższych dniach.');

  const totalPls = Array.isArray(state.players) ? state.players.length : 0;
  card.innerHTML =
    '<div class="v1350-tc-head">' +
      '<strong style="font-size:13.5px;">🏟️ Dziś na Boisku • Rocznik ' + esc(String(yr)) + '</strong>' +
      '<span class="badge b-blue" style="font-size:10.5px;">👥 Kadra: ' + totalPls + '</span>' +
    '</div>' +
    '<div class="v1350-tc-topic">' + topicTxt + '</div>' +
    '<div class="v1350-tc-acts">' +
      '<button type="button" class="btn btn-sm btn-green" onclick="switchTab(\'attendance\');if(typeof setV54AttViewMode===\'function\')setV54AttViewMode(\'tiles\');">✅ Obecność</button>' +
      '<button type="button" class="btn btn-sm btn-orange" onclick="if(typeof openV75RampModal===\'function\')openV75RampModal();">⏱️ RAMP 15\'</button>' +
      '<button type="button" class="btn btn-sm btn-blue" onclick="switchTab(\'matchIntel\')">📡 Mecz LIVE</button>' +
      '<button type="button" class="btn btn-sm btn-violet" onclick="switchTab(\'aeroplan\')">🤖 AeroPlan</button>' +
    '</div>';
}

function v1350RenderAthletePosFocusCard() {
  const d = (typeof activePlayerData !== 'undefined') ? activePlayerData : null;
  const ppHero = document.getElementById('v1080AthleteHeroBox');
  if (!d || !d.player || !ppHero) return;
  let box = document.getElementById('v1350PpPosCard');
  if (!box) {
    box = document.createElement('div');
    box.id = 'v1350PpPosCard';
    box.className = 'v1350-pp-pos-card';
    const exp = document.getElementById('v1310PpExpressBar');
    if (exp && exp.nextSibling) ppHero.parentNode.insertBefore(box, exp.nextSibling);
    else ppHero.parentNode.insertBefore(box, ppHero.nextSibling);
  }
  const p = d.player;
  const posNum = String(p.mainPos || '8');
  const posName = (typeof POS_LABELS !== 'undefined' && POS_LABELS[posNum]) ? POS_LABELS[posNum] : '';
  box.innerHTML =
    '<div><strong>🎯 Twoja Pozycja: #' + esc(posNum) + (posName ? (' ' + esc(posName)) : '') + '</strong><br>' +
    '<small style="color:var(--muted);">Szybki dostęp do zadań taktycznych, SFG i karty rozwoju</small></div>' +
    '<button type="button" class="btn btn-sm btn-green" onclick="if(typeof v910PpSelectZone===\'function\')v910PpSelectZone(\'train\');if(typeof v1160SetPpTactFilter===\'function\')setTimeout(function(){v1160SetPpTactFilter(\'sfg\');},120);">🚀 Moje SFG &amp; Zadania</button>';
}

// 3D Goalkeeper Shot-Dive Animation when fast shot heads toward goal!
if (typeof v920RenderWebGLFrame === 'function') {
  const __v1350OrigWebGL = v920RenderWebGLFrame;
  v920RenderWebGLFrame = function() {
    __v1350OrigWebGL();
    if (!window.THREE || !v920St || !v920St.playerMeshes) return;
    if (typeof v1010BrainSt === 'undefined' || !v1010BrainSt.active || !v1010BrainSt.ball) return;
    const b = v1010BrainSt.ball;
    const spd = Math.hypot(Number(b.vx || 0), Number(b.vy || 0));
    const isShot = spd > 38 && (b.y < 22 || b.y > 78);
    Object.keys(v920St.playerMeshes).forEach(function(pid) {
      const m = v920St.playerMeshes[pid];
      const ud = m && m.userData;
      if (!ud || !ud.bodyRoot) return;
      const isGk = pid.endsWith('1') && (pid === 'a1' || pid === 'd1');
      if (!isGk) return;
      const nearMyGoal = (pid === 'd1' && b.y < 22 && b.vy < -15) || (pid === 'a1' && b.y > 78 && b.vy > 15);
      const targetRoll = (isShot && nearMyGoal) ? (b.x > 50 ? -0.95 : 0.95) : 0;
      ud.bodyRoot.rotation.z += (targetRoll - ud.bodyRoot.rotation.z) * 0.22;
    });
  };
}

if (typeof renderAll === 'function') {
  const __v1350OrigRenderAll = renderAll;
  renderAll = function() {
    __v1350OrigRenderAll();
    try { v1350RenderCoachTodayCard(); } catch (e) {}
  };
}
if (typeof v1080RenderAthleteHero === 'function') {
  const __v1350OrigHero = v1080RenderAthleteHero;
  v1080RenderAthleteHero = function() {
    __v1350OrigHero();
    try { v1350RenderAthletePosFocusCard(); } catch (e) {}
  };
}

setTimeout(function() {
  try {
    v1350RenderCoachTodayCard();
    v1350RenderAthletePosFocusCard();
  } catch (e) {}
}, 620);


// ============================================================================
// COACHFORGE v141.0 — CENTRUM ZADAŃ INDYWIDUALNYCH (MOTORYKA/TERMINY)
//                     + SYSTEM DYŻURNYCH TYGODNIA (LOSOWANIE BEZ POWTÓRZEŃ + AUTO-ZASTĘPSTWO)
// ============================================================================

const V1390_TASK_PRESETS = {
  mob:  { cat: 'Motoryka',    place: 'today', title: 'Mobilność bioder i stawu skokowego (10 min)', desc: '1) Krążenia bioder i 90/90 (2×40 s na stronę)\n2) Wykroki z rotacją tułowia (2×8 na nogę)\n3) Mobilizacja stawu skokowego przy ścianie (2×12 powt.). Spokojny oddech, zero bólu.' },
  core: { cat: 'Motoryka',    place: 'today', title: 'Stabilizacja Core / Plank (3 serie)', desc: '3 obwody (przerwa 45 s między obwodami):\n• Deska przodem (Plank) — 40 s\n• Deska bokiem — po 25 s na stronę\n• Dead-bug kontrolowany — 12 powt.' },
  foot: { cat: 'Motoryka',    place: 'today', title: 'Praca stóp i rytm + skakanka (10 min)', desc: '3 serie:\n• Skakanka obunóż / naprzemiennie — 45 s\n• Szybkie drobiące kroki (skip niski) — 20 s\n• Lądowanie na 1 nodze z pauzą 2 s (po 6 na nogę).' },
  cod:  { cat: 'Motoryka',    place: 'motor', title: 'Zwinność, hamowanie i zmiana kierunku (10 min)', desc: 'Ustaw 3 znaczniki w trójkąt co 4 m. 6 powtórzeń dynamicznego startu, niskiego hamowania i wyjścia w nowy kierunek (przerwa 40 s). Patrz przed siebie, nie w ziemię!' },
  tech: { cat: 'Technika',    place: 'today', title: 'Czucie piłki i słabsza noga (100 kontaktów)', desc: '1) 50 krótkich podań o ścianę słabszą nogą z przyjęciem kierunkowym\n2) 50 kontaktów żonglerki (podbicie + udo, cel: min. 10 z rzędu).' },
  rec:  { cat: 'Regeneracja', place: 'today', title: 'Rozciąganie statyczne i regeneracja po meczu (12 min)', desc: 'Po 40 s na każdą grupę (dwugłowe, czworogłowe, przywodziciele, pośladki, łydki) + 5 spokojnych głębokich wdechów na koniec.' }
};

function v1390EnsureSharedTasksState() {
  if (typeof state === 'undefined' || !state) return [];
  if (!Array.isArray(state.sharedTasks)) state.sharedTasks = [];
  return state.sharedTasks;
}

function v1390GetWeekStartIso(dateIso) {
  const iso = dateIso || (typeof getTodayIso === 'function' ? getTodayIso() : new Date().toISOString().slice(0, 10));
  const d = new Date(iso + 'T12:00:00');
  const dow = (d.getDay() + 6) % 7; // 0 = Mon .. 6 = Sun
  d.setDate(d.getDate() - dow);
  return d.toISOString().slice(0, 10);
}

function v1390WeeksBetween(isoA, isoB) {
  if (!isoA || !isoB) return 99;
  const a = new Date(isoA + 'T12:00:00').getTime();
  const b = new Date(isoB + 'T12:00:00').getTime();
  return Math.floor((b - a) / (1000 * 60 * 60 * 24 * 7));
}

function v1390EnsureDutyState() {
  if (typeof state === 'undefined' || !state) return null;
  if (!state.weeklyDuty || typeof state.weeklyDuty !== 'object') {
    state.weeklyDuty = {
      count: 2,
      cycleWeeks: 1,
      responsibilities: 'Rozstawienie i zebranie piłek, pachołków, znaczników oraz porządek w szatni przed i po treningu.',
      autoReplace: true,
      currentWeekStart: '',
      assignedIds: [],
      completedRoundIds: [],
      roundNumber: 1,
      replacedLog: [],
      history: []
    };
  }
  const d = state.weeklyDuty;
  if (!Array.isArray(d.assignedIds)) d.assignedIds = [];
  if (!Array.isArray(d.completedRoundIds)) d.completedRoundIds = [];
  if (!Array.isArray(d.replacedLog)) d.replacedLog = [];
  if (!Array.isArray(d.history)) d.history = [];
  if (!d.roundNumber) d.roundNumber = 1;
  if (d.autoReplace === undefined) d.autoReplace = true;
  if (!d.count) d.count = 2;
  if (d.cycleWeeks === undefined) d.cycleWeeks = 1;
  return d;
}

// --- 1. DETEKCJA NIEOBECNOŚCI ZAWODNIKA W BIEŻĄCYM TYGODNIU ---
function v1390GetPlayerAbsenceReasonThisWeek(pl) {
  if (!pl) return 'Brak w kadrze';
  const stStr = String(pl.status || '').toLowerCase();
  if (/kontuz|chor|nieobec|wyjazd|pauza|brak/.test(stStr)) {
    return 'Status: ' + pl.status;
  }
  const today = (typeof getTodayIso === 'function') ? getTodayIso() : new Date().toISOString().slice(0, 10);
  const wkStart = v1390GetWeekStartIso(today);
  const wkEnd = (typeof shiftIsoDate === 'function') ? shiftIsoDate(wkStart, 6) : today;

  // 1) Zaplanowane nieobecności (state.plannedAbsences)
  const abs = (typeof state !== 'undefined' && Array.isArray(state.plannedAbsences)) ? state.plannedAbsences : [];
  const hitAbs = abs.find(function(a) {
    if (!a || a.playerId !== pl.id) return false;
    const from = String(a.from || a.date || '');
    const to = String(a.to || a.from || a.date || '');
    return from && to && from <= wkEnd && to >= today;
  });
  if (hitAbs) return 'Zgłoszona nieobecność (' + (hitAbs.reason || hitAbs.type || 'planowana') + ')';

  // 2) Deklaracje RSVP "NIE" z Panelu Zawodnika (portalData.rsvps) na bieżący tydzień!
  const rsvps = (typeof portalData !== 'undefined' && portalData && Array.isArray(portalData.rsvps)) ? portalData.rsvps : [];
  const noRsvp = rsvps.find(function(r) {
    if (!r || r.playerId !== pl.id) return false;
    const st = String(r.status || '').toUpperCase();
    if (st !== 'NIE' && st !== 'ABSENT' && st !== 'NO') return false;
    const mDate = String(r.sessionKey || r.date || '').match(/(\d{4}-\d{2}-\d{2})/);
    const dt = mDate ? mDate[1] : '';
    return dt && dt >= today && dt <= wkEnd;
  });
  if (noRsvp) return 'Zgłoszono NIE w Panelu Zawodnika (' + (noRsvp.reason || 'nieobecność') + ')';

  return '';
}

function v1390PickNextFairDutyPlayer(d, excludeSet) {
  const allPlayers = (typeof state !== 'undefined' && Array.isArray(state.players)) ? state.players.filter(Boolean) : [];
  const available = allPlayers.filter(function(p) {
    return !excludeSet.has(p.id) && !v1390GetPlayerAbsenceReasonThisWeek(p);
  });
  if (!available.length) return null;

  let pool = available.filter(function(p) { return d.completedRoundIds.indexOf(p.id) === -1; });
  if (!pool.length) {
    // Wszyscy dostępni mieli już dyżur w tej rundzie -> automatyczny start nowej rundy bez powtarzania!
    d.completedRoundIds = [];
    d.roundNumber = Number(d.roundNumber || 1) + 1;
    pool = available.slice();
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  if (picked && d.completedRoundIds.indexOf(picked.id) === -1) {
    d.completedRoundIds.push(picked.id);
  }
  return picked || null;
}

function v1390DrawDutyPlayers(isRotation, quiet) {
  const d = v1390EnsureDutyState();
  if (!d) return;
  const today = (typeof getTodayIso === 'function') ? getTodayIso() : new Date().toISOString().slice(0, 10);
  const wkStart = v1390GetWeekStartIso(today);
  const want = Math.max(1, Math.min(4, Number(d.count || 2)));
  const excl = new Set();
  const chosen = [];

  for (let i = 0; i < want; i++) {
    const pl = v1390PickNextFairDutyPlayer(d, excl);
    if (!pl) break;
    excl.add(pl.id);
    chosen.push(pl.id);
  }

  d.currentWeekStart = wkStart;
  d.assignedIds = chosen;
  d.history.unshift({
    date: today,
    weekStart: wkStart,
    type: isRotation ? 'Auto-rotacja' : 'Losowanie',
    names: chosen.map(function(id) {
      const p = (state.players || []).find(function(x) { return x && x.id === id; });
      return p ? p.name : id;
    })
  });
  d.history = d.history.slice(0, 20);

  if (typeof saveToCloud === 'function' && isCoach) saveToCloud(!quiet);
  v1390RenderDutyPane();
  v1390RenderCoachDutyMiniBar();
  if (!quiet) toast('🎲 Wylosowano dyżurnych (Runda #' + d.roundNumber + ', bez powtórzeń)!');
}

function v1390VerifyAndAutoReplaceDuty(showToastMsg) {
  const d = v1390EnsureDutyState();
  if (!d || typeof state === 'undefined' || !Array.isArray(state.players) || !state.players.length) return false;
  const today = (typeof getTodayIso === 'function') ? getTodayIso() : new Date().toISOString().slice(0, 10);
  const curWk = v1390GetWeekStartIso(today);
  let changed = false;

  // 1) Automatyczna rotacja co X tygodni (gdy ustawiona i zaczął się nowy cykl!)
  if (!d.assignedIds.length) {
    v1390DrawDutyPlayers(true, true);
    return true;
  }
  if (Number(d.cycleWeeks || 0) > 0 && d.currentWeekStart && v1390WeeksBetween(d.currentWeekStart, curWk) >= Number(d.cycleWeeks)) {
    v1390DrawDutyPlayers(true, true);
    if (showToastMsg) toast('🔄 Nowy tydzień — automatycznie zrotowano dyżurnych (bez powtórzeń)!');
    return true;
  }

  // 2) Automatyczna reakcja na nieobecność któregokolwiek z aktywnych dyżurnych!
  if (d.autoReplace !== false) {
    const excl = new Set(d.assignedIds);
    const swaps = [];
    for (let i = 0; i < d.assignedIds.length; i++) {
      const pid = d.assignedIds[i];
      const pl = state.players.find(function(x) { return x && x.id === pid; });
      const reason = v1390GetPlayerAbsenceReasonThisWeek(pl);
      if (reason) {
        // Nieobecny wraca do puli na przyszłość (zdejmij go z completedRoundIds, bo nie odbył dyżuru!)
        d.completedRoundIds = d.completedRoundIds.filter(function(id) { return id !== pid; });
        const rep = v1390PickNextFairDutyPlayer(d, excl);
        if (rep) {
          excl.add(rep.id);
          d.assignedIds[i] = rep.id;
          const swapMsg = (pl ? pl.name : pid) + ' (' + reason + ') ➔ ' + rep.name;
          swaps.push(swapMsg);
          d.replacedLog.unshift({ date: today, msg: swapMsg });
          d.replacedLog = d.replacedLog.slice(0, 20);
          changed = true;
        }
      }
    }
    if (changed) {
      if (typeof saveToCloud === 'function' && isCoach) saveToCloud(false);
      v1390RenderDutyPane();
      v1390RenderCoachDutyMiniBar();
      toast('🔄 Auto-zastępstwo dyżurnego: ' + swaps.join(' | '));
    } else if (showToastMsg) {
      toast('✅ Wszyscy aktualni dyżurni są dostępni — brak zgłoszonych nieobecności.');
    }
  }
  return changed;
}

function v1390SwapSingleDutyPlayer(slotIdx) {
  const d = v1390EnsureDutyState();
  if (!d || slotIdx < 0 || slotIdx >= d.assignedIds.length) return;
  const oldId = d.assignedIds[slotIdx];
  const oldPl = (state.players || []).find(function(x) { return x && x.id === oldId; });
  d.completedRoundIds = d.completedRoundIds.filter(function(id) { return id !== oldId; });
  const excl = new Set(d.assignedIds);
  const rep = v1390PickNextFairDutyPlayer(d, excl);
  if (!rep) return toast('⚠️ Brak wolnych dostępnych zawodników na zastępstwo.');
  d.assignedIds[slotIdx] = rep.id;
  d.replacedLog.unshift({ date: getTodayIso(), msg: 'Ręczna zamiana: ' + (oldPl ? oldPl.name : '') + ' ➔ ' + rep.name });
  d.replacedLog = d.replacedLog.slice(0, 20);
  if (typeof saveToCloud === 'function') saveToCloud(true);
  v1390RenderDutyPane();
  v1390RenderCoachDutyMiniBar();
  toast('🔄 Zmieniono dyżurnego na: ' + rep.name);
}

function v1390SaveDutySettings() {
  const d = v1390EnsureDutyState();
  if (!d) return;
  const cEl = document.getElementById('v1390DutyCount');
  const cyEl = document.getElementById('v1390DutyCycle');
  const rEl = document.getElementById('v1390DutyResp');
  const aEl = document.getElementById('v1390DutyAutoRep');
  if (cEl) d.count = Math.max(1, Math.min(4, Number(cEl.value || 2)));
  if (cyEl) d.cycleWeeks = Math.max(0, Number(cyEl.value || 1));
  if (rEl) d.responsibilities = String(rEl.value || '').trim();
  if (aEl) d.autoReplace = Boolean(aEl.checked);
  if (typeof saveToCloud === 'function') saveToCloud(false);
  v1390RenderDutyPane();
  v1390RenderCoachDutyMiniBar();
}

function v1390ResetDutyRound() {
  const d = v1390EnsureDutyState();
  if (!d) return;
  d.completedRoundIds = d.assignedIds.slice();
  d.roundNumber = Number(d.roundNumber || 1) + 1;
  if (typeof saveToCloud === 'function') saveToCloud(true);
  v1390RenderDutyPane();
  toast('↺ Rozpoczęto nową rundę losowania (Runda #' + d.roundNumber + ')!');
}

function v1390RenderDutyPane() {
  const d = v1390EnsureDutyState();
  const hero = document.getElementById('v1390DutyHeroBox');
  if (!d || !hero) return;

  const cEl = document.getElementById('v1390DutyCount'); if (cEl) cEl.value = String(d.count || 2);
  const cyEl = document.getElementById('v1390DutyCycle'); if (cyEl) cyEl.value = String(d.cycleWeeks);
  const rEl = document.getElementById('v1390DutyResp'); if (rEl) rEl.value = d.responsibilities || '';
  const aEl = document.getElementById('v1390DutyAutoRep'); if (aEl) aEl.checked = d.autoReplace !== false;

  const wkEnd = (d.currentWeekStart && typeof shiftIsoDate === 'function') ? shiftIsoDate(d.currentWeekStart, 6) : '';
  const cardsHtml = d.assignedIds.length ? d.assignedIds.map(function(pid, idx) {
    const pl = (state.players || []).find(function(x) { return x && x.id === pid; });
    const absReason = v1390GetPlayerAbsenceReasonThisWeek(pl);
    return '<div class="v1390-duty-pl' + (absReason ? ' is-absent' : '') + '">' +
      '<div><strong>🎽 ' + esc(pl ? pl.name : pid) + '</strong>' +
        '<div style="font-size:10.5px;color:' + (absReason ? '#fb7185' : 'var(--muted)') + ';">' +
          (absReason ? ('⚠️ ' + esc(absReason)) : ('Grupa ' + esc((pl && pl.group) || 'B') + ' • Dostępny')) +
        '</div></div>' +
      '<button type="button" class="btn btn-sm" style="padding:3px 7px;font-size:11px;" onclick="v1390SwapSingleDutyPlayer(' + idx + ')" title="Wylosuj innego zastępcę bez powtarzania">🔄 Zmień</button>' +
    '</div>';
  }).join('') : '<div style="font-size:12px;color:var(--muted);">Brak wylosowanych dyżurnych — kliknij „🎲 Losuj dyżurnych teraz”.</div>';

  hero.innerHTML =
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<div><strong style="font-size:14px;">🎽 Aktualni Dyżurni Tygodnia</strong>' +
        '<div style="font-size:11.5px;color:var(--muted);">' + (d.currentWeekStart ? ('Tydzień: ' + esc(d.currentWeekStart) + (wkEnd ? (' – ' + esc(wkEnd)) : '')) : 'Nie wylosowano jeszcze') + ' • Runda #' + d.roundNumber + '</div></div>' +
      '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-sm btn-orange" onclick="v1390DrawDutyPlayers(false,false)">🎲 Losuj dyżurnych</button>' +
        '<button type="button" class="btn btn-sm btn-blue" onclick="v1390VerifyAndAutoReplaceDuty(true)">🕵️ Sprawdź nieobecności</button>' +
      '</div>' +
    '</div>' +
    '<div class="v1390-duty-cards">' + cardsHtml + '</div>';

  const totalPls = (state.players || []).length;
  const doneCnt = d.completedRoundIds.length;
  const rInfo = document.getElementById('v1390DutyRoundInfo');
  if (rInfo) {
    rInfo.innerHTML = 'Runda <strong>#' + d.roundNumber + '</strong>: dyżur odbyło <strong>' + doneCnt + ' / ' + totalPls + '</strong> zawodników (nikt się nie powtórzy, dopóki każdy z kadry nie odbędzie dyżuru).';
  }
  const hBox = document.getElementById('v1390DutyHistoryBox');
  if (hBox) {
    const logs = (d.replacedLog || []).slice(0, 6).map(function(x) {
      return '<div style="padding:3px 0;color:#fbbf24;">🔄 ' + esc(x.date) + ': ' + esc(x.msg) + '</div>';
    }).concat((d.history || []).slice(0, 6).map(function(h) {
      return '<div style="padding:3px 0;color:var(--muted);">📅 ' + esc(h.date) + ' (' + esc(h.type) + '): <strong>' + esc((h.names || []).join(', ')) + '</strong></div>';
    }));
    hBox.innerHTML = logs.length ? logs.join('') : '<span style="color:var(--muted);">Brak jeszcze historii losowań.</span>';
  }
}

function v1390RenderCoachDutyMiniBar() {
  const vStart = document.getElementById('view-start');
  if (!vStart || typeof state === 'undefined' || !state) return;
  const d = v1390EnsureDutyState();
  if (!d) return;
  let bar = document.getElementById('v1390CoachDutyMiniBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'v1390CoachDutyMiniBar';
    bar.className = 'v1390-coach-duty-mini';
    const tc = document.getElementById('v1350CoachTodayCard');
    if (tc && tc.nextSibling) vStart.insertBefore(bar, tc.nextSibling);
    else vStart.insertBefore(bar, vStart.firstChild);
  }
  const names = (d.assignedIds || []).map(function(pid) {
    const pl = (state.players || []).find(function(x) { return x && x.id === pid; });
    return pl ? pl.name : '';
  }).filter(Boolean);
  bar.innerHTML =
    '<span>🎽 <strong>Dyżurni tygodnia:</strong> ' + (names.length ? esc(names.join(' • ')) : '<em>nie wylosowano</em>') + '</span>' +
    '<div style="display:flex;gap:5px;">' +
      '<button type="button" class="btn btn-sm btn-orange" style="padding:3px 8px;font-size:11px;" onclick="openV863VisibilityCenterModal(\'duty\')">⚙️ Dyżurni</button>' +
      '<button type="button" class="btn btn-sm btn-green" style="padding:3px 8px;font-size:11px;" onclick="openV863VisibilityCenterModal(\'tasks\')">🎯 + Zadanie</button>' +
    '</div>';
}

// --- 2. CENTRUM POJEDYNCZYCH ZADAŃ (CO, GDZIE, KOMU, NA ILE, TERMIN) ---
function v1390FillQuickTask(key) {
  const p = V1390_TASK_PRESETS[key];
  if (!p) return;
  document.getElementById('v1390TaskCat').value = p.cat;
  document.getElementById('v1390TaskPlace').value = p.place;
  document.getElementById('v1390TaskTitle').value = p.title;
  document.getElementById('v1390TaskDesc').value = p.desc;
  const dueInp = document.getElementById('v1390TaskDueDate');
  if (dueInp && !dueInp.value && typeof shiftIsoDate === 'function') dueInp.value = shiftIsoDate(getTodayIso(), 3);
  toast('⚡ Wstawiono wzór zadania — wybierz „Komu” i kliknij „Udostępnij”!');
}

function v1390OnTaskTargetTypeChange(val) {
  document.getElementById('v1390TaskTargetSubGroup').style.display = (val === 'group') ? 'block' : 'none';
  document.getElementById('v1390TaskTargetSubPos').style.display = (val === 'pos') ? 'block' : 'none';
  document.getElementById('v1390TaskTargetSubPlayers').style.display = (val === 'players') ? 'block' : 'none';
  if (val === 'players') {
    const box = document.getElementById('v1390TaskPlayersPickList');
    if (box) {
      box.innerHTML = (state.players || []).map(function(p) {
        return '<label class="v1390-ppick"><input type="checkbox" name="v1390TaskPlChk" value="' + esc(p.id) + '"> ' + esc(p.name) + ' <small style="color:var(--muted);">(' + esc(p.group || 'B') + ')</small></label>';
      }).join('');
    }
  }
}

function v1390CreateSharedTask() {
  if (!requireCoach()) return;
  const title = String((document.getElementById('v1390TaskTitle') || {}).value || '').trim();
  if (!title) return toast('⚠️ Wpisz tytuł zadania.');
  const cat = (document.getElementById('v1390TaskCat') || {}).value || 'Motoryka';
  const place = (document.getElementById('v1390TaskPlace') || {}).value || 'today';
  const desc = String((document.getElementById('v1390TaskDesc') || {}).value || '').trim();
  const videoUrl = String((document.getElementById('v1390TaskVideo') || {}).value || '').trim();
  const targetType = (document.getElementById('v1390TaskTargetType') || {}).value || 'all';
  const visDays = Number((document.getElementById('v1390TaskVisibleDays') || {}).value || 7);
  const dueDate = (document.getElementById('v1390TaskDueDate') || {}).value || '';
  const dueTime = (document.getElementById('v1390TaskDueTime') || {}).value || '20:00';

  let targetGroup = 'ALL', targetPos = '', targetPlayerIds = [];
  if (targetType === 'group') targetGroup = (document.getElementById('v1390TaskGroupVal') || {}).value || 'B';
  else if (targetType === 'pos') targetPos = (document.getElementById('v1390TaskPosVal') || {}).value || '6';
  else if (targetType === 'players') {
    targetPlayerIds = Array.from(document.querySelectorAll('input[name="v1390TaskPlChk"]:checked')).map(function(c) { return c.value; });
    if (!targetPlayerIds.length) return toast('⚠️ Zaznacz przynajmniej jednego zawodnika!');
  }

  const today = getTodayIso();
  const visibleUntil = (visDays > 0 && typeof shiftIsoDate === 'function') ? shiftIsoDate(today, visDays) : '';
  const list = v1390EnsureSharedTasksState();
  list.unshift({
    id: uid('stask'),
    cat: cat,
    place: place,
    title: title,
    desc: desc,
    videoUrl: videoUrl,
    targetType: targetType,
    targetGroup: targetGroup,
    targetPos: targetPos,
    targetPlayerIds: targetPlayerIds,
    createdAt: today,
    visibleUntil: visibleUntil,
    dueDate: dueDate || visibleUntil,
    dueTime: dueTime,
    paused: false
  });

  document.getElementById('v1390TaskTitle').value = '';
  document.getElementById('v1390TaskDesc').value = '';
  document.getElementById('v1390TaskVideo').value = '';
  saveToCloud(true);
  v1390RenderTasksPane();
  toast('🚀 Udostępniono zadanie „' + title + '” do Panelu Zawodnika!');
}

function v1390TaskMatchesPlayer(t, pl) {
  if (!t || !pl || t.paused) return false;
  const today = getTodayIso();
  if (t.visibleUntil && today > t.visibleUntil) return false;
  if (t.targetType === 'all') return true;
  if (t.targetType === 'group') return String(getPlayerGroup(pl)).toUpperCase() === String(t.targetGroup || '').toUpperCase();
  if (t.targetType === 'pos') {
    const mp = String(pl.mainPos || '');
    const alts = Array.isArray(pl.altPos) ? pl.altPos.map(String) : [];
    return mp === String(t.targetPos) || alts.indexOf(String(t.targetPos)) >= 0;
  }
  if (t.targetType === 'players') return Array.isArray(t.targetPlayerIds) && t.targetPlayerIds.indexOf(pl.id) >= 0;
  return true;
}

function v1390DescribeTaskTarget(t) {
  if (t.targetType === 'all') return '👥 Cała drużyna';
  if (t.targetType === 'group') return '🏷️ Grupa ' + esc(t.targetGroup || '');
  if (t.targetType === 'pos') return '🎯 Pozycja #' + esc(t.targetPos || '');
  if (t.targetType === 'players') {
    const names = (t.targetPlayerIds || []).map(function(id) {
      const p = (state.players || []).find(function(x) { return x && x.id === id; });
      return p ? p.name : id;
    });
    return '👤 ' + esc(names.slice(0, 3).join(', ')) + (names.length > 3 ? (' +' + (names.length - 3)) : '');
  }
  return '👥 Wszyscy';
}

function v1390ExtendTask(id, days) {
  const list = v1390EnsureSharedTasksState();
  const t = list.find(function(x) { return x && x.id === id; });
  if (!t) return;
  const base = (t.visibleUntil && t.visibleUntil >= getTodayIso()) ? t.visibleUntil : getTodayIso();
  t.visibleUntil = shiftIsoDate(base, days);
  if (t.dueDate && t.dueDate < t.visibleUntil) t.dueDate = t.visibleUntil;
  t.paused = false;
  saveToCloud(true);
  v1390RenderTasksPane();
  toast('⏱️ Przedłużono widoczność zadania do ' + t.visibleUntil + '!');
}

function v1390ToggleTaskPause(id) {
  const t = v1390EnsureSharedTasksState().find(function(x) { return x && x.id === id; });
  if (!t) return;
  t.paused = !t.paused;
  saveToCloud(true);
  v1390RenderTasksPane();
  toast(t.paused ? '⏸️ Wstrzymano widoczność zadania.' : '▶️ Przywrócono zadanie w Panelu Zawodnika.');
}

function v1390DeleteTask(id) {
  if (!confirm('Usunąć to udostępnione zadanie?')) return;
  state.sharedTasks = v1390EnsureSharedTasksState().filter(function(x) { return x && x.id !== id; });
  saveToCloud(true);
  v1390RenderTasksPane();
  toast('🗑️ Usunięto zadanie.');
}

function v1390RenderTasksPane() {
  const box = document.getElementById('v1390TasksListBox');
  const cntEl = document.getElementById('v1390VcTasksCnt');
  const list = v1390EnsureSharedTasksState();
  const today = getTodayIso();
  const activeCnt = list.filter(function(t) { return t && !t.paused && (!t.visibleUntil || t.visibleUntil >= today); }).length;
  if (cntEl) cntEl.textContent = String(activeCnt);

  const dueInp = document.getElementById('v1390TaskDueDate');
  if (dueInp && !dueInp.value && typeof shiftIsoDate === 'function') dueInp.value = shiftIsoDate(today, 3);
  if (!box) return;

  const filt = (document.getElementById('v1390TasksFilter') || {}).value || 'ALL';
  const shown = list.filter(function(t) {
    if (!t) return false;
    const isExp = Boolean(t.paused || (t.visibleUntil && today > t.visibleUntil));
    if (filt === 'ACTIVE') return !isExp;
    if (filt === 'EXPIRED') return isExp;
    return true;
  });

  if (!shown.length) {
    box.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:8px;">Brak udostępnionych zadań indywidualnych — dodaj pierwsze powyżej!</div>';
    return;
  }

  const comps = (typeof portalData !== 'undefined' && portalData && Array.isArray(portalData.homeCompletions)) ? portalData.homeCompletions : [];
  const placeNames = { today: '📅 Dziś', motor: '🏃 Motoryka', tactics: '🧠 Taktyka' };

  box.innerHTML = shown.map(function(t) {
    const isExp = Boolean(t.paused || (t.visibleUntil && today > t.visibleUntil));
    const targetPls = (state.players || []).filter(function(p) { return v1390TaskMatchesPlayer(Object.assign({}, t, { paused: false, visibleUntil: '' }), p); });
    const doneRows = comps.filter(function(c) { return c && c.blockId === t.id; });
    const doneNames = Array.from(new Set(doneRows.map(function(c) { return c.playerName || c.playerId; })));
    return '<div class="v1390-task-card' + (isExp ? ' is-expired' : '') + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">' +
        '<div><strong>' + esc(t.title) + '</strong> ' +
          '<span class="badge b-blue" style="font-size:10px;">' + esc(t.cat || 'Zadanie') + '</span> ' +
          (t.paused ? '<span class="badge b-rose" style="font-size:10px;">⏸️ Wstrzymane</span>' : (isExp ? '<span class="badge b-rose" style="font-size:10px;">⌛ Wygasło</span>' : '<span class="badge b-green" style="font-size:10px;">✅ Aktywne</span>')) +
        '</div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-sm btn-blue" style="padding:2px 7px;font-size:11px;" onclick="v1390ExtendTask(' + q(t.id) + ',3)">+3 dni</button>' +
          '<button type="button" class="btn btn-sm" style="padding:2px 7px;font-size:11px;" onclick="v1390ToggleTaskPause(' + q(t.id) + ')">' + (t.paused ? '▶️ Wznów' : '⏸️ Cofnij') + '</button>' +
          '<button type="button" class="btn btn-sm btn-rose" style="padding:2px 7px;font-size:11px;" onclick="v1390DeleteTask(' + q(t.id) + ')">🗑️</button>' +
        '</div>' +
      '</div>' +
      '<div style="font-size:11.5px;color:var(--muted);display:flex;gap:9px;flex-wrap:wrap;">' +
        '<span>' + v1390DescribeTaskTarget(t) + '</span>' +
        '<span>Gdzie: <strong>' + (placeNames[t.place] || '📅 Dziś') + '</strong></span>' +
        '<span>Widoczne do: <strong>' + esc(t.visibleUntil || 'Bez limitu') + '</strong></span>' +
        '<span>Termin: <strong style="color:#fbbf24;">' + esc(t.dueDate || '—') + (t.dueTime ? (' ' + esc(t.dueTime)) : '') + '</strong></span>' +
        '<span>Wykonano: <strong style="color:#34d399;">' + doneNames.length + ' / ' + targetPls.length + '</strong></span>' +
      '</div>' +
      (doneNames.length ? ('<div style="font-size:11px;color:#34d399;">✅ Wykonali: ' + esc(doneNames.join(', ')) + '</div>') : '') +
    '</div>';
  }).join('');
}

// --- 3. PODPIĘCIE NOWYCH ZAKŁADEK DO #v863VisibilityCenterModal ---
if (typeof v863SetVcTab === 'function') {
  const __v1390OrigVcTab = v863SetVcTab;
  v863SetVcTab = function(tab) {
    __v1390OrigVcTab(tab);
    const bT = document.getElementById('v1390VcTabTasks');
    const bD = document.getElementById('v1390VcTabDuty');
    const pT = document.getElementById('v863VcPane-tasks');
    const pD = document.getElementById('v863VcPane-duty');
    if (bT) bT.className = 'v51-subtab' + (v863St.vcTab === 'tasks' ? ' active' : '');
    if (bD) bD.className = 'v51-subtab' + (v863St.vcTab === 'duty' ? ' active' : '');
    if (pT) pT.style.display = v863St.vcTab === 'tasks' ? 'block' : 'none';
    if (pD) pD.style.display = v863St.vcTab === 'duty' ? 'block' : 'none';
    if (v863St.vcTab === 'tasks') v1390RenderTasksPane();
    if (v863St.vcTab === 'duty') {
      v1390VerifyAndAutoReplaceDuty(false);
      v1390RenderDutyPane();
    }
  };
}

// --- 4. WIDOK ZADAŃ INDYWIDUALNYCH I DYŻURNYCH W PANELU ZAWODNIKA ---
function v1390MarkPlayerTaskDone(taskId, taskTitle) {
  const payload = { blockId: taskId, blockTitle: taskTitle || 'Zadanie indywidualne', rpe: 5, painFlag: 'Nie', note: 'Wykonano w Panelu Zawodnika' };
  const finishUi = function() {
    if (typeof activePlayerData !== 'undefined' && activePlayerData) {
      if (!Array.isArray(activePlayerData.myTaskDoneIds)) activePlayerData.myTaskDoneIds = [];
      if (activePlayerData.myTaskDoneIds.indexOf(taskId) === -1) activePlayerData.myTaskDoneIds.push(taskId);
    }
    v1390RenderPlayerDutyAndTasks();
    toast('✅ Brawo! Zadanie oznaczone jako wykonane!');
  };

  if (typeof IS_GAS !== 'undefined' && IS_GAS && typeof google !== 'undefined' && google.script && google.script.run && typeof activePlayerCode !== 'undefined' && activePlayerCode) {
    google.script.run
      .withSuccessHandler(function() { finishUi(); })
      .withFailureHandler(function() { finishUi(); })
      .submitPlayerHomeCompletion(activePlayerCode, JSON.stringify(payload));
  } else {
    if (typeof portalData !== 'undefined' && portalData && activePlayerData && activePlayerData.player) {
      if (!Array.isArray(portalData.homeCompletions)) portalData.homeCompletions = [];
      portalData.homeCompletions.push({
        id: uid('hmc'), blockId: taskId, blockTitle: taskTitle || '',
        playerId: activePlayerData.player.id, playerName: activePlayerData.player.name,
        completedAt: getTodayIso() + ' ' + getNowTime(), rpe: 5
      });
      if (typeof saveLocalPortalBundle === 'function') saveLocalPortalBundle();
    }
    finishUi();
  }
}

function v1390RenderPlayerDutyAndTasks() {
  const d = (typeof activePlayerData !== 'undefined') ? activePlayerData : null;
  const ppHero = document.getElementById('v1080AthleteHeroBox');
  if (!d || !d.player || !ppHero) return;

  let box = document.getElementById('v1390PpDutyAndTasksBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'v1390PpDutyAndTasksBox';
    const posCard = document.getElementById('v1350PpPosCard') || document.getElementById('v1310PpExpressBar') || ppHero;
    if (posCard.nextSibling) posCard.parentNode.insertBefore(box, posCard.nextSibling);
    else posCard.parentNode.appendChild(box);
  }

  let html = '';

  // 1) Baner Dyżurnych Tygodnia
  const duty = d.weeklyDuty;
  if (duty && Array.isArray(duty.names) && duty.names.length) {
    if (duty.amIDuty) {
      html += '<div class="v1390-pp-duty-banner is-me">' +
        '<div style="font-size:14px;font-weight:900;color:#fbbf24;margin-bottom:3px;">🎽 JESTEŚ DYŻURNYM W TYM TYGODNIU!</div>' +
        '<div><strong>Skład dyżurnych:</strong> ' + esc(duty.names.join(' • ')) + '</div>' +
        (duty.responsibilities ? ('<div style="font-size:11.5px;color:var(--muted);margin-top:3px;">📋 Obowiązki: ' + esc(duty.responsibilities) + '</div>') : '') +
      '</div>';
    } else {
      html += '<div class="v1390-pp-duty-banner">' +
        '<span>🎽 <strong>Dyżurni tego tygodnia:</strong> ' + esc(duty.names.join(' • ')) + '</span>' +
      '</div>';
    }
  }

  // 2) Pojedyncze zadania udostępnione temu zawodnikowi
  const tasks = Array.isArray(d.myAssignedTasks) ? d.myAssignedTasks : [];
  const doneIds = Array.isArray(d.myTaskDoneIds) ? d.myTaskDoneIds : [];
  const today = getTodayIso();
  if (tasks.length) {
    html += '<div style="margin-bottom:10px;">' +
      '<div style="font-size:12.5px;font-weight:900;margin-bottom:6px;color:#38bdf8;">🎯 Twoje Zadania Indywidualne (' + tasks.length + ')</div>' +
      tasks.map(function(t) {
        const isDone = doneIds.indexOf(t.id) >= 0;
        let dueBadge = '';
        if (t.dueDate) {
          const diffDays = Math.round((new Date(t.dueDate + 'T12:00:00') - new Date(today + 'T12:00:00')) / 86400000);
          if (isDone) dueBadge = '<span class="badge b-green" style="font-size:10px;">✅ Wykonane</span>';
          else if (diffDays < 0) dueBadge = '<span class="badge b-rose" style="font-size:10px;">⚠️ Po terminie (' + esc(t.dueDate) + ')</span>';
          else if (diffDays === 0) dueBadge = '<span class="badge b-orange" style="font-size:10px;">🔥 Termin DZIŚ ' + esc(t.dueTime || '') + '</span>';
          else dueBadge = '<span class="badge b-blue" style="font-size:10px;">⏳ Termin: za ' + diffDays + ' dni (' + esc(t.dueDate) + ')</span>';
        }
        return '<div class="v1390-pp-task-item' + (isDone ? ' is-done' : '') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
            '<strong>' + esc(t.title) + '</strong>' +
            '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
              '<span class="badge b-violet" style="font-size:10px;">' + esc(t.cat || 'Zadanie') + '</span>' + dueBadge +
            '</div>' +
          '</div>' +
          (t.desc ? ('<div style="font-size:12px;color:var(--muted);white-space:pre-line;line-height:1.4;">' + esc(t.desc) + '</div>') : '') +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">' +
            (t.videoUrl ? ('<a href="' + esc(t.videoUrl) + '" target="_blank" rel="noopener" class="btn btn-sm btn-blue">🎬 Obejrzyj film</a>') : '<span></span>') +
            (isDone
              ? '<span style="font-size:11.5px;font-weight:800;color:#34d399;">✅ Zaliczone!</span>'
              : '<button type="button" class="btn btn-sm btn-green" style="font-weight:900;" onclick="v1390MarkPlayerTaskDone(' + q(t.id) + ',' + q(t.title) + ')">✅ Wykonałem zadanie</button>') +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  box.innerHTML = html;
}

// Dopnij dane `myAssignedTasks`, `myTaskDoneIds`, `weeklyDuty` do lokalnego Portalu Zawodnika!
if (typeof buildLocalPlayerPortalData === 'function') {
  const __v1390OrigBuildLocalPp = buildLocalPlayerPortalData;
  buildLocalPlayerPortalData = function(rawCode) {
    const out = __v1390OrigBuildLocalPp(rawCode);
    if (!out || !out.ok || !out.player) return out;
    const pl = out.player;
    const tasks = v1390EnsureSharedTasksState().filter(function(t) { return v1390TaskMatchesPlayer(t, pl); });
    const comps = (typeof portalData !== 'undefined' && portalData && Array.isArray(portalData.homeCompletions)) ? portalData.homeCompletions : [];
    out.myAssignedTasks = tasks;
    out.myTaskDoneIds = comps.filter(function(c) { return c && c.playerId === pl.id; }).map(function(c) { return c.blockId; });
    const d = v1390EnsureDutyState();
    if (d) {
      out.weeklyDuty = {
        weekStart: d.currentWeekStart || '',
        responsibilities: d.responsibilities || '',
        amIDuty: (d.assignedIds || []).indexOf(pl.id) >= 0,
        names: (d.assignedIds || []).map(function(id) {
          const x = (state.players || []).find(function(y) { return y && y.id === id; });
          return x ? x.name : '';
        }).filter(Boolean)
      };
    }
    return out;
  };
}

if (typeof v1080RenderAthleteHero === 'function') {
  const __v1390OrigHero = v1080RenderAthleteHero;
  v1080RenderAthleteHero = function() {
    __v1390OrigHero();
    try { v1390RenderPlayerDutyAndTasks(); } catch (e) {}
  };
}

if (typeof renderAll === 'function') {
  const __v1390OrigRenderAll = renderAll;
  renderAll = function() {
    __v1390OrigRenderAll();
    try {
      v1390VerifyAndAutoReplaceDuty(false);
      v1390RenderCoachDutyMiniBar();
    } catch (e) {}
  };
}

setTimeout(function() {
  try {
    v1390VerifyAndAutoReplaceDuty(false);
    v1390RenderCoachDutyMiniBar();
    v1390RenderPlayerDutyAndTasks();
  } catch (e) {}
}, 760);


// ============================================================================
// COACHFORGE v141.0 — GAS LIGHT API ARCHITECTURE (VERCEL = SINGLE UI SOURCE)
//   - Disables legacy GAS->Vercel HTML pulling (v792PullGasLiveToCache)
//   - Purges any legacy IndexedDB / CacheStorage HTML overrides on devices
// ============================================================================
if (typeof v792PullGasLiveToCache === 'function') {
  v792PullGasLiveToCache = function() {
    return Promise.resolve(false);
  };
}

(function v1410PurgeLegacyGasHtmlOverrides() {
  try {
    if (localStorage.getItem('cf_v141_legacy_purged') === '1') return;
    if (typeof v78IdbSet === 'function') {
      v78IdbSet('app_html_live', null).catch(function() {});
      v78IdbSet('aeroplan_html_live', null).catch(function() {});
    }
    if (window.caches && caches.keys) {
      caches.keys().then(function(keys) {
        keys.forEach(function(k) {
          if (k.indexOf('eskadra-live-override') === 0) caches.delete(k).catch(function() {});
        });
      }).catch(function() {});
    }
    localStorage.removeItem('eskadra_live_build');
    localStorage.removeItem('eskadra_live_html_hash');
    localStorage.setItem('cf_v141_legacy_purged', '1');
  } catch (e) {}
})();
