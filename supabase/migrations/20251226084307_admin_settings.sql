-- Admin Settings Migration
-- Create tables for platform configuration, notification preferences, and email templates

-- Platform Settings Table
CREATE TABLE IF NOT EXISTS platform_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    setting_key TEXT UNIQUE NOT NULL,
    setting_value JSONB NOT NULL,
    setting_type TEXT NOT NULL CHECK (setting_type IN ('site_config', 'notification', 'feature_toggle', 'integration', 'security')),
    description TEXT,
    is_public BOOLEAN DEFAULT false,
    updated_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email Templates Table
CREATE TABLE IF NOT EXISTS email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_name TEXT UNIQUE NOT NULL,
    template_key TEXT UNIQUE NOT NULL,
    subject TEXT NOT NULL,
    body_html TEXT NOT NULL,
    body_text TEXT,
    variables JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit Log for Settings Changes
CREATE TABLE IF NOT EXISTS settings_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_platform_settings_type ON platform_settings(setting_type);
CREATE INDEX IF NOT EXISTS idx_platform_settings_key ON platform_settings(setting_key);
CREATE INDEX IF NOT EXISTS idx_email_templates_key ON email_templates(template_key);
CREATE INDEX IF NOT EXISTS idx_email_templates_active ON email_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_audit_log_user ON settings_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_created ON settings_audit_log(created_at DESC);

-- Enable RLS
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings_audit_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for platform_settings
CREATE POLICY "Admins can manage all settings"
    ON platform_settings
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

CREATE POLICY "Public settings are readable by all"
    ON platform_settings
    FOR SELECT
    USING (is_public = true);

-- RLS Policies for email_templates
CREATE POLICY "Admins can manage email templates"
    ON email_templates
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

-- RLS Policies for audit_log
CREATE POLICY "Admins can view audit logs"
    ON settings_audit_log
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid()
            AND profiles.role = 'admin'
        )
    );

CREATE POLICY "System can insert audit logs"
    ON settings_audit_log
    FOR INSERT
    WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_platform_settings_updated_at
    BEFORE UPDATE ON platform_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_templates_updated_at
    BEFORE UPDATE ON email_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to log settings changes
CREATE OR REPLACE FUNCTION log_settings_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        INSERT INTO settings_audit_log (
            user_id,
            action,
            table_name,
            record_id,
            old_values,
            new_values
        ) VALUES (
            auth.uid(),
            'UPDATE',
            TG_TABLE_NAME,
            NEW.id,
            to_jsonb(OLD),
            to_jsonb(NEW)
        );
    ELSIF TG_OP = 'INSERT' THEN
        INSERT INTO settings_audit_log (
            user_id,
            action,
            table_name,
            record_id,
            new_values
        ) VALUES (
            auth.uid(),
            'INSERT',
            TG_TABLE_NAME,
            NEW.id,
            to_jsonb(NEW)
        );
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO settings_audit_log (
            user_id,
            action,
            table_name,
            record_id,
            old_values
        ) VALUES (
            auth.uid(),
            'DELETE',
            TG_TABLE_NAME,
            OLD.id,
            to_jsonb(OLD)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for audit logging
CREATE TRIGGER audit_platform_settings
    AFTER INSERT OR UPDATE OR DELETE ON platform_settings
    FOR EACH ROW
    EXECUTE FUNCTION log_settings_change();

CREATE TRIGGER audit_email_templates
    AFTER INSERT OR UPDATE OR DELETE ON email_templates
    FOR EACH ROW
    EXECUTE FUNCTION log_settings_change();

-- Insert default platform settings
INSERT INTO platform_settings (setting_key, setting_value, setting_type, description, is_public) VALUES
    ('site_name', '{"value": "J4E Network"}', 'site_config', 'Platform name', true),
    ('site_tagline', '{"value": "Connect, Collaborate, Grow"}', 'site_config', 'Platform tagline', true),
    ('contact_email', '{"value": "contact@j4e.network"}', 'site_config', 'Primary contact email', true),
    ('support_email', '{"value": "support@j4e.network"}', 'site_config', 'Support email', true),
    ('timezone', '{"value": "UTC"}', 'site_config', 'Platform timezone', false),
    ('email_notifications_enabled', '{"value": true}', 'notification', 'Enable email notifications', false),
    ('push_notifications_enabled', '{"value": true}', 'notification', 'Enable push notifications', false),
    ('notification_frequency', '{"value": "instant"}', 'notification', 'Default notification frequency', false),
    ('event_creation_enabled', '{"value": true}', 'feature_toggle', 'Allow users to create events', false),
    ('blog_publishing_enabled', '{"value": true}', 'feature_toggle', 'Allow users to publish blogs', false),
    ('business_directory_enabled', '{"value": true}', 'feature_toggle', 'Enable business directory', false),
    ('messaging_enabled', '{"value": true}', 'feature_toggle', 'Enable messaging system', false),
    ('password_min_length', '{"value": 8}', 'security', 'Minimum password length', false),
    ('session_timeout_minutes', '{"value": 60}', 'security', 'Session timeout in minutes', false),
    ('two_factor_required', '{"value": false}', 'security', 'Require 2FA for all users', false),
    ('data_retention_days', '{"value": 365}', 'security', 'Data retention period in days', false)
ON CONFLICT (setting_key) DO NOTHING;

-- Insert default email templates
INSERT INTO email_templates (template_name, template_key, subject, body_html, body_text, variables) VALUES
    (
        'Welcome Email',
        'welcome_email',
        'Welcome to {{site_name}}!',
        '<h1>Welcome to {{site_name}}</h1><p>Hi {{user_name}},</p><p>Thank you for joining our community! We''re excited to have you on board.</p><p>Get started by completing your profile and connecting with other members.</p><p>Best regards,<br>The {{site_name}} Team</p>',
        'Welcome to {{site_name}}! Hi {{user_name}}, Thank you for joining our community! Get started by completing your profile and connecting with other members.',
        '["site_name", "user_name"]'
    ),
    (
        'Email Verification',
        'email_verification',
        'Verify your email address',
        '<h1>Verify Your Email</h1><p>Hi {{user_name}},</p><p>Please verify your email address by entering this code:</p><h2>{{verification_code}}</h2><p>This code will expire in 10 minutes.</p>',
        'Verify your email address. Code: {{verification_code}}',
        '["user_name", "verification_code"]'
    ),
    (
        'Password Reset',
        'password_reset',
        'Reset your password',
        '<h1>Reset Your Password</h1><p>Hi {{user_name}},</p><p>Click the link below to reset your password:</p><p><a href="{{reset_link}}">Reset Password</a></p><p>If you didn''t request this, please ignore this email.</p>',
        'Reset your password: {{reset_link}}',
        '["user_name", "reset_link"]'
    ),
    (
        'Event Invitation',
        'event_invitation',
        'You''re invited to {{event_name}}',
        '<h1>Event Invitation</h1><p>Hi {{user_name}},</p><p>You''re invited to attend {{event_name}} on {{event_date}}.</p><p>{{event_description}}</p><p><a href="{{event_link}}">View Event Details</a></p>',
        'You''re invited to {{event_name}} on {{event_date}}. {{event_description}}',
        '["user_name", "event_name", "event_date", "event_description", "event_link"]'
    )
ON CONFLICT (template_key) DO NOTHING;