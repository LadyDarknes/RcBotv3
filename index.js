// ---------------------------Ana Başlatma Dosyası---------------------------
const { setupClientEvents, LoginToken } = require('./handlers/clientHandler');
const { initializeCache } = require('./data/cache');
const { DISCORD_TOKEN } = require('./config/config');
require('./data/backup');
// Client eventlerini ayarla
setupClientEvents();

//CacheS7s
initializeCache();

// Bot'u başlat
LoginToken(DISCORD_TOKEN);
