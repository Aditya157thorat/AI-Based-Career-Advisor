import React from 'react'
import MainLayoutClient from '@/components/MainLayoutClientWrapper'

const MainLayout = ({ children }) => {
  return (
    <MainLayoutClient>
      {children}
    </MainLayoutClient>
  )
}

export default MainLayout