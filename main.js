const state = {
  profile: {},
  education: [],
  skills: [],
  projects: [],
  achievements: [],
  research: [],
  experience: [],
  settings: {},
};

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function esc(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function showToast(message) {
  const toastEl = $('#toast');
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => toastEl.classList.remove('show'), 2800);
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  $('#themeBtn').textContent = isDark ? 'Light mode' : 'Dark mode';
}

function initTheme(defaultTheme = 'light') {
  const saved = localStorage.getItem('portfolio_theme');
  applyTheme(saved || defaultTheme);
}

function openPreview(title, url, fileType) {
  $('#previewTitle').textContent = title || 'Preview';
  const container = $('#previewContent');
  container.innerHTML = '';

  const isPdf = (fileType && fileType === 'application/pdf') || String(url).toLowerCase().includes('.pdf');
  if (isPdf) {
    const iframe = document.createElement('iframe');
    iframe.title = title || 'PDF preview';
    iframe.src = url;
    iframe.className = 'preview-pdf';
    container.appendChild(iframe);
  } else {
    const img = document.createElement('img');
    img.src = url;
    img.alt = title || 'Preview image';
    img.className = 'preview-media';
    container.appendChild(img);
  }

  $('#previewModal').classList.add('open');
}

function closePreview() {
  $('#previewModal').classList.remove('open');
  $('#previewContent').innerHTML = '';
}

function triggerDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'download';
  link.target = '_blank';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function renderSettings() {
  const s = state.settings || {};
  if (s.site_title) document.title = s.site_title;
  const metaDesc = $('#metaDescription');
  if (metaDesc && s.site_description) metaDesc.content = s.site_description;
  if (s.brand_name) $('#brandName').textContent = s.brand_name.toUpperCase();
  if (s.hero_eyebrow) $('#heroEyebrow').textContent = s.hero_eyebrow;
  if (s.footer_text) $('#footerText').textContent = s.footer_text;

  $('#certifications').classList.toggle('hidden', s.show_certifications === false);
  $('#research').classList.toggle('hidden', s.show_research === false);
  $('#experience').classList.toggle('hidden', s.show_experience === false);

  const formEnabled = s.contact_form_enabled !== false;
  $('#contactForm').classList.toggle('hidden', !formEnabled);

  if (!localStorage.getItem('portfolio_theme') && s.default_theme) {
    applyTheme(s.default_theme);
  }
}

function renderProfile() {
  const p = state.profile || {};
  const settingsBrand = state.settings && state.settings.brand_name;

  $('#brandName').textContent = (settingsBrand || p.name || 'Sankaralingam').toUpperCase();
  $('#heroName').textContent = p.name || 'Sankaralingam';
  $('#heroTitle').textContent = p.title || '';
  $('#heroIntro').textContent = p.intro || '';
  $('#aboutText').textContent = p.about || '';
  $('#footerName').textContent = p.name || 'Sankaralingam';
  $('#year').textContent = String(new Date().getFullYear());

  const profileBox = $('#profileBox');
  if (p.profile_image_url) {
    profileBox.classList.add('has-image');
    profileBox.innerHTML = `<img src="${esc(p.profile_image_url)}" alt="${esc(p.name || 'Profile')} photograph">`;
  } else {
    profileBox.classList.remove('has-image');
    profileBox.innerHTML = '<span>Profile photograph<br><span class="muted">Upload from Admin Dashboard</span></span>';
  }

  const factPairs = [
    ['College', p.college],
    ['Department', p.department],
    ['Year', p.year],
    ['Graduation', p.graduation],
    ['CGPA', p.cgpa],
    ['Location', p.location],
  ];
  $('#facts').innerHTML = factPairs
    .map(([label, value]) => `<div class="fact"><small>${esc(label)}</small><strong>${esc(value || '—')}</strong></div>`)
    .join('');

  $('#contactDetails').innerHTML = `
    <h3>Contact information</h3>
    <p><strong>Email:</strong> ${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : 'Not added'}</p>
    <p><strong>Phone:</strong> ${p.phone ? esc(p.phone) : 'Not added'}</p>
    <p><strong>Location:</strong> ${esc(p.location || 'Not added')}</p>
    <p><strong>LinkedIn:</strong> ${p.linkedin ? `<a target="_blank" rel="noopener" href="${esc(p.linkedin)}">View profile</a>` : 'Not added'}</p>
    <p><strong>GitHub:</strong> ${p.github ? `<a target="_blank" rel="noopener" href="${esc(p.github)}">View profile</a>` : 'Not added'}</p>
  `;

  const hasResume = Boolean(p.resume_url);
  $('#resumeName').textContent = hasResume ? (p.resume_name || 'Resume.pdf') : 'Resume not uploaded yet';
  $('#resumeDate').textContent = hasResume
    ? `Last updated: ${p.resume_updated_at || 'Recently'}`
    : 'Upload a PDF resume in Admin Dashboard.';
  $('#resumePreview').disabled = !hasResume;
  $('#resumeDownload').disabled = !hasResume;
}

