# Location Finder Setup Guide

## Required Environment Variables

Create a `.env.local` file in your project root with the following variables:

### Required for Location Features:
```bash
# Google Maps API Key
GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

### Required for Email Features:
```bash
# Resend API Key (for sending emails)
RESEND_API_KEY=your_resend_api_key_here
RESEND_FROM_EMAIL=your-email@yourdomain.com
```

### Optional (for other features):
```bash
# NextAuth Configuration
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000

# Database Configuration
MONGODB_URI=your_mongodb_connection_string_here

# Stripe Configuration
STRIPE_PUBLIC_KEY=your_stripe_public_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here

# OAuth Providers
GOOGLE_ID=your_google_oauth_client_id_here
GOOGLE_SECRET=your_google_oauth_client_secret_here
```

## How to Get API Keys

### 1. Google Maps API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project or select existing
3. Enable the "Geocoding API"
4. Create credentials (API Key)
5. Copy the API key to your `.env.local` file

### 2. Resend API Key (for email functionality)
1. Go to [Resend](https://resend.com/api-keys)
2. Sign up for a free account
3. Create an API key
4. Copy the API key to your `.env.local` file
5. **For production**: Set up your domain for sending emails at [Resend Domains](https://resend.com/domains)
6. **For testing**: You can use the default `onboarding@resend.dev` domain (already configured in the code)

## Features Available

### Without API Keys:
- ✅ Location detection (browser geolocation)
- ✅ Basic location display
- ❌ Address lookup via Google Maps
- ❌ Email sending

### With Google Maps API Key:
- ✅ Location detection
- ✅ Address lookup and reverse geocoding
- ✅ Google Maps integration
- ❌ Email sending

### With Both API Keys:
- ✅ All location features
- ✅ Email sending with formatted location data
- ✅ Complete functionality

## Testing

1. Start the development server: `npm run dev`
2. Visit `http://localhost:3000` for the main page
3. Visit `http://localhost:3000/location-demo` for the full demo
4. Test location detection and email functionality

## Troubleshooting

### Email Issues

**Error: "Email domain not verified"**
- **Solution**: Use `onboarding@resend.dev` for testing, or verify your domain at [Resend Domains](https://resend.com/domains)
- **Update your `.env.local`**: `RESEND_FROM_EMAIL=onboarding@resend.dev`

**Error: "Invalid API key"**
- **Solution**: Check your Resend API key is correct and active
- **Verify**: Go to [Resend API Keys](https://resend.com/api-keys) to check your key

**Error: "Email service not configured"**
- **Solution**: Add `RESEND_API_KEY=your_key_here` to your `.env.local` file

### Location Issues

**Error: "Google Maps API key not configured"**
- **Solution**: Add `GOOGLE_MAPS_API_KEY=your_key_here` to your `.env.local` file
- **Get API Key**: [Google Cloud Console](https://console.cloud.google.com/apis/credentials)

**Error: "Geocoding failed"**
- **Solution**: Check your Google Maps API key has the "Geocoding API" enabled
- **Verify**: Go to [Google Cloud Console APIs](https://console.cloud.google.com/apis/library) and enable "Geocoding API"
