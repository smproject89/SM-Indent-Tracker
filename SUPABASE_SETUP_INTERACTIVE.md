# 🚀 Supabase Setup - Step by Step Guide

Ikuti langkah ini untuk setup database Supabase Anda. Prosesnya hanya **5-10 menit**!

---

## Step 1: Create Supabase Account

**Anda sudah buka:** https://supabase.com ✓

**Langkah:**

1. ✅ Klik tombol **"Start your project"** atau **"Sign in"** (jika sudah punya akun)

2. Pilih metode sign up:
   - **GitHub** (recommended - paling cepat)
   - **Google**
   - **Email** (perlu verifikasi email)

3. Setelah sign in, Anda akan masuk ke **Supabase Dashboard**

> 💡 **Tip:** Gunakan GitHub atau Google untuk sign up paling cepat (tidak perlu verifikasi email)

---

## Step 2: Create New Project

Setelah masuk dashboard:

**Langkah:**

1. Klik **"New Project"** (tombol hijau besar)

2. Isi form:
   - **Organization**: Pilih organization Anda (atau buat baru)
   - **Name**: Ketik `indent-tracker` (atau nama lain yang Anda suka)
   - **Database Password**: Buat password yang kuat
     - ⚠️ **PENTING**: Simpan password ini! Anda akan butuh nanti
     - Contoh: `MyStr0ngP@ssw0rd2024!`
   - **Region**: Pilih **Singapore** (paling dekat dengan Indonesia)
   - **Pricing Plan**: **Free** (sudah dipilih default)

3. Klik **"Create new project"**

4. ⏳ Tunggu **2-3 menit** - Supabase sedang menyiapkan database Anda

> 💡 **Tip**: Simpan password di tempat aman (notepad, password manager, dll)

---

## Step 3: Create Database Table

Setelah project ready:

**Opsi A: Via SQL Editor (Recommended - Paling Mudah)**

1. Di sidebar kiri, klik **"SQL Editor"** (ikon ⚡)

2. Klik **"New query"**

3. Copy & Paste SQL berikut ke editor:

```sql
-- Create orders table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  
  -- Core Order Information
  customer_name TEXT NOT NULL,
  sales_pic TEXT NOT NULL,
  invoice_number TEXT,
  po_number TEXT NOT NULL,
  po_date DATE,
  po_received_date DATE,
  po_processed_date DATE,
  
  -- Production Tracking
  pi_hikvision TEXT,
  estimated_production_date DATE,
  expected_production_date DATE,
  actual_production_date DATE,
  production_notes TEXT,
  
  -- Delivery Information
  estimated_delivery_date DATE,
  estimated_arrival_date DATE,
  
  -- Order Details
  item_types TEXT,
  item_quantities TEXT,
  order_notes TEXT
);

-- Create index for faster queries
CREATE INDEX idx_orders_sales_pic ON orders(sales_pic);
CREATE INDEX idx_orders_customer_name ON orders(customer_name);
CREATE INDEX idx_orders_po_number ON orders(po_number);

-- Enable Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (public access for now)
CREATE POLICY "Enable all access for anon users" ON orders
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

4. Klik **"Run"** (atau tekan Ctrl+Enter / Cmd+Enter)

5. ✅ Anda akan lihat pesan **"Success. No rows returned"**

**Opsi B: Via Table Editor**

1. Klik **"Table Editor"** di sidebar
2. Klik **"Create a new table"**
3. Masukkan kolom satu per satu (lebih lambat, tidak direkomendasikan)

> 💡 **Saya sarankan Opsi A (SQL Editor)** karena lebih cepat dan sudah include semua index & trigger!

---

## Step 4: Get API Credentials

Sekarang kita ambil credentials untuk connect aplikasi ke database:

**Langkah:**

1. Klik ⚙️ **"Project Settings"** di sidebar (paling bawah)

2. Klik **"API"** di menu kiri

3. Scroll ke bagian **"Project API keys"**

4. Copy **2 nilai** ini:

   **A. Project URL:**
   ```
   https://xxxxxxxxxxxxx.supabase.co
   ```
   
   **B. anon public key** (bukan service_role key!):
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJl...
   ```
   (key ini panjang sekali, pastikan copy lengkap!)

> ⚠️ **PENTING**: Copy yang **anon** / **public** key, BUKAN yang **service_role** key!

---

## Step 5: Update config.js

Sekarang masukkan credentials ke aplikasi Anda:

**Langkah:**

1. Buka file **`config.js`** di folder project Anda

2. Ganti nilai berikut:

**SEBELUM:**
```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

**SESUDAH:**
```javascript
const SUPABASE_URL = 'https://xxxxxxxxxxxxx.supabase.co'; // paste URL Anda
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'; // paste key Anda
```

3. **Save** file config.js (Ctrl+S / Cmd+S)

---

## Step 6: Test Aplikasi!

**Langkah:**

1. Buka **`index.html`** di browser Anda

2. ✅ Seharusnya **TIDAK ADA** error "Configuration Error"

3. Coba add order pertama:
   - Klik **"➕ Add Order"**
   - Isi form (minimal Customer Name, Sales PIC, PO Number)
   - Klik **"Save Order"**

4. ✅ Anda akan lihat toast hijau **"Order added successfully!"**

5. ✅ Order muncul di table!

**Atau test dengan sample data:**

1. Buka **`sample-data-generator.html`**
2. Klik **"Download Sample Excel"**
3. Di aplikasi utama, klik **"Upload Excel"**
4. Upload file yang baru di-download
5. Klik **"Import Data"**
6. ✅ 10 sample orders masuk ke database!

---

## ✅ Checklist Setup

Pastikan semua ini sudah selesai:

- [ ] ✅ Buat akun Supabase
- [ ] ✅ Create project `indent-tracker`
- [ ] ✅ Run SQL untuk create table `orders`
- [ ] ✅ Copy Project URL
- [ ] ✅ Copy anon key
- [ ] ✅ Update `config.js` dengan credentials
- [ ] ✅ Test aplikasi - add order berhasil

---

## 🎉 Selesai!

Aplikasi Anda sudah **LIVE** dan terkoneksi ke database cloud!

**Langkah selanjutnya:**

1. **Deploy ke GitHub Pages** (ikuti README.md)
2. **Share URL** ke team Anda
3. **Upload data** dari Excel atau input manual
4. **Mulai tracking** orders!

---

## 🆘 Troubleshooting

**Error: "Failed to fetch"**
- ❌ Check internet connection
- ❌ Pastikan Project URL dan anon key benar
- ❌ Pastikan tidak ada typo di config.js

**Error: "permission denied for table orders"**
- ❌ Pastikan RLS policy sudah dibuat (jalankan SQL di Step 3)
- ❌ Pastikan menggunakan **anon** key, bukan service_role key

**Data tidak muncul:**
- ❌ Check browser console (F12) untuk error
- ❌ Reload page (Ctrl+R / Cmd+R)
- ❌ Check di Supabase Table Editor apakah data ada

**Butuh bantuan?**
- Tanyakan saya! Saya siap bantu 😊

---

## 📚 Resources

- Supabase Docs: https://supabase.com/docs
- SQL Basics: https://supabase.com/docs/guides/database
- Row Level Security: https://supabase.com/docs/guides/auth/row-level-security

**Happy tracking! 🚀📦**
