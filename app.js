// GDH study hub: renders data/course.json + summaries/<id>.json; transcripts/<id>.txt load on demand.
const PATHS = {
  play: '<path d="M232.4 114.5 88.3 26.4a16 16 0 0 0-24.3 13.6v176a16 16 0 0 0 24.3 13.6l144.1-88.1a15.8 15.8 0 0 0 0-27Z"/>',
  folder: '<path d="M216 72h-84.7L104 44.7A15.9 15.9 0 0 0 92.7 40H40a16 16 0 0 0-16 16v144.6A15.4 15.4 0 0 0 39.4 216h177.5a15.1 15.1 0 0 0 15.1-15.1V88a16 16 0 0 0-16-16Z" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/>',
  file: '<path d="M200 224H56a8 8 0 0 1-8-8V40a8 8 0 0 1 8-8h96l56 56v128a8 8 0 0 1-8 8Z" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/><path d="M152 32v56h56" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/>',
  check: '<circle cx="128" cy="128" r="104" fill="currentColor"/><path d="m84 132 28 28 60-60" fill="none" stroke="#fff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>',
  circle: '<circle cx="128" cy="128" r="96" fill="none" stroke="currentColor" stroke-width="16"/>',
  dot: '<circle cx="128" cy="128" r="96" fill="none" stroke="currentColor" stroke-width="16"/><circle cx="128" cy="128" r="48" fill="currentColor"/>',
  dash: '<path d="M64 128h128" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>',
  caret: '<path d="m208 96-80 80-80-80" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  task: '<rect x="40" y="40" width="176" height="176" rx="12" fill="none" stroke="currentColor" stroke-width="16"/><path d="m88 128 24 24 56-56" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="m128 189.1 50.4 31.9c6.5 4.1 14.5-2 12.6-9.5l-14.6-57.4L222.3 116c5.9-4.9 2.9-14.8-4.9-15.3l-58.9-3.8-22-55.3a8.3 8.3 0 0 0-15.5 0l-22 55.3-58.9 3.8c-7.8.5-10.8 10.4-4.9 15.3l44.9 38.1-13.4 52.6c-2.3 9 7.3 16.3 15 11.4Z" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/>',
  notes: '<path d="M40 64h176M40 128h176M40 192h112" stroke="currentColor" stroke-width="16" stroke-linecap="round"/>',
  quote: '<path d="M216 48H40a8 8 0 0 0-8 8v160l40-32h144a8 8 0 0 0 8-8V56a8 8 0 0 0-8-8Z" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/>',
  out: '<path d="M216 104V40h-64M144 112l72-72M184 144v64a8 8 0 0 1-8 8H48a8 8 0 0 1-8-8V80a8 8 0 0 1 8-8h64" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  branch: '<circle cx="64" cy="64" r="24" fill="none" stroke="currentColor" stroke-width="16"/><circle cx="64" cy="192" r="24" fill="none" stroke="currentColor" stroke-width="16"/><circle cx="192" cy="64" r="24" fill="none" stroke="currentColor" stroke-width="16"/><path d="M64 88v80M192 88v8a32 32 0 0 1-32 32H96a32 32 0 0 0-32 32" fill="none" stroke="currentColor" stroke-width="16"/>',
  pause: '<rect x="56" y="40" width="48" height="176" rx="8"/><rect x="152" y="40" width="48" height="176" rx="8"/>',
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${PATHS[n]}</svg>`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ext = (url, label, cls = 'chip-link') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;

const TODAY = new Date().toISOString().slice(0, 10);
const MONTH = (iso) => new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z'));
function rel(iso) {
  const d = Math.round((Date.parse(iso) - Date.parse(TODAY)) / 864e5);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d > 0) return `in ${d} days`;
  if (d === -1) return 'Yesterday';
  return d > -45 ? `${-d} days ago` : '';
}
function dateBlock(w) {
  if (!w.date) return `<span class="when"><span class="when-day">–</span>${w.when ? `<span class="when-rel">${esc(w.when)}</span>` : ''}</span>`;
  const dt = new Date(w.date + 'T00:00:00Z');
  const m = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(dt);
  return `<time class="when" datetime="${w.date}"><span class="when-day">${dt.getUTCDate()} <small>${m}</small></span><span class="when-rel">${rel(w.date)}</span></time>`;
}

let DATA, SUMS = {};
const state = { tab: location.hash === '#extended' ? 'extended' : 'base', q: '' };

async function load() {
  DATA = await (await fetch('data/course.json')).json();
  const ids = await (await fetch('summaries/index.json')).json();
  await Promise.all(ids.map(async (id) => {
    const r = await fetch(`summaries/${id}.json`);
    if (r.ok) SUMS[id] = await r.json();
  }));
  render();
}

// Homework checklist, kept in this browser only (localStorage), keyed "course:weekId".
const HW_KEY = 'gdh-hw-done';
const hwDone = new Set(JSON.parse(localStorage.getItem(HW_KEY) || '[]'));
const hasHomework = (w, course) => !!(w.homework || SUMS[w.id]?.homework || w.submit || (course === 'extended' && w.hwFolder));
function hwCheck(w, course) {
  if (!hasHomework(w, course)) return '';
  const key = `${course}:${w.id}`;
  return `<label class="hw-check"><input type="checkbox" data-hw="${esc(key)}" ${hwDone.has(key) ? 'checked' : ''}><span>HW done</span></label>`;
}

function status(w, nextId) {
  if (w.off) return 'is-off';
  if (w.id === nextId) return 'is-next is-upcoming';
  if (w.recording) return 'is-recorded';
  if (w.upcoming) return 'is-upcoming';
  return '';
}

function card(w, nextId, course) {
  const s = SUMS[w.id];
  const st = status(w, nextId);
  const node = w.off ? icon('dash') : w.recording ? icon('check') : st.includes('is-next') ? icon('dot') : icon('circle');
  if (w.off) return `<li class="step ${st}">${dateBlock(w)}<span class="node">${node}</span><div class="card">${esc(w.title)}</div></li>`;

  const links = [
    w.recording && ext(w.recording, `${icon('play')}Recording`, 'chip-link is-rec'),
    w.folder && ext(w.folder, `${icon('folder')}Drive folder`),
    ...(w.files || []).map((f) => ext(f.url, esc(f.title))),
  ].filter(Boolean).join('');

  const said = s?.homework;
  const hasHw = hasHomework(w, course);
  const bonus = [...(w.bonus || [])];
  const folds = [];
  const pill = (key, cls, label) => `<button type="button" class="pill ${cls}" data-fold="${w.id}-${key}" aria-expanded="false" aria-controls="f-${w.id}-${key}">${label}${icon('caret')}</button>`;
  const pills = [];

  if (hasHw || w.group || w.slidesHomework) {
    const due = w.due ? ` · due ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(w.due.slice(0, 10) + 'T00:00:00Z'))}` : '';
    pills.push(pill('hw', 'is-hw', `${icon('task')}${hasHw ? 'Homework' : 'Group notes'}${due}`));
    const submit = !w.homework ? '' : course === 'extended' ? submitBlock(w) : (w.submit ? `<h4>How to submit</h4><p>${esc(w.submit)}</p>` : '');
    const source = 'slidesHomework' in w ? 'from the WhatsApp group' : 'from the slides';
    folds.push(`<div class="fold" id="f-${w.id}-hw" hidden>
      ${w.homework ? `<div class="hw-box"><h4>Assignment · ${source}${w.due ? ` · due ${esc(w.due)}` : ''}</h4><p>${esc(w.homework)}</p></div>` : ''}
      ${w.group ? `<div><h4>From the WhatsApp group</h4><ul class="group">${w.group.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></div>` : ''}
      ${said ? `<div><h4>Said in the recording</h4><p class="said">${esc(said)}</p></div>` : ''}
      ${w.slidesHomework ? `<div><h4>In the slides (not assigned as homework)</h4><p class="muted">${esc(w.slidesHomework)}</p></div>` : ''}
      ${submit}
    </div>`);
  }
  if (bonus.length) {
    pills.push(pill('bonus', 'is-bonus', `${icon('star')}Bonus · ${bonus.length}`));
    folds.push(`<div class="fold" id="f-${w.id}-bonus" hidden><h4>Bonus material & good resources</h4>
      <ul class="res is-bonus">${bonus.map((b) => `<li>${b.url ? ext(b.url, `${esc(b.title)}${icon('out')}`, '') : esc(b.title)}</li>`).join('')}</ul></div>`);
  }
  if (s) {
    pills.push(pill('notes', 'is-notes', `${icon('notes')}Lesson notes · ${s.chapters.length}`));
    folds.push(`<div class="fold" id="f-${w.id}-notes" hidden>
      ${s.title ? `<p><strong>What was actually taught:</strong> ${esc(s.title)}</p>` : ''}
      <h4>Timestamps by subject</h4>
      <table class="chapters"><tbody>${s.chapters.map((c) => `<tr><td>${esc(c.t)}</td><td><strong>${esc(c.title)}</strong><small>${esc(c.note || '')}</small></td></tr>`).join('')}</tbody></table>
      <h4>Detailed summary</h4><div class="summary">${s.summary.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      ${s.key_terms?.length ? `<h4>Key terms</h4><ul class="topics">${s.key_terms.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      ${s.resources?.length ? `<h4>Mentioned in class</h4><ul class="topics">${s.resources.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
    </div>`);
    pills.push(pill('tx', '', `${icon('quote')}Transcript`));
    folds.push(`<div class="fold" id="f-${w.id}-tx" hidden data-tx="${w.id}"><div class="tx-tools"><input class="search" type="search" placeholder="Search this transcript…" aria-label="Search transcript"></div><div class="tx"><p class="muted">Loading…</p></div></div>`);
  } else if (w.recording) {
    pills.push(`<span class="pill muted" title="Zoom has no transcript for this recording">No transcript</span>`);
  }

  const topics = w.topics?.length ? `<ul class="topics">${w.topics.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  const tag = st.includes('is-next') ? '<span class="tag">Up next</span>' : '';
  const isDone = hwDone.has(`${course}:${w.id}`);
  return `<li class="step ${st}${isDone ? ' is-hw-done' : ''}" data-search="${esc([w.title, w.tutor, ...(w.topics || []), s?.title, ...(s?.key_terms || [])].join(' ').toLowerCase())}">
    <div class="when-col">${dateBlock(w)}${hwCheck(w, course)}</div><span class="node">${node}</span>
    <article class="card">
      <div class="card-head">
        <span class="type">${icon(w.recording ? 'play' : 'file')}</span>
        <div>
          <h3 class="title">${tag}${esc(w.title)} ${w.tutor ? `<span class="tutor">· ${esc(w.tutor)}</span>` : ''}</h3>
          <div class="row2"><span class="links">${links}</span><span class="toggles">${pills.join('')}</span></div>
        </div>
      </div>
      ${topics}
      ${folds.join('')}
    </article>
  </li>`;
}

function submitBlock(w) {
  const folder = w.hwFolder || 'HWxx_Topic/';
  const cmd = `git checkout firstname_lastname\ngit pull origin main\nmkdir ${folder.replace(/\{.*\}/, '1')}\n# put only the .cs files for this task inside\ngit add .\ngit commit -m "Add ${folder.replace(/\/$/, '')}"\ngit push`;
  return `<div><h4>${icon('branch')} Submit this week</h4>
    <p>Folder: <code>${esc(folder)}</code> on your own branch in ${ext(DATA.extended.repo, 'the course repo')}.</p>
    <pre>${esc(cmd)}<button class="copy" type="button">Copy</button></pre></div>`;
}

function guide(c) {
  const h = c.howto;
  return `<details class="guide"><summary>${icon('branch')}How to submit homework to the course repo${icon('caret')}</summary>
    <div class="guide-body">
      <ol>${h.steps.map((s) => `<li>${esc(s.text)}${s.code ? `<pre>${esc(s.code)}<button class="copy" type="button">Copy</button></pre>` : ''}</li>`).join('')}</ol>
      <ul class="rules">${h.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <h4 class="muted" style="margin:0">Helpful</h4>
      <ul class="res">${h.resources.map((r) => `<li>${ext(r.url, `${esc(r.title)}${icon('out')}`, '')}</li>`).join('')}</ul>
    </div></details>`;
}

function render() {
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === state.tab)));
  const c = DATA[state.tab];
  const next = c.weeks.find((w) => !w.off && !w.recording && w.date && w.date >= TODAY);
  const recCount = c.weeks.filter((w) => w.recording).length;
  const hwWeeks = c.weeks.filter((w) => hasHomework(w, state.tab));
  const hwCount = hwWeeks.filter((w) => hwDone.has(`${state.tab}:${w.id}`)).length;
  let month = '';
  const rows = c.weeks.map((w) => {
    const key = (w.date || '').slice(0, 7);
    let head = '';
    if (key && key !== month) { month = key; head = `<li class="month"><span></span><span class="month-dot"></span><h3>${MONTH(w.date)}</h3></li>`; }
    else if (!w.date && !month && w === c.weeks[0]) head = `<li class="month"><span></span><span class="month-dot"></span><h3>Before the course</h3></li>`;
    else if (!w.date && month && !head && w.upcoming && c.weeks[c.weeks.indexOf(w) - 1]?.date) { month = 'later'; head = `<li class="month"><span></span><span class="month-dot"></span><h3>Coming up · dates announced in class</h3></li>`; }
    return head + card(w, next?.id, state.tab);
  }).join('');
  document.getElementById('panel').innerHTML = `
    <div class="intro"><span><strong>${esc(c.name)}</strong> · ${esc(c.tagline)} · ${recCount} recordings · <span class="hw-count" id="hw-count">HW done ${hwCount}/${hwWeeks.length}</span></span>
      ${c.folder ? ext(c.folder, `${icon('folder')}All materials`) : ''}
      ${c.repo ? ext(c.repo, `${icon('branch')}HW repo`) : ''}
      <input class="search" id="q" type="search" placeholder="Find a lesson or topic…" aria-label="Find a lesson" value="${esc(state.q)}"></div>
    ${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
    ${c.howto ? guide(c) : ''}
    <ol class="steps">${rows}</ol>`;
  filter();
}

