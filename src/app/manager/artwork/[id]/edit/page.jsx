"use client";
import React, { useState, useEffect, useContext } from "react";
import { useParams } from "next/navigation";
import { LanguageContext } from "@/components/contexts/LanguageContext";
import ArtworkEditForm from "@/modules/manager/components/forms/ArtworkEditForm";
import LoadingLayer from "@/components/animations/LoadingLayer";
import AlertInfo from "@/components/alerts/AlertInfo";
import { artworkConfig } from "@/config/artworkConfig";

export default function EditArtworkPage() {
  const params = useParams();
  const { isCn } = useContext(LanguageContext);
  const [item, setItem] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const artworkId = params?.id;

  // ===== DEBUG =====
  console.debug('[DEBUG EditArtworkPage] params:', params);
  console.debug('[DEBUG EditArtworkPage] artworkId:', artworkId);
  console.debug('[DEBUG EditArtworkPage] sessionStorage keys:', 
    Object.keys(sessionStorage).filter(k => k.startsWith('artwork_edit_'))
  );
  // ===== END DEBUG =====

  useEffect(() => {
    if (!artworkId) {
      console.debug('[DEBUG EditArtworkPage]  No artworkId from params');
      // eslint-disable-next-line react-hooks/set-state-in-effect -- validation: missing id
      setError("No artwork ID provided");
      setIsLoading(false);
      return;
    }

    const loadArtworkData = async () => {
      try {
        
        // First, try to get data from sessionStorage (from manager page)
        const sessionKey = `artwork_edit_${artworkId}`;
        const cachedData = sessionStorage.getItem(sessionKey);
        
        console.debug('[DEBUG EditArtworkPage] Looking for sessionStorage key:', sessionKey);
        console.debug('[DEBUG EditArtworkPage] cachedData found:', !!cachedData);
        
        if (cachedData) {
          const parsedData = JSON.parse(cachedData);
          console.debug('[DEBUG EditArtworkPage]  Loaded from sessionStorage:', {
            _id: parsedData._id,
            id: parsedData.id,
            title: parsedData.title,
          });
          setItem(parsedData);
          setIsLoading(false);
          
          // Clean up sessionStorage after use
          sessionStorage.removeItem(sessionKey);
          return;
        }

        // If no cached data, fetch from API
        const apiUrl = `${artworkConfig.api.endpoints.list}/${artworkId}`;
        console.debug('[DEBUG EditArtworkPage] Fetching from API:', apiUrl);
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch artwork: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.debug('[DEBUG EditArtworkPage] API response:', {
          _id: data?._id,
          id: data?.id,
          title: data?.title,
          keys: data ? Object.keys(data) : [],
        });
        
        if (data) {
          setItem(data);
        } else {
          throw new Error("No artwork data received");
        }
      } catch (error) {
        console.error('[DEBUG EditArtworkPage]  Error:', error.message);
        setError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadArtworkData();
  }, [artworkId]);

  // ...existing code...

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingLayer isLoading={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen px-4">
        <AlertInfo
          message={`Error loading artwork: ${error}`}
          subMessage="Please try again or go back to the artwork list."
          buttonText="Back to List"
          onBack={() => window.location.href = new URL("/manager/artwork", window.location.origin).href}
        />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex justify-center items-center min-h-screen px-4">
        <AlertInfo
          message="Artwork not found"
          subMessage="The requested artwork could not be found."
          buttonText="Back to List"
          onBack={() => window.location.href = new URL("/manager/artwork", window.location.origin).href}
        />
      </div>
    );
  }

  return (
        <ArtworkEditForm item={item} id={artworkId} key={isCn ? "cn" : "en"} />
  );
}