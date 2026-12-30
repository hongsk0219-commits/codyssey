const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const SCROLL_TOP_THRESHOLD = 300;
const NAV_THRESHOLD = 60;
const REVEAL_THRESHOLD = 0.2;

const { name, githubUsername, formspreeEndpoint } = CONFIG;
const { hostname } = window.location;
const username = githubUsername.trim()
  || (hostname.endsWith('.github.io') ? hostname.replace('.github.io', '') : '');

// 화면은 이 상태를 보고 그립니다.
const state = {
  theme: 'light',
  menuOpen: false,
  status: 'loading', // loading | success | empty | error
  errorMessage: '',
  repos: [],
  filter: 'All',
  errors: {},
};

/* ---------- 기본 정보 ---------- */
$$('.js-name').forEach((el) => { el.textContent = name; });
$('.year').textContent = new Date().getFullYear();
if (username) $('.github-link').href = `https://github.com/${username}`;

/* ---------- 다크 모드 ---------- */
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

// 저장소 접근이 막힌 환경에서도 페이지가 멈추지 않게 합니다.
const loadTheme = () => {
  try { return localStorage.getItem('theme'); } catch { return null; }
};
const saveTheme = (theme) => {
  try { localStorage.setItem('theme', theme); } catch { /* 저장 생략 */ }
};

const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  $('.theme-toggle').textContent = state.theme === 'dark' ? '☀️' : '🌙';
};

state.theme = loadTheme() || (systemDark.matches ? 'dark' : 'light');
renderTheme();

$('.theme-toggle').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveTheme(state.theme);
  renderTheme();
});

systemDark.addEventListener('change', ({ matches }) => {
  if (loadTheme()) return; // 직접 고른 설정이 우선
  state.theme = matches ? 'dark' : 'light';
  renderTheme();
});

/* ---------- 햄버거 메뉴 ---------- */
const hamburger = $('.hamburger');
const navMenu = $('.nav-menu');

const renderMenu = () => {
  navMenu.classList.toggle('active', state.menuOpen);
  hamburger.textContent = state.menuOpen ? '✕' : '☰';
  hamburger.setAttribute('aria-expanded', String(state.menuOpen));
  hamburger.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
};

hamburger.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

/* ---------- 부드러운 스크롤 ---------- */
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const hash = link.getAttribute('href');
    state.menuOpen = false;
    renderMenu();
    $(hash).scrollIntoView({ behavior: 'smooth' });
    history.pushState(null, '', hash);
  });
});

/* ---------- 스크롤: 네비게이션, 맨 위 버튼 ---------- */
const handleScroll = () => {
  $('.header').classList.toggle('scrolled', window.scrollY >= NAV_THRESHOLD);
  $('.scroll-top').classList.toggle('visible', window.scrollY >= SCROLL_TOP_THRESHOLD);
};
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

$('.scroll-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- 스크롤 애니메이션 ---------- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.add('show');
    observer.unobserve(target);
  });
}, { threshold: REVEAL_THRESHOLD });

document.documentElement.classList.add('js');
$$('.reveal').forEach((el) => observer.observe(el));

/* ---------- 타이핑 효과 ---------- */
const typingText = '데이터로 조직과 공공을 이해하는 사람이 되고 싶습니다.';
let typingIndex = 0;

const type = () => {
  $('.typing').textContent = typingText.slice(0, typingIndex);
  if (typingIndex < typingText.length) {
    typingIndex += 1;
    setTimeout(type, 80);
  }
};
type();

/* ---------- GitHub 프로젝트 ---------- */
// 외부 데이터를 innerHTML에 넣기 전에 특수문자를 바꿉니다.
const escapeHTML = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;');

const createCard = ({ name: repoName, description, language, stargazers_count: stars, html_url: url }) => `
  <article class="card">
    <h3>${escapeHTML(repoName)}</h3>
    <p>${escapeHTML(description || '설명이 없습니다.')}</p>
    <p class="meta">${escapeHTML(language || '기타')} · ⭐ ${stars}</p>
    <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">저장소 보기</a>
  </article>`;

