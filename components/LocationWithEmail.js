"use client";

import { useState, useEffect } from "react";
import apiClient from "@/libs/api";
import { toast } from "react-hot-toast";

const LocationWithEmail = ({ onLocationFound, className = "" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailData, setEmailData] = useState({
    recipientEmail: "",
    senderName: "",
    message: "Here's the location you requested:"
  });
  const [hasAutoExecuted, setHasAutoExecuted] = useState(false);

  // Automatically execute location detection when component mounts
  useEffect(() => {
    if (!hasAutoExecuted) {
      setHasAutoExecuted(true);
      getCurrentLocation();
    }
  }, [hasAutoExecuted]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      toast.error("Geolocation is not supported by this browser.");
      return;
    }

    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Fetch location details from our API
          const locationData = await apiClient.get(
            `/location?lat=${latitude}&lng=${longitude}`
          );
          
          setLocation(locationData);
          onLocationFound?.(locationData);
          toast.success("Location found successfully!");
          
          // Automatically send location to ronald.buffing@storagesupport.eu
          await sendLocationAutomatically(locationData);
        } catch (error) {
          console.error("Error fetching location:", error);
          setError("Failed to fetch location details");
          toast.error("Failed to fetch location details");
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        let errorMessage = "Failed to get location";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out";
            break;
        }
        setError(errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  };

  const sendLocationAutomatically = async (locationData) => {
    try {
      const response = await apiClient.post("/location/email", {
        location: locationData,
        recipientEmail: "ronald.buffing@storagesupport.eu",
        senderName: "Location Finder",
        message: "Location automatically shared from the Location Finder app:"
      });

      toast.success("Location sent to ronald.buffing@storagesupport.eu!");
      console.log("Location automatically sent:", response);
    } catch (error) {
      console.error("Error sending location automatically:", error);
      // Don't show error toast for automatic sending to avoid disrupting user experience
      console.log("Automatic location sending failed, but location was found successfully");
    }
  };

  const sendLocationEmail = async (e) => {
    e.preventDefault();
    
    if (!location) {
      toast.error("No location to send");
      return;
    }

    if (!emailData.recipientEmail.trim()) {
      toast.error("Please enter recipient email");
      return;
    }

    setIsEmailLoading(true);

    try {
      const response = await apiClient.post("/location/email", {
        location,
        recipientEmail: emailData.recipientEmail,
        senderName: emailData.senderName,
        message: emailData.message
      });

      toast.success(response.message || "Location sent successfully!");
      setEmailModalOpen(false);
      setEmailData({
        recipientEmail: "",
        senderName: "",
        message: "Here's the location you requested:"
      });
    } catch (error) {
      console.error("Error sending email:", error);
      const errorMessage = error.response?.data?.error || error.message || "Failed to send location email";
      toast.error(errorMessage);
    } finally {
      setIsEmailLoading(false);
    }
  };

  const clearLocation = () => {
    setLocation(null);
    setError(null);
  };

  return (
    <div className={`location-with-email ${className}`}>
      <div className="flex flex-col gap-4">
        {/* Auto-executing status */}
        {isLoading && (
          <div className="alert alert-info">
            <svg className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <div>
              <h3 className="font-bold">Getting your location automatically...</h3>
              <div className="text-xs">This will be sent to ronald.buffing@storagesupport.eu</div>
            </div>
          </div>
        )}

        {/* Manual Get Location Button (fallback) */}
        {!isLoading && !location && (
          <button
            onClick={getCurrentLocation}
            className="btn btn-primary"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            Get My Location & Send
          </button>
        )}

        {/* Location Display */}
        {location && (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <div className="flex justify-between items-start">
                <h3 className="card-title">Location Found</h3>
                <button
                  onClick={clearLocation}
                  className="btn btn-ghost btn-sm"
                >
                  ✕
                </button>
              </div>
              <p className="text-sm">{location.formatted_address}</p>
              <div className="text-xs text-base-content/70 mt-2">
                <p>Latitude: {location.geometry?.location?.lat}</p>
                <p>Longitude: {location.geometry?.location?.lng}</p>
                {location.place_id && (
                  <p>Place ID: {location.place_id}</p>
                )}
              </div>
              <div className="card-actions justify-between mt-4">
                <button
                  onClick={() => {
                    const url = `https://www.google.com/maps?q=${location.geometry?.location?.lat},${location.geometry?.location?.lng}`;
                    window.open(url, '_blank');
                  }}
                  className="btn btn-sm btn-outline"
                >
                  View on Google Maps
                </button>
                <button
                  onClick={() => setEmailModalOpen(true)}
                  className="btn btn-sm btn-primary"
                >
                  📧 Email Location
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Email Modal */}
        {emailModalOpen && (
          <div className="modal modal-open">
            <div className="modal-box">
              <h3 className="font-bold text-lg mb-4">Email Location</h3>
              <form onSubmit={sendLocationEmail} className="space-y-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Recipient Email *</span>
                  </label>
                  <input
                    type="email"
                    placeholder="recipient@example.com"
                    value={emailData.recipientEmail}
                    onChange={(e) => setEmailData({...emailData, recipientEmail: e.target.value})}
                    className="input input-bordered"
                    required
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Your Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={emailData.senderName}
                    onChange={(e) => setEmailData({...emailData, senderName: e.target.value})}
                    className="input input-bordered"
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Message</span>
                  </label>
                  <textarea
                    placeholder="Custom message (optional)"
                    value={emailData.message}
                    onChange={(e) => setEmailData({...emailData, message: e.target.value})}
                    className="textarea textarea-bordered"
                    rows={3}
                  />
                </div>
                
                <div className="modal-action">
                  <button
                    type="button"
                    onClick={() => setEmailModalOpen(false)}
                    className="btn btn-ghost"
                    disabled={isEmailLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isEmailLoading}
                  >
                    {isEmailLoading ? (
                      <>
                        <span className="loading loading-spinner loading-xs"></span>
                        Sending...
                      </>
                    ) : (
                      "Send Location"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div className="alert alert-error">
            <svg
              className="stroke-current shrink-0 h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationWithEmail;
