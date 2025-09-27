// ---------------------------Ana Başlatma Dosyası---------------------------
const { setupClientEvents, LoginToken } = require('./handlers/clientHandler');
const { DISCORD_TOKEN } = require('./config/config');

// Client eventlerini ayarla
setupClientEvents();

// Bot'u başlat
LoginToken(DISCORD_TOKEN);
