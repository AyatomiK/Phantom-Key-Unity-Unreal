// Сайт Phantom Key: остання версія з GitHub і плеєр відеоуроків.
const REPO = 'AyatomiK/Phantom-Key-Unity-Unreal';
const LESSONS = window.LESSONS || [];

// ---------------------------------------------------------------- остання версія
(async () => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (!r.ok) return;
    const rel = await r.json();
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
function open(i, play) {
  const l = LESSONS[i]; if (!l) return;
  video.src = l.file; video.poster = l.poster;
  document.getElementById('vTitle').textContent = `${i + 1}. ${l.title}`;
  document.getElementById('vDesc').textContent = l.desc;
  list.querySelectorAll('li').forEach((li, k) => li.classList.toggle('on', k === i));
  if (play) video.play().catch(() => {});
  history.replaceState(null, '', '#lesson-' + (i + 1));
}
list.innerHTML = LESSONS.map((l, i) => `<li data-i="${i}"><img src="${l.poster}" alt="" loading="lazy"><div><b>${i + 1}. ${l.title}</b><small>${l.dur} · ${l.desc}</small></div></li>`).join('');
list.onclick = e => { const li = e.target.closest('li'); if (li) { open(+li.dataset.i, true); document.getElementById('lessons').scrollIntoView({ behavior: 'smooth' }); } };
video.onended = () => { const i = LESSONS.findIndex(l => video.src.endsWith(l.file)); if (i >= 0 && i < LESSONS.length - 1) open(i + 1, true); };
const m = location.hash.match(/^#lesson-(\d+)/);
open(m ? +m[1] - 1 : 0, false);
