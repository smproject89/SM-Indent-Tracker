# Supabase Setup Guide

Follow these steps to set up your Supabase database for the Indent Order Tracking Dashboard.

## Step 1: Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project" or "Sign Up"
3. Sign up with GitHub, Google, or email

## Step 2: Create New Project

1. Click "New Project"
2. Fill in the details:
   - **Name**: `indent-tracker` (or any name you prefer)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose closest to Indonesia (e.g., Singapore)
   - **Pricing Plan**: Free tier is sufficient
3. Click "Create new project"
4. Wait 2-3 minutes for setup to complete

## Step 3: Create Database Table

1. In your Supabase dashboard, go to **Table Editor** (left sidebar)
2. Click "Create a new table"
3. Use the following configuration:

**Table Name**: `orders`

**Columns**:
| Name | Type | Default Value | Primary | Nullable |
|------|------|---------------|---------|----------|
| id | uuid | gen_random_uuid() | ✓ | ✗ |
| created_at | timestamptz | now() | | ✗ |
| updated_at | timestamptz | now() | | ✗ |
| customer_name | text | | | ✗ |
| sales_pic | text | | | ✗ |
| invoice_number | text | | | |
| po_number | text | | | ✗ |
| po_date | date | | | |
| po_received_date | date | | | |
| po_processed_date | date | | | |
| pi_hikvision | text | | | |
| estimated_production_date | date | | | |
| expected_production_date | date | | | |
| actual_production_date | date | | | |
| production_notes | text | | | |
| estimated_delivery_date | date | | | |
| estimated_arrival_date | date | | | |
| item_types | text | | | |
| item_quantities | text | | | |
| order_notes | text | | | |

4. Click "Save"

**Or use this SQL** (go to SQL Editor instead):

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

-- Create policy to allow all authenticated users to read
CREATE POLICY "Enable read access for authenticated users" ON orders
  FOR SELECT
  USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- Create policy to allow all authenticated users to insert
CREATE POLICY "Enable insert access for authenticated users" ON orders
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- Create policy to allow all authenticated users to update
CREATE POLICY "Enable update access for authenticated users" ON orders
  FOR UPDATE
  USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- Create policy to allow all authenticated users to delete
CREATE POLICY "Enable delete access for authenticated users" ON orders
  FOR DELETE
  USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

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

## Step 4: Get API Credentials

1. Go to **Project Settings** (gear icon in sidebar)
2. Click on **API** in the left menu
3. Copy these values (you'll need them):
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (the `anon` `public` key)

## Step 5: Configure Application

1. Open `config.js` in your project folder
2. Replace the placeholder values:

```javascript
const SUPABASE_URL = 'YOUR_PROJECT_URL_HERE';
const SUPABASE_KEY = 'YOUR_ANON_KEY_HERE';
```

## Step 6: Test Connection

1. Open `index.html` in your browser
2. Check the browser console (F12) for any errors
3. Try adding a test order manually
4. Check Supabase Table Editor to see if the data appears

## Step 7: Deploy to GitHub Pages

1. Create a new GitHub repository
2. Push your code:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

3. Enable GitHub Pages:
   - Go to repository Settings
   - Navigate to "Pages"
   - Source: Deploy from branch
   - Branch: `main`, folder: `/ (root)`
   - Click Save

4. Your app will be live at: `https://YOUR-USERNAME.github.io/YOUR-REPO/`

## Security Notes

⚠️ **Important**: The `anon` key is safe to expose publicly as long as Row Level Security (RLS) is properly configured.

✅ **RLS is enabled** in the SQL above, allowing public access for this use case.

🔒 If you need stricter security later:
- Enable Supabase Authentication
- Update RLS policies to check user roles
- Implement login/logout functionality

## Troubleshooting

**Error: "Failed to fetch"**
- Check if SUPABASE_URL and SUPABASE_KEY are correct
- Check browser console for CORS errors
- Verify RLS policies are set correctly

**Data not appearing**
- Check Supabase Table Editor to see if data was saved
- Check browser console for JavaScript errors
- Verify table name is exactly `orders`

**Need help?**
- Supabase Docs: https://supabase.com/docs
- GitHub Issues: Create an issue in your repository

---

**Next Steps**: After completing setup, proceed to use the application! 🚀
