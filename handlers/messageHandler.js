const { client, HEDEF_KANAL_ID, sohbetGecmisi, MAX_KELIME, MAX_GECMIS_MESAJ, modelName, MIN_DELAY, globalState } = require('../config/config');
const { yazmayaBasla, yazmayiDurdur, bekle } = require('../utils/helpers');
const { createPrompt, getAIResponse } = require('../ai/aiHandler');
const { handleAttachments } = require('./mediaHandler');
const { 
    handleStatusCommand, 
    handleTestCommand, 
    handleCatPatYarrakCommand, 
    handleUpdateCommand 
} = require('../commands/commandHandlers');

// Türkçe bilmeyen orospu çocukları için
const hataliSoruEkleri = [
    "mısın", "misin", "muşsun", "mişsin", "musun", "müsün",
    "mıyım", "muyum", "miyim", "muymuşum", "müyüm",
    "m1s1n", "m1sin", "m1şsin", "m1ssin", "mu$un", "mvsun", "mu5un", "mu5sun",
    "rnısın", "rnisin", "rnusun", "rnüsün", "rnuyum", "rnüyüm",
    "m1y1m", "m1yum", "m1yım", "m1yüm", "muymu$um", "muymu5um",
    "muymuşum", "muymusum", "muymvsun", "muymvsüm",
    "mıy1m", "muy1m", "miy1m", "müy1m",
    "m1yım", "m1yum", "m1yüm",
    "mvsin", "mvsın", "mvsün", "mvsım",
    "m1şs1n", "m1şsin", "m1ssin", "mi$in", "mi$in", "mi5in",
    "muymuşum", "muymusum", "muymuşüm", "muymuşım",
    "rnısın", "rn1s1n", "rn1sin", "rn1şsin", "rn1ssin",
    "m1y1m", "m1yum", "m1yım", "m1yüm",
    "muymu$um", "muymu5um", "muymvsum",
    "mishin", "mushsun", "mushin", "mushum", "mushsun", "mushsin",
    "mı$ın", "mi$in", "mu$un", "mü$ün", "mu$um", "mü$üm",
    "mı5ın", "mi5in", "mu5un", "mü5ün", "mu5um", "mü5üm",
    "mısvn", "misvn", "mvsun", "mvsün", "mvyum", "mvyüm",
    "m1$1n", "m1$in", "m1$sin", "m1$şin", "m1$şın", "m1$şüm",
    "m1v1m", "m1vım", "m1vüm", "m1vyum",
    "muymuşum", "muymuşüm", "muymuşım", "muymuşım", "muymuşüm"
];

