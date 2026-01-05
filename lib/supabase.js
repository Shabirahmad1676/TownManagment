import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';


const supabaseUrl = 'https://cnrirxtdlsvpeumjlkgz.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNucmlyeHRkbHN2cGV1bWpsa2d6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc1NDAxNDcsImV4cCI6MjA4MzExNjE0N30.gxeFVgt2vtj9npws2YGxscBseFGQ-rmdRMypLmWk-jY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
    },
});
