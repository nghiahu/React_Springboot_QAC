import React, { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, ArrowUp, ArrowDown, FolderTree, X } from "lucide-react"
import ActionDropdown from "../../components/ActionDropdown"
import Pagination from "../../components/Pagination"
import { createCategory, deleteCategory, getCategories, getAllCategoriesList, updateCategory } from '../../apis/categories.api'  // Changed import to use getCategories
import type { CategoryRequest, CategoryResponse } from '../../interfaces/category.interface'

function formatDate(value?: string | null) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString()
}

// Inline Edit/Create Modal Component
const EditCategoryModal = ({
  isOpen,
  category,
  onClose,
  onSuccess,
  parentOptions
}: {
  isOpen: boolean
  category: CategoryResponse | null
  onClose: () => void
  onSuccess: () => void
  parentOptions: CategoryResponse[]
}) => {
  const [formData, setFormData] = useState<CategoryRequest>({ name: '', parentId: null })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      if (category) {
        setFormData({ name: category.name, parentId: category.parentId ?? null })
      } else {
        setFormData({ name: '', parentId: null })
      }
      setError(null)
    }
  }, [category, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      setError('Category name is required')
      return
    }

    try {
      setLoading(true)
      setError(null)
      const payload = {
        name: formData.name.trim(),
        parentId: formData.parentId
      }

      if (category) {
        await updateCategory(category.id, payload)
      } else {
        await createCategory(payload)
      }
      onSuccess()
      onClose()
    } catch (err: any) {
      // Improved error message handling
      const msg = err?.response?.data?.message || err?.message || 'Failed to save category. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-30" onClick={onClose} />
      <div className="bg-white rounded-lg shadow-lg p-8 z-60 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            {category ? `Edit Category #${category.id}` : 'Create Category'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>

        <p className="text-gray-500 text-sm mb-6">
          {category ? 'Update category details below.' : 'Enter details for the new category.'}
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter category name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Parent Category</label>
            <select
              value={formData.parentId ?? ''}
              onChange={(e) => {
                const val = e.target.value
                setFormData(p => ({ ...p, parentId: val ? Number(val) : null }))
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">— None —</option>
              {parentOptions.map(p => (
                <option key={p.id} value={p.id}>{p.name} #{p.id}</option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded bg-gray-900 text-white font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryResponse[]>([])
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  
  // Table state & Server-side Params
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(10)
  const [sortColumn, setSortColumn] = useState<'id' | 'name'>('id')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set())

  // Full list for parent options (optional - or load dynamically)
  const [parentOptions, setParentOptions] = useState<CategoryResponse[]>([])

  // Modal state
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryResponse | null>(null)
  
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<CategoryResponse | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // Snackbar state
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' })

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1) // Reset to page 1 on search
    }, 500)
    return () => clearTimeout(handler)
  }, [search])

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      // Load paginated data
      const res = await getCategories({
        page: page - 1, // API uses 0-indexed
        size,
        search: debouncedSearch,
        sortBy: sortColumn,
        sortDir: sortDirection.toUpperCase()
      })
      
      setCategories(res.content)
      setTotalPages(res.totalPages)
      setTotalElements(res.totalElements)

      // Load all for parent options (lightweight call if possible, otherwise rely on current list or separate API)
      // Ideally backend should provide a way to get eligible parents. 
      // For now we try to load all list via the non-paginated endpoint for "Parent Options"
      const allList = await getAllCategoriesList()
      setParentOptions(allList)

    } catch (err: any) {
      console.error(err)
      setError('Failed to connect to the server.') 
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [page, size, debouncedSearch, sortColumn, sortDirection])

  // Auto-hide snackbar
  useEffect(() => {
    if (snackbar.open) {
      const t = setTimeout(() => {
        setSnackbar({ open: false, message: "" })
      }, 3000)
      return () => clearTimeout(t)
    }
  }, [snackbar.open])

  const handleSort = (column: typeof sortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const SortIcon: React.FC<{ column: typeof sortColumn }> = ({ column }) => {
    if (sortColumn !== column) return null
    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 inline-block ml-1" /> : <ArrowDown className="h-4 w-4 inline-block ml-1" />
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(categories.map(c => c.id)))
    } else {
      setSelectedRows(new Set())
    }
  }

  const handleSelectRow = (id: number, checked: boolean) => {
    const newSelected = new Set(selectedRows)
    if (checked) newSelected.add(id)
    else newSelected.delete(id)
    setSelectedRows(newSelected)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      setActionLoading(true)
      await deleteCategory(deleteTarget.id)
      setSnackbar({ open: true, message: 'Category deleted successfully' })
      setShowDeleteModal(false)
      setDeleteTarget(null)
      loadData()
    } catch (err: any) {
      console.error(err)
      const msg = err?.response?.data?.message || err?.message || 'Failed to delete category'
      setSnackbar({ open: true, message: msg }) // Use robust error message
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="p-8 bg-white min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Categories</h1>
          <p className="text-gray-500 text-sm">
            Manage your categories and hierarchy here.
          </p>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex-1"></div>
          <div className="flex items-center gap-3">
             <button
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 cursor-pointer text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
              onClick={() => {
                setEditingCategory(null)
                setShowEditModal(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search by category name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 max-w-sm px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg">
        {loading && (
          <div className="flex items-center justify-center h-64">
             <p className="text-gray-500">Loading...</p>
          </div>
        )}
        {!loading && (
          <>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedRows.size === categories.length && categories.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100" onClick={() => handleSort('id')}>
                    <div className="flex items-center">ID <SortIcon column="id" /></div>
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100" onClick={() => handleSort('name')}>
                    <div className="flex items-center">Name <SortIcon column="name" /></div>
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium">
                    Parent
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium">
                    Sub-categories
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium">
                    Created At
                  </th>
                  <th className="px-4 py-3 text-left text-gray-700 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                      No categories found
                    </td>
                  </tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                       <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedRows.has(cat.id)}
                          onChange={(e) => handleSelectRow(cat.id, e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3 text-gray-900">#{cat.id}</td>
                      <td className="px-4 py-3 text-gray-900 font-medium">{cat.name}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {cat.parentName ? (
                          <span className="flex items-center gap-1">
                            <FolderTree className="h-3 w-3" /> {cat.parentName}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-900">
                        {cat.subCategories && cat.subCategories.length > 0 ? (
                          <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs">
                            {cat.subCategories.length}
                          </span>
                        ) : '0'}
                      </td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(cat.createdAt)}</td>
                      <td className="px-4 py-3 text-right">
                        <ActionDropdown
                          actions={[
                            {
                              id: 'edit',
                              label: 'Edit',
                              icon: <Edit className="w-4 h-4" />,
                              onClick: () => {
                                setEditingCategory(cat)
                                setShowEditModal(true)
                              }
                            },
                            {
                              id: 'delete',
                              label: 'Delete',
                              icon: <Trash2 className="w-4 h-4" />,
                              variant: 'destructive',
                              onClick: () => {
                                setDeleteTarget(cat)
                                setShowDeleteModal(true)
                              }
                            }
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </>
        )}
      </div>
      
      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalPages={totalPages}
        rowsPerPage={size}
        onPageChange={setPage}
        onRowsPerPageChange={(s) => {
          setSize(s)
          setPage(1)
        }}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-30" onClick={() => setShowDeleteModal(false)} />
          <div className="bg-white rounded-lg shadow-lg p-6 z-60 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirm delete</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete category <span className="font-medium text-gray-900">"{deleteTarget?.name}"</span>?
            </p>
            {deleteTarget?.subCategories && deleteTarget.subCategories.length > 0 && (
               <div className="mb-4 bg-yellow-50 text-yellow-800 p-3 rounded text-sm border border-yellow-200">
                  Warning: This category has {deleteTarget.subCategories.length} sub-categories.
               </div>
            )}
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteTarget(null)
                }}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                onClick={handleDelete}
                disabled={actionLoading}
              >
                {actionLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <EditCategoryModal
        isOpen={showEditModal}
        category={editingCategory}
        onClose={() => {
          setShowEditModal(false)
          setEditingCategory(null)
        }}
        onSuccess={() => {
          setSnackbar({ open: true, message: editingCategory ? 'Category updated successfully' : 'Category created successfully' })
          loadData()
        }}
        parentOptions={parentOptions}
      />

       {/* Snackbar */}
       {snackbar.open && (
        <div className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded shadow-lg flex items-center gap-3 animate-fade-in-up">
          <span>{snackbar.message}</span>
          <button onClick={() => setSnackbar({ open: false, message: '' })} className="text-gray-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export default Categories