# Panduan Deployment ke VPS Hostinger

Dokumentasi lengkap untuk deploy aplikasi Jasa Sosmed ke VPS.

## Daftar Isi

1. [Persiapan VPS](#1-persiapan-vps)
2. [Install Dependencies](#2-install-dependencies)
3. [Upload Project](#3-upload-project)
4. [Konfigurasi Environment](#4-konfigurasi-environment)
5. [Setup Database](#5-setup-database)
6. [Build & Run Aplikasi](#6-build--run-aplikasi)
7. [Setup PM2](#7-setup-pm2)
8. [Setup Nginx](#8-setup-nginx)
9. [Setup SSL](#9-setup-ssl)
10. [Setup Cron Job Auto Sync](#10-setup-cron-job-auto-sync)
11. [Monitoring & Maintenance](#11-monitoring--maintenance)

---

## 1. Persiapan VPS

### Spesifikasi Minimum
- **RAM**: 2GB (rekomendasi 4GB)
- **CPU**: 1 Core (rekomendasi 2 Core)
- **Storage**: 20GB SSD
- **OS**: Ubuntu 22.04 LTS

### Akses VPS
```bash
# Via Terminal/PowerShell
ssh root@IP_VPS_ANDA

# Atau gunakan PuTTY/WinSCP
```

---

## 2. Install Dependencies

### Update System
```bash
sudo apt update && sudo apt upgrade -y
```

### Install Node.js 20
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v  # Pastikan v20.x.x
npm -v
```

### Install PM2 (Process Manager)
```bash
sudo npm install -g pm2
```

### Install Nginx
```bash
sudo apt install -y nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### Install PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql
```

### Setup Database PostgreSQL
```bash
# Masuk ke PostgreSQL
sudo -u postgres psql

# Buat user dan database
CREATE USER smm_user WITH PASSWORD 'password_aman_anda';
CREATE DATABASE smm_panel OWNER smm_user;
GRANT ALL PRIVILEGES ON DATABASE smm_panel TO smm_user;
\q
```

---

## 3. Upload Project

### Opsi A: Via Git (Rekomendasi)
```bash
cd /var/www
git clone https://github.com/username/jasa-sosmed-v2.git
cd jasa-sosmed-v2
```

### Opsi B: Via WinSCP

1. **Buka WinSCP**
2. **Login ke VPS:**
   - Host: IP VPS Anda
   - Username: root
   - Password: Password VPS Anda
   - Port: 22

3. **Upload folder project:**
   - Navigasi ke `/var/www/` di panel kanan
   - Drag & drop folder project dari komputer Anda
   - **JANGAN upload folder:** `node_modules`, `.next`, `.env`

4. **Set permission:**
```bash
sudo chown -R www-data:www-data /var/www/jasa-sosmed-v2
sudo chmod -R 755 /var/www/jasa-sosmed-v2
```

---

## 4. Konfigurasi Environment

### Buat file .env
```bash
cd /var/www/jasa-sosmed-v2
nano .env
```

### Isi file .env:
```env
# Database
DATABASE_URL="postgresql://smm_user:password_aman_anda@localhost:5432/smm_panel?schema=public"

# NextAuth
NEXTAUTH_URL="https://domain-anda.com"
NEXTAUTH_SECRET="generate-dengan-openssl-rand-base64-32"

# V1pedia API
V1PEDIA_API_URL="https://v1pedia.com/api"
V1PEDIA_API_ID="api_id_anda"
V1PEDIA_API_KEY="api_key_anda"
V1PEDIA_SECRET_KEY="secret_key_anda"

# Cron Job Secret (untuk auto sync)
CRON_SECRET="buat-secret-random-panjang-dan-aman"

# Auto Sync Interval (dalam milidetik)
AUTO_SYNC_INTERVAL="60000"

# App Settings
NEXT_PUBLIC_APP_NAME="Jasa Sosmed"
NEXT_PUBLIC_APP_URL="https://domain-anda.com"
```

### Generate NEXTAUTH_SECRET
```bash
openssl rand -base64 32
```

### Generate CRON_SECRET
```bash
openssl rand -base64 32
```

---

## 5. Setup Database

### Install dependencies & generate Prisma
```bash
cd /var/www/jasa-sosmed-v2
npm install
npx prisma generate
npx prisma db push
```

### (Opsional) Seed data awal
```bash
npx prisma db seed
```

---

## 6. Build & Run Aplikasi

### Build aplikasi
```bash
npm run build
```

### Test run (pastikan tidak error)
```bash
npm start
# Tekan Ctrl+C untuk stop
```

---

## 7. Setup PM2

### Buat ecosystem file
```bash
nano ecosystem.config.js
```

### Isi file:
```javascript
module.exports = {
  apps: [{
    name: 'jasa-sosmed',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/jasa-sosmed-v2',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
};
```

### Start dengan PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup  # Ikuti instruksi yang muncul
```

### Perintah PM2 Berguna
```bash
pm2 status          # Cek status
pm2 logs            # Lihat logs
pm2 restart all     # Restart
pm2 stop all        # Stop
pm2 delete all      # Hapus semua
```

---

## 8. Setup Nginx

### Buat konfigurasi Nginx
```bash
sudo nano /etc/nginx/sites-available/jasa-sosmed
```

### Isi file:
```nginx
server {
    listen 80;
    server_name domain-anda.com www.domain-anda.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }
}
```

### Aktifkan konfigurasi
```bash
sudo ln -s /etc/nginx/sites-available/jasa-sosmed /etc/nginx/sites-enabled/
sudo nginx -t  # Test konfigurasi
sudo systemctl restart nginx
```

---

## 9. Setup SSL (HTTPS)

### Install Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Generate SSL
```bash
sudo certbot --nginx -d domain-anda.com -d www.domain-anda.com
```

### Auto-renew SSL
```bash
sudo certbot renew --dry-run
```

---

## 10. Setup Cron Job Auto Sync

### ⚠️ PENTING: Ini adalah cara yang direkomendasikan untuk production!

Cron job akan otomatis sync status order dari V1pedia setiap interval tertentu.

### Langkah 1: Pastikan CRON_SECRET sudah di-set
```bash
# Cek di file .env
cat /var/www/jasa-sosmed-v2/.env | grep CRON_SECRET
```

### Langkah 2: Test endpoint manual
```bash
# Ganti SECRET_ANDA dengan nilai CRON_SECRET di .env
curl "https://domain-anda.com/api/cron/sync-orders?secret=SECRET_ANDA"
```

Response sukses:
```json
{
  "success": true,
  "timestamp": "2025-12-05T...",
  "total": 5,
  "synced": 5,
  "completed": 2,
  "failed": 0,
  "statusChanges": [...]
}
```

### Langkah 3: Setup Cron Job

#### Via Terminal SSH:
```bash
# Buka crontab editor
crontab -e

# Pilih editor (nano = 1)
```

#### Tambahkan baris berikut:
```bash
# Auto sync order status setiap 1 menit
* * * * * curl -s "https://domain-anda.com/api/cron/sync-orders?secret=SECRET_ANDA" >> /var/log/order-sync.log 2>&1

# Auto sync setiap 2 menit (alternatif)
# */2 * * * * curl -s "https://domain-anda.com/api/cron/sync-orders?secret=SECRET_ANDA" >> /var/log/order-sync.log 2>&1

# Auto sync setiap 5 menit (lebih hemat resource)
# */5 * * * * curl -s "https://domain-anda.com/api/cron/sync-orders?secret=SECRET_ANDA" >> /var/log/order-sync.log 2>&1
```

#### Simpan dan keluar:
- Nano: `Ctrl+X`, lalu `Y`, lalu `Enter`
- Vim: `:wq`

### Langkah 4: Verifikasi Cron Job
```bash
# List semua cron job
crontab -l

# Cek log sync
tail -f /var/log/order-sync.log
```

### Via WinSCP (Alternatif):

1. **Connect ke VPS via WinSCP**
2. **Buka terminal:** Commands → Open Terminal
3. **Jalankan:** `crontab -e`
4. **Tambahkan baris cron job**
5. **Simpan**

---

## 11. Monitoring & Maintenance

### Cek Status Aplikasi
```bash
pm2 status
pm2 logs jasa-sosmed --lines 100
```

### Cek Log Cron Sync
```bash
tail -100 /var/log/order-sync.log
```

### Restart Aplikasi
```bash
pm2 restart jasa-sosmed
```

### Update Aplikasi
```bash
cd /var/www/jasa-sosmed-v2
git pull origin main
npm install
npx prisma generate
npx prisma db push
npm run build
pm2 restart jasa-sosmed
```

### Backup Database
```bash
pg_dump -U smm_user smm_panel > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
psql -U smm_user smm_panel < backup_20251205.sql
```

---

## Troubleshooting

### Error: Port 3000 already in use
```bash
sudo lsof -i :3000
kill -9 PID_NUMBER
pm2 restart jasa-sosmed
```

### Error: Permission denied
```bash
sudo chown -R $USER:$USER /var/www/jasa-sosmed-v2
```

### Error: Database connection failed
```bash
# Cek PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Error: Nginx 502 Bad Gateway
```bash
# Cek apakah aplikasi running
pm2 status

# Restart aplikasi
pm2 restart jasa-sosmed

# Cek log
pm2 logs jasa-sosmed
```

### Error: SSL Certificate expired
```bash
sudo certbot renew
sudo systemctl restart nginx
```

---

## Checklist Deployment

- [ ] VPS sudah ready dengan Ubuntu 22.04
- [ ] Node.js 20 terinstall
- [ ] PostgreSQL terinstall dan database dibuat
- [ ] Project di-upload ke /var/www/jasa-sosmed-v2
- [ ] File .env sudah dikonfigurasi
- [ ] `npm install` berhasil
- [ ] `npx prisma db push` berhasil
- [ ] `npm run build` berhasil
- [ ] PM2 running dan auto-start enabled
- [ ] Nginx configured dan running
- [ ] SSL certificate installed
- [ ] Cron job untuk auto sync sudah di-setup
- [ ] Test order flow: Create → Pay → Auto-process → Auto-sync status

---

## Kontak Support

Jika ada masalah saat deployment, cek:
1. Log PM2: `pm2 logs`
2. Log Nginx: `sudo tail -100 /var/log/nginx/error.log`
3. Log Cron: `tail -100 /var/log/order-sync.log`
