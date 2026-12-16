/* يوم مع سارة وأحمد في الحي: لعبة المسار المنخفض، مشروع TCIT419 (القوى والحركة) */
'use strict';

// روابط التنقل، تُحدّث بعد نشر بقية المسارات والتقييم
const LINKS = {
  goal: '#',
  mid: '#',
  high: '#',
  test: 'https://docs.google.com/forms/d/e/1FAIpQLSewzVU9q5xSpPMbCt2T2qfNkaPCwfLVwHCHU-HcSUoaKdD5Hw/viewform',
  assess: 'https://learningapps.org/display?v=psj15aqhj26',   // LearningApps 1: تصنيف دفع أو سحب
  assess2: 'https://learningapps.org/display?v=pq2t7266226'    // LearningApps 2: اتجاه القوة وأثرها
};

const IMG = n => `assets/img/low_${n}`;
const PNG = n => IMG(n) + '.png';
const JPG = n => IMG(n) + '.jpg';

const STATIONS = [
  { id: 'home',   name: 'البيت',   bg: 'bg_home',   badge: '🏅', badgeName: 'شارة الدافع' },
  { id: 'park',   name: 'الحديقة', bg: 'bg_park',   badge: '🎖️', badgeName: 'شارة الساحب' },
  { id: 'school', name: 'المدرسة', bg: 'bg_school', badge: '🏆', badgeName: 'شارة خبير القوة' }
];

// جمل عامة منطوقة، والمفتاح اسم ملف الصوت
const MSG = {
  g_intro: 'اضغط ابدأ، واستمع إلى التعليمات، ويمكنك إعادة سماعها من زر السماعة.',
  g_map: 'اختر المحطة المفتوحة لتبدأ، وكل محطة تفتح بعد نجاحك في التي قبلها.',
  g_map_done: 'أنهيت المحطات الثلاث، يمكنك إعادة أي محطة أو الانتقال إلى التقييم.',
  g_try: 'حاول مرة أخرى.',
  g_teacher: 'انتهت محاولاتك، اطلب من معلمك أن يجلس معك، ثم حاول.',
  g_drag_push: 'حرّك سارة إلى الأمام نحو الجسم لتدفعه.',
  g_drag_pull: 'حرّك أحمد إلى الأمام بعيدا عن الجسم ليسحبه معه.',
  g_pick: 'اختر صورة أولا.',
  g_is_push: 'صحيح، هذا دفع.',
  g_is_pull: 'صحيح، هذا سحب.',
  g_sorted: 'أحسنت، صنفت كل الصور.',
  g_q_swing: 'ماذا حدث للأرجوحة؟',
  g_q_ball: 'ماذا حدث للكرة؟'
};

const CHANGES = ['بدأت تتحرك', 'توقفت', 'زادت سرعتها', 'تغيّر اتجاهها'];

