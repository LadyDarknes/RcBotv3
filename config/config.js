// ---------------------------Kütüphaneler---------------------------
require('dotenv').config();
const { Client } = require('discord.js-selfbot-v13');
const simpleGit = require('simple-git');
const git = simpleGit();
const { GoogleGenerativeAI } = require('@google/generative-ai');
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
const MAX_KELIME = 120;
const MAX_GECMIS_MESAJ = 220;
const sohbetGecmisi = new Map();

// Modeli hızlı değiştirmek için
const modelName = "gemini-2.5-pro";
const güncelhata = "Mail servisimizde geçici bir sorun var. | bazı kullanıcılar sitede indirme kıssmında yavaşlık tespit etmiş.";

// Delay system
const MIN_DELAY = 600;
const globalState = {
    sonIstek: 0,
    bekliyor: false,
    yaziyorKanal: null,
    dusunuyor: false,
    yazmaBaslangic: null,
    yazmaInterval: null
};

module.exports = {
    client,
    git,
    GoogleGenerativeAI,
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
    güncelhata
};
