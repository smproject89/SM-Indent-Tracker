-- ============================================
-- INDENT TRACKER - Database Setup SQL
-- ============================================
-- Copy seluruh file ini, paste ke Supabase SQL Editor, lalu klik RUN
-- ============================================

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

-- ============================================
-- SELESAI! 
-- Setelah berhasil run, Anda akan lihat:
-- "Success. No rows returned"
-- ============================================
