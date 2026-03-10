import React, { useState, useRef, useEffect } from 'react'
import { Search, Sun, Settings, User, Bell } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../hooks/useNotifications'
import { Link, useNavigate } from 'react-router-dom'

const Header: React.FC = () => {
  const { user } = useAuth()
  const { unreadCount } = useNotifications({ autoConnect: true })
  const [searchQuery, setSearchQuery] = useState('')
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  const dropdownRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (!dropdownRef.current) return
      if (!(e.target instanceof Node)) return
      if (!dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const userInitials = user?.email
    ? user.email
        .split('@')[0]
        .split('.')
        .map((n) => n[0].toUpperCase())
        .join('')
        .slice(0, 2)
    : 'SN'

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-40">

      <div className="flex-1 max-w-md mx-8">
        {/*<div className="relative">*/}
        {/*  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />*/}
        {/*  <input*/}
        {/*    type="text"*/}
        {/*    placeholder="Search"*/}
        {/*    value={searchQuery}*/}
        {/*    onChange={(e) => setSearchQuery(e.target.value)}*/}
        {/*    className="w-full pl-10 pr-20 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"*/}
        {/*  />*/}
        {/*  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1 text-xs text-gray-400">*/}
        {/*    <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs">⌘</kbd>*/}
        {/*    <kbd className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded text-xs">K</kbd>*/}
        {/*  </div>*/}
        {/*</div>*/}
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-gray-100 rounded-md transition-colors">
          {/*<Sun className="h-5 w-5 text-gray-600" />*/}
        </button>
        <button className="p-2 hover:bg-gray-100 rounded-md transition-colors">
          {/*<Settings className="h-5 w-5 text-gray-600" />*/}
        </button>
        <button
          onClick={() => nav('/admin/notifications')}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors relative"
          title="Notifications"
        >
          <Bell className="h-5 w-5 text-gray-600" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-semibold">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setOpen((s) => !s)}
            className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium focus:outline-none"
            aria-haspopup="true"
            aria-expanded={open}
          >
            {userInitials}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-md shadow-lg z-50">
              <button
                onClick={() => {
                  logout()
                  setOpen(false)
                  nav('/loginAdmin')
                }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
