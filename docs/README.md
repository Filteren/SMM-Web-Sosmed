# NextGen SMM Panel - Dokumentasi Lengkap

Platform E-Commerce layanan digital yang menjual interaksi sosial media (Follower, Like, View) dengan integrasi API v1pedia, sistem pembayaran otomatis, dan Chatbot AI WhatsApp.

## Daftar Isi

1. [Instalasi & Setup](#instalasi--setup)
2. [Struktur Project](#struktur-project)
3. [Konfigurasi Environment](#konfigurasi-environment)
4. [Database Setup](#database-setup)
5. [Integrasi Payment Gateway](#integrasi-payment-gateway)
6. [Integrasi Chatbot AI (N8N + WAHA)](#integrasi-chatbot-ai)
7. [Deployment](#deployment)

---

## Instalasi & Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis (untuk BullMQ queue)
- Docker (untuk WAHA WhatsApp API)

### Langkah Instalasi

```bash
# 1. Clone repository
cd jasa-sosmed-v2

# 2. Install dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Edit .env dengan konfigurasi Anda

# 5. Generate Prisma client
npm run db:generate

# 6. Push schema ke database
npm run db:push

# 7. Seed database dengan data awal
npm run db:seed

# 8. Jalankan development server
npm run dev
```

### Login Default
- **Email:** admin@nextgensmm.com
- **Password:** admin123

---

## Struktur Project

```
jasa-sosmed-v2/
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed data
├── src/
│   ├── app/
│   │   ├── (auth)/       # Login pages
│   │   ├── (dashboard)/  # Admin dashboard
│   │   ├── (storefront)/ # Public website
│   │   └── api/          # API routes
│   ├── components/
│   │   ├── ui/           # Shadcn UI components
│   │   ├── dashboard/    # Dashboard components
│   │   └── storefront/   # Frontend components
│   ├── lib/
│   │   ├── prisma.ts     # Prisma client
│   │   ├── auth.ts       # NextAuth config
│   │   ├── v1pedia.ts    # v1pedia API wrapper
│   │   ├── midtrans.ts   # Payment gateway
│   │   └── helpers.ts    # Utility functions
│   └── types/            # TypeScript types
├── docs/                 # Dokumentasi
└── public/               # Static assets
```

---

## Konfigurasi Environment

### File .env

```env
# Database PostgreSQL
DATABASE_URL="postgresql://user:password@localhost:5432/smm_panel"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-dengan-openssl-rand-base64-32"

# V1pedia API
V1PEDIA_API_URL="https://v1pedia.com/api/v2"
V1PEDIA_API_KEY="your-api-key"

# Midtrans (Production)
MIDTRANS_SERVER_KEY="Mid-server-xxx"
MIDTRANS_CLIENT_KEY="Mid-client-xxx"
MIDTRANS_IS_PRODUCTION="true"

# Atau Tripay
TRIPAY_API_KEY="your-tripay-api-key"
TRIPAY_PRIVATE_KEY="your-tripay-private-key"
TRIPAY_MERCHANT_CODE="your-merchant-code"

# Redis untuk Queue
REDIS_URL="redis://localhost:6379"

# OpenAI untuk Chatbot
OPENAI_API_KEY="sk-xxx"

# WAHA WhatsApp API
WAHA_API_URL="http://localhost:3001"
WAHA_API_KEY=""

# App
NEXT_PUBLIC_APP_NAME="NextGen SMM"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
```

---

## Database Setup

### PostgreSQL

**Opsi 1: Local PostgreSQL**
```bash
# Install PostgreSQL
# Windows: Download dari postgresql.org
# Linux: sudo apt install postgresql
# Mac: brew install postgresql

# Buat database
createdb smm_panel
```

**Opsi 2: Supabase (Gratis)**
1. Buka https://supabase.com
2. Buat project baru
3. Copy connection string dari Settings > Database
4. Paste ke DATABASE_URL di .env

**Opsi 3: Neon (Gratis)**
1. Buka https://neon.tech
2. Buat project baru
3. Copy connection string
4. Paste ke DATABASE_URL di .env

### Migrasi Database

```bash
# Development (auto-generate migration)
npm run db:migrate

# Push schema tanpa migration
npm run db:push

# Buka Prisma Studio (GUI)
npm run db:studio
```

---

## Integrasi Payment Gateway

### Opsi 1: Midtrans (Rekomendasi)

#### Langkah 1: Daftar Akun
1. Buka https://dashboard.midtrans.com/register
2. Isi data bisnis lengkap
3. Verifikasi email

#### Langkah 2: Verifikasi Dokumen
Siapkan dokumen:
- KTP pemilik usaha
- NPWP (opsional tapi disarankan)
- Foto selfie dengan KTP
- Bukti kepemilikan website/bisnis

#### Langkah 3: Dapatkan API Keys
1. Login ke Dashboard Midtrans
2. Pilih environment (Sandbox untuk testing, Production untuk live)
3. Pergi ke Settings > Access Keys
4. Copy Server Key dan Client Key

#### Langkah 4: Konfigurasi
```env
MIDTRANS_SERVER_KEY="Mid-server-xxxxxxxxxxxxx"
MIDTRANS_CLIENT_KEY="Mid-client-xxxxxxxxxxxxx"
MIDTRANS_IS_PRODUCTION="false"  # Ubah ke "true" untuk production
```

#### Langkah 5: Setup Webhook
1. Di Dashboard Midtrans, pergi ke Settings > Configuration
2. Set Payment Notification URL: `https://yourdomain.com/api/webhooks/midtrans`
3. Pilih HTTP notification method: POST

#### Metode Pembayaran yang Didukung
- **QRIS** - Semua e-wallet (GoPay, OVO, DANA, ShopeePay, LinkAja)
- **Bank Transfer/VA** - BCA, BNI, BRI, Mandiri, Permata
- **E-Wallet Direct** - GoPay, ShopeePay

### Opsi 2: Tripay

#### Langkah 1: Daftar
1. Buka https://tripay.co.id
2. Klik Daftar dan isi data

#### Langkah 2: Verifikasi
1. Verifikasi email
2. Lengkapi data merchant
3. Upload dokumen (KTP, foto toko)

#### Langkah 3: Dapatkan API Keys
1. Login ke dashboard Tripay
2. Pergi ke menu API
3. Copy API Key dan Private Key

#### Langkah 4: Konfigurasi
```env
TRIPAY_API_KEY="DEV-xxxxxxxxxxxxx"
TRIPAY_PRIVATE_KEY="xxxxx-xxxxx-xxxxx"
TRIPAY_MERCHANT_CODE="T12345"
```

---

## Integrasi Chatbot AI

### Komponen yang Dibutuhkan

1. **WAHA (WhatsApp HTTP API)** - Self-hosted WhatsApp gateway
2. **N8N** - Workflow automation platform
3. **OpenAI API** - AI untuk generate response

### Setup WAHA

#### Langkah 1: Install dengan Docker

```bash
# Buat docker-compose.yml
cat > docker-compose.waha.yml << 'EOF'
version: '3'
services:
  waha:
    image: devlikeapro/waha
    container_name: waha
    ports:
      - "3001:3000"
    environment:
      - WAHA_DEFAULT_ENGINE=WEBJS
      - WAHA_API_KEY=your-secret-key
    volumes:
      - ./waha-data:/app/data
    restart: unless-stopped
EOF

# Jalankan
docker-compose -f docker-compose.waha.yml up -d
```

#### Langkah 2: Pairing WhatsApp
1. Buka http://localhost:3001/dashboard
2. Klik "Start Session"
3. Scan QR Code dengan WhatsApp

### Setup N8N

#### Langkah 1: Install dengan Docker

```bash
# Buat docker-compose.yml
cat > docker-compose.n8n.yml << 'EOF'
version: '3'
services:
  n8n:
    image: n8nio/n8n
    container_name: n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=password
      - GENERIC_TIMEZONE=Asia/Jakarta
    volumes:
      - ./n8n-data:/home/node/.n8n
    restart: unless-stopped
EOF

# Jalankan
docker-compose -f docker-compose.n8n.yml up -d
```

#### Langkah 2: Install WAHA Node di N8N
1. Buka N8N di http://localhost:5678
2. Pergi ke Settings > Community Nodes
3. Install: `@devlikeapro/n8n-nodes-waha`

### Workflow N8N

#### Workflow 1: Payment Reminder

```json
{
  "name": "Payment Reminder",
  "nodes": [
    {
      "name": "Schedule Trigger",
      "type": "n8n-nodes-base.scheduleTrigger",
      "parameters": {
        "rule": {
          "interval": [{ "field": "minutes", "minutesInterval": 10 }]
        }
      }
    },
    {
      "name": "HTTP Request - Get Unpaid Orders",
      "type": "n8n-nodes-base.httpRequest",
      "parameters": {
        "url": "https://yourdomain.com/api/cron/unpaid-orders",
        "method": "GET"
      }
    },
    {
      "name": "Loop - Send WhatsApp",
      "type": "n8n-nodes-base.splitInBatches",
      "parameters": {
        "batchSize": 1
      }
    },
    {
      "name": "WAHA - Send Message",
      "type": "@devlikeapro/n8n-nodes-waha.waha",
      "parameters": {
        "operation": "sendText",
        "chatId": "={{ $json.phone }}@c.us",
        "text": "Halo! Pesanan {{ $json.orderId }} menunggu pembayaran.\n\nTotal: {{ $json.amount }}\nLink: {{ $json.paymentUrl }}\n\nSegera bayar sebelum expired ya!"
      }
    }
  ]
}
```

#### Workflow 2: Payment Success Notification

```json
{
  "name": "Payment Success",
  "nodes": [
    {
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "payment-success",
        "method": "POST"
      }
    },
    {
      "name": "WAHA - Send Success Message",
      "type": "@devlikeapro/n8n-nodes-waha.waha",
      "parameters": {
        "operation": "sendText",
        "chatId": "={{ $json.body.phone }}@c.us",
        "text": "Pembayaran diterima! ✅\n\nPesanan: {{ $json.body.orderId }}\nLayanan: {{ $json.body.serviceName }}\n\nLayanan sedang diproses, kami akan kabari setelah selesai."
      }
    }
  ]
}
```

#### Workflow 3: Order Completed

```json
{
  "name": "Order Completed",
  "nodes": [
    {
      "name": "Webhook",
      "type": "n8n-nodes-base.webhook",
      "parameters": {
        "path": "order-completed",
        "method": "POST"
      }
    },
    {
      "name": "WAHA - Send Completed Message",
      "type": "@devlikeapro/n8n-nodes-waha.waha",
      "parameters": {
        "operation": "sendText",
        "chatId": "={{ $json.body.phone }}@c.us",
        "text": "Selamat! 🎉\n\nPesanan {{ $json.body.orderId }} sudah selesai diproses.\n\nTerima kasih telah menggunakan layanan kami!"
      }
    }
  ]
}
```

---

## Deployment

### Vercel (Rekomendasi untuk Next.js)

1. Push kode ke GitHub
2. Buka https://vercel.com
3. Import repository
4. Set environment variables
5. Deploy

### VPS Manual

```bash
# 1. Setup server (Ubuntu 22.04)
sudo apt update
sudo apt install nodejs npm postgresql redis-server docker.io

# 2. Clone repository
git clone https://github.com/yourusername/jasa-sosmed-v2.git
cd jasa-sosmed-v2

# 3. Install dependencies
npm install

# 4. Setup environment
cp .env.example .env
nano .env  # Edit konfigurasi

# 5. Build
npm run build

# 6. Setup PM2
npm install -g pm2
pm2 start npm --name "smm-panel" -- start
pm2 save
pm2 startup

# 7. Setup Nginx
sudo apt install nginx
sudo nano /etc/nginx/sites-available/smm-panel
```

**Nginx Config:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/smm-panel /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Setup SSL
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## Troubleshooting

### Error: Prisma Client not generated
```bash
npm run db:generate
```

### Error: Database connection failed
- Pastikan PostgreSQL running
- Check DATABASE_URL di .env
- Pastikan database sudah dibuat

### Error: NextAuth session error
- Pastikan NEXTAUTH_SECRET sudah di-set
- Pastikan NEXTAUTH_URL sesuai domain

### WAHA tidak bisa connect
- Pastikan Docker running
- Check port 3001 tidak terpakai
- Scan ulang QR Code jika expired

---

## Support

Untuk bantuan lebih lanjut:
- Email: support@nextgensmm.com
- WhatsApp: 081234567890
