import { supabase } from '../lib/supabase';

/**
 * Settings Service
 * Manages platform settings, email templates, and configuration
 */

// ==================== Platform Settings ====================

/**
 * Get all platform settings by type
 */
export async function getSettingsByType(settingType) {
  try {
    const { data, error } = await supabase?.from('platform_settings')?.select('*')?.eq('setting_type', settingType)?.order('setting_key');

    if (error) throw error;

    // Parse setting_value JSON
    return data?.map(setting => ({
      ...setting,
      settingValue: setting?.setting_value,
      settingType: setting?.setting_type,
      isPublic: setting?.is_public,
      updatedBy: setting?.updated_by,
      createdAt: setting?.created_at,
      updatedAt: setting?.updated_at
    }));
  } catch (error) {
    console.error('Error fetching settings by type:', error);
    throw error;
  }
}

/**
 * Get a specific setting by key
 */
export async function getSettingByKey(settingKey) {
  try {
    const { data, error } = await supabase?.from('platform_settings')?.select('*')?.eq('setting_key', settingKey)?.single();

    if (error) throw error;

    return {
      ...data,
      settingValue: data?.setting_value,
      settingType: data?.setting_type,
      isPublic: data?.is_public,
      updatedBy: data?.updated_by,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  } catch (error) {
    console.error('Error fetching setting:', error);
    throw error;
  }
}

/**
 * Update a platform setting
 */
export async function updateSetting(settingKey, settingValue) {
  try {
    const { data: { user } } = await supabase?.auth?.getUser();
    
    const { data, error } = await supabase?.from('platform_settings')?.update({
        setting_value: settingValue,
        updated_by: user?.id
      })?.eq('setting_key', settingKey)?.select()?.single();

    if (error) throw error;

    return {
      ...data,
      settingValue: data?.setting_value,
      settingType: data?.setting_type,
      isPublic: data?.is_public,
      updatedBy: data?.updated_by,
      updatedAt: data?.updated_at
    };
  } catch (error) {
    console.error('Error updating setting:', error);
    throw error;
  }
}

/**
 * Create a new platform setting
 */
export async function createSetting(settingData) {
  try {
    const { data: { user } } = await supabase?.auth?.getUser();
    
    const { data, error } = await supabase?.from('platform_settings')?.insert({
        setting_key: settingData?.settingKey,
        setting_value: settingData?.settingValue,
        setting_type: settingData?.settingType,
        description: settingData?.description,
        is_public: settingData?.isPublic || false,
        updated_by: user?.id
      })?.select()?.single();

    if (error) throw error;

    return {
      ...data,
      settingValue: data?.setting_value,
      settingType: data?.setting_type,
      isPublic: data?.is_public,
      updatedBy: data?.updated_by
    };
  } catch (error) {
    console.error('Error creating setting:', error);
    throw error;
  }
}

/**
 * Delete a platform setting
 */
export async function deleteSetting(settingKey) {
  try {
    const { error } = await supabase?.from('platform_settings')?.delete()?.eq('setting_key', settingKey);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Error deleting setting:', error);
    throw error;
  }
}

// ==================== Email Templates ====================

/**
 * Get all email templates
 */
export async function getEmailTemplates() {
  try {
    const { data, error } = await supabase?.from('email_templates')?.select('*')?.order('template_name');

    if (error) throw error;

    return data?.map(template => ({
      ...template,
      templateName: template?.template_name,
      templateKey: template?.template_key,
      bodyHtml: template?.body_html,
      bodyText: template?.body_text,
      isActive: template?.is_active,
      createdAt: template?.created_at,
      updatedAt: template?.updated_at
    }));
  } catch (error) {
    console.error('Error fetching email templates:', error);
    throw error;
  }
}

/**
 * Get a specific email template
 */
export async function getEmailTemplate(templateKey) {
  try {
    const { data, error } = await supabase?.from('email_templates')?.select('*')?.eq('template_key', templateKey)?.single();

    if (error) throw error;

    return {
      ...data,
      templateName: data?.template_name,
      templateKey: data?.template_key,
      bodyHtml: data?.body_html,
      bodyText: data?.body_text,
      isActive: data?.is_active,
      createdAt: data?.created_at,
      updatedAt: data?.updated_at
    };
  } catch (error) {
    console.error('Error fetching email template:', error);
    throw error;
  }
}

/**
 * Update an email template
 */
export async function updateEmailTemplate(templateKey, templateData) {
  try {
    const { data, error } = await supabase?.from('email_templates')?.update({
        template_name: templateData?.templateName,
        subject: templateData?.subject,
        body_html: templateData?.bodyHtml,
        body_text: templateData?.bodyText,
        variables: templateData?.variables,
        is_active: templateData?.isActive
      })?.eq('template_key', templateKey)?.select()?.single();

    if (error) throw error;

    return {
      ...data,
      templateName: data?.template_name,
      templateKey: data?.template_key,
      bodyHtml: data?.body_html,
      bodyText: data?.body_text,
      isActive: data?.is_active,
      updatedAt: data?.updated_at
    };
  } catch (error) {
    console.error('Error updating email template:', error);
    throw error;
  }
}

/**
 * Create a new email template
 */
export async function createEmailTemplate(templateData) {
  try {
    const { data, error } = await supabase?.from('email_templates')?.insert({
        template_name: templateData?.templateName,
        template_key: templateData?.templateKey,
        subject: templateData?.subject,
        body_html: templateData?.bodyHtml,
        body_text: templateData?.bodyText,
        variables: templateData?.variables || [],
        is_active: templateData?.isActive !== undefined ? templateData?.isActive : true
      })?.select()?.single();

    if (error) throw error;

    return {
      ...data,
      templateName: data?.template_name,
      templateKey: data?.template_key,
      bodyHtml: data?.body_html,
      bodyText: data?.body_text,
      isActive: data?.is_active
    };
  } catch (error) {
    console.error('Error creating email template:', error);
    throw error;
  }
}

/**
 * Delete an email template
 */
export async function deleteEmailTemplate(templateKey) {
  try {
    const { error } = await supabase?.from('email_templates')?.delete()?.eq('template_key', templateKey);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error('Error deleting email template:', error);
    throw error;
  }
}

// ==================== Audit Logs ====================

/**
 * Get settings audit logs
 */
export async function getAuditLogs(filters = {}) {
  try {
    let query = supabase?.from('settings_audit_log')?.select('*')?.order('created_at', { ascending: false });

    if (filters?.userId) {
      query = query?.eq('user_id', filters?.userId);
    }

    if (filters?.tableName) {
      query = query?.eq('table_name', filters?.tableName);
    }

    if (filters?.action) {
      query = query?.eq('action', filters?.action);
    }

    if (filters?.limit) {
      query = query?.limit(filters?.limit);
    }

    const { data, error } = await query;

    if (error) throw error;

    // Fetch user emails separately for each unique user_id
    const userIds = [...new Set(data?.map(log => log?.user_id)?.filter(Boolean))];
    const userEmails = {};

    if (userIds?.length > 0) {
      const { data: users } = await supabase?.auth?.admin?.listUsers();
      users?.users?.forEach(user => {
        userEmails[user?.id] = user?.email;
      });
    }

    return data?.map(log => ({
      ...log,
      userId: log?.user_id,
      tableName: log?.table_name,
      recordId: log?.record_id,
      oldValues: log?.old_values,
      newValues: log?.new_values,
      ipAddress: log?.ip_address,
      userAgent: log?.user_agent,
      createdAt: log?.created_at,
      userEmail: userEmails?.[log?.user_id] || 'Unknown'
    }));
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    throw error;
  }
}

/**
 * Get public settings (no authentication required)
 */
export async function getPublicSettings() {
  try {
    const { data, error } = await supabase?.from('platform_settings')?.select('setting_key, setting_value')?.eq('is_public', true);

    if (error) throw error;

    // Convert to key-value object
    const settings = {};
    data?.forEach(setting => {
      settings[setting.setting_key] = setting?.setting_value?.value;
    });

    return settings;
  } catch (error) {
    console.error('Error fetching public settings:', error);
    throw error;
  }
}