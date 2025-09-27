const { client, ME, MIN_DELAY, globalState } = require('../config/config');

// Token error handling
async function banaBildir(msg) {
    try {
        const user = await client.users.fetch(ME);
        await user.send(msg);
    } catch (err) {
        console.error(err);
    }
}

// Typing animation
function yazmayaBasla(messageRaw) {
    if (globalState.dusunuyor || messageRaw.author.id === client.user.id) return;
    globalState.dusunuyor = true;
    globalState.yaziyorKanal = messageRaw.channel;
    globalState.yazmaBaslangic = Date.now();
    globalState.yaziyorKanal.sendTyping();
    globalState.yazmaInterval = setInterval(() => {
        if (globalState.dusunuyor && globalState.yaziyorKanal) {
            globalState.yaziyorKanal.sendTyping();
        }
    }, 3000);
}

function yazmayiDurdur() {
    globalState.dusunuyor = false;
    globalState.yaziyorKanal = null;
    globalState.yazmaBaslangic = null;
    
    clearInterval(globalState.yazmaInterval);
    globalState.yazmaInterval = null;
}

// Delaysystem
async function bekle() {
    if (Date.now() - globalState.sonIstek < MIN_DELAY) {
        if (!globalState.bekliyor) {
            globalState.bekliyor = true;
            return true;
        }
        return true;
    }
    globalState.bekliyor = false;
    globalState.sonIstek = Date.now() - globalState.sonIstek < MIN_DELAY;
    return false;
}

module.exports = {
    banaBildir,
    yazmayaBasla,
    yazmayiDurdur,
    bekle
};
