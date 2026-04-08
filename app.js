/**
 * 南京中医药大学护理学院综合驾驶舱 — 统一交互脚本
 * 版本: 1.0
 * 功能: 缩放适配 | 数字动画 | 图表动画 | 演示控制台 | 键盘快捷键 | 自动讲解
 */

/* ============================================================
   1. 页面等比缩放适配（1920×1080 设计稿）
   ============================================================ */
function initScale() {
  const root = document.getElementById('dashboard-root');
  if (!root) return;

  function doScale() {
    const ww = window.innerWidth;
    const wh = window.innerHeight;
    const scaleX = ww / 1920;
    const scaleY = wh / 1080;
    const scale = Math.min(scaleX, scaleY);
    const offsetX = (ww - 1920 * scale) / 2;
    const offsetY = (wh - 1080 * scale) / 2;
    root.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  }

  doScale();
  window.addEventListener('resize', doScale);
}

/* ============================================================
   2. 数字递增动画
   ============================================================ */
function animateNumber(el, target, duration = 1400, suffix = '') {
  const start = 0;
  const startTime = performance.now();
  const isFloat = String(target).includes('.');
  const decimals = isFloat ? (String(target).split('.')[1] || '').length : 0;

  function tick(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // easeOutExpo
    const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = start + (target - start) * ease;

    if (el._unitEl) {
      el.childNodes[0].textContent = isFloat
        ? current.toFixed(decimals)
        : Math.round(current).toLocaleString();
    } else {
      el.textContent = (isFloat
        ? current.toFixed(decimals)
        : Math.round(current).toLocaleString()) + suffix;
    }

    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

function initNumberAnimations() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const unitEl = el.querySelector('.unit');
    if (unitEl) el._unitEl = unitEl;
    setTimeout(() => animateNumber(el, target, 1400, suffix), 300);
  });
}

/* ============================================================
   3. 进度条动画
   ============================================================ */
function initProgressBars() {
  document.querySelectorAll('.progress-fill[data-width]').forEach(el => {
    const target = el.getAttribute('data-width');
    setTimeout(() => {
      el.style.width = target + '%';
    }, 400);
  });
}

/* ============================================================
   4. 柱状图动画
   ============================================================ */
function initBarCharts() {
  document.querySelectorAll('.bar-fill[data-height]').forEach(el => {
    const target = el.getAttribute('data-height');
    setTimeout(() => {
      el.style.height = target + '%';
    }, 500);
  });
  document.querySelectorAll('.h-bar-fill[data-width]').forEach(el => {
    const target = el.getAttribute('data-width');
    setTimeout(() => {
      el.style.width = target + '%';
    }, 500);
  });
}

/* ============================================================
   5. SVG 环形图（Donut Chart）生成
   ============================================================ */
function buildDonutChart(containerId, segments, options = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const size = options.size || 100;
  const strokeWidth = options.strokeWidth || 12;
  const r = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;

  const colors = options.colors || [
    '#1667B8', '#2A8CCF', '#35D39A', '#F6C356', '#9B7FE8', '#D94A3A'
  ];

  let totalVal = segments.reduce((s, seg) => s + seg.value, 0);
  let cumulativePercent = 0;
  let pathsHTML = '';

  segments.forEach((seg, i) => {
    const pct = seg.value / totalVal;
    const dashArray = circumference * pct;
    const dashOffset = circumference * (1 - cumulativePercent) - circumference;
    const offset = circumference - cumulativePercent * circumference;
    const color = seg.color || colors[i % colors.length];

    pathsHTML += `<circle
      cx="${cx}" cy="${cy}" r="${r}"
      fill="none"
      stroke="${color}"
      stroke-width="${strokeWidth}"
      stroke-dasharray="${dashArray} ${circumference - dashArray}"
      stroke-dashoffset="${offset}"
      stroke-linecap="butt"
      style="transition: stroke-dashoffset 1.2s ease, stroke-dasharray 1.2s ease;"
      class="donut-seg"
      data-target-array="${dashArray} ${circumference - dashArray}"
      data-target-offset="${offset}"
    />`;

    cumulativePercent += pct;
  });

  const centerText = options.centerText || '';
  const centerSub = options.centerSub || '';

  container.innerHTML = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="donut-svg" style="transform:rotate(-90deg)">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none"
        stroke="rgba(122,183,232,0.08)" stroke-width="${strokeWidth}"/>
      ${pathsHTML}
    </svg>
    ${centerText ? `<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;">
      <div style="font-size:${options.centerFontSize || 16}px;font-weight:700;color:#E8F3FF;font-variant-numeric:tabular-nums;">${centerText}</div>
      ${centerSub ? `<div style="font-size:10px;color:#7F9CBF;margin-top:2px;">${centerSub}</div>` : ''}
    </div>` : ''}
  `;
  container.style.position = 'relative';
  container.style.display = 'inline-flex';
  container.style.alignItems = 'center';
  container.style.justifyContent = 'center';

  // 动画：初始 offset = circumference，延迟后设置目标值
  setTimeout(() => {
    container.querySelectorAll('.donut-seg').forEach(seg => {
      seg.style.strokeDashoffset = seg.getAttribute('data-target-offset');
      seg.style.strokeDasharray = seg.getAttribute('data-target-array');
    });
  }, 300);
}

/* ============================================================
   6. 淡入动画（分批入场）
   ============================================================ */
function initFadeIn() {
  const items = document.querySelectorAll('.fade-in');
  items.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 100 + i * 80);
  });
}

/* ============================================================
   7. 时间显示
   ============================================================ */
function initClock() {
  const el = document.getElementById('header-time');
  if (!el) return;

  function update() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth()+1).padStart(2,'0')}.${String(now.getDate()).padStart(2,'0')}`;
    const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    el.textContent = `${dateStr}  ${timeStr}`;
  }
  update();
  setInterval(update, 1000);
}