function renderEducation() {
  const list = state.education || [];
  $('#educationList').innerHTML = list.length
    ? list
        .map(
          (item) => `
          <div class="timeline-item">
            <h3>${esc(item.title)}</h3>
            <p>${esc(item.institution)}${item.period ? ` · ${esc(item.period)}` : ''}</p>
            ${item.details ? `<p>${esc(item.details)}</p>` : ''}
          </div>
        `
        )
        .join('')
    : '<div class="empty">No education details added.</div>';
}

function renderSkills() {
  const list = state.skills || [];
  $('#skillsList').innerHTML = list.length
    ? list.map((skill) => `<span class="skill">${esc(skill.name)}</span>`).join('')
    : '<div class="empty">No skills added.</div>';
}

function renderProjects() {
  const query = ($('#projectSearch').value || '').trim().toLowerCase();
  const category = $('#projectFilter').value;
  const allProjects = state.projects || [];

  const categories = [...new Set(allProjects.map((p) => p.category).filter(Boolean))];
  const filterSelect = $('#projectFilter');
  const prevCategory = filterSelect.value;
  filterSelect.innerHTML =
    '<option value="">All categories</option>' +
    categories.map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`).join('');
  filterSelect.value = categories.includes(prevCategory) ? prevCategory : '';

  const filtered = allProjects.filter((p) => {
    const haystack = `${p.title} ${p.description} ${p.category} ${(p.tech || []).join(' ')}`.toLowerCase();
    const matchesSearch = !query || haystack.includes(query);
    const matchesCat = !category || p.category === category;
    return matchesSearch && matchesCat;
  });

  $('#projectGrid').innerHTML = filtered.length
    ? filtered
        .map(
          (p) => `
          <article class="card project-card">
            ${
              p.image_url
                ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)} project image">`
                : '<div class="project-placeholder">Project image not added</div>'
            }
            <div class="project-body">
              <h3>${esc(p.title)}</h3>
              <div class="meta">
                <span class="tag">${esc(p.category || 'Project')}</span>
                <span class="tag">${esc(p.status || 'Status not set')}</span>
              </div>
              <p>${esc(p.description)}</p>
              <div class="meta">
                ${(p.tech || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
              </div>
              <div class="card-actions">
                ${p.github_url ? `<a class="btn small" target="_blank" rel="noopener" href="${esc(p.github_url)}">GitHub</a>` : ''}
                ${p.demo_url ? `<a class="btn small" target="_blank" rel="noopener" href="${esc(p.demo_url)}">Live demo</a>` : ''}
                ${p.docs_url ? `<a class="btn small" target="_blank" rel="noopener" href="${esc(p.docs_url)}">Documentation</a>` : ''}
              </div>
            </div>
          </article>
        `
        )
        .join('')
    : '<div class="empty">No matching projects found.</div>';
}

function renderAchievements() {
  const category = $('#achievementFilter').value;
  const all = state.achievements || [];
  const filtered = all.filter((a) => !category || a.category === category);

  $('#achievementGrid').innerHTML = filtered.length
    ? filtered
        .map(
          (a) => `
          <article class="card">
            <h3>${esc(a.title)}</h3>
            <div class="meta">
              <span class="tag">${esc(a.category)}</span>
              ${a.date ? `<span class="tag">${esc(a.date)}</span>` : ''}
            </div>
            ${a.event ? `<p>${esc(a.event)}</p>` : ''}
            ${a.description ? `<p>${esc(a.description)}</p>` : ''}
            ${
              a.file_url
                ? `<div class="card-actions">
                    <button class="btn small" type="button" data-action="preview-achievement" data-id="${esc(a.id)}">Preview</button>
                    <button class="btn small" type="button" data-action="download-achievement" data-id="${esc(a.id)}">Download</button>
                  </div>`
                : ''
            }
          </article>
        `
        )
        .join('')
    : '<div class="empty">No entries in this category yet.</div>';

  const certs = all.filter((a) => ['Certifications', 'Courses'].includes(a.category));
  $('#certGrid').innerHTML = certs.length
    ? certs
        .map(
          (c) => `
          <article class="card">
            <h3>${esc(c.title)}</h3>
            <div class="meta">
              <span class="tag">${esc(c.category)}</span>
              ${c.date ? `<span class="tag">${esc(c.date)}</span>` : ''}
            </div>
            ${c.event ? `<p>${esc(c.event)}</p>` : ''}
            ${c.description ? `<p>${esc(c.description)}</p>` : ''}
            ${
              c.file_url
                ? `<div class="card-actions">
                    <button class="btn small" type="button" data-action="preview-achievement" data-id="${esc(c.id)}">Preview</button>
                    <button class="btn small" type="button" data-action="download-achievement" data-id="${esc(c.id)}">Download</button>
                  </div>`
                : ''
            }
          </article>
        `
        )
        .join('')
    : '<div class="empty">Certifications and courses will appear here when added.</div>';
}

function renderResearch() {
  const list = state.research || [];
  $('#researchList').innerHTML = list.length
    ? list
        .map(
          (r) => `
          <div class="card" style="margin-bottom:12px">
            <h3>${esc(r.title)}</h3>
            <p>${esc(r.venue || '')}${r.date ? ` · ${esc(r.date)}` : ''}</p>
            ${r.description ? `<p>${esc(r.description)}</p>` : ''}
            ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Open publication</a>` : ''}
          </div>
        `
        )
        .join('')
    : '<div class="empty">No research items added yet.</div>';
}

