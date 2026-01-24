"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

export const useOnboarding = () => {
  const { isSignedIn, getToken } = useAuth();
  const [isOnboarded, setIsOnboarded] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      console.log('🔍 Checking onboarding status...');
      console.log('isSignedIn:', isSignedIn);
      
      if (!isSignedIn) {
        console.log('❌ User not signed in, setting onboarded to false');
        setIsOnboarded(false);
        setLoading(false);
        return;
      }

      try {
        const token = await getToken();
        console.log('🔑 Token retrieved:', token ? 'YES' : 'NO');
        
        if (!token) {
          console.log('❌ No token available, setting onboarded to false');
          setIsOnboarded(false);
          setLoading(false);
          return;
        }

        console.log('📡 Making API call to /api/profile');
        const response = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log('📡 API Response status:', response.status);

        if (response.ok) {
          const profile = await response.json();
          console.log('✅ Profile data received:', profile);
          console.log('🎯 onboarded field value:', profile.onboarded);
          setIsOnboarded(profile.onboarded || false);
        } else {
          console.log('❌ Profile not found or error:', response.status);
          // Profile doesn't exist yet - not onboarded
          setIsOnboarded(false);
        }
      } catch (error) {
        console.error('💥 Error checking onboarding status:', error);
        setIsOnboarded(false);
      } finally {
        console.log('🏁 Loading complete, onboarded:', isOnboarded);
        setLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [isSignedIn, getToken]);

  return { isOnboarded, loading };
};
