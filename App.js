const $ = id => document.getElementById(id);
let language = 'en';
function escapeHTML(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function api(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
function renderRepositories(repositories) {
  if (!repositories.length) { $('repos').innerHTML = '<div class="empty">No repositories found in this GitHub account.</div>'; return; }
  $('repos').innerHTML = repositories.map(repo => `<article class="repo-card"><h3>${escapeHTML(repo.name)}</h3><p>${escapeHTML(repo.description || 'No description provided.')}</p><div class="repo-meta"><span>${repo.private ? 'Private' : 'Public'}</span><span>${escapeHTML(repo.default_branch || 'main')}</span></div><p><a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">Open on GitHub ↗</a></p></article>`).join('');
}
async function loadRepositories() {
  $('repos').innerHTML = '<div class="empty">Loading repositories…</div>';
  try { const data = await api('/api/repos'); renderRepositories(data.repositories || []); }
  catch (error) { $('repos').innerHTML = `<div class="empty">${escapeHTML(error.message)}</div>`; }
}
async function checkAuth() {
  try {
    const data = await api('/api/me'); const connected = Boolean(data.authenticated);
    $('connectBtn').classList.toggle('hidden', connected); $('heroConnect').classList.toggle('hidden', connected); $('logoutBtn').classList.toggle('hidden', !connected);
    $('connectionStatus').textContent = connected ? `Connected as ${data.user.login}` : 'Not connected';
    if (connected) { $('userBox').classList.remove('hidden'); $('userBox').innerHTML = `<img src="${escapeHTML(data.user.avatar_url)}" alt=""><span>${escapeHTML(data.user.name || data.user.login)} · @${escapeHTML(data.user.login)}</span>`; await loadRepositories(); }
  } catch (error) { $('connectionStatus').textContent = error.message; }
}
function toggleLanguage() {
  language = language === 'en' ? 'ar' : 'en'; document.documentElement.lang = language; document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'; document.body.dir = document.documentElement.dir;
  $('languageBtn').textContent = language === 'ar' ? 'English' : 'العربية';
  $('heroTitle').textContent = language === 'ar' ? 'طوّر مشاريعك وأدرها بمساعدة الذكاء الاصطناعي.' : 'Build, improve and manage your projects with AI.';
  $('heroText').textContent = language === 'ar' ? 'اربط GitHub لعرض مستودعاتك. سنضيف تكامل الذكاء الاصطناعي في المرحلة التالية.' : 'Connect GitHub to load your repositories. AI provider integration will be added in the next milestone.';
  $('reposTitle').textContent = language === 'ar' ? 'مستودعاتك' : 'Your repositories';
}
$('connectBtn').addEventListener('click', () => location.href = '/api/auth/github');
$('heroConnect').addEventListener('click', () => location.href = '/api/auth/github');
$('refreshBtn').addEventListener('click', loadRepositories); $('languageBtn').addEventListener('click', toggleLanguage);
$('logoutBtn').addEventListener('click', async () => { try { await api('/api/auth/logout', { method: 'POST' }); location.reload(); } catch (error) { alert(error.message); } });
checkAuth();
    
