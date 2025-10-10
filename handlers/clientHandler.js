const { client, git } = require('../config/config');
const { banaBildir } = require('../utils/helpers');
const { handleMessage } = require('./messageHandler');

function setupClientEvents() {
    client.on('ready', () => {
        console.log(`Logged in as ${client.user.tag}!`);
        console.log(`Hedef Kanal ID: ${process.env.CHANNEL_ID}`);
        console.log(`Bot ID: ${client.user.id}`);
    });

    client.on('messageCreate', async (message) => {
        await handleMessage(message); 
        setupLoopSystem(message);
    });

    client.on('error', async (error) => {
        console.error('[BOT] Hata:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Restart ediliyor...');
            process.exit(1);
        }
    });

    client.on('shardError', async (error) => {
        console.error('[BOT] Shard hatası:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Restart ediliyor...');
            process.exit(1);
        }
    });
}

async function LoginToken(token) {
    try {
        await client.login(token);
    } catch (error) {
        console.error('[BOT] Login sırasında hata oluştu:', error);
        const retryLogin = async () => {
            try {
                console.log('[BOT] GitHub’dan güncelleniyor...');
                await git.fetch();
                await git.checkout(['origin/main', '--', '.env']);
                delete require.cache[require.resolve('dotenv')];
                require('dotenv').config();
                console.log('[BOT] Yeni token bulundu, restart edilicek...');
                process.exit(1);
            } catch (err) {
                console.error('[BOT] Pull sırasında hata:', err);
                setTimeout(retryLogin, 30000);
            }
        };
        retryLogin();
    }
}

module.exports = {
    setupClientEvents,
    LoginToken
};
