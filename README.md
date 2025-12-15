# 📦 Indent Order Tracker

A modern, professional web dashboard for tracking indent orders from PO to delivery. Built with vanilla JavaScript and Supabase, designed for sales teams to monitor order status with real-time warnings and insights.

![Status](https://img.shields.io/badge/status-ready-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

### 📊 Dashboard & Analytics
- **Summary Cards** - Real-time overview of total, in-production, completed, and warned orders
- **Admin View** - Complete order management with full CRUD operations
- **Sales View** - Filtered dashboard for individual sales personnel
- **Advanced Search** - Search across customer names, PO numbers, invoices, and more
- **Smart Filters** - Filter by status, warnings, sales person, and date ranges

### 📤 Data Management
- **Excel Upload** - Bulk import orders from Excel files (.xlsx, .xls)
- **Manual Entry** - Add and edit orders with comprehensive form
- **Excel Export** - Export filtered data to Excel for reporting
- **Real-time Sync** - All changes instantly reflected across users

### ⚠️ Warning System
Automatic warnings for:
- Missing production estimates
- Overdue production dates
- Orders exceeding customer expectations
- Delayed deliveries

### 🎨 Modern UI/UX
- **Glassmorphism Design** - Modern blur effects and translucent cards
- **Dark Mode** - Eye-friendly dark theme with light mode toggle
- **Responsive** - Works seamlessly on desktop, tablet, and mobile
- **Smooth Animations** - Polished micro-interactions throughout

### 📋 Complete Order Tracking
Track 21 data points per order:
- Customer & Sales information
- PO and Invoice numbers
- Date tracking (PO, received, processed, production, delivery)
- Production status and estimates
- Delivery timelines (ETD/ETA)
- Item types and quantities
- Custom notes and remarks

## 🚀 Quick Start

### Prerequisites
- A Supabase account (free tier works perfectly)
- GitHub account for deployment
- Modern web browser

### Setup Instructions

**1. Clone or Download**
```bash
git clone <your-repository-url>
cd indent-tracker
```

**2. Set Up Supabase Database**

Follow the detailed instructions in [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md):
- Create a Supabase project
- Run the provided SQL to create the `orders` table
- Get your API credentials

**3. Configure Application**

Edit `config.js` and replace with your Supabase credentials:
```javascript
const SUPABASE_URL = 'https://your-project.supabase.co';
const SUPABASE_KEY = 'your-anon-key-here';
```

**4. Test Locally**

Simply open `index.html` in your browser. That's it! No build step required.

**5. Deploy to GitHub Pages**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

Then enable GitHub Pages in your repository settings:
- Go to **Settings → Pages**
- Source: **Deploy from branch**
- Branch: **main** / **root**
- Save

Your app will be live at: `https://YOUR-USERNAME.github.io/YOUR-REPO/`

## 📖 User Guide

### For Admins

**Adding Orders Manually:**
1. Click **"➕ Add Order"**
2. Fill in the required fields (Customer, Sales PIC, PO Number)
3. Add optional production and delivery dates
4. Click **"Save Order"**

**Uploading from Excel:**
1. Click **"📤 Upload Excel"**
2. Select your Excel file
3. Preview the data (first 5 rows shown)
4. Click **"Import Data"**

**Exporting Data:**
1. Apply any filters you want (status, sales person, etc.)
2. Click **"📥 Export Excel"**
3. File downloads automatically with current date

**Managing Orders:**
- 👁️ **View** - See all order details
- ✏️ **Edit** - Update order information
- 🗑️ **Delete** - Remove order (with confirmation)

### For Sales Personnel

**Viewing Your Orders:**
1. Switch to **"Sales View"** in the header
2. Select your name from the dropdown
3. See only your customers' orders

**Monitoring Warnings:**
- 🔴 **Red badges** - Critical (overdue, late)
- 🟡 **Yellow badges** - Warning (no estimate)
- 🟢 **Green badges** - All OK

## 📊 Excel File Format

When uploading Excel files, use these column headers (Indonesian or English):

| Indonesian | English Alternative |
|------------|---------------------|
| Customer Name | customer_name |
| Sales PIC | sales_pic |
| Nomor Invoice | Invoice Number |
| Nomor PO | PO Number |
| Tanggal PO | PO Date |
| Tanggal PO diterima | PO Received Date |
| Tanggal PO diproses | PO Processed Date |
| No. PI Hikvision | PI Hikvision |
| Tanggal Estimasi Selesai Produksi | Estimated Production Date |
| Expected Estimasi Selesai Produksi | Expected Production Date |
| Tanggal Selesai Produksi | Actual Production Date |
| Keterangan Tambahan Tentang Proses Produksi | Production Notes |
| Tanggal Estimate Time Delivery | ETD |
| Tanggal Estimate Time Arrival | ETA |
| List Type Barang | Item Types |
| Quantity Type Barang | Item Quantities |
| Kolom keterangan | Order Notes |

The app will auto-detect column names in either language!

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: Supabase (PostgreSQL)
- **Libraries**:
  - SheetJS (xlsx) - Excel parsing
  - Chart.js - Data visualization
  - Supabase JS Client
- **Hosting**: GitHub Pages (static)
- **Design**: Custom CSS with CSS Variables

## 🔒 Security

- Row Level Security (RLS) enabled on Supabase
- Public `anon` key is safe to expose (RLS controls access)
- Input sanitization to prevent XSS
- All database queries use parameterized statements

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## 📄 License

This project is licensed under the MIT License.

## 🙋 Support

For issues or questions:
1. Check the [SUPABASE_SETUP.md](SUPABASE_SETUP.md) guide
2. Review browser console for errors
3. Verify Supabase credentials in `config.js`
4. Create an issue in this repository

## 🎯 Roadmap

- [ ] Real-time collaboration with Supabase subscriptions
- [ ] Advanced analytics dashboard
- [ ] Email notifications for warnings
- [ ] Mobile app (React Native)
- [ ] PDF report generation
- [ ] User authentication and roles
- [ ] Audit log for changes

---

**Made with ❤️ for efficient order tracking**
