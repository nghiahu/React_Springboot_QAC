import React, { useEffect, useState } from "react";
import {
  Mail,
  UserPlus,
  ArrowUp,
  ArrowDown,
  Briefcase,
  User,
  Users as UsersIcon,
  Shield,
  Trash2,
  Eye,
  Edit,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Pagination from "../../components/Pagination";
import ActionDropdown from "../../components/ActionDropdown";
import EditUserModal from "../../components/EditUserModal";
import { useUsers } from "../../hooks/useUsers";
import {
  blockUser,
  deleteUser,
  exportUsers,
  importUsers,
} from "../../apis/admins/user.api";
import "@/styles/index.css";

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const statusConfig: {
    [key: string]: { bg: string; text: string; label: string };
  } = {
    ACTIVE: { bg: "bg-green-100", text: "text-green-700", label: "Active" },
    INACTIVE: { bg: "bg-red-100", text: "text-red-700", label: "Inactive" },
    DELETED: { bg: "bg-gray-100", text: "text-gray-700", label: "Deleted" },
  };

  const config = statusConfig[status] || {
    bg: "bg-gray-100",
    text: "text-gray-700",
    label: status,
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
};

const RoleBadge: React.FC<{ role: string[] }> = ({ role }) => {
  const icons: { [key: string]: React.ReactNode } = {
    Admin: <User className="h-3 w-3" />,
    Cashier: <Briefcase className="h-3 w-3" />,
    Manager: <UsersIcon className="h-3 w-3" />,
    Superadmin: <Shield className="h-3 w-3" />,
  };

  const roleStr = role && role.length > 0 ? role[0] : "User";
  const icon = icons[roleStr] || <User className="h-3 w-3" />;

  return (
    <div className="flex items-center gap-1.5 text-sm text-gray-700">
      <span className="text-gray-500">{icon}</span>
      <span>{roleStr}</span>
    </div>
  );
};

const Users: React.FC = () => {
  const navigate = useNavigate();
  const {
    users,
    meta,
    loading,
    error,
    params,
    searchUsers,
    filterUsers,
    changePage,
    changePageSize,
    reload,
  } = useUsers({
    page: 0,
    size: 10,
  });

  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [filterQuery, setFilterQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<
    "username" | "email" | "fullName"
  >("username");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "ACTIVE" | "INACTIVE"
  >("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [targetUserId, setTargetUserId] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<(typeof users)[0] | null>(
    null
  );
  const [showEditModal, setShowEditModal] = useState(false);
  const availableRoles = ["ROLE_READER", "ROLE_REVIEWER", "ROLE_WRITER"];
  const [formFile, setFormFile] = useState(false);
  const [fileData, setFileData] = useState<File | null>(null);
  const [actionInProgress, setActionInProgress] = useState<string>();
  const [exporting, setExporting] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
  }>({
    open: false,
    message: "",
  });

  const handleSort = (column: "username" | "email" | "fullName") => {
    if (sortColumn === column) {
      const newDirection = sortDirection === "asc" ? "desc" : "asc";
      setSortDirection(newDirection);
      filterUsers({
        sortBy: column,
        direction: newDirection,
      });
    } else {
      setSortColumn(column);
      setSortDirection("asc");
      filterUsers({
        sortBy: column,
        direction: "asc",
      });
    }
  };

  const openForm = (action?: string) => {
    setActionInProgress(action);
    setFormFile(true);
  };

  const handleSearch = (query: string) => {
    setFilterQuery(query);
    searchUsers(query);
  };

  const handleStatusFilter = (status: "all" | "ACTIVE" | "INACTIVE") => {
    setStatusFilter(status);
    if (status === "all") {
      filterUsers({ status: undefined });
    } else {
      filterUsers({ status: status as "ACTIVE" | "INACTIVE" });
    }
  };

  const handleRoleFilter = (role: string) => {
    setRoleFilter(role);
    if (role === "all") {
      filterUsers({ role: undefined });
    } else {
      filterUsers({ role });
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(users.map((u) => u.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedRows(newSelected);
  };

  const SortIcon: React.FC<{ column: "username" | "email" | "fullName" }> = ({
    column,
  }) => {
    if (sortColumn !== column) return null;
    return sortDirection === "asc" ? (
      <ArrowUp className="h-4 w-4 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 inline-block ml-1" />
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFileData(file);
  };

  const importFile = async () => {
    if (!fileData) return;

    const formData = new FormData();
    formData.append("file", fileData);
    await importUsers(formData);
    setFormFile(false);
    reload();
  };

  const exportToFile = async () => {
    try {
      setExporting(true);

      const blob = await exportUsers(); // ✅ blob thật

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "users.xlsx"; // BE đã set thì càng tốt
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);

      setSnackbar({
        open: true,
        message: "Đã xuất dữ liệu user ra file users.xlsx",
      });
    } catch (err) {
      console.error(err);
      setSnackbar({
        open: true,
        message: "Xuất file thất bại, thử lại sau",
      });
    } finally {
      setExporting(false);
      setFormFile(false);
    }
  };

  useEffect(() => {
    if (snackbar.open) {
      const t = setTimeout(() => {
        setSnackbar({ open: false, message: "" });
      }, 3000);
      return () => clearTimeout(t);
    }
  }, [snackbar.open]);

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">User List</h1>
          <p className="text-gray-500 text-sm">
            Manage your users and their roles here.
          </p>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div className="flex-1"></div>
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 cursor-pointer text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
              onClick={() => openForm("importing")}
            >
              <Plus className="h-4 w-4" />
              Import in file
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2 border border-gray-900 cursor-pointer rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100 transition-colors"
              onClick={() => openForm("exporting")}
            >
              <Plus className="h-4 w-4" />
              Export to file
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Filter users..."
          value={filterQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="flex-1 max-w-sm px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) =>
            handleStatusFilter(e.target.value as "all" | "ACTIVE" | "INACTIVE")
          }
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        {/* Role Filter */}
        <select
          value={roleFilter}
          onChange={(e) => handleRoleFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
        >
          <option value="all">All Roles</option>
          <option value="ROLE_READER">reader</option>
          <option value="ROLE_REVIEWER">reviewer</option>
          <option value="ROLE_WRITER">writer</option>
        </select>
      </div>
      <div className="border border-gray-200 rounded-lg">
        {loading && (
          <div className="flex items-center justify-center h-96">
            <p className="text-gray-500">Loading...</p>
          </div>
        )}
        {error && (
          <div className="flex items-center justify-center h-96">
            <p className="text-red-500">{error}</p>
          </div>
        )}
        {!loading && !error && (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedRows.size === users.length && users.length > 0
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th
                  className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort("username")}
                >
                  <div className="flex items-center">
                    Username
                    <SortIcon column="username" />
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-gray-700 font-medium">
                  Name
                </th>
                <th
                  className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort("email")}
                >
                  <div className="flex items-center">
                    Email
                    <SortIcon column="email" />
                  </div>
                </th>
                <th className="px-4 py-3 text-left text-gray-700 font-medium">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-gray-700 font-medium">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-gray-700 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(user.id)}
                      onChange={(e) =>
                        handleSelectRow(user.id, e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-900">{user.username}</td>
                  <td className="px-4 py-3 text-gray-900">{user.fullName}</td>
                  <td className="px-4 py-3 text-gray-900">{user.email}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={user.status} />
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge role={user.roles} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ActionDropdown
                      actions={[
                        {
                          id: "view",
                          label: "View",
                          icon: <Eye className="w-4 h-4" />,
                          onClick: () => navigate(`/admin/users/${user.id}`),
                        },
                        {
                          id: "edit",
                          label: "Edit",
                          icon: <Edit className="w-4 h-4" />,
                          onClick: () => {
                            setEditingUser(user);
                            setShowEditModal(true);
                          },
                        },
                        {
                          id: "block",
                          label: user.status === "ACTIVE" ? "Block" : "Unblock",
                          icon: <Shield className="w-4 h-4" />,
                          onClick: async () => {
                            try {
                              setActionLoading(true);
                              await blockUser(user.id);
                              reload();
                            } catch (err) {
                              console.error(err);
                            } finally {
                              setActionLoading(false);
                            }
                          },
                        },
                        {
                          id: "delete",
                          label: "Delete",
                          icon: <Trash2 className="w-4 h-4" />,
                          onClick: () => {
                            setTargetUserId(user.id);
                            setShowDeleteModal(true);
                          },
                          variant: "destructive",
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black opacity-30"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="bg-white rounded-lg shadow-lg p-6 z-60 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-2">Confirm delete</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete this user? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded border border-gray-300"
                onClick={() => {
                  setShowDeleteModal(false);
                  setTargetUserId(null);
                }}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white"
                onClick={async () => {
                  if (!targetUserId) return;
                  try {
                    setActionLoading(true);
                    await deleteUser(targetUserId);
                    setShowDeleteModal(false);
                    setTargetUserId(null);
                    reload();
                  } catch (err) {
                    console.error(err);
                  } finally {
                    setActionLoading(false);
                  }
                }}
              >
                {actionLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {formFile &&
        (actionInProgress == "importing" ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" />

            <div className="bg-white rounded-lg shadow-lg p-6 z-60 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Import data</h3>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  Choose file
                </label>
                <input
                  type="file"
                  className="w-full border rounded px-3 py-2"
                  accept=".csv,.xlsx"
                  onChange={handleFileChange}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supported formats: .csv, .xlsx
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded border border-gray-300 cursor-pointer"
                  onClick={() => setFormFile(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 rounded bg-blue-600 text-white cursor-pointer"
                  onClick={() => importFile()}
                >
                  Import
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" />

            <div className="bg-white rounded-lg shadow-lg p-6 z-60 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-2">Export data</h3>

              <p className="text-sm text-gray-600 mb-5">
                Are you sure you want to export all data to a file?
              </p>

              <div className="flex justify-end gap-3">
                <button
                  className="px-4 py-2 rounded border border-gray-300 cursor-pointer"
                  onClick={() => setFormFile(false)}
                >
                  Cancel
                </button>
                <button
                  className="px-4 py-2 rounded bg-green-600 text-white cursor-pointer"
                  onClick={() => exportToFile()}
                >
                  Export
                </button>
              </div>
            </div>
          </div>
        ))}

      {exporting && (
        <div className="fixed inset-0 z-100 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" />
          <div className="bg-white px-6 py-5 rounded-lg shadow-lg z-101 flex items-center gap-3">
            <span className="animate-spin h-5 w-5 border-2 border-gray-300 border-t-gray-900 rounded-full" />
            <span className="text-sm font-medium text-gray-700">
              Đang xuất dữ liệu, vui lòng chờ...
            </span>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      <EditUserModal
        isOpen={showEditModal}
        user={editingUser}
        onClose={() => {
          setShowEditModal(false);
          setEditingUser(null);
        }}
        onSuccess={reload}
        availableRoles={availableRoles}
      />

      {/* Pagination */}
      <Pagination
        currentPage={(params.page ?? 0) + 1}
        totalPages={meta?.totalPages ?? 1}
        rowsPerPage={params.size ?? 10}
        onPageChange={(page) => changePage(page - 1)}
        onRowsPerPageChange={changePageSize}
      />
    </div>
  );
};

export default Users;