// خطوات كل محطة، والمفتاح id يطابق اسم ملف الصوت في assets/audio/
const STEPS = {
  home: [
    { t: 'title', id: 'h0', say: 'مرحبا، أنا سارة وهذا صديقي أحمد، تعال نقضي يوما في الحي ونتعلم معا عن القوة، المحطة الأولى هي البيت.' },
    { t: 'choice', id: 'h1', skill: '3-1',
      scene: [{ img: 'o_box', x: 55, h: 34 }],
      say: 'هذا صندوق الألعاب ساكن على الأرض، ماذا يحدث له إذا لم يلمسه أحد؟',
      opts: ['يبقى ساكنا في مكانه', 'يتحرك وحده'], ok: 0,
      good: 'أحسنت، الجسم الساكن يبقى ساكنا حتى تؤثر فيه قوة.',
      hint: 'انظر جيدا، هل رأيت صندوقا يمشي وحده؟' },
    { t: 'drag', id: 'h2', skill: '1-1 و 2-1', kind: 'push',
      actor: { img: 's_sara_push', x: 12, h: 62 }, obj: { img: 'o_box', x: 52, h: 32 },
      say: 'ستدفع سارة الصندوق، اسحب سارة بإصبعك نحو الصندوق.',
      good: 'رائع، دفعت سارة الصندوق فابتعد عنها، الدفع يُبعد الجسم عنا.' },
    { t: 'drag', id: 'h3', skill: '1-1 و 2-1', kind: 'pull',
      actor: { img: 's_ahmed_pull', x: 40, h: 62 }, obj: { img: 'o_chair', x: 16, h: 42 },
      say: 'سيسحب أحمد الكرسي إليه، اسحب أحمد بإصبعك بعيدا عن الكرسي.',
      good: 'ممتاز، سحب أحمد الكرسي فاقترب منه، السحب يقرّب الجسم إلينا.' },
    { t: 'choice', id: 'h4', skill: '1-1',
      scene: [{ img: 's_sara_stand', x: 25, h: 62 }, { img: 's_ahmed_stand', x: 60, h: 62 }],
      say: 'تعلمنا أن القوة هي:',
      opts: ['دفع أو سحب', 'لون الجسم', 'حجم الجسم'], ok: 0,
      good: 'صحيح، القوة دفع أو سحب.',
      hint: 'تذكر ما فعلته سارة بالصندوق وما فعله أحمد بالكرسي.' },
    { t: 'badge', id: 'h5', say: 'أحسنت، أنهيت محطة البيت وحصلت على شارة الدافع، هيا إلى الحديقة.' }
  ],
  park: [
    { t: 'title', id: 'p0', say: 'وصلنا إلى الحديقة، هنا ستتدرب بنفسك، وإذا أخطأت سأعطيك تلميحا.' },
    { t: 'drag', id: 'p1', skill: '2-1', kind: 'push',
      actor: { img: 's_sara_push', x: 10, h: 60 }, obj: { img: 'o_car', x: 48, h: 26 },
      say: 'سيارة اللعبة واقفة، ساعد سارة على دفعها.',
      good: 'أحسنت، تحركت السيارة بعيدا عن سارة.' },
    { t: 'choice', id: 'p2', skill: '2-1',
      scene: [{ img: 's_sara_push', x: 10, h: 60 }, { img: 'o_car', x: 70, h: 26 }],
      say: 'دفعت سارة السيارة، في أي اتجاه تحركت السيارة؟',
      opts: ['بعيدا عن سارة', 'نحو سارة'], ok: 0,
      good: 'صحيح، الدفع يُبعد الجسم.',
      hint: 'هل اقتربت السيارة من سارة أم ابتعدت عنها؟' },
    { t: 'drag', id: 'p3', skill: '2-1', kind: 'pull',
      actor: { img: 's_ahmed_pull', x: 42, h: 60 }, obj: { img: 'o_wagon', x: 8, h: 22 },
      say: 'يريد أحمد أن يقرّب العربة إليه، ماذا يفعل؟ حرّكه ليسحبها.',
      good: 'رائع، سحب أحمد العربة فتحركت معه نحوه.' },
    { t: 'sort', id: 'p4', skill: '1-2',
      cards: [['k1_trolley', 0], ['k5_rope', 1], ['k2_stroller', 0], ['k6_door', 1], ['k3_drawer', 0], ['k7_plant', 1], ['k4_barrow', 0], ['k8_kite', 1]],
      say: 'اختر صورة، ثم اضغط على المجموعة المناسبة لها، دفع أم سحب.',
      hint: 'تذكر، الدفع يُبعد الشيء عنك، والسحب يقرّبه إليك.' },
    { t: 'demo', id: 'p5', skill: '3-2', anim: 'swing',
      scene: [{ img: 's_sara_push', x: 16, h: 58, key: 'a' }, { img: 'o_swing', x: 48, h: 80, key: 'o', bottom: 12 }],
      say: 'الأرجوحة ساكنة، اضغط زر الدفع لتدفعها سارة، ثم أخبرني ماذا حدث للأرجوحة.',
      opts: CHANGES, ok: 0,
      good: 'صحيح، القوة جعلت الأرجوحة الساكنة تتحرك.',
      hint: 'كانت الأرجوحة ساكنة، فماذا حدث لها بعد الدفع؟' },
    { t: 'badge', id: 'p6', say: 'أحسنت، أنهيت محطة الحديقة وحصلت على شارة الساحب، هيا إلى ملعب المدرسة.' }
  ],
  school: [
    { t: 'title', id: 's0', say: 'وصلنا إلى ملعب المدرسة، هذه آخر محطة، وستحل فيها بنفسك، ولك ثلاث محاولات في كل سؤال.' },
    { t: 'demo', id: 's1', skill: '3-2', anim: 'kickStart',
      scene: [{ img: 's_ahmed_kick', x: 8, h: 60, key: 'a' }, { img: 'o_ball', x: 34, h: 14, key: 'o' }],
      say: 'الكرة ساكنة أمام أحمد، اضغط زر الركل، ماذا حدث للكرة؟',
      opts: CHANGES, ok: 0, good: 'صحيح، الركلة جعلت الكرة تبدأ الحركة.' },
    { t: 'demo', id: 's2', skill: '3-2', anim: 'catch',
      scene: [{ img: 'o_ball', x: 5, h: 14, key: 'o' }, { img: 's_sara_keeper', x: 66, h: 60, key: 'a' }],
      say: 'الكرة تتدحرج نحو سارة الحارسة، اضغط زر الإمساك، ماذا حدث للكرة؟',
      opts: CHANGES, ok: 1, good: 'صحيح، قوة يدي سارة أوقفت الكرة.' },
    { t: 'demo', id: 's3', skill: '3-2', anim: 'speedUp',
      scene: [{ img: 's_ahmed_kick', x: 30, h: 60, key: 'a' }, { img: 'o_ball', x: 2, h: 14, key: 'o' }],
      say: 'الكرة تتدحرج ببطء، وسيركلها أحمد في الاتجاه نفسه، اضغط زر الركل، ماذا حدث للكرة؟',
      opts: CHANGES, ok: 2, good: 'صحيح، الركلة زادت سرعة الكرة.' },
    { t: 'demo', id: 's4', skill: '3-2', anim: 'turn',
      scene: [{ img: 's_ahmed_kick', x: 62, h: 60, key: 'a', flip: true }, { img: 'o_ball', x: 4, h: 14, key: 'o' }],
      say: 'الكرة تتدحرج نحو أحمد، وسيركلها جانبا، اضغط زر الركل، ماذا حدث للكرة؟',
      opts: CHANGES, ok: 3, good: 'صحيح، الركلة غيّرت اتجاه الكرة.' },
    { t: 'choice', id: 's5', skill: '3-2',
      scene: [{ img: 'o_ball', x: 45, h: 22 }],
      say: 'القوة تستطيع أن تحرك الكرة أو توقفها أو تغيّر سرعتها أو اتجاهها، فأي مما يلي لا تفعله الركلة؟',
      opts: ['تغيّر لون الكرة', 'تغيّر اتجاه الكرة', 'تحرك الكرة'], ok: 0,
      good: 'ممتاز، القوة تغيّر حركة الجسم، ولا تغيّر لونه.' },
    { t: 'badge', id: 's6', say: 'مبروك، أنهيت محطة المدرسة وحصلت على شارة خبير القوة، وأصبحت جاهزا للتقييم.' }
  ]
};

