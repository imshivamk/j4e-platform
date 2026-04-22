import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const Deno = globalThis.Deno;

serve(async (req) => {
  if (req?.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "*"
      }
    });
  }

  try {
    const { email, password, fullName, role } = await req?.json();
    
    if (!email || !password || !fullName) {
      throw new Error("Email, password, and full name are required");
    }

    // Get Supabase service role client (has admin privileges)
    const supabaseUrl = Deno?.env?.get("SUPABASE_URL");
    const supabaseServiceKey = Deno?.env?.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Create user with auto-confirmation (bypasses email verification)
    const { data, error } = await supabaseAdmin?.auth?.admin?.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: fullName,
        role: role || 'member'
      }
    });

    if (error) {
      console.error("Error creating user:", error);
      throw error;
    }

    console.log("User created successfully:", data?.user?.id);

    return new Response(
      JSON.stringify({
        success: true,
        user: data?.user,
        message: "Account created successfully"
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );
  } catch (error) {
    console.error("Signup error:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error?.message || "Failed to create account"
      }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );
  }
});