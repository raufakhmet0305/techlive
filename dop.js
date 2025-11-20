let manualMode = false;

// --- Авто-фон по времени суток ---
function applyTimeTheme() {
    if (manualMode) return;

    const hour = new Date().getHours();
    const body = document.body;

    body.classList.remove("morning", "day", "night");

    if (hour >= 5 && hour < 11) body.classList.add("morning");
    else if (hour >= 11 && hour < 18) body.classList.add("day");
    else body.classList.add("night");
}

// --- Ручная смена настроения ---
const moodSelect = document.getElementById("moodSelect");
moodSelect.addEventListener("change", () => {
    const mood = moodSelect.value;
    const body = document.body;

    body.classList.remove("calm","energy","mystic");
    body.classList.add(mood);
});

// --- Кнопки времени суток ---
function setManualTheme(theme) {
    manualMode = true;
    const body = document.body;
    body.classList.remove("morning", "day", "night");
    body.classList.add(theme);
}

// --- Кнопка авто ---
function enableAutoTheme() {
    manualMode = false;
    applyTimeTheme();
}

// --- Запуск при загрузке ---
document.addEventListener("DOMContentLoaded", applyTimeTheme);
setInterval(applyTimeTheme, 300000); // обновление каждые 5 минут
