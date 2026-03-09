"use client";

import React from 'react'
import UserSync from '@/components/user-sync'
import { ProfileProvider } from '@/contexts/ProfileContext'

function MainLayoutClientWrapper({ children }) {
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
