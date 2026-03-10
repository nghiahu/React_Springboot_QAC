import React, { useState, useRef, useEffect } from 'react'
import { MoreHorizontal, Eye, Edit, Trash2 } from 'lucide-react'

export interface DropdownAction {
  id: string
  label: string
  icon?: React.ReactNode
  onClick: () => void
  variant?: 'default' | 'destructive'
}

interface ActionDropdownProps {
  actions: DropdownAction[]
}

const ActionDropdown: React.FC<ActionDropdownProps> = ({ actions }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleActionClick = (action: DropdownAction) => {
    action.onClick()
    setIsOpen(false)
  }

  return (
    <div className="relative inline-block">
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-gray-100 transition-colors"
      >
        <MoreHorizontal className="w-4 h-4 text-gray-600" />
      </button>

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-50 overflow-hidden"
        >
          {actions.map((action, index) => (
            <React.Fragment key={action.id}>
              <button
                onClick={() => handleActionClick(action)}
                className={`w-full text-left px-4 py-2 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                  action.variant === 'destructive'
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-gray-700'
                }`}
              >
                {action.icon && (
                  <span
                    className={`flex-shrink-0 ${
                      action.variant === 'destructive' ? 'text-red-600' : 'text-gray-500'
                    }`}
                  >
                    {action.icon}
                  </span>
                )}
                <span className="flex-1 text-sm font-medium">{action.label}</span>
              </button>
              {index < actions.length - 1 && action.variant === 'default' && actions[index + 1]?.variant === 'destructive' && (
                <div className="border-t border-gray-200" />
              )}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  )
}

export default ActionDropdown
