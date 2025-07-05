const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

let bot;

function startBot() {
    bot = spawn('node', ['index.js'], { stdio: 'inherit' });
    console.log("Başlatılıyor: Bot çalıştırılıyor...");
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
        console.log("bot durduruluyor...");
        stopBot();
        fs.unlinkSync('stop.flag');
    }

    if (fs.existsSync('update.flag')) {
        console.log("oto update");
        stopBot();

        const gitPull = spawn('git', ['pull'], { stdio: 'inherit' });
        gitPull.on('close', () => {
            console.log("Güncelleme tamamlandı, bot yeniden başlatılıyor...");
            fs.unlinkSync('update.flag');
            startBot();
        });
    }
}, 5000);
