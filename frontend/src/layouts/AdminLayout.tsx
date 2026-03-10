import React from 'react'
import { Outlet, Link } from 'react-router-dom'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'

const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
