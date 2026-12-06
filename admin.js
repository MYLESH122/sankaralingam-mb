const adminState = {
  admin: null,
  overview: null,
  profile: {},
  projects: [],
  skills: [],
  achievements: [],
  education: [],
  experience: [],
  research: [],
  messages: [],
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
  const label = isDark ? 'Light mode' : 'Dark mode';
  if ($('#themeBtn')) $('#themeBtn').textContent = label;
  if ($('#loginThemeBtn')) $('#loginThemeBtn').textContent = label;
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('portfolio_theme', next);
  applyTheme(next);
}

async function apiRequest(url, options = {}) {
  const config = {
    credentials: 'include',
    ...options,
  };

  if (config.body && !(config.body instanceof FormData) && typeof config.body === 'object') {
    config.headers = { 'Content-Type': 'application/json', ...(config.headers || {}) };
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && adminState.admin) {
    adminState.admin = null;
    showLoginView();
    throw new Error(data.error || 'Session expired. Please log in again.');
  }

  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }

  return data;
}

function showLoginView() {
  $('#loginView').classList.remove('hidden');
  $('#dashboardView').classList.add('hidden');
}

function showDashboardView() {
  $('#loginView').classList.add('hidden');
  $('#dashboardView').classList.remove('hidden');
  $('#adminEmailLabel').textContent = adminState.admin ? adminState.admin.email : '';
}

