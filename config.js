// Supabase Configuration
// Replace these with your actual Supabase credentials
// Get them from: Supabase Dashboard > Project Settings > API

const SUPABASE_URL = 'https://rggoftjejyjyulsufutz.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnZ29mdGplanlqeXVsc3VmdXR6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjQzNTYsImV4cCI6MjA4MDg0MDM1Nn0.FyqC5nRYh_RzGNzv6VWPATC0ZGtA9W29gIUWZOrTbjg';

// Initialize Supabase client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Table name
const ORDERS_TABLE = 'orders';

// Application configuration
const APP_CONFIG = {
    itemsPerPage: 20,
    dateFormat: 'id-ID', // Indonesian date format
    theme: 'dark', // 'light' or 'dark'
    enableNotifications: true,
    warningThresholdDays: 3, // Show warning if estimate is within 3 days and still empty
};

// Export for use in other files
window.APP_CONFIG = APP_CONFIG;
window.ORDERS_TABLE = ORDERS_TABLE;
window.supabase = supabase;
