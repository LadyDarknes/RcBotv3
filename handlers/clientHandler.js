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
    });

    client.on('error', async (error) => {
        console.error('token gg kardeş:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Lütfen kontrol edin ve düzeltin.');
            await LoginToken(process.env.DISCORD_TOKEN);
        }
    });

    client.on('shardError', async (error) => {
        console.error('Shard hatası oluştu:', error);
        if (error.message.includes('Invalid token')) {
            await banaBildir('Discord bot tokeni geçersiz. Lütfen kontrol edin ve düzeltin.');
            await LoginToken(process.env.DISCORD_TOKEN);
        }
    });
}

async function LoginToken(token) {
    try {
        await client.login(token);
    } catch (error) {
        console.error('Login sırasında hata oluştu:', error);

        const retryLogin = async () => {
            try {
                await git.reset('hard');
                await git.pull('origin', 'main');
                delete require.cache[require.resolve('dotenv')];
                require('dotenv').config();
                const newToken = process.env.DISCORD_TOKEN;
                console.log(newToken);
                console.log('Tekrar giriş deneniyor...');
                await client.destroy();
                setupClientEvents();
                await client.login(newToken);
                console.log('Başarıyla tekrar giriş yapıldı!!!');
            } catch (err) {
                console.error('Ananın amı ama pull hata attı şimdide:', err);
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
