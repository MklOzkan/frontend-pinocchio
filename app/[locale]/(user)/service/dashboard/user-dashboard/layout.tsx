import DashBoardLayout from '@/component/layout-components/dashboard-layout-components/UserDashboardLayout'
import React from 'react'

export default function UserMenuLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashBoardLayout>
      {children}
    </DashBoardLayout>
  )
}
