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
        message.channel.send("Öyle düz etiketleme bişiler yaz coni!");
        yazmayiDurdur();
        return;
    }


    if (userMessageContent.toLowerCase().includes('şuna selam çak') || userMessageContent.toLowerCase().includes('dm at')) {
        await handleDMCommand(message, userMessageContent);
        return;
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
