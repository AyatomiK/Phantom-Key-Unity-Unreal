// Сайт Phantom Key: остання версія з GitHub і плеєр відеоуроків.
const REPO = 'AyatomiK/Phantom-Key-Unity-Unreal';
const LESSONS = window.LESSONS || [];

// ---------------------------------------------------------------- остання версія
(async () => {
  try {
    let rel;
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (r.ok) rel = await r.json();
    else {   // стабільного релізу ще немає — беремо найновіший (бету)
      const l = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=5`);
      if (!l.ok) return;
      rel = (await l.json()).find(x => !x.draft);
      if (!rel) return;
    }
    const a = (rel.assets || []).find(x => x.name === 'PhantomKey-Setup.exe') || (rel.assets || []).find(x => /Setup.*\.exe$/i.test(x.name));
    if (!a) return;
    document.querySelectorAll('[data-dl]').forEach(el => { el.href = a.browser_download_url; });
    const mb = (a.size / 1048576).toFixed(0);
    const date = new Date(rel.published_at).toLocaleDateString('uk-UA');
    document.getElementById('dlMeta').textContent = `Версія ${rel.tag_name.replace(/^v/, '')} від ${date} · ${mb} МБ · Windows 10 / 11 · безкоштовно`;
  } catch (_) { /* без мережі лишається постійне посилання */ }
})();

// ---------------------------------------------------------------- відеоуроки
const video = document.getElementById('video');
const list = document.getElementById('playlist');
// ролики з позначкою (tag) — поза нумерацією уроків
const num = i => LESSONS.slice(0, i + 1).filter(l => !l.tag).length;
const label = i => (LESSONS[i].tag ? `${LESSONS[i].tag} · ` : `${num(i)}. `) + LESSONS[i].title;
const anchor = i => LESSONS[i].id || 'lesson-' + num(i);
function open(i, play) {
  const l = LESSONS[i]; if (!l) return;
  video.src = l.file; video.poster = l.poster;
  document.getElementById('vTitle').textContent = label(i);
  document.getElementById('vDesc').textContent = l.desc;
  list.querySelectorAll('li').forEach((li, k) => li.classList.toggle('on', k === i));
  if (play) video.play().catch(() => {});
  history.replaceState(null, '', '#' + anchor(i));
}
list.innerHTML = LESSONS.map((l, i) => `<li data-i="${i}" class="${l.tag ? 'tagged' : ''}"><img src="${l.poster}" alt="" loading="lazy"><div><b>${l.tag ? `<i class="tag">${l.tag}</i>` : `${num(i)}. `}${l.title}</b><small>${l.dur} · ${l.desc}</small></div></li>`).join('');
list.onclick = e => { const li = e.target.closest('li'); if (li) { open(+li.dataset.i, true); document.getElementById('lessons').scrollIntoView({ behavior: 'smooth' }); } };
video.onended = () => { const i = LESSONS.findIndex(l => video.src.endsWith(l.file)); if (i >= 0 && !LESSONS[i].tag && i < LESSONS.length - 1) open(i + 1, true); };
function fromHash(play) {
  const h = location.hash.slice(1);
  const i = LESSONS.findIndex((l, k) => anchor(k) === h);
  if (i >= 0) { open(i, play); if (play) document.getElementById('lessons').scrollIntoView({ behavior: 'smooth' }); return true; }
  return false;
}
addEventListener('hashchange', () => fromHash(true));
if (!fromHash(false)) open(0, false);
