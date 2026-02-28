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
      if (!isSignedIn) {
        setIsOnboarded(false);
        setProfile(null);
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

  // Redirect logic
  useEffect(() => {
    if (!loading) {
      if (isSignedIn && !isOnboarded) {
        // User is signed in but not onboarded - redirect to onboarding
        router.push('/onboarding');
      } else if (isSignedIn && isOnboarded && window.location.pathname === '/onboarding') {
        // User is onboarded but on onboarding page - redirect to dashboard
        router.push('/dashboard');
      }
    }
  }, [isSignedIn, isOnboarded, loading, router]);

  return { isOnboarded, profile, loading };
};
