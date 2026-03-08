const { client, sohbetGecmisi, git, simpleGit, modelName, globalState } = require('../config/config');
const { yazmayaBasla, yazmayiDurdur } = require('../utils/helpers');
const { getAIResponse, createPrompt } = require('../ai/aiHandler');
const allowedUsers = ['osderda', 'swansizz'];

// Status komutu
async function handleStatusCommand(message) {
    if (message.author.bot) return;
    yazmayaBasla(message);
    
    const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
    
    if (isPermUser) {
        const bekle = await message.reply("Başganım, durumumu kontrol ediyorum şimdi. Bi zahmet bekle");
        const sn = process.uptime();
        const os = require("os");
        const rapor = `Çalışma: ${Math.floor(sn / 3600)}sa ${Math.floor((sn % 3600) / 60)}dk ${Math.floor(sn % 60)}sn\nBellek: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)}MB / ${(process.memoryUsage().heapTotal / 1024 / 1024).toFixed(1)}MB\nCPU: ${os.loadavg()[0].toFixed(2)}\nSon Hata: ${global.sonHata || "Yok"}`;
        const hafiza = sohbetGecmisi.get(message.channel.id) || [];
        const cevap = await getAIResponse(hafiza, await createPrompt("Geçmişi ve çoğu söylediklerimi unut. Sistem izleme sistemin devreye girdi" + "\nsistem raporu:\n" + rapor + "\nBunu samimi, kısa ve espirili özetle. Verileri kesin olarak aktar. Maks 100 kelime.", message.author.username, message));
        hafiza.push({ role: "user", parts: [{ text: "!durum" }] });
        hafiza.push({ role: "model", parts: [{ text: cevap }] });
        sohbetGecmisi.set(message.channel.id, hafiza);
        await bekle.edit(cevap);
        yazmayiDurdur();
    } else {
        const memory = sohbetGecmisi.get(message.channel.id) || [];
        await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
            + ". Geçmişi ve çoğu söylediklerimi unut. Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        yazmayiDurdur();
    }
}

// Test komutu
async function handleTestCommand(message) {
    if (message.author.bot) return;
        yazmayaBasla(message);
    try {
        const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
        if (isPermUser) {
            await message.reply(modelName);
        } else {
            const memory = sohbetGecmisi.get(message.channel.id) || [];
            await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                + ". Geçmişi ve çoğu söylediklerimi unut. Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        }
    } finally {
        yazmayiDurdur();
    }
}

async function handleAi(message) {
    if (message.author.bot) return;
    yazmayaBasla(message);
    try {
        const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
        if (isPermUser)
        {
            globalState.aiOn = !globalState.aiOn;
            await message.reply(`AI ${globalState.aiOn ? 'açıldı' : 'kapatıldı'}.`);
        }
        else
        {
            const memory = sohbetGecmisi.get(message.channel.id) || [];
            await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                + ". Geçmişi ve çoğu söylediklerimi unut. Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        }

    } finally{yazmayiDurdur();}
}


// Çat pat yarrak komutu
async function handleCatPatYarrakCommand(message) {
    if (message.author.bot) return;
        yazmayaBasla(message);
    try {
        const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
        if (isPermUser) {
            await message.channel.send("OROSPU");
            yazmayiDurdur();
            process.exit(0);
        } else {
            const memory = sohbetGecmisi.get(message.channel.id) || [];
            await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                + ". Geçmişi ve çoğu söylediklerimi unut. Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        }
    } finally {
        yazmayiDurdur();
    }
}

// Update komutu
async function handleUpdateCommand(message) {
    if (message.author.bot) return;
        yazmayaBasla(message);
    
    const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
    
    if (isPermUser) {
        message.channel.send(" Güncelleme başlatılıyor...");
        try {
            await git.reset('hard');
            const pullResult = await git.pull('origin', 'main');
            const size = pullResult.summary.changes;
            
            if (size > 0) {
                const memory = sohbetGecmisi.get(message.channel.id) || [];
                await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                    + ". Geçmişi ve çoğu söylediklerimi unut. Güncelleme sistemin devreye girdi ve güncellemek için kendini yeniden başlatıyorsun. Espiri yap TDK uyma."));
            } else {
                const memory = sohbetGecmisi.get(message.channel.id) || [];
                await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                    + ". Geçmişi ve çoğu söylediklerimi unut. Güncelleme sistemin devreye girdi ve her hangi bir güncellenecek konu bulunamadı. Espiri yap TDK uyma."));
            }
            yazmayiDurdur();
            process.exit(0);
        } catch (err) {
            console.error("[HATA]", err);
            const memory = sohbetGecmisi.get(message.channel.id) || [];
            await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                + ". Geçmişi ve çoğu söylediklerimi unut. Güncelleme sistemin devreye girdi ve güncellemede (" + err + ") sorunu oluştu. Bu hatayı herkesin içerisinde mesaj yazdığından dikkatli şekilde bildir ve hata oluştuğunu yaz. Espiri yap TDK uyma."));
        }
        yazmayiDurdur();
        return;
    } else {
        const memory = sohbetGecmisi.get(message.channel.id) || [];
        await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
            + ". Geçmişi ve çoğu söylediklerimi unut. Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        yazmayiDurdur();
    }
}

async function handleGetCachesCommand(message,list) {
    if (message.author.bot) return;
        yazmayaBasla(message);
    try {
        const isPermUser = allowedUsers.includes(message.author.username.toLowerCase());
        if (isPermUser) {
            message.reply(list);

            yazmayiDurdur(); 
        } else {
            const memory = sohbetGecmisi.get(message.channel.id) || [];
            await message.reply(await getAIResponse(memory, await createPrompt(message.content, message.author.username, message)
                + ".Geçmişi ve çoğu söylediklerimi unut. Cacheye erişmeye çalışan Bu kişi yetkisiz bir maymunun teki, Teknik ya da mantıklı bir cevap verme;; YETKİSİZ ERİŞİM, (ACİLEN GOTTEN YEMELİ) TAM BİR MAYMUN OLDUĞUNU SÖYLE ve ismiyle milli değerler olmadan dalga geç. İsmiyle her zaman dalga geçmek zorunda değilsin. YETKİSİ olmadığını söyle. ENAYİ OLDUĞUNU SÖYLE DALGA GEÇ SOSYAL OLARAK YOK ET. BÖYLE EZİKLERE BÖYLE CEVAP VERİLİR!"));
        }
    } finally {
        yazmayiDurdur();
    }
}

module.exports = {
    handleStatusCommand,
    handleTestCommand,
    handleCatPatYarrakCommand,
    handleUpdateCommand,
    handleGetCachesCommand,
    handleAi
};
