const { spawn } = require('child_process');
const fs = require('fs');


let bot;

function startBot() {
    bot = spawn('node', ['index.js'], { stdio: 'inherit' });
    console.log("[BOT] Başlatıldı.");

    bot.on('exit', (code, signal) => {
        console.log(`[BOT] Kapanış kodu: ${code}, sinyal: ${signal}`);
        console.log("[BOT] Bot kapandı, tekrar başlatılıyor...");
        startBot();
    });

    bot.on('error', (err) => {
        console.error("[BOT] Hata oluştu:", err);
    });
}

function stopBot() {
    if (bot) {
        bot.kill();
        console.log("[BOT] Durduruldu.");
    }
}

startBot();


setInterval(() => {
    if (fs.existsSync('stop.flag')) {
        console.log("[KONTROL] stop.flag bulundu, bot durduruluyor.");
        stopBot();
        fs.unlinkSync('stop.flag');
    }

    if (fs.existsSync('update.flag')) {
        console.log("[KONTROL] update.flag bulundu, güncelleniyor...");
        stopBot();

        const gitPull = spawn('git', ['pull', 'origin', 'main'], {
            stdio: 'inherit',
            env: {
                ...process.env,
                GIT_ASKPASS: 'echo',
                GIT_TERMINAL_PROMPT: '0'
            }
        });

        gitPull.on('close', (code) => {
            console.log(`[GÜNCELLEME] Git pull bitti (kod ${code}), bot tekrar başlatılıyor.`);
            fs.unlinkSync('update.flag');
            startBot();
        });
    }
}, 5000);
