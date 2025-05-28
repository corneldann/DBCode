# Azure AD Application Setup Guide - DBeaver Compatible

## Overview
Your VS Code extension now uses the EXACT same OAuth format as DBeaver. To complete the setup, you need to configure your Azure AD application with specific settings that match DBeaver's requirements.

## Current Configuration
- **Tenant ID**: `9bc40272-6b50-4676-879e-81bb60a6d19b`
- **Client ID**: `43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`
- **Required Scope**: `openid api://43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16/jdbc_login`
- **Redirect URI**: `http://localhost:7890/redshift/`

## Step-by-Step Configuration

### 1. Access Azure Portal
1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Find your app: `43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`

### 2. Configure App ID URI
1. In your app registration, go to **Expose an API**
2. Set **Application ID URI** to: `api://43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`
3. Click **Save**

### 3. Add Custom Scope
1. Still in **Expose an API**, click **+ Add a scope**
2. Configure the scope:
   - **Scope name**: `jdbc_login`
   - **Who can consent**: `Admins and users`
   - **Admin consent display name**: `JDBC Database Login`
   - **Admin consent description**: `Allows the application to perform JDBC login to databases on behalf of the user`
   - **User consent display name**: `Database Login`
   - **User consent description**: `Allow this app to log into databases on your behalf`
   - **State**: `Enabled`
3. Click **Add scope**

### 4. Configure Authentication
1. Go to **Authentication** in your app registration
2. Under **Platform configurations**, click **+ Add a platform**
3. Select **Single-page application**
4. Add redirect URI: `http://localhost:7890/redshift/`
5. Under **Advanced settings**:
   - ✅ **Allow public client flows**: `Yes`
   - ✅ **Enable the following mobile and desktop flows**: `Yes`

### 5. Grant Permissions (Optional)
1. Go to **API permissions**
2. Click **+ Add a permission**
3. Go to **My APIs** tab
4. Select your app (`43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`)
5. Select **jdbc_login** scope
6. Click **Add permissions**
7. Optionally click **Grant admin consent** (to avoid user consent prompts)

### 6. Verify Configuration
Your app should now have:
- ✅ App ID URI: `api://43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`
- ✅ Scope: `jdbc_login`
- ✅ Redirect URI: `http://localhost:7890/redshift/`
- ✅ Platform: Single-page application
- ✅ Public client flows: Enabled

## Test Commands

After configuration, test with:

```powershell
# Test OAuth flow only
node test-final-dbeaver-only.js

# Test complete JDBC integration
node test-final-integration.js

# Test VS Code extension
npm run compile && F5
```

## Troubleshooting

### If you get "invalid_scope" error:
- Verify App ID URI is exactly: `api://43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16`
- Verify scope `jdbc_login` exists and is enabled
- Try granting admin consent

### If you get "redirect_uri_mismatch" error:
- Verify redirect URI is exactly: `http://localhost:7890/redshift/` (with trailing slash)
- Ensure it's configured as Single-page application

### If you get "unauthorized_client" error:
- Verify "Allow public client flows" is enabled
- Ensure app is configured for the correct tenant

## Expected OAuth URL Format

The extension will generate URLs in this exact format:
```
https://login.microsoftonline.com/9bc40272-6b50-4676-879e-81bb60a6d19b/oauth2/v2.0/authorize?scope=openid+api%3A%2F%2F43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16%2Fjdbc_login&response_type=code&response_mode=form_post&client_id=43e22ed6-86ec-4b5c-a0ec-e3752b2e6d16&redirect_uri=http%3A%2F%2Flocalhost%3A7890%2Fredshift%2F&state=[random-hex]
```

This matches DBeaver's exact format for maximum compatibility.