function filter() {
  const q = state.q.trim().toLowerCase();
  document.querySelectorAll('.step[data-search]').forEach((li) => { li.hidden = q && !li.dataset.search.includes(q); });
}

async function openTranscript(box) {
  if (box.dataset.loaded) return;
  box.dataset.loaded = '1';
  const out = box.querySelector('.tx');
  const r = await fetch(`transcripts/${box.dataset.tx}.txt`);
  if (!r.ok) { out.innerHTML = '<p class="muted">Transcript not found.</p>'; return; }
  const lines = (await r.text()).split('\n').filter(Boolean).map((l) => {
    const m = l.match(/^\[(\d\d:\d\d:\d\d)\] (.*)$/);
    return m ? { t: m[1], text: m[2] } : { t: '', text: l };
  });
  const draw = (q = '') => {
    const rows = q ? lines.filter((x) => x.text.toLowerCase().includes(q)) : lines;
    out.innerHTML = rows.map((x) => `<p><time>${x.t}</time>${q ? esc(x.text).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), (m) => `<mark>${m}</mark>`) : esc(x.text)}</p>`).join('') || '<p class="muted">No match.</p>';
  };
  draw();
  box.querySelector('input').addEventListener('input', (e) => draw(e.target.value.trim().toLowerCase()));
}

