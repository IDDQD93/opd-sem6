/**
 * EduPlatform — app.js
 * Vanilla JS SPA with hash-based routing, state management, and UI interactions
 */

'use strict';

/* =============================================
   STATE
   ============================================= */
const state = {
  currentPage: 'dashboard',
  previousPage: 'assignments',
  sidebarOpen: false,
  questions: [
    { id: 1, title: 'Вопрос первый', type: 'Тестовый ответ' },
    { id: 2, title: 'Вопрос второй', type: 'Выбор вариантов' },
    { id: 3, title: 'Вопрос третий', type: 'Тестовый ответ' },
    { id: 4, title: 'Вопрос четвёртый', type: 'Выбор вариантов' },
    { id: 5, title: 'Вопрос пятый', type: 'Тестовый ответ' },
  ],
  criteria: [],
  taskType: 'test', // 'file' | 'test'
};

/* =============================================
   ROUTER
   ============================================= */
function navigateTo(page) {
  // Save previous page for back-navigation from sub-pages
  if (page === 'create-assignment' || page === 'constructor') {
    state.previousPage = state.currentPage;
  }

  // Hide current page
  const currentEl = document.getElementById(`page-${state.currentPage}`);
  if (currentEl) currentEl.classList.add('page--hidden');

  // Show new page
  const nextEl = document.getElementById(`page-${page}`);
  if (nextEl) nextEl.classList.remove('page--hidden');

  state.currentPage = page;

  // Update nav links
  updateNavLinks(page);

  // Update URL hash without scrolling
  history.replaceState({ page }, '', `#${page}`);

  // Close sidebar on mobile
  if (state.sidebarOpen) closeSidebar();

  // Scroll main to top
  document.getElementById('mainContent')?.scrollTo(0, 0);
}

function updateNavLinks(activePage) {
  const navLinks = document.querySelectorAll('.nav__link');
  navLinks.forEach(link => {
    const linkPage = link.getAttribute('data-page');
    const isActive = linkPage === activePage ||
      (activePage === 'create-assignment' && linkPage === 'assignments') ||
      (activePage === 'constructor' && linkPage === 'assignments');

    link.classList.toggle('nav__link--active', isActive);
  });
}

function handleHashChange() {
  const hash = location.hash.replace('#', '') || 'dashboard';
  const validPages = ['dashboard', 'assignments', 'review', 'archive', 'messages', 'students', 'settings'];
  if (validPages.includes(hash)) {
    navigateTo(hash);
  }
}

/* =============================================
   SIDEBAR
   ============================================= */
function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const burgerBtn = document.getElementById('burgerBtn');

  sidebar.classList.add('is-open');
  overlay.classList.add('is-visible');
  overlay.setAttribute('aria-hidden', 'false');
  state.sidebarOpen = true;
  burgerBtn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const burgerBtn = document.getElementById('burgerBtn');

  sidebar.classList.remove('is-open');
  overlay.classList.remove('is-visible');
  overlay.setAttribute('aria-hidden', 'true');
  state.sidebarOpen = false;
  burgerBtn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* =============================================
   TOAST
   ============================================= */
let toastTimeout = null;

function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('is-shown');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('is-shown');
  }, duration);
}

/* =============================================
   QUESTIONS (Constructor)
   ============================================= */
function renderQuestions() {
  const list = document.getElementById('questionsList');
  if (!list) return;

  list.innerHTML = '';
  state.questions.forEach((q, idx) => {
    const li = document.createElement('li');
    li.className = 'question-item';
    li.draggable = true;
    li.dataset.id = q.id;
    li.innerHTML = `
      <span class="question-item__drag" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M5 4h6M5 8h6M5 12h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </span>
      <div class="question-item__content">
        <span class="question-item__title">${idx + 1}. ${q.title}</span>
        <span class="question-item__type text-muted">${q.type}</span>
      </div>
      <div class="question-item__actions">
        <button class="icon-btn" aria-label="Редактировать вопрос" data-action="edit-question" data-id="${q.id}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M11 2l3 3-9 9H2v-3l9-9z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="icon-btn icon-btn--danger" aria-label="Удалить вопрос" data-action="delete-question" data-id="${q.id}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 4h10M6 4V2h4v2M5 4v9h6V4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    `;
    list.appendChild(li);
  });

  // Update question count in create page
  const countEl = document.getElementById('questionCount');
  if (countEl) countEl.textContent = state.questions.length;

  setupDragAndDrop();
}

