-- Location: supabase/migrations/20251226100842_email_notification_templates.sql
-- Schema Analysis: email_templates table exists with welcome and email_verification templates
-- Integration Type: Addition - Adding new email templates for connection and event notifications
-- Dependencies: email_templates table

-- Add new email templates for connection confirmations and event reminders
INSERT INTO public.email_templates (template_key, template_name, subject, body_html, body_text, variables, is_active)
VALUES
    (
        'connection_accepted',
        'Connection Accepted',
        'Your connection request was accepted!',
        '<html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #4F46E5;">Connection Accepted!</h1>
                    <p>Hi {{user_name}},</p>
                    <p>Great news! <strong>{{connector_name}}</strong> has accepted your connection request.</p>
                    <p>You can now:</p>
                    <ul>
                        <li>Send direct messages</li>
                        <li>Collaborate on projects</li>
                        <li>Share resources and opportunities</li>
                    </ul>
                    <a href="{{profile_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">View Profile</a>
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">Best regards,<br>The J4E Team</p>
                </div>
            </body>
        </html>',
        'Hi {{user_name}}, Great news! {{connector_name}} has accepted your connection request. View their profile at {{profile_url}}',
        '["user_name", "connector_name", "profile_url"]'::jsonb,
        true
    ),
    (
        'connection_request',
        'New Connection Request',
        'You have a new connection request',
        '<html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #4F46E5;">New Connection Request</h1>
                    <p>Hi {{user_name}},</p>
                    <p><strong>{{requester_name}}</strong> wants to connect with you!</p>
                    {{#if message}}
                    <div style="background-color: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <p style="margin: 0; font-style: italic;">"{{message}}"</p>
                    </div>
                    {{/if}}
                    <div style="margin: 30px 0;">
                        <a href="{{accept_url}}" style="display: inline-block; padding: 12px 24px; background-color: #10B981; color: white; text-decoration: none; border-radius: 6px; margin-right: 10px;">Accept</a>
                        <a href="{{profile_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px;">View Profile</a>
                    </div>
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">Best regards,<br>The J4E Team</p>
                </div>
            </body>
        </html>',
        'Hi {{user_name}}, {{requester_name}} wants to connect with you! {{#if message}}Message: "{{message}}"{{/if}} Accept at {{accept_url}}',
        '["user_name", "requester_name", "message", "accept_url", "profile_url"]'::jsonb,
        true
    ),
    (
        'event_registration_confirmation',
        'Event Registration Confirmed',
        'You are registered for {{event_title}}',
        '<html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #4F46E5;">Registration Confirmed!</h1>
                    <p>Hi {{user_name}},</p>
                    <p>Your registration for <strong>{{event_title}}</strong> has been confirmed.</p>
                    <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #4F46E5;">Event Details</h3>
                        <p><strong>Date:</strong> {{event_date}}</p>
                        <p><strong>Time:</strong> {{event_time}}</p>
                        <p><strong>Location:</strong> {{event_location}}</p>
                        {{#if event_link}}
                        <p><strong>Online Link:</strong> <a href="{{event_link}}">{{event_link}}</a></p>
                        {{/if}}
                    </div>
                    <a href="{{event_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">View Event Details</a>
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">We look forward to seeing you there!<br>The J4E Team</p>
                </div>
            </body>
        </html>',
        'Hi {{user_name}}, Your registration for {{event_title}} is confirmed! Date: {{event_date}} at {{event_time}}. Location: {{event_location}}. View details: {{event_url}}',
        '["user_name", "event_title", "event_date", "event_time", "event_location", "event_link", "event_url"]'::jsonb,
        true
    ),
    (
        'event_reminder_24h',
        'Event Reminder - Tomorrow',
        'Reminder: {{event_title}} is tomorrow!',
        '<html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #4F46E5;">Event Reminder</h1>
                    <p>Hi {{user_name}},</p>
                    <p>This is a friendly reminder that <strong>{{event_title}}</strong> is happening tomorrow!</p>
                    <div style="background-color: #FEF3C7; padding: 20px; border-left: 4px solid #F59E0B; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #92400E;">Tomorrow''s Event</h3>
                        <p><strong>Time:</strong> {{event_time}}</p>
                        <p><strong>Location:</strong> {{event_location}}</p>
                        {{#if event_link}}
                        <p><strong>Join Link:</strong> <a href="{{event_link}}">{{event_link}}</a></p>
                        {{/if}}
                    </div>
                    <a href="{{event_url}}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">View Event Details</a>
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">See you tomorrow!<br>The J4E Team</p>
                </div>
            </body>
        </html>',
        'Hi {{user_name}}, Reminder: {{event_title}} is tomorrow at {{event_time}}! Location: {{event_location}}. {{#if event_link}}Join at: {{event_link}}{{/if}}',
        '["user_name", "event_title", "event_time", "event_location", "event_link", "event_url"]'::jsonb,
        true
    ),
    (
        'event_reminder_1h',
        'Event Reminder - Starting Soon',
        'Starting in 1 hour: {{event_title}}',
        '<html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <h1 style="color: #DC2626;">Starting Soon!</h1>
                    <p>Hi {{user_name}},</p>
                    <p><strong>{{event_title}}</strong> is starting in just 1 hour!</p>
                    <div style="background-color: #FEE2E2; padding: 20px; border-left: 4px solid #DC2626; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #991B1B;">Get Ready</h3>
                        <p><strong>Starting at:</strong> {{event_time}}</p>
                        <p><strong>Location:</strong> {{event_location}}</p>
                        {{#if event_link}}
                        <p><strong>Join Now:</strong> <a href="{{event_link}}" style="color: #DC2626; font-weight: bold;">{{event_link}}</a></p>
                        {{/if}}
                    </div>
                    <a href="{{event_url}}" style="display: inline-block; padding: 12px 24px; background-color: #DC2626; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0;">View Event Details</a>
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">Do not be late!<br>The J4E Team</p>
                </div>
            </body>
        </html>',
        'Hi {{user_name}}, {{event_title}} is starting in 1 hour at {{event_time}}! Location: {{event_location}}. {{#if event_link}}Join at: {{event_link}}{{/if}}',
        '["user_name", "event_title", "event_time", "event_location", "event_link", "event_url"]'::jsonb,
        true
    )
ON CONFLICT (template_key) DO UPDATE SET
    template_name = EXCLUDED.template_name,
    subject = EXCLUDED.subject,
    body_html = EXCLUDED.body_html,
    body_text = EXCLUDED.body_text,
    variables = EXCLUDED.variables,
    is_active = EXCLUDED.is_active,
    updated_at = now();