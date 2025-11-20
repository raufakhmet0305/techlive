/* script.js
   Живое поведение сайта: темы по времени, настроение, бургер, сохранение настроек.
*/

(function () {
  // Элементы из HTML
  const body = document.body;
  const timeModeBtn = document.getElementById('timeModeBtn');
  const moodSelect = document.getElementById('moodSelect');
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu = document.getElementById('navMenu');

  const timeImage = document.getElementById('timeImage');
  const timeTitle = document.getElementById('timeTitle');
  const timeDesc = document.getElementById('timeDesc');

  // Поддерживаемые темы и подписи
  const THEMES = ['morning', 'day', 'evening', 'night'];
  const THEME_LABEL = {
    morning: 'Утро',
    day: 'День',
    evening: 'Вечер',
    night: 'Ночь'
  };

  // Ресурсы для блока рекомендаций (названия файлов примеры — адаптируй их)
  const TIME_ASSETS = {
    morning: {
      img: 'img/morning-tech.jpg',
      title: 'Утренние гаджеты для продуктивного старта',
      desc: 'Начните день правильно — умные часы, наушники и аксессуары для продуктивности.'
    },
    day: {
      img: 'img/day-tech.jpg',
      title: 'Техника для активного дня',
      desc: 'Мощные ноутбуки и смарт-устройства, которые справятся с любыми задачами.'
    },
    evening: {
      img: 'img/evening-tech.jpg',
      title: 'Вечерние аксессуары и развлечения',
      desc: 'Комфортный звук, кино и освещение — идеальные гаджеты для отдыха.'
    },
    night: {
      img: 'img/night-tech.jpg',
      title: 'Ночные неоновые новинки',
      desc: 'Неоновый стиль и устройства для ночных сессий — стиль и функциональность.'
    }
  };

  // Состояние
  let manualThemeIndex = 0; // при ручном режиме — индекс выбранной темы
  // Режим управления темой: 'auto' или 'manual'
  const STORAGE_KEYS = {
    themeMode: 'techlive_theme_mode',
    manualTheme: 'techlive_manual_theme',
    mood: 'techlive_mood'
  };

  // -----------------------
  // Утилиты
  // -----------------------
  function getCurrentThemeByHour(date = new Date()) {
    const h = date.getHours();
    if (h >= 6 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'day';
    if (h >= 18 && h < 23) return 'evening';
    return 'night';
  }

  function applyTheme(theme) {
    if (!THEMES.includes(theme)) return;
    body.dataset.theme = theme;
    updateTimeShowcase(theme);
    // обновить кнопку (если в ручном режиме мы хотим отображать текущую тему)
    if (getThemeMode() === 'manual') {
      timeModeBtn.textContent = `Режим: Ручной (${THEME_LABEL[theme]})`;
    } else {
      timeModeBtn.textContent = `Режим: Авто (${THEME_LABEL[theme]})`;
    }
  }

  function updateTimeShowcase(theme) {
    const asset = TIME_ASSETS[theme];
    if (!asset) return;
    // аккуратно заменяем src + подписи
    if (timeImage) {
      // небольшая анимация затухания
      timeImage.style.opacity = 0;
      setTimeout(() => {
        timeImage.src = asset.img;
        timeImage.alt = asset.title;
        timeImage.style.opacity = 1;
      }, 220);
    }
    if (timeTitle) timeTitle.textContent = asset.title;
    if (timeDesc) timeDesc.textContent = asset.desc;
  }

  function getThemeMode() {
    return localStorage.getItem(STORAGE_KEYS.themeMode) || 'auto';
  }

  function setThemeMode(mode) {
    localStorage.setItem(STORAGE_KEYS.themeMode, mode);
  }

  function saveManualTheme(theme) {
    localStorage.setItem(STORAGE_KEYS.manualTheme, theme);
  }

  function loadManualTheme() {
    return localStorage.getItem(STORAGE_KEYS.manualTheme) || THEMES[0];
  }

  function saveMood(mood) {
    localStorage.setItem(STORAGE_KEYS.mood, mood);
  }

  function loadMood() {
    return localStorage.getItem(STORAGE_KEYS.mood) || 'calm';
  }

  // -----------------------
  // Инициализация
  // -----------------------
  function initTheme() {
    const mode = getThemeMode();
    if (mode === 'auto') {
      body.dataset.theme = 'auto'; // маркер авто
      const theme = getCurrentThemeByHour();
      applyTheme(theme);
    } else {
      // ручной
      let manual = loadManualTheme();
      if (!THEMES.includes(manual)) manual = THEMES[0];
      manualThemeIndex = THEMES.indexOf(manual);
      applyTheme(manual);
      timeModeBtn.textContent = `Режим: Ручной (${THEME_LABEL[manual]})`;
    }
  }

  function initMood() {
    const mood = loadMood();
    body.dataset.mood = mood;
    if (moodSelect) {
      moodSelect.value = mood;
    }
  }

  function initBurger() {
    if (!burgerBtn || !navMenu) return;

    // клик по бургеру
    burgerBtn.addEventListener('click', () => {
      burgerBtn.classList.toggle('active');
      navMenu.classList.toggle('active');
      // aria
      const expanded = burgerBtn.classList.contains('active');
      burgerBtn.setAttribute('aria-expanded', expanded);
      navMenu.setAttribute('aria-hidden', !expanded);
    });

    // Закрывать меню при клике на ссылку (полезно на мобилке)
    const links = navMenu.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 650) {
          burgerBtn.classList.remove('active');
          navMenu.classList.remove('active');
        }
      });
    });

    // Доступность: закрыть ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        burgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
  }

  // -----------------------
  // Обработчики UI
  // -----------------------
  function pickNextManualTheme() {
    manualThemeIndex = (manualThemeIndex + 1) % THEMES.length;
    const theme = THEMES[manualThemeIndex];
    saveManualTheme(theme);
    applyTheme(theme);
  }

  function setupControls() {
    // timeModeBtn: переключение авто/ручной или цикличное переключение
    if (timeModeBtn) {
      timeModeBtn.addEventListener('click', () => {
        const mode = getThemeMode();
        if (mode === 'auto') {
          // переключаем в ручной: берем последний выбранный или вычисляем текущее
          let manual = loadManualTheme();
          if (!THEMES.includes(manual)) {
            manual = getCurrentThemeByHour();
          }
          manualThemeIndex = THEMES.indexOf(manual);
          setThemeMode('manual');
          applyTheme(manual);
          timeModeBtn.textContent = `Режим: Ручной (${THEME_LABEL[manual]})`;
        } else {
          // если уже в ручном — при клике будем циклически менять тему (и оставаться в ручном)
          // но если хотим снова авто — сделаем по долгому нажатию? Для простоты: один клик — следующий
          // Если нажать и удерживать Shift — вернём в Авто
          if (window.event && window.event.shiftKey) {
            setThemeMode('auto');
            initTheme(); // пересчитать по времени
            return;
          }
          // Если пользователь не в авто — циклим тему
          pickNextManualTheme();
        }
      });

      // Подсказка: длинное нажатие Shift+клик возвращает в авто (см. выше)
      timeModeBtn.title = 'Клик — включить/переключить ручной режим. Shift+Click — вернуть Авто';
    }

    // Альтернативное поведение: двойной клик по кнопке возвращает в авто
    if (timeModeBtn) {
      timeModeBtn.addEventListener('dblclick', () => {
        setThemeMode('auto');
        initTheme();
      });
    }

    // mood select
    if (moodSelect) {
      moodSelect.addEventListener('change', (e) => {
        const mood = e.target.value;
        body.dataset.mood = mood;
        saveMood(mood);
      });
    }
  }

  // периодическая проверка для авто-режима (чтобы тема менялась при переходе времени суток)
  function startAutoWatcher() {
    // проверяем каждую минуту, достаточно редко, но достаточно для смены тем
    setInterval(() => {
      if (getThemeMode() === 'auto') {
        const theme = getCurrentThemeByHour();
        if (body.dataset.theme !== theme) {
          applyTheme(theme);
        }
      }
    }, 60 * 1000);
  }

  // -----------------------
  // Запуск
  // -----------------------
  function init() {
    // Если в body заранее указан data-theme="auto" (как в HTML), то используем авто
    if (!localStorage.getItem(STORAGE_KEYS.themeMode)) {
      // если в html указан auto — устанавливаем mode='auto'
      const htmlMode = body.dataset.theme === 'auto' ? 'auto' : localStorage.getItem(STORAGE_KEYS.themeMode);
      localStorage.setItem(STORAGE_KEYS.themeMode, htmlMode || 'auto');
    }

    initMood();
    initTheme();
    initBurger();
    setupControls();
    startAutoWatcher();

    // Событие: изменение размера — можно подстроить поведение навигации
    window.addEventListener('resize', () => {
      if (window.innerWidth > 650) {
        // если на большом экране — убрать mobile menu state
        burgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
        navMenu.removeAttribute('aria-hidden');
      }
    });

    // Доступность: таб-индекс на бургер
    if (burgerBtn) burgerBtn.setAttribute('tabindex', '0');

    // Начальный визуальный апдейт (если localStorage хранил ручную тему)
    const initialManual = loadManualTheme();
    if (initialManual && THEMES.includes(initialManual) && getThemeMode() === 'manual') {
      applyTheme(initialManual);
    }
  }

  // Запускаем
  document.addEventListener('DOMContentLoaded', init);
})();