document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab) { state.tab = tab.dataset.tab; history.replaceState(null, '', '#' + state.tab); render(); return; }
  const p = e.target.closest('[data-fold]');
  if (p) {
    const box = document.getElementById('f-' + p.dataset.fold);
    const open = p.getAttribute('aria-expanded') !== 'true';
    p.setAttribute('aria-expanded', String(open));
    box.hidden = !open;
    if (open && box.dataset.tx) openTranscript(box);
    return;
  }
  const cp = e.target.closest('.copy');
  if (cp) {
    const text = cp.parentElement.textContent.replace(/Copy(ied)?$/, '').trim();
    navigator.clipboard.writeText(text).then(() => { cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1200); });
  }
});
document.addEventListener('change', (e) => {
  const key = e.target.dataset?.hw;
  if (!key) return;
  if (e.target.checked) hwDone.add(key); else hwDone.delete(key);
  localStorage.setItem(HW_KEY, JSON.stringify([...hwDone]));
  e.target.closest('.step').classList.toggle('is-hw-done', e.target.checked);
  const weeks = DATA[state.tab].weeks.filter((w) => hasHomework(w, state.tab));
  document.getElementById('hw-count').textContent = `HW done ${weeks.filter((w) => hwDone.has(`${state.tab}:${w.id}`)).length}/${weeks.length}`;
});
document.addEventListener('input', (e) => { if (e.target.id === 'q') { state.q = e.target.value; filter(); } });

