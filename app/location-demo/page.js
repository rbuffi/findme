"use client";

import { useState } from "react";
import LocationSearch from "@/components/LocationSearch";
import LocationWithEmail from "@/components/LocationWithEmail";
import config from "@/config";

export default function LocationDemoPage() {
  const [foundLocation, setFoundLocation] = useState(null);

  const handleLocationFound = (locationData) => {
    setFoundLocation(locationData);
    console.log("Location found:", locationData);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">
          Location Demo - {config.appName}
        </h1>
        
        <div className="mb-8">
          <p className="text-lg mb-4">
            This demo shows how to fetch your location using the Google Maps API.
            Your location will be automatically detected and sent to ronald.buffing@storagesupport.eu when you visit this page.
            You can also search for a specific address.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-semibold mb-4">Search by Address</h3>
            <LocationSearch onLocationFound={handleLocationFound} />
          </div>
          
          <div>
            <h3 className="text-xl font-semibold mb-4">Auto Location Detection</h3>
            <LocationWithEmail onLocationFound={handleLocationFound} />
          </div>
        </div>

        {foundLocation && (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold mb-4">Location Details</h2>
            <div className="card bg-base-200">
              <div className="card-body">
                <h3 className="card-title">Full Location Data</h3>
                <pre className="text-xs overflow-auto bg-base-100 p-4 rounded">
                  {JSON.stringify(foundLocation, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-sm text-base-content/70">
          <h3 className="font-semibold mb-2">Setup Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1">
            <li>Add your Google Maps API key to your environment variables</li>
            <li>Create a <code>.env.local</code> file in your project root</li>
            <li>Add: <code>GOOGLE_MAPS_API_KEY=your_api_key_here</code></li>
            <li>Restart your development server</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