function addQuestion() {
  const newQ = {
    id: Date.now(),
    title: `Новый вопрос`,
    type: 'Тестовый ответ',
  };
  state.questions.push(newQ);
  renderQuestions();
  showToast('Вопрос добавлен');
}

function deleteQuestion(id) {
  state.questions = state.questions.filter(q => q.id !== Number(id));
  renderQuestions();
  showToast('Вопрос удалён');
}

/* =============================================
   DRAG & DROP (Constructor)
   ============================================= */
let dragSrc = null;

function setupDragAndDrop() {
  const items = document.querySelectorAll('.question-item[draggable]');

  items.forEach(item => {
    item.addEventListener('dragstart', onDragStart);
    item.addEventListener('dragover', onDragOver);
    item.addEventListener('drop', onDrop);
    item.addEventListener('dragend', onDragEnd);
  });
}

function onDragStart(e) {
  dragSrc = this;
  e.dataTransfer.effectAllowed = 'move';
  this.style.opacity = '0.5';
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  return false;
}

function onDrop(e) {
  e.stopPropagation();
  if (dragSrc !== this) {
    const srcId = Number(dragSrc.dataset.id);
    const dstId = Number(this.dataset.id);
    const srcIdx = state.questions.findIndex(q => q.id === srcId);
    const dstIdx = state.questions.findIndex(q => q.id === dstId);
    const [moved] = state.questions.splice(srcIdx, 1);
    state.questions.splice(dstIdx, 0, moved);
    renderQuestions();
  }
  return false;
}

function onDragEnd() {
  this.style.opacity = '';
}

/* =============================================
   CRITERIA
   ============================================= */
function addCriteria() {
  const input = document.getElementById('criteriaInput');
  const value = input?.value.trim();
  if (!value) {
    showToast('Введите название критерия');
    return;
  }
  state.criteria.push({ id: Date.now(), name: value });
  input.value = '';
  renderCriteria();
}

function removeCriteria(id) {
  state.criteria = state.criteria.filter(c => c.id !== Number(id));
  renderCriteria();
}

function renderCriteria() {
  const list = document.getElementById('criteriaList');
  if (!list) return;

  list.innerHTML = '';
  state.criteria.forEach(c => {
    const li = document.createElement('li');
    li.className = 'criteria-item';
    li.innerHTML = `
      <span>${c.name}</span>
      <button class="criteria-item__remove" aria-label="Удалить критерий ${c.name}" data-action="remove-criteria" data-id="${c.id}">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    `;
    list.appendChild(li);
  });
}

/* =============================================
   TASK TYPE TOGGLE
   ============================================= */
function setTaskType(type) {
  state.taskType = type;
  const fileBtn = document.getElementById('typeFile');
  const testBtn = document.getElementById('typeTest');
  const testBlock = document.getElementById('testSettingsBlock');

  if (type === 'file') {
    fileBtn?.classList.add('type-toggle__btn--active');
    testBtn?.classList.remove('type-toggle__btn--active');
    fileBtn?.setAttribute('aria-pressed', 'true');
    testBtn?.setAttribute('aria-pressed', 'false');
    testBlock?.style.setProperty('display', 'none');
  } else {
    testBtn?.classList.add('type-toggle__btn--active');
    fileBtn?.classList.remove('type-toggle__btn--active');
    testBtn?.setAttribute('aria-pressed', 'true');
    fileBtn?.setAttribute('aria-pressed', 'false');
    testBlock?.style.removeProperty('display');
  }
}

/* =============================================
   TABS (Review page)
   ============================================= */
function activateTab(tabId) {
  document.querySelectorAll('.tab').forEach(tab => {
    const isActive = tab.id === tabId;
    tab.classList.toggle('tab--active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
}

/* =============================================
   FORM VALIDATION
   ============================================= */
function validateCreateForm() {
  const title = document.getElementById('taskTitle')?.value.trim();
  const desc = document.getElementById('taskDesc')?.value.trim();

  if (!title) {
    showToast('Введите название задания');
    document.getElementById('taskTitle')?.focus();
    return false;
  }
  if (!desc) {
    showToast('Введите описание задания');
    document.getElementById('taskDesc')?.focus();
    return false;
  }
  return true;
}

/* =============================================
   MOCK API
   Simulates REST API calls with delay
   ============================================= */
const mockApi = {
  createAssignment(data) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ id: Date.now(), ...data, created: new Date().toISOString() });
      }, 600);
    });
  },
};

/* =============================================
   EVENT DELEGATION (main handler)
   ============================================= */