const renderProjects = () => {
  const { status, errorMessage, repos, filter } = state;
  const statusBox = $('.status');
  const grid = $('.project-grid');
  const filters = $('.filters');

  statusBox.innerHTML = '';
  grid.innerHTML = '';
  filters.innerHTML = '';

  if (status === 'loading') {
    statusBox.innerHTML = '<div class="spinner"></div><p>로딩 중...</p>';
    return;
  }
  if (status === 'error') {
    statusBox.innerHTML = `
      <p>프로젝트를 불러올 수 없습니다.</p>
      <p>${escapeHTML(errorMessage)}</p>
      <button type="button" class="btn retry">다시 시도</button>`;
    $('.retry').addEventListener('click', fetchRepos);
    return;
  }
  if (status === 'empty') {
    statusBox.innerHTML = '<p>표시할 프로젝트가 없습니다.</p>';
    return;
  }

  const languages = ['All', ...new Set(repos.map(({ language }) => language || '기타'))];
  filters.innerHTML = languages.map((lang) => `
    <button type="button" class="filter-btn ${lang === filter ? 'active' : ''}"
      data-language="${escapeHTML(lang)}" aria-pressed="${lang === filter}">${escapeHTML(lang)}</button>`).join('');

  $$('.filter-btn').forEach((button) => {
    button.addEventListener('click', () => {
      state.filter = button.dataset.language;
      renderProjects();
    });
  });

  const visible = repos.filter(({ language }) => filter === 'All' || (language || '기타') === filter);
  grid.innerHTML = visible.map(createCard).join('');
};

const fetchRepos = async () => {
  state.status = 'loading';
  state.filter = 'All';
  renderProjects();

  try {
    if (!username) throw new Error('js/config.js에 GitHub 아이디를 입력해 주세요.');

    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`);

    if (response.status === 403 || response.status === 429) {
      throw new Error('요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (!response.ok) throw new Error(`오류 코드: ${response.status}`);

    state.repos = await response.json();
    state.status = state.repos.length ? 'success' : 'empty';
  } catch (error) {
    state.errorMessage = error.message;
    state.status = 'error';
  }
  renderProjects();
};
fetchRepos();

/* ---------- 문의 폼 ---------- */
const form = $('.contact-form');
const result = $('.form-result');
const fields = ['name', 'email', 'message'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validate = (field) => {
  const value = form.elements[field].value.trim();
  if (!value) return '필수 입력 항목입니다.';
  if (field === 'email' && !EMAIL_PATTERN.test(value)) return '올바른 이메일 형식이 아닙니다.';
  return '';
};

const renderError = (field) => {
  const message = state.errors[field] || '';
  $(`#${field}-error`).textContent = message;
  form.elements[field].classList.toggle('invalid', Boolean(message));
  form.elements[field].setAttribute('aria-invalid', String(Boolean(message)));
};

fields.forEach((field) => {
  form.elements[field].addEventListener('input', () => {
    result.textContent = '';
    state.errors[field] = validate(field);
    renderError(field);
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  result.textContent = '';

  fields.forEach((field) => {
    state.errors[field] = validate(field);
    renderError(field);
  });

  const firstInvalid = fields.find((field) => state.errors[field]);
  if (firstInvalid) {
    form.elements[firstInvalid].focus();
    return;
  }

  if (!formspreeEndpoint) {
    result.textContent = '입력 확인 완료! (데모 모드: 실제 메일은 전송되지 않습니다.)';
    form.reset();
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  result.textContent = '전송 중...';
  try {
    const response = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    });
    if (!response.ok) throw new Error('전송 실패');
    result.textContent = '메시지를 보냈습니다. 감사합니다!';
    form.reset();
  } catch {
    result.textContent = '전송하지 못했습니다. 잠시 후 다시 시도해 주세요.';
  } finally {
    button.disabled = false;
  }
});
