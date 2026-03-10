import React, { useState, useMemo, useEffect } from "react";
import {
  Mail,
  UserPlus,
  Plus,
  Filter,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Briefcase,
  User,
  Users as UsersIcon,
  Shield,
} from "lucide-react";
import Pagination from "../../components/Pagination";
import type { BannedKeyword } from "../../interfaces/bannedKeyword.interface";
import {
  addBannedKeywordApi,
  bannedKeywordApi,
  deleteBannedKeywordApi,
  updateBannedKeywordApi,
} from "../../apis/admins/bannedKeyword.api";
import '../../styles/index.css'

const BannedKeyword: React.FC = () => {
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [filterQuery, setFilterQuery] = useState("");
  const [sortColumn, setSortColumn] = useState<keyof BannedKeyword | null>(
    "keyword"
  );
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [keywords, setKeywords] = useState<BannedKeyword[]>([]);
  const [openFormModal, setOpenFormModal] = useState(false);
  const [editingKeyword, setEditingKeyword] = useState<BannedKeyword | null>(
    null
  );
  const [action, setAction] = useState<string>("Add");
  const [formData, setFormData] = useState({
    keyword: "",
    description: "",
  });
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [deletingKeyword, setDeletingKeyword] = useState<BannedKeyword | null>(
    null
  );
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await bannedKeywordApi();
        setKeywords(data.data);
      } catch (err) {
        console.error("Error fetching banned keywords:", err);
      }
    })();
  }, []);

  // Calculate total pages (assuming we have 72 pages worth of data)
  const totalPages = Math.ceil(keywords.length / rowsPerPage);

  // Filter and sort bannedKeywords
  const filteredAndSortedBannedkeywords = useMemo(() => {
    let filtered: BannedKeyword[];
    if (keywords.length !== 0) {
      filtered = keywords.filter(
        (bannedKeyword) =>
          bannedKeyword.keyword
            .toLowerCase()
            .includes(filterQuery.toLowerCase()) ||
          bannedKeyword.description
            .toLowerCase()
            .includes(filterQuery.toLowerCase()) ||
          (bannedKeyword.createdAt ?? "")
            .toLowerCase()
            .includes(filterQuery.toLowerCase()) ||
          (bannedKeyword.updatedAt ?? "")
            .toLowerCase()
            .includes(filterQuery.toLowerCase())
      );
    } else filtered = [];

    if (sortColumn) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = (a[sortColumn] ?? "") as string;
        const bVal = (b[sortColumn] ?? "") as string;

        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [filterQuery, sortColumn, sortDirection, keywords]);

  const handleSort = (column: keyof BannedKeyword) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const showToast = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(
        new Set(
          filteredAndSortedBannedkeywords
            .map((u: BannedKeyword) => u.id)
            .filter((id): id is number => id !== undefined)
        )
      );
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

  const SortIcon: React.FC<{ column: keyof BannedKeyword }> = ({ column }) => {
    if (sortColumn !== column) return null;
    return sortDirection === "asc" ? (
      <ArrowUp className="h-4 w-4 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 inline-block ml-1" />
    );
  };

  const handleOpenAdd = () => {
    setEditingKeyword(null);
    setFormData({ keyword: "", description: "" });
    setAction("Add");
    setOpenFormModal(true);
  };

  const handleSubmitKeyword = async () => {
    if (!formData.keyword.trim()) return;

    try {
      if (editingKeyword) {
        const res = await updateBannedKeywordApi(editingKeyword.id!, formData);

        setKeywords((prev) =>
          prev.map((k) => (k.id === editingKeyword.id ? res.data : k))
        );

        showToast("Update keyword thành công 🎉");
        setOpenFormModal(false);
      } else {
        const res = await addBannedKeywordApi(formData);

        setKeywords((prev) => [res.data, ...prev]);

        showToast("Add keyword thành công 🎉");
        setOpenFormModal(false);
      }
    } catch (err) {
      console.error("Submit keyword failed", err);
    }
  };

  const formatDateTime = (value?: string) => {
    if (!value) return "—";

    const date = new Date(value);

    if (isNaN(date.getTime())) return "—";

    return date.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleEditKeyword = (item: BannedKeyword) => {
    setEditingKeyword(item);
    setFormData({
      keyword: item.keyword,
      description: item.description,
    });
    setAction("Edit");
    setOpenFormModal(true);
  };

  const handleDeleteKeyword = (item: BannedKeyword) => {
    setDeletingKeyword(item);
    setOpenDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingKeyword?.id) return;

    try {
      await deleteBannedKeywordApi(deletingKeyword.id);

      setKeywords((prev) => prev.filter((k) => k.id !== deletingKeyword.id));

      setOpenDeleteModal(false);
      setDeletingKeyword(null);

      showToast("Xóa keyword thành công 🗑️");
    } catch (err) {
      console.error("Delete keyword failed", err);
    }
  };

  return (
    <div className="p-8 bg-white min-h-screen">
      {/* Title and Description */}
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Banned Keyword List
          </h1>
          <p className="text-gray-500 text-sm">
            Manage your banned keywords here.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1"></div>
          <div className="flex items-center gap-3">
            {/* <button className="flex items-center gap-2 px-4 py-2 border border-gray-900 rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100 transition-colors">
              <Mail className="h-4 w-4" />
              Invite User
            </button> */}
            <button
              onClick={() => handleOpenAdd()}
              className="flex items-center gap-2 px-4 py-2 cursor-pointer bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add Keyword
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Filter keyword..."
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          className="flex-1 max-w-sm px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {/* <button className="flex items-center gap-2 px-4 py-2 border border-gray-900 rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100 transition-colors">
          <Plus className="h-4 w-4" />
          Status
        </button>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-900 rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100 transition-colors">
          <Plus className="h-4 w-4" />
          Role
        </button>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-900 rounded-md text-sm font-medium text-gray-900 hover:bg-gray-100 transition-colors">
          <Filter className="h-4 w-4" />
          View
        </button> */}
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-visible">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={
                    selectedRows.size ===
                      filteredAndSortedBannedkeywords.length &&
                    filteredAndSortedBannedkeywords.length > 0
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("keyword")}
              >
                <div className="flex items-center">
                  Keyword
                  <SortIcon column="keyword" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("description")}
              >
                <div className="flex items-center">
                  Description
                  <SortIcon column="description" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium">
                Create At
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium">
                Update At
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredAndSortedBannedkeywords.map(
              (bannedKeyword: BannedKeyword) => (
                <tr
                  key={bannedKeyword.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={
                        bannedKeyword.id !== undefined &&
                        selectedRows.has(bannedKeyword.id)
                      }
                      onChange={(e) =>
                        bannedKeyword.id !== undefined &&
                        handleSelectRow(bannedKeyword.id, e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {bannedKeyword.keyword}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {bannedKeyword.description}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {formatDateTime(bannedKeyword.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {formatDateTime(bannedKeyword.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                      <td className="relative">
                        <button
                          onClick={() =>
                            setOpenActionId(
                              openActionId === bannedKeyword.id
                                ? null
                                : bannedKeyword.id ?? null
                            )
                          }
                          className="p-1 hover:bg-gray-200 rounded transition-colors"
                        >
                          <MoreHorizontal className="h-4 w-4 text-gray-600 cursor-pointer" />
                        </button>

                        {openActionId === bannedKeyword.id && (
                          <div className="absolute right-0 top-7 z-20 w-32 bg-white border rounded-md shadow-lg">
                            {/* Edit */}
                            <button
                              onClick={() => {
                                setOpenActionId(null);
                                handleEditKeyword(bannedKeyword);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                            >
                              Edit
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => {
                                setOpenActionId(null);
                                handleDeleteKeyword(bannedKeyword);
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </button>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={setRowsPerPage}
      />

      {openFormModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-md rounded-lg p-6 shadow-lg">
            <h2 className="text-xl font-semibold mb-4">
              {action == "Add" ? "Add" : "Update"} Banned Keyword
            </h2>

            {/* Keyword */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Keyword
              </label>
              <input
                type="text"
                value={formData.keyword}
                onChange={(e) =>
                  setFormData({ ...formData, keyword: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setOpenFormModal(false)}
                className="px-4 py-2 text-sm border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitKeyword}
                className="px-4 py-2 text-sm bg-gray-900 text-white rounded-md hover:bg-gray-800"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {openDeleteModal && deletingKeyword && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-sm rounded-lg p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">
              Delete Banned Keyword
            </h2>

            <p className="text-sm text-gray-600 mb-4">
              Bạn chắc chắn muốn xóa keyword{" "}
              <span className="font-semibold text-gray-900">
                “{deletingKeyword.keyword}”
              </span>
              ? Hành động này không thể hoàn tác.
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setOpenDeleteModal(false);
                  setDeletingKeyword(null);
                }}
                className="px-4 py-2 text-sm border rounded-md hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className={`fixed top-6 right-6 z-999 px-4 py-3 rounded-lg shadow-lg text-sm font-medium
      transition-all duration-300 ease-out
      animate-toast-in
      ${
        toast.type === "success"
          ? "bg-green-600 text-white"
          : "bg-red-600 text-white"
      }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default BannedKeyword;