function handleGlobalClick(e) {
  const target = e.target.closest('[data-page], [data-action], [data-tab]');
  if (!target) return;

  // Navigation
  if (target.dataset.page) {
    e.preventDefault();
    navigateTo(target.dataset.page);
    return;
  }

  // Tab switching
  if (target.dataset.tab) {
    activateTab(target.id);
    return;
  }

  // Actions
  const action = target.dataset.action;
  const id = target.dataset.id;

  switch (action) {
    case 'delete-question':
      if (confirm('Удалить вопрос?')) deleteQuestion(id);
      break;
    case 'edit-question':
      showToast('Редактирование вопроса (в разработке)');
      break;
    case 'remove-criteria':
      removeCriteria(id);
      break;
  }
}

/* =============================================
   INIT
   ============================================= */
function init() {
  /* --- Navigation --- */
  document.addEventListener('click', handleGlobalClick);

  /* --- Hash routing --- */
  window.addEventListener('hashchange', handleHashChange);
  // Initial page from hash
  handleHashChange();

  /* --- Burger menu --- */
  document.getElementById('burgerBtn')?.addEventListener('click', () => {
    state.sidebarOpen ? closeSidebar() : openSidebar();
  });

  document.getElementById('sidebarOverlay')?.addEventListener('click', closeSidebar);

  /* --- Keyboard: close sidebar on Escape --- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.sidebarOpen) closeSidebar();
  });

  /* --- Create assignment page --- */
  document.getElementById('createAssignmentBtn')?.addEventListener('click', () => {
    navigateTo('create-assignment');
  });

  document.getElementById('backFromCreate')?.addEventListener('click', () => {
    navigateTo(state.previousPage || 'assignments');
  });

  document.getElementById('cancelCreateBtn')?.addEventListener('click', () => {
    navigateTo(state.previousPage || 'assignments');
  });

  document.getElementById('submitCreateBtn')?.addEventListener('click', async () => {
    if (!validateCreateForm()) return;

    const btn = document.getElementById('submitCreateBtn');
    const original = btn.textContent;
    btn.textContent = 'Создание...';
    btn.disabled = true;

    try {
      await mockApi.createAssignment({
        title: document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDesc').value.trim(),
        type: state.taskType,
        deadline: document.getElementById('deadlineDate').value,
        deadlineTime: document.getElementById('deadlineTime').value,
      });

      showToast('Задание успешно создано!');
      // Reset form
      document.getElementById('taskTitle').value = '';
      document.getElementById('taskDesc').value = '';

      setTimeout(() => navigateTo('assignments'), 800);
    } catch {
      showToast('Ошибка при создании задания');
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });

  /* --- Task type toggle --- */
  document.getElementById('typeFile')?.addEventListener('click', () => setTaskType('file'));
  document.getElementById('typeTest')?.addEventListener('click', () => setTaskType('test'));

  /* --- Time limit toggle --- */
  document.getElementById('timeLimitToggle')?.addEventListener('change', function () {
    const row = document.getElementById('timeLimitRow');
    if (row) row.style.display = this.checked ? 'flex' : 'none';
  });

  /* --- Open Constructor --- */
  document.getElementById('openConstructorBtn')?.addEventListener('click', () => {
    navigateTo('constructor');
    renderQuestions();
  });

  /* --- Constructor back --- */
  document.getElementById('backFromConstructor')?.addEventListener('click', () => {
    navigateTo('create-assignment');
  });

  document.getElementById('cancelConstructorBtn')?.addEventListener('click', () => {
    navigateTo('create-assignment');
  });

  document.getElementById('saveConstructorBtn')?.addEventListener('click', () => {
    showToast(`Сохранено: ${state.questions.length} вопросов`);
    setTimeout(() => navigateTo('create-assignment'), 600);
  });

  /* --- Add question --- */
  document.getElementById('addQuestionBtn')?.addEventListener('click', addQuestion);

  /* --- Criteria --- */
  document.getElementById('addCriteriaBtn')?.addEventListener('click', addCriteria);

  document.getElementById('criteriaInput')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') addCriteria();
  });

  /* --- Init constructor questions --- */
  renderQuestions();

  /* --- Tab events --- */
  document.querySelectorAll('.tab[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => activateTab(tab.id));
  });

  /* --- PWA: Register service worker --- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // SW registration failed — offline features unavailable
    });
  }

  console.log('%c EduPlatform v1.0 ', 'background:#2563EB;color:#fff;border-radius:4px;padding:4px 8px;font-weight:700;');
}

/* Start */
document.addEventListener('DOMContentLoaded', init);
