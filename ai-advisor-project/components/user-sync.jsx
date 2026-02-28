"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

const UserSync = () => {
  const { getToken, userId, isLoaded } = useAuth();

  useEffect(() => {
    const syncUser = async () => {
      try {
        const token = await getToken();
        if (!token) return;

        // Call the backend to sync user data (create if not exists)
        await fetch("/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log("Global User Sync: Verified with Backend");
      } catch (error) {
        console.error("Global User Sync failed:", error);
      }
    };

    if (isLoaded && userId) {
      syncUser();
    }
  }, [userId, isLoaded, getToken]);

  return null; // This component renders nothing
};

export default UserSync;
