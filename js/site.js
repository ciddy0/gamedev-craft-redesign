const $ = id => document.getElementById(id), all = (q, root = document) => [...root.querySelectorAll(q)];
const REPO = 'https://github.com/ndragun92/gamedev-craft';

// The five concept games, and the skills each one puts to work.
const GAMES = {
  cinderhalt: { name: 'Cinderhalt', genre: 'Action RPG', skills: ['encounters', 'character-animation', 'feedback'] },
  voltjack: { name: 'Voltjack', genre: 'Hero shooter', skills: ['controls', 'movement', 'director'] },
  tidewick: { name: 'Tidewick', genre: 'Cosy fishing', skills: ['onboarding', 'audio', 'coop'] },
  grimlet: { name: 'Grimlet', genre: 'Survivor roguelite', skills: ['visual-readability', 'loot', 'level-design'] },
  overburn: { name: 'Overburn', genre: 'Anti-gravity racer', skills: ['frame-pacing', 'loading', 'shipping'] }
};
const EXTRA = { audit: 'cinderhalt', concept: 'tidewick', 'vertical-slice': 'tidewick', recovery: 'grimlet', playtesting: 'overburn' };
const skill = id => SKILLS.find(s => s.id === id);
const gameOf = id => Object.keys(GAMES).find(g => GAMES[g].skills.includes(id)) || EXTRA[id];
const icon = id => `<svg viewBox="0 0 256 256" aria-hidden="true"><path d="${ICONS[id]}"/></svg>`;
const skillIcon = id => `<svg viewBox="0 0 512 512" aria-hidden="true"><path d="${SKILL_ICONS[id]}"/></svg>`;
const setIcon = (el, id) => { el.dataset.icon = id; el.innerHTML = icon(id); };
all('i[data-icon]').forEach(el => setIcon(el, el.dataset.icon));

/* Hero video: plays while visible, unless paused or the visitor prefers less motion. */
const reel = $('reel');
let wanted = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = () => reel.play().catch(() => { wanted = false; });
const button = () => { setIcon($('playpause').firstElementChild, reel.paused ? 'play' : 'pause'); $('playpause').setAttribute('aria-label', reel.paused ? 'Play video' : 'Pause video'); };
['play', 'pause'].forEach(e => reel.addEventListener(e, button));
$('playpause').onclick = () => { wanted = reel.paused; wanted ? play() : reel.pause(); };
new IntersectionObserver(([e]) => e.isIntersecting && wanted ? play() : reel.pause(), { threshold: .15 }).observe(reel);
const begin = () => { reel.currentTime = .205; }; // skip the loop's opening wipe on first play
reel.readyState ? begin() : reel.addEventListener('loadedmetadata', begin, { once: true });
button();

/* Games */
$('panels').innerHTML = Object.keys(GAMES).map(g => `<li class="panel ${g}"><div class="panel-art"><img src="assets/games/${g}-plate.webp" alt="" loading="lazy"></div><div class="panel-who"><img src="assets/games/${g}-hero.webp" alt="" loading="lazy"></div><div class="panel-copy"><h3><img src="assets/logos/${g}.svg" alt="${GAMES[g].name}"></h3><p>${GAMES[g].genre}</p>${GAMES[g].skills.map(id => `<a href="#skill-${id}">${skill(id).name}</a>`).join('')}</div></li>`).join('');

/* Skills: the list drives one detail pane, which becomes a sheet on phones. */
const detail = $('detail'), phone = matchMedia('(max-width: 767px)');
const state = { skill: 'audit', filter: 'All', agent: 'codex' };
try { if (localStorage.agent === 'claude') state.agent = 'claude'; } catch {}
const command = id => `${state.agent === 'codex' ? '$' : '/'}gamedev-craft-${id} ${skill(id).prompt}`;
$('filters').innerHTML = ['All', ...new Set(SKILLS.map(s => s.category))].map(c => `<button data-filter="${c}">${c}</button>`).join('');
$('skills').innerHTML = SKILLS.map(s => `<li><button data-id="${s.id}"><i>${skillIcon(s.id)}</i>${s.name}</button></li>`).join('');
$('pick').innerHTML = SKILLS.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
$('search').placeholder = `Search ${SKILLS.length} skills`;

