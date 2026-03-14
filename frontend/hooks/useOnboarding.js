"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export const useOnboarding = () => {
  const { isSignedIn, getToken } = useAuth();
  const router = useRouter();
  const [isOnboarded, setIsOnboarded] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      // Phase 2 & 4: Check localStorage first for onboarding completion
      const onboardingComplete = localStorage.getItem("onboarding_complete");
      
      if (!isSignedIn) {
        setIsOnboarded(false);
        setProfile(null);
        setLoading(false);
        return;
      }

      // If localStorage indicates onboarding is complete, skip backend check
      if (onboardingComplete === "true") {
        setIsOnboarded(true);
        setProfile(JSON.parse(localStorage.getItem("user_profile") || "{}"));
        setLoading(false);
        return;
      }

      try {
        const token = await getToken();
        
        if (!token) {
          setIsOnboarded(false);
          setProfile(null);
          setLoading(false);
          return;
        }

        const response = await fetch("/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (response.ok) {
          const profileData = await response.json();
          setProfile(profileData);
          setIsOnboarded(profileData.onboarded || false);
          
          // Phase 4: Update localStorage if backend shows onboarding is complete
          if (profileData.onboarded) {
            localStorage.setItem("onboarding_complete", "true");
            localStorage.setItem("user_profile", JSON.stringify(profileData));
          }
        } else {
          // Profile doesn't exist yet - not onboarded
          setProfile(null);
          setIsOnboarded(false);
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setProfile(null);
        setIsOnboarded(false);
      } finally {
        setLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [isSignedIn, getToken]);

  // Phase 1: Remove global redirect logic - only check status, don't redirect
  // Redirect logic should be handled at the page level (dashboard, onboarding pages)

  return { isOnboarded, profile, loading };
};