/* ============================================================
   8. 演示控制台
   ============================================================ */
const PAGES = [
  { file: 'index.html',    name: '总览页', key: '1' },
  { file: 'faculty.html',  name: '师资队伍', key: '2' },
  { file: 'party.html',    name: '党建专题', key: '3' },
  { file: 'teaching.html', name: '教学专题', key: '4' },
  { file: 'research.html', name: '科研专题', key: '5' },
  { file: 'lab.html',      name: '实验管理', key: '6' },
];

let autoLectureTimer = null;
let isAutoLecture = false;
let lectureStep = 0;

function getCurrentPageIndex() {
  const cur = location.pathname.split('/').pop() || 'index.html';
  return PAGES.findIndex(p => p.file === cur || (cur === '' && p.file === 'index.html'));
}

function goToPage(file) {
  window.location.href = file;
}

function goNext() {
  const idx = getCurrentPageIndex();
  const next = (idx + 1) % PAGES.length;
  goToPage(PAGES[next].file);
}

function goPrev() {
  const idx = getCurrentPageIndex();
  const prev = (idx - 1 + PAGES.length) % PAGES.length;
  goToPage(PAGES[prev].file);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

/* --- 自动讲解模式 --- */
function getLectureModules() {
  return Array.from(document.querySelectorAll('.card, .kpi-card, .topic-card'));
}

function startAutoLecture() {
  isAutoLecture = true;
  lectureStep = 0;
  const modules = getLectureModules();
  updateLectureBtnState();

  function highlightNext() {
    modules.forEach(m => m.classList.remove('highlight-module'));
    if (lectureStep >= modules.length) {
      stopAutoLecture();
      return;
    }
    const target = modules[lectureStep];
    target.classList.add('highlight-module');
    target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    lectureStep++;
    autoLectureTimer = setTimeout(highlightNext, 2200);
  }

  highlightNext();
}

function stopAutoLecture() {
  isAutoLecture = false;
  clearTimeout(autoLectureTimer);
  document.querySelectorAll('.highlight-module').forEach(m => m.classList.remove('highlight-module'));
  updateLectureBtnState();
}

function toggleAutoLecture() {
  if (isAutoLecture) stopAutoLecture();
  else startAutoLecture();
}

function updateLectureBtnState() {
  const btn = document.getElementById('btn-auto-lecture');
  if (!btn) return;
  if (isAutoLecture) {
    btn.classList.add('active');
    btn.textContent = '停止讲解';
  } else {
    btn.classList.remove('active');
    btn.textContent = '自动讲解';
  }
}

/* --- 控制台 DOM 初始化 --- */
function initDemoConsole() {
  const curIdx = getCurrentPageIndex();

  const navBtns = PAGES.map((p, i) => `
    <a href="${p.file}" class="panel-nav-btn ${i === curIdx ? 'current' : ''}">${p.name}</a>
  `).join('');

  const html = `
    <div id="demo-console">
      <div id="demo-panel">
        <div class="panel-title">演示控制台 [H]</div>
        <div class="panel-btn-row">
          <button class="panel-btn" id="btn-prev" title="上一页 [←]">◀ 上一页</button>
          <button class="panel-btn" id="btn-next" title="下一页 [→]">下一页 ▶</button>
        </div>
        <div class="panel-btn-row">
          <button class="panel-btn" id="btn-auto-lecture" title="自动讲解 [A]">自动讲解</button>
          <button class="panel-btn" id="btn-fullscreen" title="全屏 [F]">全屏</button>
        </div>
        <div class="panel-section-label">快捷跳转</div>
        <div class="panel-nav-grid">${navBtns}</div>
        <div class="panel-section-label" style="margin-top:4px;color:rgba(127,156,191,0.5);">1-6切页 · A讲解 · F全屏 · H控台</div>
      </div>
      <button id="demo-toggle-btn" title="演示控制台 [H]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
        </svg>
      </button>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', html);

  document.getElementById('demo-toggle-btn').addEventListener('click', () => {
    document.getElementById('demo-panel').classList.toggle('open');
  });

  document.getElementById('btn-prev').addEventListener('click', goPrev);
  document.getElementById('btn-next').addEventListener('click', goNext);
  document.getElementById('btn-auto-lecture').addEventListener('click', toggleAutoLecture);
  document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);
}

/* ============================================================
   9. 键盘快捷键
   ============================================================ */
function initKeyboard() {
  document.addEventListener('keydown', e => {
    // 数字键 1-6 切换页面
    if (e.key >= '1' && e.key <= '6') {
      const idx = parseInt(e.key) - 1;
      if (PAGES[idx]) goToPage(PAGES[idx].file);
      return;
    }
    switch (e.key) {
      case 'ArrowRight': goNext(); break;
      case 'ArrowLeft':  goPrev(); break;
      case 'a': case 'A': toggleAutoLecture(); break;
      case 'f': case 'F': toggleFullscreen(); break;
      case 'h': case 'H':
        const panel = document.getElementById('demo-panel');
        if (panel) panel.classList.toggle('open');
        break;
    }
  });
}

/* ============================================================
   10. 初始化入口
   ============================================================ */
function initPage() {
  initScale();
  initClock();
  initFadeIn();
  initNumberAnimations();
  initProgressBars();
  initBarCharts();
  initDemoConsole();
  initKeyboard();

  // 页面特有初始化（由各页面调用 window.pageInit）
  if (typeof window.pageInit === 'function') {
    window.pageInit();
  }
}

document.addEventListener('DOMContentLoaded', initPage);
