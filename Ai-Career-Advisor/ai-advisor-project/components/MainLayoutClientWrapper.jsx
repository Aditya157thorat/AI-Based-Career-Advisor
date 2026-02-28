"use client";

import React from 'react'
import UserSync from '@/components/user-sync'
import { ProfileProvider } from '@/contexts/ProfileContext'
import { useOnboarding } from '@/hooks/useOnboarding'

function MainLayoutClientWrapper({ children }) {
  const { loading } = useOnboarding();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-background">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <UserSync />
      <div className='container mx-auto mt-24 mb-20'>
        {children}
      </div>
    </div>
  );
}

const MainLayoutClient = ({ children }) => {
  return (
    <ProfileProvider>
      <MainLayoutClientWrapper>{children}</MainLayoutClientWrapper>
    </ProfileProvider>
  )
}

export default MainLayoutClient;
