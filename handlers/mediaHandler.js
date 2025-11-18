const { client, API_KEYS, sohbetGecmisi, MAX_GECMIS_MESAJ, modelName, GoogleGenerativeAI } = require('../config/config');
const { yazmayaBasla, yazmayiDurdur } = require('../utils/helpers');
const { createPrompt } = require('../ai/aiHandler');
const { axios, fs, ffmpeg } = require('../config/config');

// Medya işleme fonksiyonu
async function handleAttachments(message) {
    if (message.attachments.size === 0) return false;

    const attachments = Array.from(message.attachments.values());
    const imagesArray = [];
    
    let isDone = false;
    try {
        for (const attachment of attachments) {
            const fileUrl = attachment.url;
            const fileName = attachment.name || "media";
            const isVideo = fileName.endsWith(".mp4") || fileName.endsWith(".mov") || fileName.endsWith(".gif") || fileName.endsWith(".webm");
            const isImage = fileName.endsWith(".png") || fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".webp");
            
            if (!isVideo && !isImage) continue;

            const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
            const buffer = Buffer.from(response.data, 'binary');
            let base64Image = null;
            let mimeType = attachment.contentType || "image/png";

            if (isVideo) {
                const videoPath = `tmp_${Date.now()}.mp4`;
                const outputImage = `tmp_${Date.now()}.png`;
                fs.writeFileSync(videoPath, buffer);
                
                await new Promise((resolve, reject) => {
                    ffmpeg(videoPath)
                        .on("end", resolve)
                        .on("error", reject)
                        .screenshots({
                            timestamps: ["0"],
                            filename: outputImage,
                            folder: "."
                        });
                });
                
                const frameBuffer = fs.readFileSync(outputImage);
                base64Image = frameBuffer.toString('base64');
                mimeType = "image/png";

                fs.unlinkSync(videoPath);
                fs.unlinkSync(outputImage);
            } else {
                base64Image = buffer.toString('base64');
            }
            
            imagesArray.push({ base64: base64Image, mimeType });
        }

        if (imagesArray.length > 0) {
            yazmayaBasla(message);
            const userMessage = message.content || "";
            let prompt;
            
            if (imagesArray.length === 1) {
                const isVideo = attachments[0].name && (attachments[0].name.endsWith(".mp4") || attachments[0].name.endsWith(".mov") || attachments[0].name.endsWith(".gif") || attachments[0].name.endsWith(".webm"));
                prompt = await createPrompt(
                    userMessage.length > 0
                        ? (isVideo
                            ? `Kullanıcı bir video gönderdi ve şunu yazdı: "${userMessage}". Videonun ilk karesini analiz et ve soruya uygun cevap ver.`
                            : `Kullanıcı bir resim gönderdi ve şunu yazdı: "${userMessage}". Resmi analiz et ve soruya uygun cevap ver.`)
                        : (isVideo
                            ? `Kullanıcı bir video gönderdi. Videonun ilk karesini analiz et ve açıklamasını yap.`
                            : `Kullanıcı bir resim gönderdi. Resmi analiz et ve açıklamasını yap.`),
                    message.author.username,
                    message
                );
            } else {
                prompt = await createPrompt(
                    userMessage.length > 0
                        ? `Kullanıcı birden fazla görsel gönderdi ve şunu yazdı: "${userMessage}". Tüm görselleri analiz et ve soruya uygun cevap ver.`
                        : `Kullanıcı birden fazla görsel gönderdi. Tüm görselleri analiz et ve açıklamasını yap.`,
                    message.author.username,
                    message
                );
            }

            const parts = [{ text: prompt }];
            for (const img of imagesArray) {
                parts.push({ inlineData: { data: img.base64, mimeType: img.mimeType } });
            }
            
            const CMBconts = [{ role: "user", parts }];
            let lastError = null;
            
            for (const [index, key] of API_KEYS.entries()) {
                const genAI = new GoogleGenerativeAI(key);
                const model = genAI.getGenerativeModel({ model: modelName });
                try {
                    const result = await model.generateContent({ contents: CMBconts });
                    const aiResponse = result?.response?.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (aiResponse) {
                        let history = sohbetGecmisi.get(message.channel.id) || [];
                        history.push({ 
                            role: 'user', 
                            parts: [{ 
                                text: userMessage || (imagesArray.length === 1 ? 
                                    (attachments[0].name.endsWith(".mp4") ? "Video gönderildi" : "Resim gönderildi") : 
                                    "Birden fazla görsel gönderildi") 
                            }] 
                        });
                        history.push({ role: 'model', parts: [{ text: aiResponse }] });
                        if (history.length > MAX_GECMIS_MESAJ * 2) {
                            history = history.slice(2);
                        }
                        sohbetGecmisi.set(message.channel.id, history);
                        await message.reply(aiResponse);
                        isDone = true;
                        break;
                    }
                } catch (error) {
                    lastError = error;
                    if (error.status === 429 || (error.response?.status === 429) || (error.response?.status === 400 && error.message.includes("API key not valid"))) {
                        continue;
                    }
                    throw error;
                }
            }
            if (!isDone) {
                await message.channel.send("51k15 tespit edildi");
            }
            yazmayiDurdur();
            return isDone;
        }
    } catch (err) {
        console.error("Hata (media handling):", err);
        if (!isDone) {
            await message.channel.send("51k15 tespit edildi");
            yazmayiDurdur();
        }
    }
    return false;
}

module.exports = {
    handleAttachments
};
