// ===== RASMLARNI BASE64 SIFATIDA YUKLASH =====
// Rasmlar HTML sahifasi bilan bir papkada bo'lishi kerak
const IMAGES = {
    qaychi: "qaychi.png",
    qogoz:  "qogoz.png",
    tosh:   "tosh.png"
};

// ===== O'YIN HOLATI =====
let scores = {
    player: 0,
    bot:    0,
    draw:   0
};
let isPlaying = false; // animatsiya vaqtida bosishni bloklash uchun

// ===== DOM ELEMENTLARI =====
const playerScoreEl  = document.getElementById("playerScore");
const botScoreEl     = document.getElementById("botScore");
const drawScoreEl    = document.getElementById("drawScore");
const resultEl       = document.getElementById("result");
const resultTextEl   = document.getElementById("resultText");
const playerImgEl    = document.getElementById("playerImg");
const botImgEl       = document.getElementById("botImg");
const shakeAreaEl    = document.getElementById("shakeArea");
const shakeHandEl    = document.getElementById("shakeHand");
const countdownEl    = document.getElementById("countdown");
const restartBtn     = document.getElementById("restartBtn");
const themeToggleBtn = document.getElementById("themeToggle");
const choiceButtons  = document.querySelectorAll(".btn-choice");

// ===== RASMLARNI TUGMALARGA O'RNATISH =====
document.getElementById("qaychiBtnImg").src = IMAGES.qaychi;
document.getElementById("qogozBtnImg").src  = IMAGES.qogoz;
document.getElementById("toshBtnImg").src   = IMAGES.tosh;

// ===== KUN/TUN REJIMI =====
themeToggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    themeToggleBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// ===== TUGMALAR BLOKLASH =====
function setButtonsDisabled(disabled) {
    choiceButtons.forEach(btn => {
        btn.disabled = disabled;
    });
}

// ===== NATIJANI ANIQLASH =====
// Qaytaradi: "player" | "bot" | "draw"
function getWinner(player, bot) {
    if (player === bot) return "draw";

    const winsAgainst = {
        qaychi: "qogoz",   // qaychi qog'ozni kesadi
        qogoz:  "tosh",    // qog'oz toshni o'raydi
        tosh:   "qaychi"   // tosh qaychini sindiradi
    };

    if (winsAgainst[player] === bot) return "player";
    return "bot";
}

// ===== NATIJA MATNINI OLISH =====
function getResultMessage(winner) {
    if (winner === "player") return "🎉 Siz yutdingiz!";
    if (winner === "bot")    return "😢 Bot yutdi!";
    return "🤝 Durrang!";
}

// ===== NATIJA CLASSINI O'RNATISH =====
function setResultClass(winner) {
    resultEl.classList.remove("win", "lose", "draw");
    if (winner === "player") resultEl.classList.add("win");
    else if (winner === "bot") resultEl.classList.add("lose");
    else resultEl.classList.add("draw");
}

// ===== RASMLARNI KO'RSATISH =====
function showImages(playerChoice, botChoice) {
    playerImgEl.src = IMAGES[playerChoice];
    botImgEl.src    = IMAGES[botChoice];

    // Avval yashirin holat
    playerImgEl.classList.remove("visible");
    botImgEl.classList.remove("visible");

    // Keyin animatsiya bilan paydo bo'ladi
    setTimeout(() => {
        playerImgEl.classList.add("visible");
        botImgEl.classList.add("visible");
    }, 50);
}

// ===== ANIMATSIYA: QO'L SILKITISH =====
// 3 soniya silkitib, keyin natijani ko'rsatadi
function runShakeAnimation(playerChoice, callback) {
    const emojis = ["✊", "✋", "✌️"];
    let counter = 3;

    isPlaying = true;
    setButtonsDisabled(true);

    // Tanlangan hammorni ko'rsatish uchun qo'l raqamini aniqlash
    const playerEmoji = {
        qaychi: "✌️",
        qogoz:  "✋",
        tosh:   "✊"
    };

    // Shakl maydonini ochish
    shakeAreaEl.classList.add("active");
    countdownEl.textContent = counter;

    // 1 sekundlik interval bilan 3 - 2 - 1 sanash
    const countInterval = setInterval(() => {
        counter--;
        if (counter > 0) {
            countdownEl.textContent = counter;
            // Qo'l emojiini aylantirish
            shakeHandEl.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        } else {
            // Sanash tugadi
            clearInterval(countInterval);
            shakeHandEl.textContent = playerEmoji[playerChoice]; // oxirida o'yinchi tanlagan ko'rsatiladi
            countdownEl.textContent = "🎯";

            // 0.6 soniyadan keyin natijani ko'rsatish
            setTimeout(() => {
                shakeAreaEl.classList.remove("active");
                isPlaying = false;
                setButtonsDisabled(false);
                callback();
            }, 600);
        }
    }, 1000);
}

// ===== ASOSIY O'YIN LOGIKASI =====
function playGame(playerChoice) {
    if (isPlaying) return; // Animatsiya paytida ikkinchi marta bosilmasin

    // Bot tasodifiy tanlaydi
    const choices = ["qaychi", "qogoz", "tosh"];
    const botChoice = choices[Math.floor(Math.random() * 3)];

    // Avvalgi natijani tozalash
    resultEl.classList.remove("win", "lose", "draw");
    playerImgEl.classList.remove("visible");
    botImgEl.classList.remove("visible");
    resultTextEl.textContent = "Kutilmoqda...";

    // Animatsiyani ishga tushirish, keyin natijani ko'rsatish
    runShakeAnimation(playerChoice, () => {
        const winner = getWinner(playerChoice, botChoice);

        // Scoreni yangilash
        if (winner === "player") scores.player++;
        else if (winner === "bot") scores.bot++;
        else scores.draw++;

        // UI yangilash
        playerScoreEl.textContent = scores.player;
        botScoreEl.textContent    = scores.bot;
        drawScoreEl.textContent   = scores.draw;

        resultTextEl.textContent = getResultMessage(winner);
        setResultClass(winner);
        showImages(playerChoice, botChoice);
    });
}

// ===== TUGMALAR EVENTLARI =====
choiceButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const choice = btn.getAttribute("data-choice");
        playGame(choice);
    });
});

// ===== QAYTA BOSHLASH =====
restartBtn.addEventListener("click", () => {
    // Scoreni nollash
    scores = { player: 0, bot: 0, draw: 0 };
    playerScoreEl.textContent = 0;
    botScoreEl.textContent    = 0;
    drawScoreEl.textContent   = 0;

    // Natijani tozalash
    resultTextEl.textContent = "Tanlang!";
    resultEl.classList.remove("win", "lose", "draw");

    // Rasmlarni yashirish
    playerImgEl.classList.remove("visible");
    botImgEl.classList.remove("visible");

    // Animatsiyani to'xtatish
    shakeAreaEl.classList.remove("active");
    isPlaying = false;
    setButtonsDisabled(false);
});