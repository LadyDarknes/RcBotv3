# RcBotv3 - Modüler Discord Bot

Bu proje, Discord bot kodlarını kategorilere göre düzenleyerek daha modüler ve yönetilebilir hale getirmiştir.

## Proje Yapısı

```
RcBotv3/
├── config/
│   └── config.js          # Kütüphaneler ve konfigürasyon
├── utils/
│   └── helpers.js         # Genel yardımcı fonksiyonlar
├── commands/
│   └── commandHandlers.js # Komut işleyicileri
├── handlers/
│   ├── mediaHandler.js    # Medya işleme fonksiyonları
│   ├── messageHandler.js  # Mesaj işleme fonksiyonları
│   └── clientHandler.js   # Discord client event handlerları
├── ai/
│   └── aiHandler.js       # AI prompt ve response fonksiyonları
├── index.js               # Ana başlatma dosyası
└── README.md              # Bu dosya
```

## Dosya Açıklamaları

### config/config.js
- Tüm kütüphanelerin import edildiği dosya
- Konfigürasyon değişkenleri
- Global değişkenler

### utils/helpers.js
- `notifyerME()` - Kullanıcıya bildirim gönderme
- `starttyping()` - Typing animasyonu başlatma
- `pausetyping()` - Typing animasyonu durdurma
- `CAW()` - Delay sistemi

### commands/commandHandlers.js
- `handleStatusCommand()` - !status komutu
- `handleTestCommand()` - !test komutu
- `handleCatPatYarrakCommand()` - çat pat yarrak komutu
- `handleUpdateCommand()` - !update komutu

### handlers/mediaHandler.js
- `handleAttachments()` - Resim ve video işleme

### handlers/messageHandler.js
- `handleMessage()` - Ana mesaj işleme fonksiyonu
- `handleDMCommand()` - DM gönderme komutu

### handlers/clientHandler.js
- `setupClientEvents()` - Discord client eventlerini ayarlama
- `LoginToken()` - Bot giriş fonksiyonu

### ai/aiHandler.js
- `createPrompt()` - AI prompt oluşturma
- `getAIResponse()` - AI'den yanıt alma

### index.js
- Ana başlatma dosyası
- Sadece bot'u başlatır

## Kullanım

```bash
node index.js
```

## Avantajlar

1. **Modüler Yapı**: Her fonksiyon kendi dosyasında
2. **Kolay Bakım**: Kodları bulmak ve düzenlemek çok daha kolay
3. **Yeniden Kullanılabilirlik**: Fonksiyonlar başka projelerde kullanılabilir
4. **Temiz Kod**: Her dosya tek bir sorumluluğa sahip
5. **Kolay Debug**: Hata ayıklama çok daha kolay

## Notlar

(bunu silme kendi projelerimde kullanacağım ctrlC-V için lazım.)

- Tüm dosyalar birbirine bağlıdır
- Config dosyasından tüm değişkenler import edilir
- Her modül kendi sorumluluğunu üstlenir