// Hata tespit fonksiyonu
function tespitEtHata(message) {
    const mesaj = message.toLowerCase();
    
    const hataListesi = [
        {
            anahtar: ['please upgrade your windows version', 'windows version', 'upgrade windows'],
            hataAdi: 'Windows Versiyon Hatası',
            cozum: '1. Windows\'u güncelle\n2. Eski sürümleri destekleyen cheat kullan\n3. Hata mesajlarını kontrol et'
        },
        {
            anahtar: ['login error', 'giriş hatası', 'şifre hatası', 'password error', 'username error'],
            hataAdi: 'Giriş/Login Hatası',
            cozum: '1. Hosts dosyasını temizle\n2. VPN\'i kapat\n3. Şifre karakterlerini kontrol et\n4. Anti-virüs ayarlarını kontrol et'
        },
        {
            anahtar: ['loader açılmıyor', 'loader açılmama', 'cannot complete extraction', 'windows cannot complete'],
            hataAdi: 'Loader Açılmama Hatası',
            cozum: '1. Kurulum paketini doğrula\n2. ZIP/arşiv bozuksa yeni sürüm kullan\n3. Visual C++ redistributable kur\n4. Yönetici olarak çalıştır'
        },
        {
            anahtar: ['vcruntime140.dll', 'dll eksik', 'runtime error', 'dll hatası'],
            hataAdi: 'DLL/Runtime Hatası',
            cozum: '1. vc_redist.x86.exe ve vc_redist.x64.exe kur\n2. Sistem yeniden başlat\n3. Microsoft Visual C++ Redistributable güncelle'
        },
        {
            anahtar: ['menü çıkmıyor', 'menü gelmiyor', 'inject sonrası', 'inject menü'],
            hataAdi: 'Inject Sonrası Menü Çıkmama',
            cozum: '1. OpenGL renderer kullan\n2. Pencere tipini kontrol et (borderless/windowed)\n3. Cheat + oyun sürüm uyumluluğu kontrol et'
        },
        {
            anahtar: ['failed to load vuln driver', 'vuln driver', 'driver yüklenemiyor'],
            hataAdi: 'Driver Yükleme Hatası',
            cozum: '1. Driver imzalama kontrolü yap\n2. Sistem izinlerini kontrol et\n3. Antivirüs programlarını geçici devre dışı bırak'
        },
        {
            anahtar: ['failed to find pattern', 'pattern bulunamadı', 'pattern #8'],
            hataAdi: 'Pattern Bulunamama Hatası',
            cozum: '1. Cheat yazılımını güncelle\n2. Pattern detection algoritmasını kontrol et\n3. Otomatik güncelleme sistemi kullan'
        },
        {
            anahtar: ['file corrupted', 'manipulated', 'dosya bozuk', 'file has been manipulated'],
            hataAdi: 'Dosya Bozuk/Manipüle Edilmiş',
            cozum: '1. Yazılım bütünlük doğrulaması yap\n2. Sunucu ile senkron kontrol\n3. Güvenli indirme ortamı kullan'
        },
        {
            anahtar: ['cheat crashed', 'çöktü', 'unexpected error', 'beklenmeyen hata'],
            hataAdi: 'Cheat Çökme Hatası',
            cozum: '1. Loglama sistemi kontrol et\n2. Çökme raporu topla\n3. İstisna yönetimi iyileştir'
        },
        {
            anahtar: ['already open', 'zaten açık', 'already running'],
            hataAdi: 'Zaten Açık Hatası',
            cozum: '1. Eski işlemleri sonlandır (Task Manager)\n2. Başlangıç kontrolü ekle\n3. Mutex/lock file kontrol et'
        },
        {
            anahtar: ['0x06', 'error 0x06', 'loader 0x06'],
            hataAdi: 'RealUI Loader 0x06 Hatası',
            cozum: '1. Loader\'ı yönetici olarak çalıştır\n2. Hosts dosyasını temizle\n3. Antivirüs/Defender\'ı geçici devre dışı bırak'
        },
        {
            anahtar: ['0x0', 'error 0x0', 'failed to load vuln driver 0x0'],
            hataAdi: 'Driver 0x0 Hatası',
            cozum: '1. Driver yükleme sürecini kontrol et\n2. İmzalama zorlamasını bypass et\n3. Yükleyici izin kontrolü ekle'
        },
        {
            anahtar: ['bsod', 'bluescreen', 'mavi ekran', 'apex glow'],
            hataAdi: 'BSOD/Mavi Ekran Hatası',
            cozum: '1. Secure Boot/Hyper-V\'yi kapat\n2. Registry modifikasyonu yap\n3. Sistem uyum kontrolü (driver/kernel sürümleri)'
        },
        {
            anahtar: ['valo', 'valorant', 'not working valo', 'rc valo'],
            hataAdi: 'Valorant Cheat Hatası',
            cozum: '1. Hile kodunu Valorant\'ın yeni sürümüne göre güncelle\n2. Pattern detection algoritmasını dinamik hale getir\n3. Hata loglama ile hangi kısımda hata olduğunu tespit et'
        },
        {
            anahtar: ['invalid request method', 'request method', 'realui login'],
            hataAdi: 'Invalid Request Method Hatası',
            cozum: '1. Backend API metodunu kontrol et\n2. Doğru HTTP metodu (GET/POST) kullan\n3. CORS ve CSRF konfigürasyonlarını düzelt'
        },
        {
            anahtar: ['tpm', 'secure boot', 'tpm secure boot'],
            hataAdi: 'TPM + Secure Boot Hatası',
            cozum: '1. TPM/Secure Boot\'u kapat\n2. İşletim sistemi kurulumu/BIOS ayarları\n3. TPM gerekliliği kontrolünü bypass eden modüller kullan'
        },
        {
            anahtar: ['cathook', 'team fortress', 'tf2', 'catHook error'],
            hataAdi: 'CatHook Hatası (Team Fortress 2)',
            cozum: '1. Hook initialization algoritmasını kontrol et\n2. Modül yükleme sırasını dene\n3. Hata logları topla ve fallback modülü ekle'
        }
    ];

    for (const hata of hataListesi) {
        if (hata.anahtar.some(anahtar => mesaj.includes(anahtar))) {
            return hata;
        }
    }
    
    return null;
}

