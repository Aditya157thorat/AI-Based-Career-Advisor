"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const { isSignedIn, getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!isSignedIn) {
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const token = await getToken();
        
        if (!token) {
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
          // Handle structured API response format
          if (profileData.success && profileData.data) {
            setProfile(profileData.data);
          } else {
            console.error('Invalid profile response format:', profileData);
            setProfile({ onboarded: false });
          }
        } else {
          setProfile({ onboarded: false });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        setProfile({ onboarded: false });
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isSignedIn, getToken]);

  const refreshProfile = async () => {
    setLoading(true);
    // Re-fetch profile
    if (isSignedIn) {
      try {
        const token = await getToken();
        
        if (!token) {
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
          // Handle structured API response format
          if (profileData.success && profileData.data) {
            setProfile(profileData.data);
          } else {
            console.error('Invalid profile response format:', profileData);
            setProfile({ onboarded: false });
          }
        } else {
          setProfile({ onboarded: false });
        }
      } catch (error) {
        console.error('Error refreshing profile:', error);
        setProfile({ onboarded: false });
      }
    }
    setLoading(false);
  };

  return (
    <ProfileContext.Provider value={{ profile, loading, refreshProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};
