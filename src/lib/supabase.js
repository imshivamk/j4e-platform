import { createClient } from '@supabase/supabase-js';

// Validate environment variables
const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

// Add detailed error handling
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase Configuration Error:', {
    hasUrl: !!supabaseUrl,
    hasKey: !!supabaseAnonKey,
    envVars: import.meta.env
  });
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

// Validate URL format
try {
  new URL(supabaseUrl);
} catch (error) {
  console.error('Invalid Supabase URL:', supabaseUrl);
  throw new Error('Invalid Supabase URL format. Please check VITE_SUPABASE_URL in your .env file.');
}

// Validate key format (should be a long string)
if (supabaseAnonKey?.length < 100) {
  console.error('Supabase key appears to be invalid (too short)');
  throw new Error('Invalid Supabase anonymous key. Please check VITE_SUPABASE_ANON_KEY in your .env file.');
}

console.log('Initializing Supabase client with URL:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    // Disable storage for refresh token errors to prevent loops
    storage: {
      getItem: (key) => {
        try {
          return localStorage.getItem(key);
        } catch (error) {
          console.error('Storage getItem error:', error);
          return null;
        }
      },
      setItem: (key, value) => {
        try {
          localStorage.setItem(key, value);
        } catch (error) {
          console.error('Storage setItem error:', error);
        }
      },
      removeItem: (key) => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.error('Storage removeItem error:', error);
        }
      }
    },
    onAuthStateChange: (event, session) => {
      if (event === 'TOKEN_REFRESHED') {
        console.log('Auth token refreshed successfully');
      }
      if (event === 'TOKEN_REFRESH_FAILED') {
        console.warn('Token refresh failed, clearing invalid session');
        localStorage.removeItem('supabase.auth.token');
      }
    }
  },
  global: {
    headers: {
      'X-Client-Info': 'j4e-platform'
    }
  }
});

// Test connection (non-blocking, with proper error handling)
setTimeout(() => {
  supabase?.from('hero_banners')?.select('count', { count: 'exact', head: true })?.then(({ error }) => {
      if (error) {
        console.warn('Supabase connection test failed:', error?.message);
      } else {
        console.log('Supabase connection successful');
      }
    })?.catch((error) => {
      console.warn('Supabase connection test error:', error?.message);
    });
}, 100);