function switchTab(tabName) {
  $all('#sidebarNav .nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  $all('.main-content .panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${tabName}`);
  });
}

function openPreview(title, url, fileType) {
  $('#previewTitle').textContent = title || 'Preview';
  const container = $('#previewContent');
  container.innerHTML = '';
  const isPdf = (fileType && fileType === 'application/pdf') || String(url).toLowerCase().includes('.pdf');
  if (isPdf) {
    const iframe = document.createElement('iframe');
    iframe.src = url;
    iframe.title = title || 'PDF Preview';
    iframe.className = 'preview-pdf';
    container.appendChild(iframe);
  } else {
    const img = document.createElement('img');
    img.src = url;
    img.alt = title || 'Preview';
    img.className = 'preview-media';
    container.appendChild(img);
  }
  $('#previewModal').classList.add('open');
}

function closePreview() {
  $('#previewModal').classList.remove('open');
  $('#previewContent').innerHTML = '';
}

function renderOverview() {
  const ov = adminState.overview || { counts: {}, recentMessages: [] };
  const c = ov.counts || {};
  const stats = [
    ['Projects', c.projects ?? 0],
    ['Skills', c.skills ?? 0],
    ['Achievements', c.achievements ?? 0],
    ['Education', c.education ?? 0],
    ['Experience', c.experience ?? 0],
    ['Research', c.research ?? 0],
    ['Total Messages', c.messages ?? 0],
    ['Unread Messages', c.unreadMessages ?? 0],
  ];

  $('#statsGrid').innerHTML = stats
    .map(([label, value]) => `<div class="stat-card"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`)
    .join('');

  const unreadCount = Number(c.unreadMessages || 0);
  const badge = $('#unreadBadge');
  badge.textContent = String(unreadCount);
  badge.classList.toggle('hidden', unreadCount === 0);
  badge.classList.toggle('unread', unreadCount > 0);

  const recent = ov.recentMessages || [];
  $('#recentMessagesList').innerHTML = recent.length
    ? recent
        .map(
          (m) => `
          <div class="item-row ${m.is_read ? '' : 'unread-msg'}">
            <div class="item-info">
              <h4>${esc(m.sender_name)} <small class="muted">(${esc(m.sender_email)})</small></h4>
              <p><strong>${esc(m.subject || 'Portfolio Enquiry')}</strong> — ${esc(m.message)}</p>
              <small class="muted">${new Date(m.created_at).toLocaleString()}</small>
            </div>
            <div class="item-actions">
              <span class="badge ${m.is_read ? '' : 'unread'}">${m.is_read ? 'Read' : 'Unread'}</span>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No contact messages received yet.</div>';
}

function renderProfile() {
  const p = adminState.profile || {};
  const form = $('#profileForm');
  const fields = [
    'name', 'title', 'college', 'department', 'year',
    'graduation', 'cgpa', 'location', 'intro', 'about',
    'email', 'phone', 'linkedin', 'github',
  ];
  fields.forEach((field) => {
    if (form.elements[field]) {
      form.elements[field].value = p[field] || '';
    }
  });

  const photoPreview = $('#adminPhotoPreview');
  if (p.profile_image_url) {
    photoPreview.innerHTML = `<img src="${esc(p.profile_image_url)}" alt="Profile photo">`;
    $('#deletePhotoBtn').disabled = false;
  } else {
    photoPreview.textContent = 'No photo';
    $('#deletePhotoBtn').disabled = true;
  }

  const hasResume = Boolean(p.resume_url);
  $('#adminResumeName').textContent = hasResume ? (p.resume_name || 'Resume.pdf') : 'No resume uploaded yet';
  $('#adminResumeUpdated').textContent = hasResume ? `Last updated: ${p.resume_updated_at || 'Recently'}` : '';
  $('#adminResumePreviewBtn').disabled = !hasResume;
  $('#adminResumeDeleteBtn').disabled = !hasResume;
}

function renderProjects() {
  const list = adminState.projects || [];
  $('#projectsList').innerHTML = list.length
    ? list
        .map(
          (p) => `
          <div class="item-row">
            ${p.image_url ? `<img class="thumb" src="${esc(p.image_url)}" alt="${esc(p.title)}">` : ''}
            <div class="item-info">
              <h4>${esc(p.title)}</h4>
              <p>${esc(p.category || 'Uncategorized')} · ${esc(p.status || 'No status')}</p>
              <p>${esc((p.tech || []).join(', '))}</p>
            </div>
            <div class="item-actions">
              <button class="btn small" type="button" data-action="edit-project" data-id="${esc(p.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-project" data-id="${esc(p.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No projects added yet.</div>';
}

function renderSkills() {
  const list = adminState.skills || [];
  $('#skillsList').innerHTML = list.length
    ? list
        .map(
          (s) => `
          <div class="item-row">
            <div class="item-info">
              <h4>${esc(s.name)}</h4>
              <p>Category: ${esc(s.category || 'General')} · Order: ${esc(s.display_order ?? 0)}</p>
            </div>
            <div class="item-actions">
              <button class="btn small" type="button" data-action="edit-skill" data-id="${esc(s.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-skill" data-id="${esc(s.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No skills added yet.</div>';
}

function renderAchievements() {
  const list = adminState.achievements || [];
  $('#achievementsList').innerHTML = list.length
    ? list
        .map(
          (a) => `
          <div class="item-row">
            <div class="item-info">
              <h4>${esc(a.title)}</h4>
              <p>${esc(a.category)}${a.event ? ` · ${esc(a.event)}` : ''}${a.date ? ` · ${esc(a.date)}` : ''}</p>
              ${a.description ? `<p>${esc(a.description)}</p>` : ''}
            </div>
            <div class="item-actions">
              ${a.file_url ? `<button class="btn small" type="button" data-action="preview-achievement" data-id="${esc(a.id)}">Preview File</button>` : ''}
              <button class="btn small" type="button" data-action="edit-achievement" data-id="${esc(a.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-achievement" data-id="${esc(a.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No achievements or certificates added yet.</div>';
}

function renderEducation() {
  const list = adminState.education || [];
  $('#educationList').innerHTML = list.length
    ? list
        .map(
          (e) => `
          <div class="item-row">
            <div class="item-info">
              <h4>${esc(e.title)}</h4>
              <p>${esc(e.institution)}${e.period ? ` · ${esc(e.period)}` : ''}</p>
              ${e.details ? `<p>${esc(e.details)}</p>` : ''}
            </div>
            <div class="item-actions">
              <button class="btn small" type="button" data-action="edit-education" data-id="${esc(e.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-education" data-id="${esc(e.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No education entries added yet.</div>';
}

function renderExperience() {
  const list = adminState.experience || [];
  $('#experienceList').innerHTML = list.length
    ? list
        .map(
          (e) => `
          <div class="item-row">
            <div class="item-info">
              <h4>${esc(e.title)}</h4>
              <p>${esc(e.organisation || 'Organisation not set')}${e.period ? ` · ${esc(e.period)}` : ''}</p>
              ${e.description ? `<p>${esc(e.description)}</p>` : ''}
            </div>
            <div class="item-actions">
              <button class="btn small" type="button" data-action="edit-experience" data-id="${esc(e.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-experience" data-id="${esc(e.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No experience entries added yet.</div>';
}

function renderResearch() {
  const list = adminState.research || [];
  $('#researchList').innerHTML = list.length
    ? list
        .map(
          (r) => `
          <div class="item-row">
            <div class="item-info">
              <h4>${esc(r.title)}</h4>
              <p>${esc(r.venue || '')}${r.date ? ` · ${esc(r.date)}` : ''}</p>
              ${r.description ? `<p>${esc(r.description)}</p>` : ''}
            </div>
            <div class="item-actions">
              <button class="btn small" type="button" data-action="edit-research" data-id="${esc(r.id)}">Edit</button>
              <button class="btn danger small" type="button" data-action="delete-research" data-id="${esc(r.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No research entries added yet.</div>';
}

function renderMessages() {
  const filter = $('#messageFilter').value;
  const list = (adminState.messages || []).filter((m) => (filter === 'unread' ? !m.is_read : true));

  $('#messagesList').innerHTML = list.length
    ? list
        .map(
          (m) => `
          <div class="item-row ${m.is_read ? '' : 'unread-msg'}">
            <div class="item-info">
              <h4>${esc(m.sender_name)} &lt;${esc(m.sender_email)}&gt;</h4>
              <p><strong>${esc(m.subject || 'Portfolio Enquiry')}</strong> · <span class="muted">${new Date(m.created_at).toLocaleString()}</span></p>
              <p>${esc(m.message)}</p>
            </div>
            <div class="item-actions">
              <a class="btn small" href="mailto:${esc(m.sender_email)}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Portfolio Enquiry'))}">Reply</a>
              <button class="btn small" type="button" data-action="toggle-read" data-id="${esc(m.id)}" data-read="${m.is_read ? 'true' : 'false'}">
                ${m.is_read ? 'Mark Unread' : 'Mark Read'}
              </button>
              <button class="btn danger small" type="button" data-action="delete-message" data-id="${esc(m.id)}">Delete</button>
            </div>
          </div>
        `
        )
        .join('')
    : '<div class="empty">No messages match this filter.</div>';
}

function renderSettings() {
  const s = adminState.settings || {};
  const form = $('#settingsForm');
  form.elements.site_title.value = s.site_title || '';
  form.elements.brand_name.value = s.brand_name || '';
  form.elements.site_description.value = s.site_description || '';
  form.elements.hero_eyebrow.value = s.hero_eyebrow || '';
  form.elements.footer_text.value = s.footer_text || '';
  form.elements.default_theme.value = s.default_theme === 'dark' ? 'dark' : 'light';
  form.elements.contact_form_enabled.checked = s.contact_form_enabled !== false;
  form.elements.show_certifications.checked = s.show_certifications !== false;
  form.elements.show_research.checked = s.show_research !== false;
  form.elements.show_experience.checked = s.show_experience !== false;
}

async function refreshAllData() {
  const [overviewRes, portfolioRes, messagesRes] = await Promise.all([
    apiRequest('/api/admin/overview'),
    apiRequest('/api/portfolio'),
    apiRequest('/api/contact'),
  ]);

  adminState.overview = overviewRes;
  adminState.profile = portfolioRes.profile || {};
  adminState.projects = portfolioRes.projects || [];
  adminState.skills = portfolioRes.skills || [];
  adminState.achievements = portfolioRes.achievements || [];
  adminState.education = portfolioRes.education || [];
  adminState.experience = portfolioRes.experience || [];
  adminState.research = portfolioRes.research || [];
  adminState.settings = portfolioRes.settings || {};
  adminState.messages = messagesRes.messages || [];

  renderOverview();
  renderProfile();
  renderProjects();
  renderSkills();
  renderAchievements();
  renderEducation();
  renderExperience();
  renderResearch();
  renderMessages();
  renderSettings();
}

function resetProjectForm() {
  const form = $('#projectForm');
  form.reset();
  form.elements.id.value = '';
  form.elements.display_order.value = '0';
  $('#projectFormTitle').textContent = 'Add New Project';
  $('#projectRemoveImageWrap').classList.add('hidden');
  $('#projectRemoveImage').checked = false;
}

function resetSkillForm() {
  const form = $('#skillForm');
  form.reset();
  form.elements.id.value = '';
  form.elements.display_order.value = '0';
  $('#skillFormTitle').textContent = 'Add New Skill';
}

function resetAchievementForm() {
  const form = $('#achievementForm');
  form.reset();
  form.elements.id.value = '';
  $('#achievementFormTitle').textContent = 'Add New Achievement / Certificate';
  $('#achievementRemoveFileWrap').classList.add('hidden');
  $('#achievementRemoveFile').checked = false;
}

function resetEducationForm() {
  const form = $('#educationForm');
  form.reset();
  form.elements.id.value = '';
  form.elements.display_order.value = '0';
  $('#educationFormTitle').textContent = 'Add Education Entry';
}

function resetExperienceForm() {
  const form = $('#experienceForm');
  form.reset();
  form.elements.id.value = '';
  form.elements.display_order.value = '0';
  $('#experienceFormTitle').textContent = 'Add Experience / Activity';
}

function resetResearchForm() {
  const form = $('#researchForm');
  form.reset();
  form.elements.id.value = '';
  $('#researchFormTitle').textContent = 'Add Research / Publication';
}

function bindEvents() {
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#loginThemeBtn').addEventListener('click', toggleTheme);

  $('#loginForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorBox = $('#loginError');
    const loginBtn = $('#loginBtn');
    errorBox.classList.add('hidden');
    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: {
          email: $('#loginEmail').value.trim(),
          password: $('#loginPassword').value,
        },
      });
      adminState.admin = data.admin;
      $('#loginPassword').value = '';
      showDashboardView();
      await refreshAllData();
      showToast('Logged in to Admin Dashboard');
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('hidden');
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = 'Sign In';
    }
  });

  $('#logoutBtn').addEventListener('click', async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      adminState.admin = null;
      showLoginView();
      showToast('Logged out');
    }
  });

  $all('#sidebarNav .nav-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $all('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jump));
  });

  $('#refreshOverviewBtn').addEventListener('click', async () => {
    await refreshAllData();
    showToast('Dashboard refreshed');
  });

  // Profile
  $('#profileForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget).entries());
      await apiRequest('/api/profile', { method: 'PUT', body });
      await refreshAllData();
      showToast('Profile saved');
    } catch (err) {
      showToast(err.message);
    }
  });

  $('#photoUploadForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = $('#profilePhotoInput').files[0];
    if (!file) return showToast('Choose an image file first');
    const fd = new FormData();
    fd.append('photo', file);
    try {
      await apiRequest('/api/profile/photo', { method: 'POST', body: fd });
      $('#profilePhotoInput').value = '';
      await refreshAllData();
      showToast('Profile photo updated');
    } catch (err) {
      showToast(err.message);
    }
  });

  $('#deletePhotoBtn').addEventListener('click', async () => {
    if (!confirm('Remove the profile photograph?')) return;
    try {
      await apiRequest('/api/profile/photo', { method: 'DELETE' });
      await refreshAllData();
      showToast('Profile photo removed');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Projects
  $('#projectForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const fd = new FormData();
    fd.append('title', form.elements.title.value);
    fd.append('category', form.elements.category.value);
    fd.append('status', form.elements.status.value);
    fd.append('tech', form.elements.tech.value);
    fd.append('description', form.elements.description.value);
    fd.append('github_url', form.elements.github_url.value);
    fd.append('demo_url', form.elements.demo_url.value);
    fd.append('docs_url', form.elements.docs_url.value);
    fd.append('display_order', form.elements.display_order.value || '0');
    if (form.elements.image.files[0]) {
      fd.append('image', form.elements.image.files[0]);
    }
    if (id && $('#projectRemoveImage').checked) {
      fd.append('remove_image', 'true');
    }

    try {
      await apiRequest(id ? `/api/projects/${id}` : '/api/projects', {
        method: id ? 'PUT' : 'POST',
        body: fd,
      });
      resetProjectForm();
      await refreshAllData();
      showToast(id ? 'Project updated' : 'Project added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#projectCancelBtn').addEventListener('click', resetProjectForm);

  // Skills
  $('#skillForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const body = {
      name: form.elements.name.value,
      category: form.elements.category.value,
      display_order: Number(form.elements.display_order.value || 0),
    };
    try {
      await apiRequest(id ? `/api/skills/${id}` : '/api/skills', {
        method: id ? 'PUT' : 'POST',
        body,
      });
      resetSkillForm();
      await refreshAllData();
      showToast(id ? 'Skill updated' : 'Skill added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#skillCancelBtn').addEventListener('click', resetSkillForm);

  // Achievements
  $('#achievementForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const fd = new FormData();
    fd.append('title', form.elements.title.value);
    fd.append('category', form.elements.category.value);
    fd.append('event', form.elements.event.value);
    fd.append('date', form.elements.date.value);
    fd.append('description', form.elements.description.value);
    if (form.elements.file.files[0]) {
      fd.append('file', form.elements.file.files[0]);
    }
    if (id && $('#achievementRemoveFile').checked) {
      fd.append('remove_file', 'true');
    }

    try {
      await apiRequest(id ? `/api/achievements/${id}` : '/api/achievements', {
        method: id ? 'PUT' : 'POST',
        body: fd,
      });
      resetAchievementForm();
      await refreshAllData();
      showToast(id ? 'Achievement updated' : 'Achievement added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#achievementCancelBtn').addEventListener('click', resetAchievementForm);

  // Education
  $('#educationForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const body = Object.fromEntries(new FormData(form).entries());
    try {
      await apiRequest(id ? `/api/education/${id}` : '/api/education', {
        method: id ? 'PUT' : 'POST',
        body,
      });
      resetEducationForm();
      await refreshAllData();
      showToast(id ? 'Education updated' : 'Education added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#educationCancelBtn').addEventListener('click', resetEducationForm);

  // Experience
  $('#experienceForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const body = Object.fromEntries(new FormData(form).entries());
    try {
      await apiRequest(id ? `/api/experience/${id}` : '/api/experience', {
        method: id ? 'PUT' : 'POST',
        body,
      });
      resetExperienceForm();
      await refreshAllData();
      showToast(id ? 'Experience updated' : 'Experience added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#experienceCancelBtn').addEventListener('click', resetExperienceForm);

  // Research
  $('#researchForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const id = form.elements.id.value;
    const body = Object.fromEntries(new FormData(form).entries());
    try {
      await apiRequest(id ? `/api/research/${id}` : '/api/research', {
        method: id ? 'PUT' : 'POST',
        body,
      });
      resetResearchForm();
      await refreshAllData();
      showToast(id ? 'Research item updated' : 'Research item added');
    } catch (err) {
      showToast(err.message);
    }
  });
  $('#researchCancelBtn').addEventListener('click', resetResearchForm);

  // Resume
  $('#resumeUploadForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const file = $('#resumeFileInput').files[0];
    if (!file) return showToast('Select a PDF file first');
    const fd = new FormData();
    fd.append('resume', file);
    try {
      await apiRequest('/api/profile/resume', { method: 'POST', body: fd });
      $('#resumeFileInput').value = '';
      await refreshAllData();
      showToast('Resume uploaded');
    } catch (err) {
      showToast(err.message);
    }
  });

  $('#adminResumePreviewBtn').addEventListener('click', () => {
    if (adminState.profile.resume_url) {
      openPreview('Resume PDF', adminState.profile.resume_url, 'application/pdf');
    }
  });

  $('#adminResumeDeleteBtn').addEventListener('click', async () => {
    if (!confirm('Delete current resume PDF?')) return;
    try {
      await apiRequest('/api/profile/resume', { method: 'DELETE' });
      await refreshAllData();
      showToast('Resume deleted');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Messages
  $('#messageFilter').addEventListener('change', renderMessages);
  $('#refreshMessagesBtn').addEventListener('click', async () => {
    await refreshAllData();
    showToast('Messages refreshed');
  });

  // Website Settings
  $('#settingsForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = {
      site_title: form.elements.site_title.value,
      brand_name: form.elements.brand_name.value,
      site_description: form.elements.site_description.value,
      hero_eyebrow: form.elements.hero_eyebrow.value,
      footer_text: form.elements.footer_text.value,
      default_theme: form.elements.default_theme.value,
      contact_form_enabled: form.elements.contact_form_enabled.checked,
      show_certifications: form.elements.show_certifications.checked,
      show_research: form.elements.show_research.checked,
      show_experience: form.elements.show_experience.checked,
    };
    try {
      await apiRequest('/api/settings', { method: 'PUT', body });
      await refreshAllData();
      showToast('Website settings saved');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Password Change
  $('#passwordForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const newPassword = $('#newPasswordInput').value;
    const confirmPassword = $('#confirmPasswordInput').value;
    if (newPassword !== confirmPassword) {
      return showToast('Passwords do not match');
    }
    try {
      await apiRequest('/api/auth/change-password', {
        method: 'POST',
        body: { newPassword },
      });
      event.currentTarget.reset();
      showToast('Admin password updated');
    } catch (err) {
      showToast(err.message);
    }
  });

  // Export JSON Backup
  $('#exportBackupBtn').addEventListener('click', () => {
    window.location.href = '/api/admin/export';
  });

  // Delegated actions for Edit / Delete / Preview across lists
  document.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    try {
      if (action === 'edit-project') {
        const p = adminState.projects.find((x) => x.id === id);
        if (!p) return;
        const form = $('#projectForm');
        form.elements.id.value = p.id;
        form.elements.title.value = p.title || '';
        form.elements.category.value = p.category || '';
        form.elements.status.value = p.status || '';
        form.elements.tech.value = (p.tech || []).join(', ');
        form.elements.description.value = p.description || '';
        form.elements.github_url.value = p.github_url || '';
        form.elements.demo_url.value = p.demo_url || '';
        form.elements.docs_url.value = p.docs_url || '';
        form.elements.display_order.value = p.display_order ?? 0;
        $('#projectFormTitle').textContent = `Edit Project: ${p.title}`;
        $('#projectRemoveImageWrap').classList.toggle('hidden', !p.image_url);
        $('#projectRemoveImage').checked = false;
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-project') {
        if (!confirm('Delete this project?')) return;
        await apiRequest(`/api/projects/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Project deleted');
      } else if (action === 'edit-skill') {
        const s = adminState.skills.find((x) => x.id === id);
        if (!s) return;
        const form = $('#skillForm');
        form.elements.id.value = s.id;
        form.elements.name.value = s.name || '';
        form.elements.category.value = s.category || '';
        form.elements.display_order.value = s.display_order ?? 0;
        $('#skillFormTitle').textContent = `Edit Skill: ${s.name}`;
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-skill') {
        if (!confirm('Delete this skill?')) return;
        await apiRequest(`/api/skills/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Skill deleted');
      } else if (action === 'edit-achievement') {
        const a = adminState.achievements.find((x) => x.id === id);
        if (!a) return;
        const form = $('#achievementForm');
        form.elements.id.value = a.id;
        form.elements.title.value = a.title || '';
        form.elements.category.value = a.category || 'Awards';
        form.elements.event.value = a.event || '';
        form.elements.date.value = a.date || '';
        form.elements.description.value = a.description || '';
        $('#achievementFormTitle').textContent = `Edit Achievement: ${a.title}`;
        $('#achievementRemoveFileWrap').classList.toggle('hidden', !a.file_url);
        $('#achievementRemoveFile').checked = false;
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-achievement') {
        if (!confirm('Delete this achievement?')) return;
        await apiRequest(`/api/achievements/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Achievement deleted');
      } else if (action === 'preview-achievement') {
        const a = adminState.achievements.find((x) => x.id === id);
        if (a && a.file_url) openPreview(a.title, a.file_url, a.file_type);
      } else if (action === 'edit-education') {
        const e = adminState.education.find((x) => x.id === id);
        if (!e) return;
        const form = $('#educationForm');
        form.elements.id.value = e.id;
        form.elements.title.value = e.title || '';
        form.elements.institution.value = e.institution || '';
        form.elements.period.value = e.period || '';
        form.elements.details.value = e.details || '';
        form.elements.display_order.value = e.display_order ?? 0;
        $('#educationFormTitle').textContent = 'Edit Education Entry';
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-education') {
        if (!confirm('Delete this education entry?')) return;
        await apiRequest(`/api/education/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Education entry deleted');
      } else if (action === 'edit-experience') {
        const e = adminState.experience.find((x) => x.id === id);
        if (!e) return;
        const form = $('#experienceForm');
        form.elements.id.value = e.id;
        form.elements.title.value = e.title || '';
        form.elements.organisation.value = e.organisation || '';
        form.elements.period.value = e.period || '';
        form.elements.description.value = e.description || '';
        form.elements.display_order.value = e.display_order ?? 0;
        $('#experienceFormTitle').textContent = 'Edit Experience Entry';
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-experience') {
        if (!confirm('Delete this experience entry?')) return;
        await apiRequest(`/api/experience/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Experience entry deleted');
      } else if (action === 'edit-research') {
        const r = adminState.research.find((x) => x.id === id);
        if (!r) return;
        const form = $('#researchForm');
        form.elements.id.value = r.id;
        form.elements.title.value = r.title || '';
        form.elements.venue.value = r.venue || '';
        form.elements.date.value = r.date || '';
        form.elements.url.value = r.url || '';
        form.elements.description.value = r.description || '';
        $('#researchFormTitle').textContent = 'Edit Research Item';
        form.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'delete-research') {
        if (!confirm('Delete this research item?')) return;
        await apiRequest(`/api/research/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Research item deleted');
      } else if (action === 'toggle-read') {
        const currentlyRead = btn.dataset.read === 'true';
        await apiRequest(`/api/contact/${id}/read`, {
          method: 'PATCH',
          body: { is_read: !currentlyRead },
        });
        await refreshAllData();
        showToast(currentlyRead ? 'Marked as unread' : 'Marked as read');
      } else if (action === 'delete-message') {
        if (!confirm('Delete this contact message permanently?')) return;
        await apiRequest(`/api/contact/${id}`, { method: 'DELETE' });
        await refreshAllData();
        showToast('Message deleted');
      }
    } catch (err) {
      showToast(err.message);
    }
  });

  $('#closePreviewBtn').addEventListener('click', closePreview);
  $('#previewModal').addEventListener('click', (event) => {
    if (event.target === $('#previewModal')) closePreview();
  });
}

async function initAdmin() {
  applyTheme(localStorage.getItem('portfolio_theme') || 'light');
  bindEvents();

  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) {
      showLoginView();
      return;
    }
    const data = await res.json();
    adminState.admin = data.admin;
    showDashboardView();
    await refreshAllData();
  } catch {
    showLoginView();
  }
}

document.addEventListener('DOMContentLoaded', initAdmin);
