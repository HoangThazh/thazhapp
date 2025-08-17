import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

// Thay thế bằng thông tin Supabase của bạn
const supabaseUrl = 'https://rudsxdfrlvauempabyiu.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZHN4ZGZybHZhdWVtcGFieWl1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUzOTcxNDMsImV4cCI6MjA3MDk3MzE0M30.Qr0RihZBDKRBoQjlDu61cReH2etyJEfpcVQuxzqLl2M';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