function draw() {
  const s = skill(state.skill), g = gameOf(s.id), folder = state.agent === 'codex' ? '.agents/skills/' : '.claude/skills/';
  all('#skills button').forEach(b => b.dataset.id === s.id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  $('detail-img').src = `assets/games/${g}.webp`; $('detail-name').textContent = s.name; $('detail-desc').textContent = s.description;
  $('detail-prompt').textContent = $('prompt').textContent = command(s.id);
  $('file').href = `${REPO}/blob/main/skills/gamedev-craft-${s.id}/SKILL.md`;
  $('pick').value = s.id; $('folder').textContent = `gamedev-craft-${s.id}`; $('folder').href = `${REPO}/tree/main/skills/gamedev-craft-${s.id}`; $('target').textContent = folder;
  $('client').textContent = state.agent === 'codex' ? 'Codex' : 'Claude Code'; $('installer').textContent = `python tools/install.py --agent ${state.agent} --project "../my-game" gamedev-craft-${s.id}`;
  all('[data-agent]').forEach(b => b.setAttribute('aria-pressed', b.dataset.agent === state.agent));
}
function filter() {
  const q = $('search').value.trim().toLowerCase(), hit = s => (state.filter === 'All' || s.category === state.filter) && `${s.name} ${s.category} ${s.description} ${s.prompt}`.toLowerCase().includes(q);
  const found = SKILLS.filter(hit);
  all('#skills button').forEach(b => { b.parentElement.hidden = !hit(skill(b.dataset.id)); });
  all('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === state.filter));
  $('empty').hidden = found.length > 0; $('term').textContent = $('search').value.trim() || state.filter;
  $('status').textContent = `${found.length} skill${found.length === 1 ? '' : 's'}`;
  if (found.length && !found.some(s => s.id === state.skill)) { state.skill = found[0].id; draw(); }
}
function layout() { if (detail.open) detail.close(); if (!phone.matches) detail.setAttribute('open', ''); }
function choose(id) { state.skill = id; draw(); if (phone.matches && !detail.open) detail.showModal(); detail.scrollTop = 0; }
$('skills').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.id); };
$('filters').onclick = e => { const b = e.target.closest('button'); if (b) { state.filter = b.dataset.filter; filter(); } };
$('search').oninput = filter;
$('search').onkeydown = e => { if (e.key === 'Escape') { $('search').value = ''; filter(); } };
$('reset').onclick = () => { $('search').value = ''; state.filter = 'All'; filter(); $('search').focus(); };
$('pick').onchange = e => { state.skill = e.target.value; draw(); };
$('close').onclick = () => detail.close();
detail.onclick = e => { if (e.target === detail && phone.matches) detail.close(); };
$('choose').onclick = () => { if (phone.matches) detail.close(); $('install').scrollIntoView(); };
phone.onchange = layout;
document.addEventListener('click', e => {
  const agent = e.target.closest('[data-agent]'), copy = e.target.closest('[data-copy]'), link = e.target.closest('a[href^="#skill-"]');
  if (agent) { state.agent = agent.dataset.agent; try { localStorage.agent = state.agent; } catch {} draw(); }
  if (copy) copyCode(copy);
  if (link) { e.preventDefault(); state.filter = 'All'; $('search').value = ''; filter(); $('library').scrollIntoView(); choose(link.hash.slice(7)); }
});
document.addEventListener('keydown', e => { if (e.key === '/' && !e.metaKey && !e.ctrlKey && !detail.matches(':modal') && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $('search').focus(); } });

/* Copy buttons confirm in place, and select the text if the browser blocks copying. */
const label = (b, id, text) => { b.innerHTML = `<i data-icon="${id}">${icon(id)}</i>${text}`; };
all('[data-copy]').forEach(b => { label(b, 'copy', 'Copy'); b.setAttribute('aria-label', `Copy ${b.dataset.copy}`); });
async function copyCode(b) {
  const code = b.previousElementSibling; let text = 'Copied';
  try { await navigator.clipboard.writeText(code.textContent); } catch { getSelection().selectAllChildren(code); text = 'Press ⌘C'; if (!/Mac|iP/.test(navigator.platform)) text = 'Press Ctrl+C'; }
  label(b, text === 'Copied' ? 'done' : 'copy', text); $('status').textContent = text;
  clearTimeout(b.timer); b.timer = setTimeout(() => label(b, 'copy', 'Copy'), 2000);
}

/* Field guide */
let check = 0;
function drawCheck() {
  const c = CHECKS[check], s = skill(c.skill);
  $('check').textContent = c.text; $('number').textContent = `${check + 1} of ${CHECKS.length}`;
  $('explore').textContent = `See ${s.name}`; $('explore').href = `#skill-${s.id}`;
}
const step = n => { check = (check + n + CHECKS.length) % CHECKS.length; drawCheck(); };
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);

/* Header: clear at the top of the page, solid once scrolled, with the current section marked. */
const solid = () => $('bar').classList.toggle('solid', scrollY > 8);
addEventListener('scroll', solid, { passive: true }); solid();
const spy = new IntersectionObserver(es => es.forEach(e => { const a = document.querySelector(`nav a[href="#${e.target.id}"]`); e.isIntersecting ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }), { rootMargin: '-45% 0px -54%' });
['library', 'install', 'guide'].forEach(id => spy.observe($(id)));

layout(); draw(); filter(); drawCheck();
if (location.hash.startsWith('#skill-') && skill(location.hash.slice(7))) { $('library').scrollIntoView(); choose(location.hash.slice(7)); }
