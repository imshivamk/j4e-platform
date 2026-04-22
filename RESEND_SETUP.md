# Resend Email Service Setup

## Issue
The OTP email sending is failing because the `RESEND_API_KEY` is not configured in Supabase Edge Function secrets.

## Error
```
FunctionsHttpError: Edge Function returned a non-2xx status code
```

## Root Cause
The Edge Function `send-otp-email` requires the `RESEND_API_KEY` environment variable, but it's not set in Supabase's Edge Function environment.

## Solution Steps

### 1. Get Your Resend API Key
1. Go to [Resend Dashboard](https://resend.com/api-keys)
2. Sign in or create an account
3. Create a new API key
4. Copy the API key (starts with `re_`)

### 2. Add API Key to Supabase

#### Option A: Using Supabase Dashboard (Recommended)
1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** → **Settings**
3. Scroll to **Secrets** section
4. Click **Add Secret**
5. Name: `RESEND_API_KEY`
6. Value: Paste your Resend API key
7. Click **Save**

#### Option B: Using Supabase CLI
```bash
supabase secrets set RESEND_API_KEY=re_your_actual_api_key_here
```

### 3. Redeploy Edge Function (if needed)
After adding the secret, the Edge Function should automatically pick it up. If not:

```bash
supabase functions deploy send-otp-email
```

### 4. Test the OTP Flow
1. Go to your registration page
2. Enter an email address
3. Click "Send OTP"
4. Check your email inbox for the verification code

## Important Notes

### Email Sender Address
The function currently uses `onboarding@resend.dev` which is Resend's test address. This works for development but has limitations:

- **Development**: Works fine for testing
- **Production**: You should use your own verified domain

### To Use Your Own Domain (Production)
1. Add and verify your domain in Resend dashboard
2. Update the `from` field in `supabase/functions/send-otp-email/index.ts`:
   ```typescript
   from: "noreply@yourdomain.com",  // Replace with your verified domain
   ```
3. Redeploy the function

## Verification

After setup, you should see:
- ✅ No "RESEND_API_KEY not configured" errors
- ✅ OTP emails delivered successfully
- ✅ Console logs showing "Email sent successfully"

## Troubleshooting

### Still getting errors?
1. **Check Supabase logs**: Go to Edge Functions → Logs to see detailed error messages
2. **Verify API key**: Make sure the key is active in Resend dashboard
3. **Check email address**: Ensure the recipient email is valid
4. **Rate limits**: Resend has rate limits on free tier

### Common Errors
- `401 Unauthorized`: Invalid API key
- `403 Forbidden`: API key doesn't have permission
- `429 Too Many Requests`: Rate limit exceeded
- `422 Unprocessable Entity`: Invalid email format or domain not verified

## Troubleshooting Email Confirmation Errors

If you encounter "Error sending confirmation email" after configuring Resend SMTP:

### Option 1: Disable Email Confirmation (Recommended for Development)
1. Go to Supabase Dashboard → Authentication → Providers → Email
2. **Uncheck "Confirm email"** under Email Auth settings
3. Save changes
4. Users can now sign up without email verification

### Option 2: Configure Email Confirmation with Resend
1. Ensure Resend SMTP is properly configured in Supabase Dashboard → Project Settings → Auth → SMTP Settings:
   - **Host**: smtp.resend.com
   - **Port**: 465 or 587
   - **Username**: resend
   - **Password**: Your Resend API Key (starts with re_)
   - **Sender email**: Your verified domain email (e.g., noreply@yourdomain.com)
   - **Sender name**: Your App Name

2. Add your site URL to allowed redirect URLs:
   - Go to Authentication → URL Configuration
   - Add your site URL to "Redirect URLs" (e.g., https://yourdomain.com, http://localhost:5173)

3. Verify your domain in Resend:
   - Go to Resend Dashboard → Domains
   - Add and verify your domain with DNS records
   - Ensure the sender email uses this verified domain

### Option 3: Use Supabase's Built-in Email Service
1. Remove custom SMTP configuration
2. Supabase will use their default email service (limited to 3 emails/hour in free tier)

### Common Issues:
- **Invalid SMTP credentials**: Double-check your Resend API key
- **Unverified domain**: Resend requires domain verification for production use
- **Rate limits**: Resend free tier has sending limits
- **Redirect URL not whitelisted**: Add all your app URLs to Supabase Auth settings

## Next Steps

Once configured, the OTP email system will work for:
- ✅ User registration email verification
- ✅ Password reset flows
- ✅ Email change verification

---

**Need Help?** Check the [Resend Documentation](https://resend.com/docs) or [Supabase Edge Functions Guide](https://supabase.com/docs/guides/functions)