// ---------- الحالة ----------
const KEY = 'tcit419_low_v1';
let state = JSON.parse(localStorage.getItem(KEY) || 'null') || { unlocked: 0, stars: 0, badges: [] };
const save = () => localStorage.setItem(KEY, JSON.stringify(state));
const TOTAL = Object.values(STEPS).reduce((a, s) => a + s.length, 0);
let done = 0, curStation = 0, curStep = 0, tries = 0;

const $ = id => document.getElementById(id);
const scene = $('scene'), prompt = $('prompt'), options = $('options'), feedback = $('feedback');

// ---------- الصوت ----------
let lastSay = null, audio = null;
function speakTTS(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ar-SA'; u.rate = 0.9;
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('ar'));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function say(id, text) {
  lastSay = [id, text];
  if (audio) { audio.pause(); audio = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (!id) return speakTTS(text);
  audio = new Audio(`assets/audio/${id}.mp3`);
  audio.play().catch(() => speakTTS(text));
  audio.onerror = () => speakTTS(text);
}
$('replay').onclick = () => lastSay && say(...lastSay);
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => {};

// ---------- أدوات الواجهة ----------
function setBg(name) { scene.style.backgroundImage = `url(${JPG(name)})`; }
function clearScene() { [...scene.querySelectorAll(':scope > :not(.keep)')].forEach(e => e.remove()); }
function sprite(s) {
  const el = document.createElement('img');
  el.src = PNG(s.img); el.alt = ''; el.className = 'sprite' + (s.flip ? ' flip' : '');
  el.style.left = s.x + '%'; el.style.height = s.h + '%';
  if (s.bottom != null) el.style.bottom = s.bottom + '%';
  el.draggable = false;
  scene.appendChild(el);
  return el;
}
function move(el, props, ms, easing = 'ease-out') {
  const from = {}; for (const k in props) from[k] = getComputedStyle(el)[k];
  const a = el.animate([from, props], { duration: ms, easing, fill: 'forwards' });
  return a.finished.then(() => { Object.assign(el.style, props); a.cancel(); });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function btn(text, cls, fn) {
  const b = document.createElement('button');
  b.className = 'btn ' + (cls || ''); b.textContent = text; b.onclick = fn;
  options.appendChild(b); return b;
}
function fb(text, good) { feedback.textContent = text; feedback.className = 'feedback ' + (good ? 'good' : 'bad'); }
function panel(text, id) { prompt.textContent = text; options.innerHTML = ''; feedback.textContent = ''; say(id, text); }
function star() { state.stars++; save(); $('stars').textContent = state.stars; }
function progress() { $('progressFill').style.width = Math.round(100 * done / TOTAL) + '%'; }
function renderBadges() {
  $('badgeBar').innerHTML = STATIONS.map(s =>
    `<span class="badge ${state.badges.includes(s.id) ? 'on' : ''}" title="${s.badgeName}">${s.badge}</span>`).join('');
}
function next() { done++; progress(); curStep++; runStep(); }
function nextBtn(label = 'التالي') { btn(label, 'main', next); }

function assessBtns() {
  btn('التقييم 1: دفع أم سحب؟', 'main', () => window.open(LINKS.assess, '_blank'));
  btn('التقييم 2: اتجاه القوة وأثرها', 'main', () => window.open(LINKS.assess2, '_blank'));
}

// ---------- الخريطة ----------
function showMap() {
  curStep = 0; clearScene(); setBg('bg_park');
  const m = document.createElement('div'); m.className = 'map';
  STATIONS.forEach((s, i) => {
    const d = document.createElement('div');
    const locked = i > state.unlocked;
    d.className = 'stop' + (locked ? ' locked' : '');
    d.innerHTML = `<img src="${JPG(s.bg)}" alt=""><div>${locked ? '🔒' : state.badges.includes(s.id) ? s.badge : '▶'} ${i + 1}) ${s.name}</div>`;
    if (!locked) { d.style.cursor = 'pointer'; d.onclick = () => startStation(i); }
    m.appendChild(d);
  });
  scene.appendChild(m);
  const mid = state.unlocked >= 3 ? 'g_map_done' : 'g_map';
  panel(MSG[mid], mid);
  if (state.unlocked >= 3) assessBtns();
}

function startStation(i) {
  curStation = i; curStep = 0;
  done = STATIONS.slice(0, i).reduce((a, s) => a + STEPS[s.id].length, 0);
  progress(); setBg(STATIONS[i].bg); runStep();
}

// ---------- تشغيل الخطوات ----------
function runStep() {
  const st = STATIONS[curStation], step = STEPS[st.id][curStep];
  clearScene(); tries = 0;
  if (!step) return showMap();
  ({ title: doTitle, choice: doChoice, drag: doDrag, sort: doSort, demo: doDemo, badge: doBadge })[step.t](step, st);
}

function doTitle(step, st) {
  const t = document.createElement('div'); t.className = 'title';
  t.innerHTML = `<h1>المحطة ${curStation + 1}: ${st.name}</h1><p>${st.badgeName} بانتظارك</p>`;
  scene.appendChild(t);
  sprite({ img: 's_sara_stand', x: 6, h: 60 }); sprite({ img: 's_ahmed_stand', x: 76, h: 60 });
  panel(step.say, step.id); nextBtn('هيا نبدأ');
}

function ask(step, onRight) {
  step.opts.forEach((o, i) => btn(o, '', e => {
    const b = e.currentTarget;
    if (i === step.ok) {
      [...options.children].forEach(x => x.disabled = true);
      b.classList.add('ok'); if (tries < 3) star();
      fb(step.good, true); say(step.id + '_ok', step.good);
      onRight ? onRight() : setTimeout(() => nextBtn(), 300);
    } else {
      tries++; b.classList.add('no'); b.disabled = true;
      const [mid, msg] = curStation === 2 ? (tries >= 3 ? ['g_teacher', MSG.g_teacher] : ['g_try', MSG.g_try])
        : step.hint ? [step.id + '_hint', step.hint] : ['g_try', MSG.g_try];
      fb(msg, false); say(mid, msg);
    }
  }));
}

function doChoice(step) {
  (step.scene || []).forEach(sprite);
  panel(step.say, step.id); ask(step);
}

function doDrag(step) {
  const obj = sprite(step.obj), act = sprite(step.actor);
  act.classList.add('drag');
  const hand = document.createElement('div'); hand.className = 'hand'; hand.textContent = '👉';
  hand.style.left = (step.actor.x + 4) + '%'; hand.style.bottom = '72%'; scene.appendChild(hand);
  panel(step.say, step.id);
  let x0 = null, dx = 0, finished = false;
  const W = () => scene.clientWidth;
  act.onpointerdown = e => { if (finished) return; x0 = e.clientX; act.setPointerCapture(e.pointerId); hand.remove(); };
  act.onpointermove = e => {
    if (x0 == null) return;
    dx = Math.max(-W() * .1, Math.min(W() * .25, e.clientX - x0));
    act.style.translate = dx + 'px 0';
    if (step.kind === 'pull' && dx > 0) obj.style.translate = dx + 'px 0';
  };
  act.onpointerup = async () => {
    if (x0 == null) return; x0 = null;
    const pct = 100 * dx / W();
    if (pct > 6) {
      finished = true; act.classList.remove('drag');
      act.style.translate = ''; obj.style.translate = '';
      const ax = step.actor.x + pct, ox = step.obj.x + (step.kind === 'pull' ? pct : 0);
      act.style.left = ax + '%'; obj.style.left = ox + '%';
      if (step.kind === 'push') {
        const touch = ox - (act.getBoundingClientRect().width / W() * 100) + 3;
        await move(act, { left: touch + '%' }, 400);
        await Promise.all([move(obj, { left: Math.min(ox + 28, 80) + '%' }, 1100), move(act, { left: (touch + 8) + '%' }, 700)]);
      } else {
        await Promise.all([move(act, { left: Math.min(ax + 18, 78) + '%' }, 1200), move(obj, { left: (ox + 18) + '%' }, 1200)]);
      }
      star(); fb(step.good, true); say(step.id + '_ok', step.good); nextBtn();
    } else {
      act.style.translate = ''; obj.style.translate = '';
      if (Math.abs(pct) > 2) {
        const mid = step.kind === 'push' ? 'g_drag_push' : 'g_drag_pull';
        fb(MSG[mid], false); say(mid, MSG[mid]);
      }
    }
  };
}

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function doSort(step) {
  const wrap = document.createElement('div'); wrap.className = 'cards'; scene.appendChild(wrap);
  let sel = null, left = step.cards.length;
  shuffle(step.cards.slice()).forEach(([name, kind]) => {
    const c = document.createElement('img'); c.src = JPG(name); c.className = 'card'; c.alt = '';
    c.dataset.kind = kind;
    c.onclick = () => { wrap.querySelectorAll('.card').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); sel = c; feedback.textContent = ''; };
    wrap.appendChild(c);
  });
  panel(step.say, step.id);
  ['دفع ✋➡️', 'سحب 🤲⬅️'].forEach((label, k) => btn(label, 'bin', () => {
    if (!sel) { fb(MSG.g_pick, false); say('g_pick', MSG.g_pick); return; }
    if (+sel.dataset.kind === k) {
      sel.classList.remove('sel'); sel.classList.add('done'); sel = null; left--; star();
      { const mid = k ? 'g_is_pull' : 'g_is_push'; fb(MSG[mid], true); say(mid, MSG[mid]); }
      if (!left) { fb(MSG.g_sorted, true); say('g_sorted', MSG.g_sorted); [...options.children].forEach(b => b.disabled = true); nextBtn(); }
    } else { fb(step.hint, false); say(step.id + '_hint', step.hint); }
  }));
}

async function playAnim(kind, a, o) {
  const spin = (el, deg, ms) => el.animate([{ rotate: '0deg' }, { rotate: deg + 'deg' }], { duration: ms, fill: 'forwards' });
  if (kind === 'swing') {
    o.style.transformOrigin = '50% 0';
    await move(a, { left: '30%' }, 400);
    o.animate([{ rotate: '0deg' }, { rotate: '-22deg' }, { rotate: '18deg' }, { rotate: '-14deg' }, { rotate: '10deg' }, { rotate: '-6deg' }],
      { duration: 2600, easing: 'ease-in-out', fill: 'forwards' });
    await move(a, { left: '22%' }, 600); await wait(1800);
  } else if (kind === 'kickStart') {
    spin(o, 720, 1300); await move(o, { left: '82%' }, 1300);
  } else if (kind === 'catch') {
    spin(o, 540, 1300); await move(o, { left: '62%' }, 1300, 'linear');
  } else if (kind === 'speedUp') {
    spin(o, 200, 1600); await move(o, { left: '26%' }, 1600, 'linear');
    spin(o, 900, 600); await move(o, { left: '86%' }, 600, 'linear');
  } else if (kind === 'turn') {
    spin(o, 400, 1400); await move(o, { left: '58%' }, 1400, 'linear');
    spin(o, 600, 900); await move(o, { left: '40%', bottom: '70%' }, 900, 'linear');
  }
}
function doDemo(step) {
  const els = {}; step.scene.forEach(s => els[s.key] = sprite(s));
  panel(step.say, step.id);
  const label = step.anim === 'swing' ? 'ادفع' : step.anim === 'catch' ? 'أمسك الكرة' : 'اركل';
  const go = btn('▶ ' + label, 'main', async () => {
    go.disabled = true;
    await playAnim(step.anim, els.a, els.o);
    options.innerHTML = '';
    const qid = step.anim === 'swing' ? 'g_q_swing' : 'g_q_ball';
    prompt.textContent = MSG[qid]; say(qid, MSG[qid]);
    ask(step);
    btn('↻ شاهد مرة أخرى', '', () => runStep());
  });
}

function doBadge(step, st) {
  if (!state.badges.includes(st.id)) state.badges.push(st.id);
  state.unlocked = Math.max(state.unlocked, curStation + 1); save(); renderBadges();
  const t = document.createElement('div'); t.className = 'title';
  t.innerHTML = `<div class="bigbadge">${st.badge}</div><h1>${st.badgeName}</h1><p>مجموع نجومك ⭐ ${state.stars}</p>`;
  scene.appendChild(t);
  panel(step.say, step.id);
  if (curStation < 2) btn('المحطة التالية', 'main', () => { done++; startStation(curStation + 1); });
  else assessBtns();
  btn('خريطة المحطات', '', showMap);
}

// ---------- البداية ----------
function intro() {
  clearScene(); setBg('bg_home');
  const t = document.createElement('div'); t.className = 'title';
  t.innerHTML = '<h1>يوم مع سارة وأحمد في الحي</h1><p>ثلاث محطات، نجوم وشارات، وتعلم عن الدفع والسحب</p>';
  scene.appendChild(t);
  sprite({ img: 's_sara_stand', x: 8, h: 62 }); sprite({ img: 's_ahmed_stand', x: 74, h: 62 });
  prompt.textContent = MSG.g_intro; lastSay = ['g_intro', MSG.g_intro];
  options.innerHTML = ''; feedback.textContent = '';
  btn('ابدأ', 'main', showMap);
  if (state.stars) btn('ابدأ من جديد', '', () => { state = { unlocked: 0, stars: 0, badges: [] }; save(); $('stars').textContent = 0; renderBadges(); showMap(); });
}

$('navGoal').href = LINKS.goal; $('navMid').href = LINKS.mid; $('navHigh').href = LINKS.high; $('navTest').href = LINKS.test;
$('stars').textContent = state.stars; renderBadges(); progress(); intro();
