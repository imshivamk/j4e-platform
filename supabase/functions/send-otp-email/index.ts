import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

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
    const { email, otp, userName } = await req?.json();
    
    if (!email || !otp) {
      throw new Error("Email and OTP are required");
    }

    // Add this declaration to fix undeclared Deno variable
    // @ts-ignore: Deno is available in Deno runtime
    // Add Deno global declaration
    declare const Deno: {
      env: {
        get: (key: string) => string | undefined;
      };
    };
    
    const RESEND_API_KEY = Deno?.env?.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY is not configured in Supabase Edge Function secrets");
      throw new Error("Email service not configured. Please contact administrator.");
    }

    console.log("Sending OTP email to:", email);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`
      },
      body: JSON.stringify({
        from: "j4edev@j4e.co",
        to: email,
        subject: "Verify Your J4E Platform Email",
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Email Verification</title>
            </head>
            <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
              <div style="max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
                  <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 600;">J4E Platform</h1>
                  <p style="color: rgba(255, 255, 255, 0.9); margin: 10px 0 0 0; font-size: 16px;">Email Verification</p>
                </div>
                
                <div style="padding: 40px 30px;">
                  <h2 style="color: #333; margin: 0 0 20px 0; font-size: 24px; font-weight: 600;">Welcome${userName ? `, ${userName}` : ''}!</h2>
                  <p style="color: #666; line-height: 1.6; margin: 0 0 30px 0; font-size: 16px;">
                    Thank you for joining the J4E Platform. To complete your registration, please verify your email address using the code below:
                  </p>
                  
                  <div style="background: #f8f9fa; border-radius: 8px; padding: 30px; text-align: center; margin: 30px 0;">
                    <p style="color: #666; margin: 0 0 15px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Your Verification Code</p>
                    <div style="font-size: 42px; font-weight: 700; color: #667eea; letter-spacing: 8px; font-family: 'Courier New', monospace;">${otp}</div>
                  </div>
                  
                  <div style="background: #fff9e6; border-left: 4px solid #ffc107; padding: 15px 20px; border-radius: 4px; margin: 30px 0;">
                    <p style="margin: 0; color: #856404; font-size: 14px; line-height: 1.5;">
                      <strong>⏰ Code expires in 10 minutes</strong><br>
                      If you did not create this account, please ignore this email.
                    </p>
                  </div>
                  
                  <p style="color: #666; line-height: 1.6; margin: 20px 0 0 0; font-size: 14px;">
                    If you have any questions, feel free to contact our support team.
                  </p>
                </div>
                
                <div style="background: #f8f9fa; padding: 25px 30px; border-top: 1px solid #e9ecef;">
                  <p style="color: #999; font-size: 12px; margin: 0; text-align: center; line-height: 1.5;">
                    © ${new Date()?.getFullYear()} J4E Platform. All rights reserved.<br>
                    This is an automated message, please do not reply to this email.
                  </p>
                </div>
              </div>
            </body>
          </html>
        `
      })
    });

    if (!res?.ok) {
      const errorText = await res?.text();
      console.error("Resend API error:", res?.status, errorText);
      
      // Parse error for better user feedback
      let errorMessage = "Failed to send email";
      try {
        const errorData = JSON.parse(errorText);
        errorMessage = errorData?.message || errorMessage;
      } catch (e) {
        errorMessage = errorText || errorMessage;
      }
      
      throw new Error(`Resend API error (${res?.status}): ${errorMessage}`);
    }

    const data = await res?.json();
    console.log("Email sent successfully:", data?.id);
    
    return new Response(JSON.stringify({ 
      success: true,
      messageId: data.id 
    }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    console.error("Edge Function error:", error?.message);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  }
});