"use client";

import { useState } from "react";
import apiClient from "@/libs/api";
import { toast } from "react-hot-toast";

const LocationFetcher = ({ onLocationFound, className = "" }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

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

  const searchByAddress = async (address) => {
    if (!address.trim()) {
      toast.error("Please enter an address");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const locationData = await apiClient.post("/location", { address });
      setLocation(locationData);
      onLocationFound?.(locationData);
      toast.success("Location found successfully!");
    } catch (error) {
      console.error("Error searching location:", error);
      setError("Failed to find location");
      toast.error("Failed to find location");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`location-fetcher ${className}`}>
      <div className="flex flex-col gap-4">
        {/* Current Location Button */}
        <button
          onClick={getCurrentLocation}
          disabled={isLoading}
          className="btn btn-primary"
        >
          {isLoading ? (
            <>
              <span className="loading loading-spinner loading-xs"></span>
              Getting Location...
            </>
          ) : (
            <>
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
              Get My Location
            </>
          )}
        </button>

        {/* Location Display */}
        {location && (
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">Location Found</h3>
              <p className="text-sm">{location.formatted_address}</p>
              <div className="text-xs text-base-content/70 mt-2">
                <p>Latitude: {location.geometry?.location?.lat}</p>
                <p>Longitude: {location.geometry?.location?.lng}</p>
              </div>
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

export default LocationFetcher;
