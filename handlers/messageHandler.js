const { client, HEDEF_KANAL_ID, sohbetGecmisi, MAX_KELIME, MAX_GECMIS_MESAJ, modelName, MIN_DELAY, globalState } = require('../config/config');
const { yazmayaBasla, yazmayiDurdur, bekle } = require('../utils/helpers');
const { createPrompt, getAIResponse } = require('../ai/aiHandler');
const { handleAttachments } = require('./mediaHandler');
const commandHandlers = require('../commands/commandHandlers');
const data = require("../data/data")
const cache = require("../data/cache")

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
//byraya bakılacak
const mesajBiriktirici = new Map(); // userId -> { mesajlar: [], timer: null, originalMessage: Message, startedAt: number, lastActivityAt: number }
const NEBISETT = 4000;
async function mesajBiriktir(message, userMessageContent) {
    const userId = message.author.id;
    if (!mesajBiriktirici.has(userId)) {
        mesajBiriktirici.set(userId, {
            mesajlar: [],
            timer: null,
            originalMessage: message,
            startedAt: Date.now(),
            lastActivityAt: Date.now()
        });
    }
    const biriktirici = mesajBiriktirici.get(userId);
    biriktirici.originalMessage = message;
    biriktirici.lastActivityAt = Date.now();
    const trimmed = userMessageContent.trim();
    if (trimmed.length > 0) {
        biriktirici.mesajlar.push(trimmed);
    }
    if (biriktirici.timer) clearTimeout(biriktirici.timer);
    biriktirici.timer = setTimeout(() => topluYanitVer2(userId), NEBISETT);
}
/* 
async function topluYanitVer(userId) {
    const biriktirici = mesajBiriktirici.get(userId);
    if (!biriktirici || biriktirici.mesajlar.length === 0) return;
    
    const originalMessage = biriktirici.originalMessage;
    const tumMesajlar = biriktirici.mesajlar.join(' ');
    
    if (!tumMesajlar.trim()) return;
    
    biriktirici.mesajlar = [];
    if (biriktirici.timer) {
        clearTimeout(biriktirici.timer);
        biriktirici.timer = null;
    }
    try {
        yazmayaBasla(originalMessage);
        let history = sohbetGecmisi.get(originalMessage.channel.id) || [];
        const currentPrompt = await createPrompt(tumMesajlar, originalMessage.author.username, originalMessage);
        const aiResponse = await getAIResponse(history, currentPrompt);
        
        history.push({ role: 'user', parts: [{ text: tumMesajlar }] });
        history.push({ role: 'model', parts: [{ text: aiResponse }] });
        if (history.length > MAX_GECMIS_MESAJ * 2) {history = history.slice(2);}
        sohbetGecmisi.set(originalMessage.channel.id, history);
        let responseText = aiResponse;
        const wordCount = aiResponse.split(/\s+/).filter(word => word.length > 0).length;
        if (wordCount > MAX_KELIME) {responseText = aiResponse.split(' ').slice(0, MAX_KELIME).join(' ') + '...';}
        await originalMessage.channel.send(responseText);
        yazmayiDurdur();
        
    } catch (error) {
        console.error('Toplu yanıt verilirken hata:', error);
        yazmayiDurdur();
    }
}
 */

