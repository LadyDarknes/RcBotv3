const { client, DISCORD_TOKEN, git, simpleGit } = require('../config/config');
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
    });

    // Error handling
    client.on('error', async (error) => {
        console.error('token gg kardeş:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Lütfen kontrol edin ve düzeltin.');
            await LoginToken(DISCORD_TOKEN);
        }
    });

    client.on('shardError', async (error) => {
        console.error('Shard hatası oluştu:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Lütfen kontrol edin ve düzeltin.');
            await LoginToken(DISCORD_TOKEN);
        }
    });
}

// Token login fonksiyonu
async function LoginToken(token) {
    try {
        await client.login(token);
    } catch (error) {
        try {
            await git.reset(simpleGit.ResetMode.HARD);
            await git.pull('origin', 'main');
            delete require.cache[require.resolve('./.env')];
            require('./.env').config();
            const { DISCORD_TOKEN: newToken } = process.env;
            await LoginToken(newToken);
        } catch (err) {
            console.error('Güncelleme sırasında hata oluştu:', err);
            console.error('Bot tokeni patlamış');
        }
    }
}


module.exports = {
    setupClientEvents,
    LoginToken
};
