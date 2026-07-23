/* ==========================================================================
   Rick and Morty System - App Orchestrator & View Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // UI Elements References
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeIcon = document.getElementById('theme-icon');
  const themeText = document.getElementById('theme-text');
  const offlineBanner = document.getElementById('offline-banner');

  const navMenu = document.getElementById('nav-menu');
  const userInfo = document.getElementById('user-info');
  const userBadge = document.getElementById('user-badge');
  const logoutBtn = document.getElementById('logout-btn');

  // Views
  const views = {
    login: document.getElementById('view-login'),
    register: document.getElementById('view-register'),
    forgot: document.getElementById('view-forgot'),
    characters: document.getElementById('view-characters'),
    episodes: document.getElementById('view-episodes')
  };

  // Auth Forms
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-form');

  // Navigation Links
  const linkToRegister = document.getElementById('link-to-register');
  const linkToForgot = document.getElementById('link-to-forgot');
  const linkToLogin = document.getElementById('link-to-login');
  const linkBackLogin = document.getElementById('link-back-login');
  const navBtnCharacters = document.getElementById('nav-btn-characters');
  const navBtnEpisodes = document.getElementById('nav-btn-episodes');

  // Characters UI
  const charSearchInput = document.getElementById('character-search-input');
  const charTableBody = document.getElementById('characters-table-body');
  const charTable = document.getElementById('characters-table');
  const charCountBadge = document.getElementById('character-count-badge');

  // Episodes UI
  const epSearchInput = document.getElementById('episode-search-input');
  const epTableBody = document.getElementById('episodes-table-body');
  const epTable = document.getElementById('episodes-table');
  const epCountBadge = document.getElementById('episode-count-badge');

  // Modals
  const modalCharDetail = document.getElementById('modal-character-detail');
  const modalCharEdit = document.getElementById('modal-character-edit');
  const modalEpDetail = document.getElementById('modal-episode-detail');
  const modalEpEdit = document.getElementById('modal-episode-edit');
  const editCharForm = document.getElementById('edit-character-form');
  const editEpForm = document.getElementById('edit-episode-form');

  // ==========================================
  // 1. Theme Management (Light / Dark Mode)
  // ==========================================
  const initTheme = () => {
    const savedTheme = localStorage.getItem('rm_system_theme') || 'dark';
    setTheme(savedTheme);
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('rm_system_theme', theme);
    if (theme === 'light') {
      themeIcon.textContent = '☀️';
      themeText.textContent = 'Claro';
    } else {
      themeIcon.textContent = '🌙';
      themeText.textContent = 'Oscuro';
    }
  };

  themeToggleBtn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // ==========================================
  // 2. Network / Offline Status Monitor
  // ==========================================
  const updateOnlineStatus = () => {
    if (navigator.onLine) {
      offlineBanner.classList.add('hidden');
    } else {
      offlineBanner.classList.remove('hidden');
      showToast('⚠️ Estás trabajando sin conexión a Internet', 'warning');
    }
  };

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registrado con éxito:', reg.scope))
      .catch(err => console.warn('Error al registrar Service Worker:', err));
  }

  // ==========================================
  // 3. Navigation & Session Management
  // ==========================================
  const switchView = (targetViewName) => {
    Object.keys(views).forEach(key => {
      if (key === targetViewName) {
        views[key].classList.add('active');
      } else {
        views[key].classList.remove('active');
      }
    });

    // Update active nav links
    if (targetViewName === 'characters') {
      navBtnCharacters.classList.add('active');
      navBtnEpisodes.classList.remove('active');
      renderCharactersTable();
    } else if (targetViewName === 'episodes') {
      navBtnEpisodes.classList.add('active');
      navBtnCharacters.classList.remove('active');
      renderEpisodesTable();
    }
  };

  const updateAuthUI = () => {
    const currentUser = AuthModule.getCurrentUser();
    if (currentUser) {
      navMenu.style.display = 'flex';
      userInfo.style.display = 'flex';
      userBadge.textContent = currentUser.name || currentUser.email;
      switchView('characters');
    } else {
      navMenu.style.display = 'none';
      userInfo.style.display = 'none';
      switchView('login');
    }
  };

  // Auth Event Listeners
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;
    const res = AuthModule.login(email, pass);

    if (res.success) {
      showToast(`¡Bienvenido de nuevo, ${res.user.name || res.user.email}!`, 'success');
      updateAuthUI();
    } else {
      showToast(res.message, 'error');
    }
  });

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const pass = document.getElementById('register-password').value;
    const confirm = document.getElementById('register-confirm-password').value;

    if (pass !== confirm) {
      showToast('Las contraseñas no coinciden.', 'error');
      return;
    }

    const res = AuthModule.register(name, email, pass);
    if (res.success) {
      showToast('¡Cuenta creada exitosamente!', 'success');
      registerForm.reset();
      updateAuthUI();
    } else {
      showToast(res.message, 'error');
    }
  });

  forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value;
    const newPass = document.getElementById('forgot-new-password').value;

    const res = AuthModule.recoverPassword(email, newPass);
    if (res.success) {
      showToast(res.message, 'success');
      forgotForm.reset();
      switchView('login');
    } else {
      showToast(res.message, 'error');
    }
  });

  logoutBtn.addEventListener('click', () => {
    AuthModule.logout();
    showToast('Sesión cerrada correctamente.', 'info');
    updateAuthUI();
  });

  linkToRegister.addEventListener('click', () => switchView('register'));
  linkToForgot.addEventListener('click', () => switchView('forgot'));
  linkToLogin.addEventListener('click', () => switchView('login'));
  linkBackLogin.addEventListener('click', () => switchView('login'));

  navBtnCharacters.addEventListener('click', () => switchView('characters'));
  navBtnEpisodes.addEventListener('click', () => switchView('episodes'));

  // ==========================================
  // 4. Characters Management Controller
  // ==========================================
  const loadCharactersData = async () => {
    charCountBadge.textContent = 'Cargando datos desde la API...';
    await CharactersModule.fetchCharacters();
    renderCharactersTable();
  };

  const renderCharactersTable = () => {
    const list = CharactersModule.getProcessedCharacters();
    const sortState = CharactersModule.getSortState();

    // Update Header Sort Classes & Icons
    const headers = charTable.querySelectorAll('th[data-sort]');
    headers.forEach(th => {
      const col = th.getAttribute('data-sort');
      if (col === sortState.column) {
        th.classList.add('active-sort');
        th.querySelector('.sort-icon').textContent = sortState.direction === 'asc' ? '↑' : '↓';
      } else {
        th.classList.remove('active-sort');
        th.querySelector('.sort-icon').textContent = '↕';
      }
    });

    charCountBadge.textContent = `${list.length} personajes encontrados`;

    if (list.length === 0) {
      charTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No se encontraron personajes que coincidan con la búsqueda.
          </td>
        </tr>`;
      return;
    }

    charTableBody.innerHTML = list.map(c => {
      const typeDisplay = c.type && c.type.trim() !== '' ? c.type : '<em>Ninguno</em>';
      return `
        <tr>
          <td><strong>#${c.id}</strong></td>
          <td>
            <img src="${c.image || 'https://rickandmortyapi.com/api/character/avatar/19.jpeg'}" alt="${c.name}" class="character-thumb" loading="lazy">
          </td>
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td>${escapeHtml(c.species)}</td>
          <td>${escapeHtml(c.gender)}</td>
          <td>${typeDisplay}</td>
          <td>
            <div class="table-actions">
              <button class="btn-icon view-char-detail" data-id="${c.id}" title="Ver ficha completa">👁️</button>
              <button class="btn-icon edit edit-char-btn" data-id="${c.id}" title="Editar personaje">✏️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  };

  // Search input real-time handler
  charSearchInput.addEventListener('input', (e) => {
    CharactersModule.setSearchTerm(e.target.value);
    renderCharactersTable();
  });

  // Table header click sort handler
  charTable.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.getAttribute('data-sort');
      CharactersModule.toggleSort(col);
      renderCharactersTable();
    });
  });

  // Delegate character table actions (Detail & Edit)
  charTableBody.addEventListener('click', (e) => {
    const detailBtn = e.target.closest('.view-char-detail');
    if (detailBtn) {
      const id = detailBtn.getAttribute('data-id');
      openCharacterDetailModal(id);
      return;
    }

    const editBtn = e.target.closest('.edit-char-btn');
    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      openCharacterEditModal(id);
      return;
    }
  });

  // Character Detail Modal Handler
  const openCharacterDetailModal = (id) => {
    const c = CharactersModule.getCharacterById(id);
    if (!c) return;

    document.getElementById('char-detail-title').textContent = `Ficha: ${c.name}`;

    const badgeClass = c.status === 'Alive' ? 'badge-alive' : c.status === 'Dead' ? 'badge-dead' : 'badge-unknown';

    document.getElementById('char-detail-body').innerHTML = `
      <div class="detail-hero">
        <img src="${c.image}" alt="${c.name}" class="detail-img">
        <div>
          <h2 style="font-size: 1.5rem; margin-bottom: 6px;">${escapeHtml(c.name)}</h2>
          <div style="margin-bottom: 8px;">
            <span class="badge ${badgeClass}"><span class="badge-dot"></span> ${c.status}</span>
          </div>
          <p style="color: var(--text-muted); font-size: 0.9rem;">ID de Registro: #${c.id}</p>
        </div>
      </div>

      <div class="detail-info-list">
        <div class="detail-item">
          <label>Especie</label>
          <span>${escapeHtml(c.species)}</span>
        </div>
        <div class="detail-item">
          <label>Género</label>
          <span>${escapeHtml(c.gender)}</span>
        </div>
        <div class="detail-item">
          <label>Tipo / Subclase</label>
          <span>${c.type && c.type.trim() !== '' ? escapeHtml(c.type) : 'Sin especificación'}</span>
        </div>
        <div class="detail-item">
          <label>Origen</label>
          <span>${c.origin ? escapeHtml(c.origin.name) : 'Desconocido'}</span>
        </div>
        <div class="detail-item">
          <label>Ubicación Actual</label>
          <span>${c.location ? escapeHtml(c.location.name) : 'Desconocida'}</span>
        </div>
        <div class="detail-item">
          <label>Apariciones</label>
          <span>${c.episode ? c.episode.length : 0} episodios</span>
        </div>
      </div>
    `;

    openModal(modalCharDetail);
  };

  // Character Edit Modal Handler
  const openCharacterEditModal = (id) => {
    const c = CharactersModule.getCharacterById(id);
    if (!c) return;

    document.getElementById('edit-char-id').value = c.id;
    document.getElementById('edit-char-name').value = c.name;
    document.getElementById('edit-char-species').value = c.species;
    document.getElementById('edit-char-gender').value = c.gender;
    document.getElementById('edit-char-type').value = c.type || '';
    document.getElementById('edit-char-status').value = c.status || 'Alive';

    openModal(modalCharEdit);
  };

  editCharForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-char-id').value;
    const formData = {
      name: document.getElementById('edit-char-name').value,
      species: document.getElementById('edit-char-species').value,
      gender: document.getElementById('edit-char-gender').value,
      type: document.getElementById('edit-char-type').value,
      status: document.getElementById('edit-char-status').value
    };

    CharactersModule.updateCharacter(id, formData);
    closeModal(modalCharEdit);
    renderCharactersTable();
    showToast(`Personaje #${id} actualizado y guardado correctamente.`, 'success');
  });


  // ==========================================
  // 5. Episodes Management Controller
  // ==========================================
  const loadEpisodesData = async () => {
    epCountBadge.textContent = 'Cargando episodios desde la API...';
    await EpisodesModule.fetchEpisodes();
    renderEpisodesTable();
  };

  const renderEpisodesTable = () => {
    const list = EpisodesModule.getProcessedEpisodes();
    const sortState = EpisodesModule.getSortState();

    const headers = epTable.querySelectorAll('th[data-sort]');
    headers.forEach(th => {
      const col = th.getAttribute('data-sort');
      if (col === sortState.column) {
        th.classList.add('active-sort');
        th.querySelector('.sort-icon').textContent = sortState.direction === 'asc' ? '↑' : '↓';
      } else {
        th.classList.remove('active-sort');
        th.querySelector('.sort-icon').textContent = '↕';
      }
    });

    epCountBadge.textContent = `${list.length} episodios encontrados`;

    if (list.length === 0) {
      epTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 2rem; color: var(--text-muted);">
            No se encontraron episodios que coincidan con la búsqueda.
          </td>
        </tr>`;
      return;
    }

    epTableBody.innerHTML = list.map(ep => {
      return `
        <tr>
          <td><strong>#${ep.id}</strong></td>
          <td><strong>${escapeHtml(ep.name)}</strong></td>
          <td>${escapeHtml(ep.air_date)}</td>
          <td><span class="badge badge-code">${escapeHtml(ep.episode)}</span></td>
          <td>
            <div class="table-actions">
              <button class="btn-icon view-ep-detail" data-id="${ep.id}" title="Ver detalles del episodio">👁️</button>
              <button class="btn-icon edit edit-ep-btn" data-id="${ep.id}" title="Editar episodio">✏️</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  };

  // Search input real-time handler
  epSearchInput.addEventListener('input', (e) => {
    EpisodesModule.setSearchTerm(e.target.value);
    renderEpisodesTable();
  });

  // Table header click sort handler
  epTable.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.getAttribute('data-sort');
      EpisodesModule.toggleSort(col);
      renderEpisodesTable();
    });
  });

  // Delegate episode table actions (Detail & Edit)
  epTableBody.addEventListener('click', (e) => {
    const detailBtn = e.target.closest('.view-ep-detail');
    if (detailBtn) {
      const id = detailBtn.getAttribute('data-id');
      openEpisodeDetailModal(id);
      return;
    }

    const editBtn = e.target.closest('.edit-ep-btn');
    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      openEpisodeEditModal(id);
      return;
    }
  });

  // Episode Detail Modal Handler
  const openEpisodeDetailModal = (id) => {
    const ep = EpisodesModule.getEpisodeById(id);
    if (!ep) return;

    document.getElementById('ep-detail-title').textContent = `Ficha: ${ep.name}`;

    const charCount = ep.characters ? ep.characters.length : 0;

    document.getElementById('ep-detail-body').innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <h2 style="font-size: 1.5rem; margin-bottom: 8px;">${escapeHtml(ep.name)}</h2>
        <span class="badge badge-code" style="font-size: 1rem;">Código: ${escapeHtml(ep.episode)}</span>
      </div>

      <div class="detail-info-list">
        <div class="detail-item">
          <label>ID Episodio</label>
          <span>#${ep.id}</span>
        </div>
        <div class="detail-item">
          <label>Fecha de Emisión</label>
          <span>${escapeHtml(ep.air_date)}</span>
        </div>
        <div class="detail-item">
          <label>Personajes Participantes</label>
          <span>${charCount} personajes</span>
        </div>
      </div>

      <h3 class="detail-section-title">Registro Técnico</h3>
      <p style="color: var(--text-muted); font-size: 0.9rem;">
        Episodio perteneciente al archivo de transmisión oficial de Rick and Morty.
      </p>
    `;

    openModal(modalEpDetail);
  };

  // Episode Edit Modal Handler
  const openEpisodeEditModal = (id) => {
    const ep = EpisodesModule.getEpisodeById(id);
    if (!ep) return;

    document.getElementById('edit-ep-id').value = ep.id;
    document.getElementById('edit-ep-name').value = ep.name;
    document.getElementById('edit-ep-airdate').value = ep.air_date;
    document.getElementById('edit-ep-code').value = ep.episode;

    openModal(modalEpEdit);
  };

  editEpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-ep-id').value;
    const formData = {
      name: document.getElementById('edit-ep-name').value,
      air_date: document.getElementById('edit-ep-airdate').value,
      episode: document.getElementById('edit-ep-code').value
    };

    EpisodesModule.updateEpisode(id, formData);
    closeModal(modalEpEdit);
    renderEpisodesTable();
    showToast(`Episodio #${id} actualizado y guardado correctamente.`, 'success');
  });

  // ==========================================
  // 6. Generic Modal Controls & Helpers
  // ==========================================
  const openModal = (modalElement) => {
    modalElement.classList.add('active');
  };

  const closeModal = (modalElement) => {
    modalElement.classList.remove('active');
  };

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-backdrop');
      if (modal) closeModal(modal);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  // Utility: Toast notifications
  const showToast = (message, type = 'info') => {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `<span>${icon}</span> <span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  // Helper XSS Escape
  const escapeHtml = (str) => {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  // ==========================================
  // 7. Initial Startup Execution
  // ==========================================
  initTheme();
  AuthModule.initUsers();
  loadCharactersData();
  loadEpisodesData();
  updateAuthUI();
});
