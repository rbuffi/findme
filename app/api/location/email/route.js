import { NextResponse } from "next/server";
import { Resend } from "resend";

// Initialize Resend with proper error handling
const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function POST(req) {
  try {
    const body = await req.json();
    const { 
      location, 
      recipientEmail, 
      senderName = "Location Finder",
      message = "Here's the location you requested:"
    } = body;

    if (!location || !recipientEmail) {
      return NextResponse.json(
        { error: "Location data and recipient email are required" },
        { status: 400 }
      );
    }

    // Check if Resend is properly configured
    if (!resend) {
      return NextResponse.json(
        { error: "Email service not configured. Please add RESEND_API_KEY to your environment variables." },
        { status: 500 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipientEmail)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Create Google Maps link
    const mapsUrl = `https://www.google.com/maps?q=${location.geometry?.location?.lat},${location.geometry?.location?.lng}`;
    
    // Create email content
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">📍 Location Shared</h2>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #555;">Location Details</h3>
          <p><strong>Address:</strong> ${location.formatted_address}</p>
          <p><strong>Coordinates:</strong> ${location.geometry?.location?.lat}, ${location.geometry?.location?.lng}</p>
          ${location.place_id ? `<p><strong>Place ID:</strong> ${location.place_id}</p>` : ''}
        </div>

        <div style="margin: 20px 0;">
          <a href="${mapsUrl}" 
             style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            🗺️ View on Google Maps
          </a>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px;">
          <p>This location was shared using the Location Finder app.</p>
        </div>
      </div>
    `;

    const emailText = `
Location Shared

Address: ${location.formatted_address}
Coordinates: ${location.geometry?.location?.lat}, ${location.geometry?.location?.lng}
${location.place_id ? `Place ID: ${location.place_id}` : ''}

View on Google Maps: ${mapsUrl}

This location was shared using the Location Finder app.
    `;

    // Send email using Resend
    // Use a verified domain or fallback to Resend's default
    const fromEmail = process.env.RESEND_FROM_EMAIL || "Location Finder <onboarding@resend.dev>";
    
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [recipientEmail],
      subject: `📍 Location Shared: ${location.formatted_address}`,
      html: emailHtml,
      text: emailText,
    });

    if (error) {
      console.error("Resend error:", error);
      
      // Provide specific error messages based on the error type
      let errorMessage = "Failed to send email";
      
      if (error.statusCode === 403) {
        if (error.message.includes("domain is not verified")) {
          errorMessage = "Email domain not verified. Please verify your domain in Resend or use a verified domain.";
        } else {
          errorMessage = "Email service access denied. Please check your Resend API key and permissions.";
        }
      } else if (error.statusCode === 401) {
        errorMessage = "Invalid API key. Please check your Resend API key.";
      } else if (error.statusCode === 422) {
        errorMessage = "Invalid email format or recipient address.";
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      success: true, 
      messageId: data.id,
      message: "Location sent successfully!" 
    });

  } catch (error) {
    console.error("Email API error:", error);
    return NextResponse.json(
      { error: "Failed to send location email" },
      { status: 500 }
    );
  }
}
