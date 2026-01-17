/**
 * Load Test Script - Konum Loglama API
 *
 * Kullanım: node load-test.js
 *
 * Test senaryoları:
 * 1. POST /locations - Yoğun konum gönderimi
 * 2. GET /areas - Cache performansı
 * 3. GET /logs - DB sorgu performansı
 */

const autocannon = require('autocannon');

const BASE_URL = 'http://localhost:3000';

// Test konfigürasyonları
const tests = {
  // Test 1: POST /locations - Ana senaryo
  locations: {
    url: `${BASE_URL}/locations`,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // Farklı kullanıcılar, farklı konumlar simüle et
    setupRequest: (req, context) => {
      const userId = `user-${Math.floor(Math.random() * 1000)}`;
      const latitude = 41.0 + Math.random() * 0.1; // İstanbul civarı
      const longitude = 28.9 + Math.random() * 0.2;
      req.body = JSON.stringify({ userId, latitude, longitude });
      return req;
    },
  },

  // Test 2: GET /areas - Cache testi
  areas: {
    url: `${BASE_URL}/areas`,
    method: 'GET',
  },

  // Test 3: GET /logs - DB sorgu testi
  logs: {
    url: `${BASE_URL}/logs`,
    method: 'GET',
  },
};

// Test çalıştır
async function runTest(testName, config) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🚀 Test: ${testName.toUpperCase()}`);
  console.log(`${'='.repeat(60)}\n`);

  const result = await autocannon({
    url: config.url,
    method: config.method || 'GET',
    headers: config.headers,
    body: config.body,
    setupRequest: config.setupRequest,
    connections: 100, // Eş zamanlı bağlantı sayısı
    duration: 10, // Test süresi (saniye)
    pipelining: 1, // Her bağlantıda bekleyen istek sayısı
  });

  // Sonuçları göster
  console.log('\n📊 SONUÇLAR:');
  console.log(`   Toplam İstek: ${result.requests.total}`);
  console.log(`   Başarılı: ${result.requests.total - result.errors}`);
  console.log(`   Hata: ${result.errors}`);
  console.log(`   Saniyede İstek (RPS): ${result.requests.average}`);
  console.log(`   Ortalama Latency: ${result.latency.average.toFixed(2)} ms`);
  console.log(`   P99 Latency: ${result.latency.p99} ms`);
  console.log(
    `   Throughput: ${(result.throughput.average / 1024 / 1024).toFixed(2)} MB/s`,
  );

  return result;
}

// Ana fonksiyon
async function main() {
  console.log('\n🔥 LOAD TEST BAŞLIYOR...');
  console.log('📍 Hedef:', BASE_URL);
  console.log('⏱️  Her test: 10 saniye, 100 eş zamanlı bağlantı\n');

  // Önce areas'ı test et (cache kontrolü)
  await runTest('GET /areas (Cache Test)', tests.areas);

  // Sonra locations'ı test et (ana senaryo)
  await runTest('POST /locations (Ana Senaryo)', tests.locations);

  // Son olarak logs'u test et
  await runTest('GET /logs (DB Query Test)', tests.logs);

  console.log('\n✅ TÜM TESTLER TAMAMLANDI!\n');
}

main().catch(console.error);
