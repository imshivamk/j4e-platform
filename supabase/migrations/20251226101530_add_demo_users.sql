-- Migration: Add Demo Users for J4E Platform
-- Purpose: Create test users with proper authentication for admin, business, and member roles
-- Date: 2025-12-26
-- Updated: Fixed duplicate key constraint violation by checking existing users

-- Insert demo users into auth.users with encrypted passwords
DO $$
DECLARE
  admin_user_id UUID;
  business_user_id UUID;
  member_user_id UUID;
  existing_user_id UUID;
BEGIN
  -- Check and insert Admin User: admin@j4e.com / Admin@2025
  SELECT id INTO existing_user_id FROM auth.users WHERE email = 'admin@j4e.com';
  
  IF existing_user_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'admin@j4e.com',
      crypt('Admin@2025', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"],"full_name":"Admin User","role":"admin"}',
      '{"full_name":"Admin User","role":"admin"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO admin_user_id;

    -- Create admin profile
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      is_active,
      email_verified,
      created_at,
      updated_at,
      member_since
    ) VALUES (
      admin_user_id,
      'admin@j4e.com',
      'Admin User',
      'admin',
      true,
      true,
      NOW(),
      NOW(),
      NOW()
    );

    -- Create identity record for admin
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      admin_user_id,
      format('{"sub":"%s","email":"admin@j4e.com","email_verified":true,"phone_verified":false}', admin_user_id)::jsonb,
      'email',
      NOW(),
      NOW(),
      NOW()
    );

    RAISE NOTICE 'Admin user created: admin@j4e.com / Admin@2025';
  ELSE
    RAISE NOTICE 'Admin user already exists: admin@j4e.com';
  END IF;

  -- Check and insert Business User: business@j4e.com / Business@2025
  SELECT id INTO existing_user_id FROM auth.users WHERE email = 'business@j4e.com';
  
  IF existing_user_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'business@j4e.com',
      crypt('Business@2025', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"],"full_name":"Business Owner","role":"business"}',
      '{"full_name":"Business Owner","role":"business"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO business_user_id;

    -- Create business profile
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      is_active,
      email_verified,
      created_at,
      updated_at,
      member_since
    ) VALUES (
      business_user_id,
      'business@j4e.com',
      'Business Owner',
      'business',
      true,
      true,
      NOW(),
      NOW(),
      NOW()
    );

    -- Create identity record for business user
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      business_user_id,
      format('{"sub":"%s","email":"business@j4e.com","email_verified":true,"phone_verified":false}', business_user_id)::jsonb,
      'email',
      NOW(),
      NOW(),
      NOW()
    );

    RAISE NOTICE 'Business user created: business@j4e.com / Business@2025';
  ELSE
    RAISE NOTICE 'Business user already exists: business@j4e.com';
  END IF;

  -- Check and insert Member User: member@j4e.com / Member@2025
  SELECT id INTO existing_user_id FROM auth.users WHERE email = 'member@j4e.com';
  
  IF existing_user_id IS NULL THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'member@j4e.com',
      crypt('Member@2025', gen_salt('bf')),
      NOW(),
      NOW(),
      NOW(),
      '{"provider":"email","providers":["email"],"full_name":"Member User","role":"member"}',
      '{"full_name":"Member User","role":"member"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    )
    RETURNING id INTO member_user_id;

    -- Create member profile
    INSERT INTO public.profiles (
      id,
      email,
      full_name,
      role,
      is_active,
      email_verified,
      created_at,
      updated_at,
      member_since
    ) VALUES (
      member_user_id,
      'member@j4e.com',
      'Member User',
      'member',
      true,
      true,
      NOW(),
      NOW(),
      NOW()
    );

    -- Create identity record for member user
    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      member_user_id,
      format('{"sub":"%s","email":"member@j4e.com","email_verified":true,"phone_verified":false}', member_user_id)::jsonb,
      'email',
      NOW(),
      NOW(),
      NOW()
    );

    RAISE NOTICE 'Member user created: member@j4e.com / Member@2025';
  ELSE
    RAISE NOTICE 'Member user already exists: member@j4e.com';
  END IF;

  RAISE NOTICE 'Demo users setup completed';
END $$;