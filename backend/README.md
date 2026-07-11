# BabyCare Store API

API Backend untuk BabyCare Online Store - Proyek UAS

## 📦 Instalasi

```bash
cd backend
npm install
```

## ⚙️ Konfigurasi

1. Copy `.env.example` menjadi `.env`
2. Sesuaikan konfigurasi database dan WhatsApp API
3. Import database: `mysql -u root -p < database.sql`

## 🚀 Menjalankan Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

Server akan berjalan di `http://localhost:3000`

## 📡 API Endpoints

### Products
- `GET /api/products` - Semua produk
- `GET /api/products/:id` - Produk by ID
- `GET /api/products/category/:category` - Filter by kategori
- `POST /api/products` - Tambah produk
- `PUT /api/products/:id` - Update produk
- `DELETE /api/products/:id` - Hapus produk

### Auth
- `POST /api/auth/register` - Daftar user baru
- `POST /api/auth/login` - Login
- `GET /api/auth/users` - Semua user (admin)

### Orders
- `POST /api/orders/checkout` - Checkout + notif WA
- `GET /api/orders` - Semua pesanan (admin)
- `GET /api/orders/track/:resi` - Lacak paket
- `GET /api/orders/user/:email` - History by user
- `GET /api/orders/:id` - Detail pesanan
- `PUT /api/orders/:id/status` - Update status

## 🚂 Deploy ke Railway

1. Push code ke GitHub repo
2. Login ke [Railway.app](https://railway.app)
3. New Project → Deploy from GitHub
4. Pilih repo Anda
5. Tambahkan MySQL Database dari Railway
6. Set Environment Variables:
   - `PORT=3000`
   - `DB_HOST` (dari Railway MySQL)
   - `DB_USER` (dari Railway MySQL)
   - `DB_PASSWORD` (dari Railway MySQL)
   - `DB_NAME=babycare_db`
   - `WA_API_TOKEN` (opsional)
   - `WA_API_URL` (opsional)
   - `OWNER_PHONE` (opsional)
7. Deploy!

Base URL setelah deploy: `https://your-app.railway.app`

## 📮 Postman Collection

Import file `BabyCare_API.postman_collection.json` ke Postman untuk testing.

## 📝 Catatan WhatsApp API

Untuk notifikasi WA ke owner, gunakan service seperti:
- [Fonnte.com](https://fonnte.com)
- [Wablas.com](https://wablas.com)
- Atau WhatsApp Business API lainnya

Jika tidak diset, API tetap berfungsi tanpa notifikasi WA.

## 👨‍💼 Admin Default

- Email: `admin@babycare.com`
- Password: `admin123`

## 📄 Lisensi

Dibuat untuk keperluan UAS
