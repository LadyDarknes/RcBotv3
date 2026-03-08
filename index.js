// ---------------------------Ana Başlatma Dosyası---------------------------
require('./data/backup');
const { setupClientEvents, LoginToken } = require('./handlers/clientHandler');
const { initializeCache } = require('./data/cache');
const { DISCORD_TOKEN } = require('./config/config');

// Client eventlerini ayarla
setupClientEvents();

//CacheS7s
initializeCache();

// Bot'u başlat
LoginToken(DISCORD_TOKEN);
