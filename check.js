const axios = require('axios');

// API anahtarınızı buraya girin
const apiKey = 'AIzaSyBvCRY3eBBJf22ynykw_XYJv4THvOC5e8w';

// Gemini API endpoint
const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

async function listModels() {
  try {
    const response = await axios.get(endpoint);
    const models = response.data.models;

    if (models && models.length > 0) {
      console.log('Gemini AI Modelleri:');
      models.forEach((model, index) => {
        console.log(`${index + 1}. Model Adı: ${model.name}`);
        console.log(`   Açıklama: ${model.description || 'Açıklama mevcut değil.'}`);
        console.log(`   Durum: ${model.state}`);
        console.log('---');
      });
    } else {
      console.log('Hiç model bulunamadı.');
    }
  } catch (error) {
    console.error('API isteği sırasında bir hata oluştu:', error.message);
  }
}

listModels();
