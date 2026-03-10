import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, User, Briefcase, Shield, Trash2, Edit as EditIcon, Users as UsersIcon, Lock, Unlock } from 'lucide-react'
import { useUserDetail } from '../../hooks/useUser'
import EditUserModal from '../../components/EditUserModal'
import { blockUser, deleteUser } from '../../apis/admins/user.api'

const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user, loading, error, reload } = useUserDetail(id)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const availableRoles = ['ROLE_READER', 'ROLE_REVIEWER', 'ROLE_WRITER']

  const handleBlockUnblock = async () => {
    if (!user) return
    try {
      setActionLoading(true)
      await blockUser(user.id)
      reload()
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!user) return
    try {
      setActionLoading(true)
      await deleteUser(user.id)
      setShowDeleteModal(false)
      navigate('/admin/users')
    } catch (err) {
      console.error(err)
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500">{error || 'User not found'}</p>
      </div>
    )
  }

  const getRoleIcon = (role: string) => {
    const icons: { [key: string]: React.ReactNode } = {
      Admin: <User className="h-4 w-4" />,
      Cashier: <Briefcase className="h-4 w-4" />,
      Manager: <UsersIcon className="h-4 w-4" />,
      Superadmin: <Shield className="h-4 w-4" />
    }
    return icons[role] || <User className="h-4 w-4" />
  }

  const roleStr = user.roles && user.roles.length > 0 ? user.roles[0] : 'User'

  return (
    <div className="min-h-screen bg-white">
    
      <div className="border-b border-gray-200">
        <div className="p-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm font-medium">Back</span>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">User Details</h1>
          <p className="text-gray-500 text-sm mt-2">View and manage user information</p>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Avatar */}
          <div className="lg:col-span-1 flex flex-col items-center">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mb-6">
              <User className="h-16 w-16 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">{user.fullName}</h2>
            <p className="text-sm text-gray-500 mt-1">@{user.username}</p>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  user.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {user.status === 'ACTIVE' ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          {/* Right Column - Information */}
          <div className="lg:col-span-2">
            <div className="bg-gray-50 rounded-lg p-6 space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="h-4 w-4 inline-block mr-2" />
                  Email
                </label>
                <p className="text-gray-900 font-medium">{user.email}</p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="h-4 w-4 inline-block mr-2" />
                  Full Name
                </label>
                <p className="text-gray-900 font-medium">{user.fullName}</p>
              </div>

              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="h-4 w-4 inline-block mr-2" />
                  Username
                </label>
                <p className="text-gray-900 font-medium">{user.username}</p>
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Shield className="h-4 w-4 inline-block mr-2" />
                  Role
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">{getRoleIcon(roleStr)}</span>
                  <p className="text-gray-900 font-medium">{roleStr}</p>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <div className="flex items-center gap-2">
                  <div
                    className={`h-2 w-2 rounded-full ${
                      user.status === 'ACTIVE' ? 'bg-green-500' : 'bg-red-500'
                    }`}
                  />
                  <p className="text-gray-900 font-medium">
                    {user.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowEditModal(true)}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm"
              >
                <EditIcon className="h-4 w-4" />
                Edit
              </button>
              <button
                onClick={handleBlockUnblock}
                disabled={actionLoading}
                className="flex items-center gap-2 px-6 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors font-medium text-sm disabled:opacity-50"
              >
                {user.status === 'ACTIVE' ? (
                  <>
                    <Lock className="h-4 w-4" />
                    Block
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    Unblock
                  </>
                )}
              </button>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors font-medium text-sm"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      <EditUserModal
        isOpen={showEditModal}
        user={user}
        onClose={() => setShowEditModal(false)}
        onSuccess={reload}
        availableRoles={availableRoles}
      />

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-30" onClick={() => setShowDeleteModal(false)} />
          <div className="bg-white rounded-lg shadow-lg p-6 z-60 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirm delete</h3>
            <p className="text-sm text-gray-600 mb-4">Are you sure you want to delete this user? This action cannot be undone.</p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded border border-gray-300"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white"
                onClick={handleDeleteConfirm}
                disabled={actionLoading}
              >
                {actionLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default UserDetail
