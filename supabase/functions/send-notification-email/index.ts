import { serve } from "https://deno.land/std@0.192.0/http/server.ts";

// Declare Deno global if not available (for linting purposes)
declare const Deno: any;

serve(async (req) => {
  // ✅ CORS preflight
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
    const { templateKey, recipientEmail, recipientName, variables } = await req?.json();
    
    // Validate required fields
    if (!templateKey || !recipientEmail) {
      return new Response(JSON.stringify({
        error: "Missing required fields: templateKey and recipientEmail"
      }), {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // Get Resend API key from environment
    const RESEND_API_KEY = Deno?.env?.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      return new Response(JSON.stringify({
        error: "Resend API key not configured"
      }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // Fetch email template from database
    const supabaseUrl = Deno?.env?.get("SUPABASE_URL");
    const supabaseKey = Deno?.env?.get("SUPABASE_SERVICE_ROLE_KEY");
    
    const templateResponse = await fetch(
      `${supabaseUrl}/rest/v1/email_templates?template_key=eq.${templateKey}&is_active=eq.true`,
      {
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`
        }
      }
    );

    const templates = await templateResponse?.json();
    if (!templates || templates?.length === 0) {
      return new Response(JSON.stringify({
        error: `Email template not found: ${templateKey}`
      }), {
        status: 404,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    const template = templates?.[0];
    
    // Replace variables in subject and body
    let subject = template?.subject;
    let htmlBody = template?.body_html;
    let textBody = template?.body_text || '';

    // Replace all variables
    Object.keys(variables || {})?.forEach(key => {
      const value = variables?.[key] || '';
      const placeholder = new RegExp(`{{${key}}}`, 'g');
      subject = subject?.replace(placeholder, value);
      htmlBody = htmlBody?.replace(placeholder, value);
      textBody = textBody?.replace(placeholder, value);
    });

    // Handle conditional blocks {{#if variable}}...{{/if}}
    htmlBody = htmlBody?.replace(/{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g, (match, varName, content) => {
      return variables?.[varName] ? content : '';
    });
    textBody = textBody?.replace(/{{#if\s+(\w+)}}([\s\S]*?){{\/if}}/g, (match, varName, content) => {
      return variables?.[varName] ? content : '';
    });

    // Send email via Resend API
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "onboarding@resend.dev",
        to: recipientEmail,
        subject: subject,
        html: htmlBody,
        text: textBody
      })
    });

    const resendData = await resendResponse?.json();

    if (!resendResponse?.ok) {
      return new Response(JSON.stringify({
        error: "Failed to send email",
        details: resendData
      }), {
        status: resendResponse.status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      emailId: resendData.id,
      message: `Email sent successfully to ${recipientEmail}`
    }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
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