/* ---------- Popup focus timer (state in localStorage, so it survives reloads) ---------- */
const T = { el: document.getElementById('timer'), key: 'gdh-timer' };
let tm = JSON.parse(localStorage.getItem(T.key) || '{"mins":25,"end":0,"left":0}');
const saveT = () => localStorage.setItem(T.key, JSON.stringify(tm));
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const remaining = () => tm.end ? tm.end - Date.now() : tm.left || tm.mins * 60000;

T.el.innerHTML = `
  <section class="t-pop" id="t-pop" hidden aria-label="Focus timer">
    <header><img src="assets/logo-128.png" alt="">Focus timer<button type="button" class="t-out" data-t="popout" hidden aria-label="Pop out as floating window" title="Pop out: floats above other tabs and apps">⧉</button><button type="button" data-t="close" aria-label="Close">×</button></header>
    <div class="t-time" id="t-time">25:00</div>
    <div class="t-presets">${[5, 15, 25, 50].map((m) => `<button type="button" data-t="set" data-m="${m}">${m}m</button>`).join('')}</div>
    <div class="t-adj"><button type="button" data-t="adj" data-d="-1" aria-label="One minute less">−1</button><span id="t-mins"></span><button type="button" data-t="adj" data-d="1" aria-label="One minute more">+1</button></div>
    <div class="t-main"><button type="button" class="go" data-t="go">Start</button><button type="button" data-t="reset">Reset</button></div>
  </section>
  <button type="button" class="t-btn" data-t="toggle" aria-controls="t-pop" aria-label="Open focus timer">
    <svg class="ring" viewBox="0 0 60 60" width="60" height="60"><circle cx="30" cy="30" r="27" fill="none" stroke="#fde3f1" stroke-width="4"/><circle id="t-ring" cx="30" cy="30" r="27" fill="none" stroke="#da6aa6" stroke-width="4" stroke-linecap="round" stroke-dasharray="169.6" stroke-dashoffset="169.6"/></svg>
    <img src="assets/logo-128.png" alt=""><span class="t-badge" id="t-badge" hidden></span>
  </button>`;

