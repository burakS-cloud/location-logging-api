# 📍 Konum Loglama API'si

Kullanıcılardan konum bilgisi alarak, önceden tanımlanmış coğrafi alanlara (geofence) girip girmediğini kontrol eden ve bu olayları loglayan bir API.

## 🛠️ Teknolojiler

- **Backend Framework:** NestJS
- **Dil:** TypeScript
- **Veritabanı:** PostgreSQL
- **ORM:** Prisma
- **Cache:** Redis (keyv)
- **Containerization:** Docker

---

## 🚀 Hızlı Başlangıç

### Gereksinimler

- [Node.js](https://nodejs.org/) (v18+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### 1. Projeyi Klonla

```bash
git clone <repo-url>
cd location-logging-api
```

### 2. Bağımlılıkları Yükle

```bash
npm install
```

### 3. Docker ile PostgreSQL ve Redis'i Başlat

```bash
docker-compose up -d
```

Bu komut:
- ✅ PostgreSQL (port 5432)
- ✅ Redis (port 6379)

containerlarını başlatır.

### 4. Environment Dosyasını Oluştur

`.env` dosyası oluştur:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/location_db"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 5. Veritabanı Migration'ları Çalıştır

```bash
npx prisma migrate deploy
```

### 6. Uygulamayı Başlat

```bash
# Development mode
npm run start:dev
```

Uygulama `http://localhost:3000` adresinde çalışacak.

---

## 📡 API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `POST` | `/locations` | Kullanıcı konumu gönder |
| `GET` | `/logs` | Loglanmış alan girişlerini listele |
| `POST` | `/areas` | Yeni coğrafi alan ekle |
| `GET` | `/areas` | Tanımlı alanları listele |

---

## 📮 Postman Collection

Projeye dahil olan `postman_collection.json` dosyasını Postman'e import ederek tüm endpoint'leri kolayca test edebilirsiniz:

1. Postman'i açın
2. **Import** → **Upload Files**
3. `postman_collection.json` dosyasını seçin
4. Collection otomatik olarak yüklenecek

---

## 🧪 API Test Örnekleri

### 1. Yeni Alan Oluştur

```bash
curl -X POST http://localhost:3000/areas \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Taksim Meydanı",
    "latitude": 41.037,
    "longitude": 28.985,
    "radius": 500
  }'
```

### 2. Konum Gönder

```bash
curl -X POST http://localhost:3000/locations \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "latitude": 41.037,
    "longitude": 28.985
  }'
```

### 3. Logları Listele

```bash
# Tüm loglar
curl http://localhost:3000/logs

# Kullanıcıya göre filtrele
curl "http://localhost:3000/logs?userId=user-123"
```

### 4. Alanları Listele

```bash
curl http://localhost:3000/areas
```

---

## 🏗️ Proje Yapısı

```
src/
├── app.module.ts          # Ana modül
├── main.ts                # Uygulama giriş noktası
├── prisma/
│   ├── prisma.module.ts   # Prisma modülü
│   └── prisma.service.ts  # Veritabanı servisi
├── areas/
│   ├── areas.controller.ts
│   ├── areas.service.ts
│   └── dto/
├── locations/
│   ├── locations.controller.ts
│   ├── locations.service.ts  # Geofence hesaplama
│   └── dto/
└── logs/
    ├── logs.controller.ts
    └── logs.service.ts
```

---

## ⚡ Performans Optimizasyonları

### 1. Redis Cache
- Alanlar (areas) Redis'te cache'lenir
- TTL: 60 saniye
- Cache-aside pattern kullanılır

### 2. Veritabanı Index'leri
- `userId` - Kullanıcıya göre log sorguları
- `areaId` - Alana göre log sorguları
- `enteredAt` - Zamana göre sıralama

### 3. Duplicate Log Engelleme
- Aynı kullanıcı, aynı alan için 1 dakika içinde tekrar log oluşturulmaz

---

## 🔧 Geliştirme

### Prisma Studio (DB GUI)

```bash
npx prisma studio
```

### Redis CLI

```bash
docker exec -it location-api-redis redis-cli
```

### Logları İzle

```bash
docker-compose logs -f
```

---

## 🧹 Temizlik

```bash
# Container'ları durdur
docker-compose down

# Volume'ları da sil (veriler silinir!)
docker-compose down -v
```

---

## 📝 Notlar

- Geofence kontrolü için [Haversine formülü](https://en.wikipedia.org/wiki/Haversine_formula) kullanılır
- Redis cache Docker üzerinden sağlanır (localhost:6379)