async function topluYanitVer2(userId) {
    const biriktirici = mesajBiriktirici.get(userId);
    if (!biriktirici) return;

    const hasContent = biriktirici.mesajlar.length > 0;
    //leak
    if (!hasContent) {
        if (biriktirici.timer) clearTimeout(biriktirici.timer);
        mesajBiriktirici.delete(userId);
        return;
    }

    const originalMessage = biriktirici.originalMessage;
    const tumMesajlar = biriktirici.mesajlar.join(' ');
    if (!tumMesajlar.trim()) {
        if (biriktirici.timer) clearTimeout(biriktirici.timer);
        mesajBiriktirici.delete(userId);
        return;
    }

    biriktirici.mesajlar = [];
    if (biriktirici.timer) {
        clearTimeout(biriktirici.timer);
        biriktirici.timer = null;
    }

    try {
        yazmayaBasla(originalMessage);
        let history = sohbetGecmisi.get(originalMessage.channel.id) || [];
        const currentPrompt = await createPrompt(tumMesajlar, originalMessage.author.username, originalMessage);
        const aiResponse = await getAIResponse(history, currentPrompt);

        history.push({ role: 'user', parts: [{ text: tumMesajlar }] });
        history.push({ role: 'model', parts: [{ text: aiResponse }] });
        if (history.length > MAX_GECMIS_MESAJ * 2) { history = history.slice(2); }
        sohbetGecmisi.set(originalMessage.channel.id, history);

        let responseText = aiResponse;
        const wordCount = aiResponse.split(/\s+/).filter(word => word.length > 0).length;
        if (wordCount > MAX_KELIME) {
            responseText = aiResponse.split(' ').slice(0, MAX_KELIME).join(' ') + '...';
        }
        await originalMessage.channel.send(responseText);
    } catch (error) {
        console.error('Toplu yant verilirken hata:', error);
    } finally {
        yazmayiDurdur();
    }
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
    setTimeout(() => {
        yazmayaBasla(message);
    }, 700);
    try { 
        if (message.author.id === client.user.id || message.author.bot) return;

        if (message.content.toLowerCase() === '!status') {
            await commandHandlers.handleStatusCommand(message);
            return;
        }

        if (message.content.toLowerCase() === '!test') {
            await commandHandlers.handleTestCommand(message);
            return;
        }

        if (message.content.toLowerCase() === 'çat pat yarrak') {
            await commandHandlers.handleCatPatYarrakCommand(message);
            return;
        }

        if (message.content.toLowerCase() === '!update') {
            await commandHandlers.handleUpdateCommand(message);
            return;
        }

        if (message.content.toLowerCase() === 'user cacheler') {
            await commandHandlers.handleGetCachesCommand(message, cache.getUserListString())
            return;
        }
        var requiredReply = false;
        if (data.MessageList.has(message.author.id)) {
            const info = data.MessageList.get(message.author.id);
            if (info && message.channel.id === info.channel) {
                const now = Date.now();
                const elapsed = now - info.time;
                const limit = 2 * 60 * 1000;
                if (/teşekkür|sağ ol|eyvallah|görüş|okeydir|tamamdır|eyv|anlaşıldı|bye|okey|iyi geceler|bb|sg|bay|eyw|thank/.test(message.content.toLowerCase())
                    || (elapsed > limit)) {//brain
                    data.MessageList.delete(message.author.id);
                } else {
                    info.time = now;
                    data.MessageList.set(message.author.id, info);
                }

                requiredReply = true;
            }
        }

        // Attachments işleme
        if (message.attachments.size > 0) {
            const handled = await handleAttachments(message);
            if (handled) return;
        }

        const botMention = new RegExp(`<@!?${client.user.id}>`);
        const isMentioned = message.content.match(botMention);
        let isReplyToBot = false;
        if (message.reference) {
            try {
                const refMsg = await message.channel.messages.fetch(message.reference.messageId);
                isReplyToBot = refMsg?.author?.id === client.user.id;
            } catch (_) {
                isReplyToBot = false;
            }
        }

        // Kolektör TTL temizliği: uzun süre aktivite yoksa düşür
        const existingCollector = mesajBiriktirici.get(message.author.id);
        if (existingCollector && (Date.now() - existingCollector.lastActivityAt) > (5 * 60 * 1000)) {
            if (existingCollector.timer) clearTimeout(existingCollector.timer);
            mesajBiriktirici.delete(message.author.id);
        }

        if (!isMentioned && !isReplyToBot && !requiredReply && !mesajBiriktirici.has(message.author.id)) {
            const randomReply =[
                "?",
                "yarram bak tekrar yaz",
                "söyle recep",
                "tekrar et",
                "şırdan mı istedin?",
                "ne?",
                "meme.",
                "kalktı",
                "bir şey mi yazdın?",
                "rusyadan yeni geldim ne vardı",
                "satır 338. yardım edemezsin",
                "sadece birazcık la",
                "maymuna anlatır gibi anlat bakalım",
            ]
            setTimeout(() => {
                message.reply(randomReply[Math.floor(Math.random() * randomReply.length)]);
            }, 1500);
            return;
        }
        if (isMentioned || isReplyToBot) {
            const userMessageContent = message.content.replace(botMention, '').trim();
            await mesajBiriktir(message, userMessageContent); 
                   const randomReply =[
                "?",
                "yarram bak tekrar yaz",
                "söyle recep",
                "tekrar et",
                "şırdan mı istedin?",
                "ne?",
                "meme.",
                "kalktı",
                "bir şey mi yazdın?",
                "rusyadan yeni geldim ne vardı",
                "satır 338. yardım edemezsin",
                "sadece birazcık la",
                "maymuna anlatır gibi anlat bakalım",
            ]
            setTimeout(() => {
                message.reply(randomReply[Math.floor(Math.random() * randomReply.length)]);
            }, 1500);
            return;
        }

        if (mesajBiriktirici.has(message.author.id)) {
            const userMessageContent = message.content;
            await mesajBiriktir(message, userMessageContent); 
            return;
        }
        const userMessageContent = message.content.replace(botMention, '').trim();

        const hataliEki = hataliSoruEkleri.find(eki =>//yarram find kullansana
            userMessageContent.toLowerCase().includes(eki) && //doğru diyosun amcik
            !userMessageContent.toLowerCase().includes(" " + eki)
        );

        const soruEkiHatasıVar = !!hataliEki; // true/false
        if (soruEkiHatasıVar) {
            message.reply(`Soru eklerini ayrı yaz yarram, **${hataliEki}** ayrı yazılır öğretmen miyim!`); 
            return;
        }


        if (!userMessageContent && !requiredReply && !mesajBiriktirici.has(message.author.id)) {
            message.send("Öyle kuru kuru muhabbet olmaz, bir şeyler yaz!");
            data.MessageList.set(message.author.id, { time: Date.now(), channel: message.channel.id }); 
            return;
        }


        if (userMessageContent.toLowerCase().includes('şuna selam çak') || userMessageContent.toLowerCase().includes('dm at')) {
            await handleDMCommand(message, userMessageContent);
            return;
        }

        if (!requiredReply) {
            data.MessageList.set(message.author.id, { time: Date.now(), channel: message.channel.id });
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
            } else {
                const sendedMsg = await message.reply(responseText);
                if (/ping|gecikme|ölç|latency|süre|delay/i.test(message.content)) {
                    const ltncy = Date.now() - message.createdTimestamp;
                    const ltncyMsg = `Ping komutu. Yani discord da gecikme verilerin bunlar: Net Gecikme: ${ltncy}ms, API Gecikmesi${Math.round(client.ws.ping)}ms`;
                    const nwPrompt = await createPrompt(userMessageContent
                        + `\nŞu anda senden komut istendi ve bu komut :[${ltncyMsg}] Buna göre yukarıda belirttiğim hususlarla cevap ver. Bu tamamen senin ping ve gecikme değerlerin. ${data.UserList.has(message.author.id) ? 'Komutu kullanan kişi bilgilerin önbellekte.' : 'Komutu kullanan kişinin bilgileri önbellekte değil. Yavaş.'}`, message.author.username, message);

                    const endCommandAi = await getAIResponse(history, nwPrompt);
                    await sendedMsg.edit(endCommandAi);
                } 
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
        }
    }
    finally {
            yazmayiDurdur();
    }
}

module.exports = {
    handleMessage
};