function chime() {
  try {
    const ctx = new AudioContext();
    [0, .25, .5].forEach((d, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = [660, 880, 1046][i]; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.0001, ctx.currentTime + d); g.gain.exponentialRampToValueAtTime(.25, ctx.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + d + .4);
      o.start(ctx.currentTime + d); o.stop(ctx.currentTime + d + .45);
    });
  } catch { /* audio not available: the visual state still shows the end */ }
  if ('Notification' in window && Notification.permission === 'granted') new Notification("Time's up!", { body: 'Take a short break 💗', icon: 'assets/logo-128.png' });
}

function paint() {
  const left = remaining(), total = tm.mins * 60000, running = !!tm.end;
  const done = running && left <= 0;
  if (done) { tm = { mins: tm.mins, end: 0, left: 0, done: true }; saveT(); chime(); }
  const r = tm.done ? 0 : remaining();
  document.getElementById('t-time').textContent = tm.done ? "Time's up!" : fmt(r);
  document.getElementById('t-time').classList.toggle('is-done', !!tm.done);
  document.getElementById('t-mins').textContent = `${tm.mins} min`;
  document.querySelector('[data-t="go"]').textContent = tm.end ? 'Pause' : (tm.left ? 'Resume' : 'Start');
  document.querySelectorAll('[data-t="set"]').forEach((b) => b.classList.toggle('is-on', +b.dataset.m === tm.mins));
  const badge = document.getElementById('t-badge');
  badge.hidden = !(tm.end || tm.left || tm.done);
  badge.textContent = tm.done ? 'done' : fmt(r);
  document.getElementById('t-ring').style.strokeDashoffset = String(169.6 * (tm.end || tm.left ? r / total : tm.done ? 0 : 1));
  paintPip();
  document.title = tm.end ? `${fmt(r)} · GDH study hub` : 'GameDevelopHer · Study hub';
}
/* Pop-out: a Document Picture-in-Picture window that stays on top of other tabs and apps.
   It renders the same `tm` state as the page panel; closing it brings back the page panel. */
