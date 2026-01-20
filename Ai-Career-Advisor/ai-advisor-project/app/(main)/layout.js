import React from 'react'
import UserSync from '@/components/user-sync'

const MainLayout = ({ children }) => {
  return (
    <div className='container mx-auto mt-24 mb-20'>
      <UserSync />
      {children}
    </div>
  )
}

export default MainLayout