function renderExperience() {
  const list = state.experience || [];
  $('#experienceList').innerHTML = list.length
    ? list
        .map(
          (e) => `
          <div class="card" style="margin-bottom:12px">
            <h3>${esc(e.title)}</h3>
            <p>${esc(e.organisation || '')}${e.period ? ` · ${esc(e.period)}` : ''}</p>
            ${e.description ? `<p>${esc(e.description)}</p>` : ''}
          </div>
        `
        )
        .join('')
    : '<div class="empty">Experience and activities can be added in Admin Dashboard.</div>';
}

function renderAll() {
  renderSettings();
  renderProfile();
  renderEducation();
  renderSkills();
  renderProjects();
  renderAchievements();
  renderResearch();
  renderExperience();
}

async function loadPortfolio() {
  try {
    const response = await fetch('/api/portfolio');
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Could not load portfolio data.');
    }

    state.profile = payload.profile || {};
    state.education = payload.education || [];
    state.skills = payload.skills || [];
    state.projects = payload.projects || [];
    state.achievements = payload.achievements || [];
    state.research = payload.research || [];
    state.experience = payload.experience || [];
    state.settings = payload.settings || {};

    $('#setupBanner').classList.add('hidden');
    renderAll();
  } catch (err) {
    $('#setupBannerText').textContent = `Database notice: ${err.message}`;
    $('#setupBanner').classList.remove('hidden');
    renderAll();
  }
}

function bindEvents() {
  $('#themeBtn').addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio_theme', nextTheme);
    applyTheme(nextTheme);
  });

  $('#menuBtn').addEventListener('click', () => {
    $('#navLinks').classList.toggle('show');
  });

  $all('#navLinks a').forEach((link) => {
    link.addEventListener('click', () => $('#navLinks').classList.remove('show'));
  });

  $('#projectSearch').addEventListener('input', renderProjects);
  $('#projectFilter').addEventListener('change', renderProjects);
  $('#achievementFilter').addEventListener('change', renderAchievements);

  $('#resumePreview').addEventListener('click', () => {
    const p = state.profile || {};
    if (p.resume_url) openPreview('Resume PDF', p.resume_url, 'application/pdf');
  });

  $('#resumeDownload').addEventListener('click', () => {
    const p = state.profile || {};
    if (p.resume_url) triggerDownload(p.resume_url, p.resume_name || 'Resume.pdf');
  });

  $('#printPortfolioBtn').addEventListener('click', () => window.print());

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const item = state.achievements.find((a) => a.id === id);
    if (!item || !item.file_url) return;

    if (action === 'preview-achievement') {
      openPreview(item.title, item.file_url, item.file_type);
    } else if (action === 'download-achievement') {
      triggerDownload(item.file_url, item.file_name || `${item.title}`);
    }
  });

  $('#closePreviewBtn').addEventListener('click', closePreview);
  $('#previewModal').addEventListener('click', (event) => {
    if (event.target === $('#previewModal')) closePreview();
  });

  $('#contactForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitBtn = $('#contactSubmitBtn');
    const statusEl = $('#contactStatus');

    const body = {
      sender_name: $('#senderName').value.trim(),
      sender_email: $('#senderEmail').value.trim(),
      subject: $('#senderSubject').value.trim(),
      message: $('#senderMessage').value.trim(),
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.className = 'form-status hidden';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Could not send message.');
      }

      form.reset();
      statusEl.textContent = result.message || 'Message sent successfully!';
      statusEl.className = 'form-status success';
      showToast('Message sent successfully');
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.className = 'form-status error';
      showToast(err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme('light');
  bindEvents();
  loadPortfolio();
});