let pip = null;
const PIP_HTML = `
  <main class="t-pip">
    <header><img src="assets/logo-128.png" alt="">Focus timer</header>
    <div class="t-time" id="t-time"></div>
    <div class="t-bar"><span id="t-bar"></span></div>
    <div class="t-main"><button type="button" class="go" data-t="go">Start</button><button type="button" data-t="reset">Reset</button></div>
  </main>`;
async function popOut() {
  const pop = document.getElementById('t-pop');
  pip = await documentPictureInPicture.requestWindow({ width: 260, height: 230 });
  const d = pip.document;
  d.title = 'GDH focus timer';
  const base = d.createElement('base'); base.href = document.baseURI; d.head.append(base);
  const css = [...document.styleSheets].map((sh) => [...sh.cssRules].map((r) => r.cssText).join('\n')).join('\n');
  const style = d.createElement('style'); style.textContent = css; d.head.append(style);
  d.body.className = 'pip-body';
  d.body.innerHTML = PIP_HTML;
  d.body.addEventListener('click', onTimerClick);
  pip.addEventListener('pagehide', () => { pip = null; pop.hidden = false; paint(); });
  pop.hidden = true;
  paint();
}
function paintPip() {
  if (!pip) return;
  const d = pip.document, r = tm.done ? 0 : remaining(), total = tm.mins * 60000;
  const time = d.getElementById('t-time');
  time.textContent = tm.done ? "Time's up!" : fmt(r);
  time.classList.toggle('is-done', !!tm.done);
  d.querySelector('[data-t="go"]').textContent = tm.end ? 'Pause' : (tm.left ? 'Resume' : 'Start');
  d.getElementById('t-bar').style.width = `${100 * (tm.done ? 1 : 1 - r / total)}%`;
}
if ('documentPictureInPicture' in window) document.querySelector('[data-t="popout"]').hidden = false;

function onTimerClick(e) {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const pop = document.getElementById('t-pop');
  switch (b.dataset.t) {
    case 'popout': if (pip) pip.focus(); else popOut(); return;
    case 'toggle': if (pip) { pip.focus(); return; } pop.hidden = !pop.hidden; break;
    case 'close': pop.hidden = true; break;
    case 'set': tm = { mins: +b.dataset.m, end: 0, left: 0 }; break;
    case 'adj': if (!tm.end) tm = { mins: Math.min(180, Math.max(1, tm.mins + +b.dataset.d)), end: 0, left: 0 }; break;
    case 'reset': tm = { mins: tm.mins, end: 0, left: 0 }; break;
    case 'go':
      if (tm.end) tm = { mins: tm.mins, end: 0, left: tm.end - Date.now() };
      else {
        tm = { mins: tm.mins, end: Date.now() + (tm.left || tm.mins * 60000), left: 0 };
        if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
      }
  }
  saveT(); paint();
}
T.el.addEventListener('click', onTimerClick);
setInterval(paint, 500);
paint();
load();
