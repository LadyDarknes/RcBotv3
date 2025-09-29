// ---------------------------Ana Başlatma Dosyası---------------------------
const { loginRem, LoginToken } = require('./handlers/clientHandler');
const { DISCORD_TOKEN } = require('./config/config');

// Client eventlerini ayarla
loginRem();

// Bot'u başlat
LoginToken(DISCORD_TOKEN);
