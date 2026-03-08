// ---------------------------Kütüphaneler---------------------------
require('dotenv').config();
const { Client } = require('discord.js-selfbot-v13');
const simpleGit = require('simple-git');
const git = simpleGit();
const { GoogleGenAI } = require('@google/genai');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("@ffmpeg-installer/ffmpeg").path;
ffmpeg.setFfmpegPath(ffmpegPath);

// ---------------------------Konfigürasyon---------------------------
const client = new Client();
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const ME = process.env.ME;
const API_KEYS = [ 
    process.env.GEMINI_API_KEY_1, 
    process.env.GEMINI_API_KEY_2, 
    process.env.GEMINI_API_KEY_3
];
const HEDEF_KANAL_ID = process.env.CHANNEL_ID;
const MAX_KELIME = 70;
const MAX_GECMIS_MESAJ = 220;
const sohbetGecmisi = new Map();

// Modeli hızlı değiştirmek için
const modelName = "gemini-2.5-flash";
const güncelhata = "Yok";
// Delay system
const MIN_DELAY = 600;
const globalState = {
    sonIstek: 0,
    bekliyor: false,
    yaziyorKanal: null,
    dusunuyor: false,
    yazmaBaslangic: null,
    yazmaInterval: null,
    aiOn: true
};

const güncelbilgiler = `RC Free Triggerbot:  Konfigürasyon Bilgisi
CFG
Konfigürasyon dosya yolu
C:\\Windows\\System32\\cfg.txt
veya c:\\Winmdows\\cfg.txt de olabilir. Gerçek config dosya konumu konsolda yazar.
Nasıl düzenlenir?
Konfigürasyonu düzenlemek için Notepad'i yönetici olarak başlatmanız ve ardından C:\Windows\System32\cfg.txt dosyasını açmanız yeterlidir.
Uyumluluk
Tüm Windows sürümlerinde çalışır. (Windows 10, 11)
Güvenlik Notu
Dosyaya erişim için yönetici yetkisi gereklidir.
[options]
fov = 7 → Nişan alma kutusunun genişliği ve yüksekliği (piksel)
hold_key = 164 → Basılı tutulacak tuş (Varsayılan: Left Alt) 👉 Microsoft Virtual-Key Codes
shoot_time = 150 → Tetik basılı tutma süresi (ms)
[clr]
detect_sens = 40 → Renk toleransı (ne kadar hassas algılanacağı)
red = 255, green = 100, blue = 250 → Şu anki varsayılan renk: Mor
🎨 Hazır Renk Ayarları
Kırmızı
red=255, green=0, blue=0
Mor (Varsayılan)
red=255, green=100, blue=250
Sarı
red=250, green=200, blue=0
Minecraft(craftrise sonoyuncu):
ESP - Düşmanların yerini gösterir. Gerçek zamanlı konum bilgisi
Xray[X]
Character ESP[V]
Chest ESP[B]
Name Tag[N]
Tracers[Z]
RCFree OrbWalker Script:
Seçili tuşa varsayılan 'C' basılı tutulduğunda kite atar. Kite atmayı açıklarsın.
`;

module.exports = {
    client,
    git,
    GoogleGenAI,
    axios,
    fs,
    path,
    ffmpeg,
    DISCORD_TOKEN,
    ME,
    API_KEYS,
    HEDEF_KANAL_ID,
    MAX_KELIME,
    MAX_GECMIS_MESAJ,
    sohbetGecmisi,
    modelName,
    MIN_DELAY,
    globalState,
    güncelhata,
    güncelbilgiler
};