// DM fonksiyonu
async function handleDMCommand(message, userMessageContent) {
    const mention = message.mentions.users.first();

    if (!mention) {
        message.channel.send("Kime çakacağımı belirtmedin, birini etiketlemen gerek.");
        yazmayiDurdur();
        return true;
    }

    const lowered = userMessageContent.toLowerCase();
    const isAnonymous =
        lowered.includes('isimsiz') ||
        lowered.includes('anonim') ||
        lowered.includes('gizli') ||
        lowered.includes('adı geçmesin');

    let dmContent = userMessageContent
        .replace(/<@!?\d+>/g, '')
        .replace(/şuna selam çak/gi, '')
        .replace(/dm at/gi, '')
        .replace(/isimsiz/gi, '')
        .replace(/anonim/gi, '')
        .replace(/gizli/gi, '')
        .replace(/adı geçmesin/gi, '')
        .trim();

    if (!dmContent) dmContent = "Selam!";

    const sender = isAnonymous ? "No Name biri" : message.author.username;

    try {
        await mention.send(`👋 ${sender} sana şunu dememi istedi:\n\n${dmContent}`);
        message.channel.send("DM yollandı.");
    } catch (err) {
        console.error("DM atılırken hata:", err);
        message.channel.send("DM gönderilemedi, muhtemelen kişinin DM'leri kapalı.");
    }

    yazmayiDurdur();
    return true;
}