const burger = document.querySelector(".burger");
const navLinks = document.querySelector(".nav-links");

burger.addEventListener("click", ()=>{
  navLinks.classList.toggle("active");
});
// Сохраняем основные элементы
const body = document.body;
const timeButtons = document.querySelectorAll(".time-btn");
const moodButtons = document.querySelectorAll(".mood-btn");
const surpriseBtn = document.getElementById("surpriseBtn");
const yearSpan = document.getElementById("year");
const modals = document.querySelectorAll(".modal");

// =============================
//  УСТАНОВКА ГОДА В ФУТЕРЕ
// =============================
yearSpan.textContent = new Date().getFullYear();

// =============================
//  ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =============================

// Получаем время суток в виде строки
function getCurrentTimePeriod() {
  const hours = new Date().getHours();
  if (hours >= 5 && hours < 12) return "morning";
  if (hours >= 12 && hours < 18) return "day";
  if (hours >= 18 && hours < 22) return "evening";
  return "night";
}

// Применяем время суток к body
function setTimePeriod(period, manual = false) {
  body.setAttribute("data-time", period);

  // Обновляем aria-pressed на кнопках
  timeButtons.forEach((btn) => {
    const active = btn.dataset.time === period;
    btn.setAttribute("aria-pressed", active);
  });

  // Меняем изображение героя, если оно есть
  const heroImage = document.querySelector(".scene-image");
  if (heroImage) {
    const newSrc = heroImage.dataset[`src${capitalize(period)}`];
    if (newSrc) heroImage.src = newSrc;
  }

  // Если включён "авто", каждые 5 минут обновляем
  if (period === "auto" && !manual) {
    setTimeout(() => setTimePeriod(getCurrentTimePeriod()), 300000);
  }
}

// Применяем настроение
function setMood(mood) {
  body.setAttribute("data-mood", mood);

  moodButtons.forEach((btn) => {
    const active = btn.dataset.mood === mood;
    btn.setAttribute("aria-pressed", active);
    btn.setAttribute("aria-checked", active);
  });
}

// Вспомогательная функция для заглавной буквы
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// =============================
//  ОБРАБОТЧИКИ КНОПОК
// =============================

// Переключатели времени суток
timeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const time = btn.dataset.time;
    if (time === "auto") {
      setTimePeriod(getCurrentTimePeriod());
    } else {
      setTimePeriod(time, true);
    }
  });
});

// Переключатели настроения
moodButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mood = btn.dataset.mood;
    setMood(mood);
  });
});