async function handleMessage(message) {
    if (message.author.id === client.user.id || message.author.bot) return;

    if (message.content.toLowerCase() === '!status') {
        await handleStatusCommand(message);
        return;
    }

    if (message.content.toLowerCase() === '!test') {
        await handleTestCommand(message);
        return;
    }

    if (message.content.toLowerCase() === 'çat pat yarrak') {
        await handleCatPatYarrakCommand(message);
        return;
    }

    if (message.content.toLowerCase() === '!update') {
        await handleUpdateCommand(message);
        return;
    }

    // Attachments işleme
    if (message.attachments.size > 0) {
        const handled = await handleAttachments(message);
        if (handled) return;
    }

    const botMention = new RegExp(`<@!?${client.user.id}>`);
    const isMentioned = message.content.match(botMention);
    const isReplyToBot = message.reference
        && (await message.channel.messages.fetch(message.reference.messageId))
            .author.id === client.user.id;

    if (!isMentioned && !isReplyToBot) {
        return;
    }
    yazmayaBasla(message);
    const userMessageContent = message.content.replace(botMention, '').trim();
    const soruEkiHatasıVar = hataliSoruEkleri.some(eki =>
        userMessageContent.toLowerCase().includes(eki) &&
        !userMessageContent.toLowerCase().includes(" " + eki)
    );

    if (soruEkiHatasıVar) {
        message.channel.send("Soru eklerini ayrı yaz lütfen!");
        yazmayiDurdur();
        return;
    }

    // Boş mesaj kontrolü
    if (!userMessageContent) {
        message.channel.send("Öyle kuru kuru muhabbet olmaz, bir şeyler yaz!");
        yazmayiDurdur();
        return;
    }


    if (userMessageContent.toLowerCase().includes('şuna selam çak') || userMessageContent.toLowerCase().includes('dm at')) {
        await handleDMCommand(message, userMessageContent);
        return;
    }

    // Yardım isteyen kullanıcıları otomatik olarak pastebin linkine yönlendir
    const yardimKelimeleri = [
        'yardım', 'help', 'hata', 'error', 'sorun', 'problem', 'çalışmıyor', 'açılmıyor',
        'failed', 'crash', 'çöktü', 'hata veriyor', 'ne yapmalıyım', 'nasıl çözerim',
        'dll', 'runtime', 'driver', 'inject', 'loader', 'menü', 'pattern', 'vuln',
        'windows version', 'upgrade', 'login', 'giriş', 'şifre', 'password', 'username',
        'already open', 'manipulated', 'corrupted', 'unexpected error', 'hook', 'closed',
        'quit', 'invalid request', '0x06', '0x0', 'bsod', 'bluescreen', 'valo', 'valorant',
        'apex', 'csgo', 'cs:go', 'tf2', 'team fortress', 'cathook', 'tpm', 'secure boot'
    ];

    const yardimIstiyor = yardimKelimeleri.some(kelime => 
        userMessageContent.toLowerCase().includes(kelime.toLowerCase())
    );

    if (yardimIstiyor) {
        // Spesifik hata tespiti ve çözüm önerisi
        const hataTespiti = tespitEtHata(userMessageContent);
        
        if (hataTespiti) {
            const ozelCozumMesaji = `🔧 **${hataTespiti.hataAdi}** tespit ettim!\n\n**Çözüm:**\n${hataTespiti.cozum}\n\n📋 **Detaylı çözümler için:** https://pastebin.com/raw/Y1hTxZtc\n\nBu linkte tüm hata çözümleri mevcut. Başka sorunun varsa söyle!`;
            
            await message.reply(ozelCozumMesaji);
            yazmayiDurdur();
            return;
        } else {
            // Genel yardım mesajı
            const yardimMesaji = `🔧 Hata/sorun tespit ettim! Detaylı çözümler için bu linki kontrol et: https://pastebin.com/raw/Y1hTxZtc\n\nBu linkte şu hataların çözümleri var:\n• Windows versiyon hataları\n• Loader açılmama sorunları\n• DLL/runtime hataları\n• Inject/menü sorunları\n• Driver hataları\n• Ve daha fazlası...\n\nHangi hatayı alıyorsun tam olarak?`;
            
            await message.reply(yardimMesaji);
            yazmayiDurdur();
            return;
        }
    }


    let history = sohbetGecmisi.get(message.channel.id) || [];
    
    try {
        const DTsec = await bekle();
        if (DTsec) {
            await message.reply("1 sn su iççem...");
            const kalansure = MIN_DELAY - (Date.now() - globalState.sonIstek);
            if (kalansure > 0) {
                await new Promise(resolve => setTimeout(resolve, kalansure));
            }
        }
        
        const currentPrompt = await createPrompt(userMessageContent, message.author.username, message);
        const aiResponse = await getAIResponse(history, currentPrompt);

        history.push({ role: 'user', parts: [{ text: userMessageContent }] });
        history.push({ role: 'model', parts: [{ text: aiResponse }] });
        
        if (history.length > MAX_GECMIS_MESAJ * 2) {
            history = history.slice(2);
        }
        sohbetGecmisi.set(message.channel.id, history);

        let responseText = aiResponse;
        const wordCount = aiResponse.split(/\s+/).filter(word => word.length > 0).length;

        if (wordCount > MAX_KELIME) {
            responseText = aiResponse.split(' ').slice(0, MAX_KELIME).join(' ') + '...';
        }

        if (userMessageContent.toLowerCase().includes('aktif model') || userMessageContent.toLowerCase().includes('modelini söyle')) {
            try {
                await message.channel.send(`Aktif model: ${modelName}`);
            } catch (err) {
                await message.channel.send('Sohbet geçmişi gönderilemiyor. Lütfen daha sonra tekrar deneyin.');
            }
            yazmayiDurdur();
        } else {
            const sendedMsg = await message.reply(responseText);
            if (/ping|gecikme|ölç|latency|süre|delay/i.test(message.content)) {
                const ltncy = Date.now() - message.createdTimestamp;
                const ltncyMsg = `Ping komutu. Yani discord da gecikme verilerin bunlar: Net Gecikme: ${ltncy}ms, API Gecikmesi${Math.round(client.ws.ping)}ms`;
                const nwPrompt = await createPrompt(userMessageContent
                    + `\nŞu anda senden komut istendi ve bu komut :[${ltncyMsg}] Buna göre yukarıda belirttiğim hususlarla cevap ver. Bu tamamen senin ping ve gecikme değerlerin.`, message.author.username, message);

                const endCommandAi = await getAIResponse(history, nwPrompt);
                await sendedMsg.edit(endCommandAi);
            }
            yazmayiDurdur();
        }
    } catch (error) {
        let retryDelay = null;

        if (error?.errorDetails) {
            const retryInfo = error.errorDetails.find(detail => detail['@type'] === 'type.googleapis.com/google.rpc.RetryInfo');
            if (retryInfo?.retryDelay) {
                retryDelay = retryInfo.retryDelay;
            }
        }
        
        if (error.status == 429)
            await message.reply(`Hey dostum sakin, kafamda yoğunluklar var, bi ${retryDelay} sonra gelsene.`)
        else
            await message.channel.send('amcık tespit edildi.');
        
        console.error('Mesaj işlenirken hata oluştu:', error);
        yazmayiDurdur();
    }
}

module.exports = {
    handleMessage
};
