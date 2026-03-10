import React, { useState, useEffect, useCallback } from "react";
import {
  Filter,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import Pagination from "../../components/Pagination";
import {
  commentsApi,
  CommentResponseDTO,
} from "../../apis/admins/comments.api";
import { toast } from "react-hot-toast";

const StatusBadge: React.FC<{ comment: CommentResponseDTO }> = ({ comment }) => {
  if (!comment.isHidden) {
    return (
      <span className="flex items-center gap-1 w-fit px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        <CheckCircle className="h-3 w-3" />
        Visible
      </span>
    );
  }

  // Phân biệt loại ẩn
  let badgeColor = "bg-red-100 text-red-700";
  let badgeText = "Hidden";
  let icon = <XCircle className="h-3 w-3" />;

  if (comment.hiddenBy === "SYSTEM_SPAM") {
    badgeColor = "bg-orange-100 text-orange-700";
    badgeText = "Spam";
    icon = <Clock className="h-3 w-3" />;
  } else if (comment.hiddenBy === "SYSTEM_BANNED_KEYWORD") {
    badgeColor = "bg-yellow-100 text-yellow-700";
    badgeText = "Banned Keyword";
    icon = <XCircle className="h-3 w-3" />;
  } else if (comment.hiddenBy === "ADMIN") {
    badgeColor = "bg-red-100 text-red-700";
    badgeText = "Admin Hidden";
    icon = <XCircle className="h-3 w-3" />;
  }

  return (
    <span className={`flex items-center gap-1 w-fit px-2 py-1 rounded-full text-xs font-medium ${badgeColor}`} title={comment.hiddenReason}>
      {icon}
      {badgeText}
    </span>
  );
};

const Comments: React.FC = () => {
  const [comments, setComments] = useState<CommentResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [filterQuery, setFilterQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "visible" | "hidden"
  >("all");
  const [sortColumn, setSortColumn] = useState<string>("createdAt");
  const [sortDirection, setSortDirection] = useState<"ASC" | "DESC">("DESC");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [statusCounts, setStatusCounts] = useState({
    visible: 0,
    hidden: 0,
    total: 0,
  });

  // State for Modals
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHideModalOpen, setIsHideModalOpen] = useState(false);
  const [hideReason, setHideReason] = useState("");
  const [selectedComment, setSelectedComment] =
    useState<CommentResponseDTO | null>(null);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage - 1,
        size: rowsPerPage,
        sortBy: sortColumn,
        sortDir: sortDirection,
        keyword: filterQuery,
      };

      // Try different parameter names for backend
      if (statusFilter === "visible") {
        params.hidden = false; // Try 'hidden' instead of 'isHidden'
      } else if (statusFilter === "hidden") {
        params.hidden = true;
      }

      console.log("Sending params to API:", params); // Debug log

      const response = await commentsApi.getAdminComments(params);

      const { data } = response.data;
      let filteredComments = data.content;

      // Client-side filtering as backup if backend doesn't support the filter
      if (statusFilter === "visible") {
        filteredComments = data.content.filter(
          (c: CommentResponseDTO) => !c.isHidden
        );
      } else if (statusFilter === "hidden") {
        filteredComments = data.content.filter(
          (c: CommentResponseDTO) => c.isHidden
        );
      }

      setComments(filteredComments);
      setTotalPages(data.totalPages);

      // Update status counts based on all data
      const allComments = data.content;
      const visibleCount = allComments.filter(
        (c: CommentResponseDTO) => !c.isHidden
      ).length;
      const hiddenCount = allComments.filter(
        (c: CommentResponseDTO) => c.isHidden
      ).length;
      setStatusCounts({
        visible: visibleCount,
        hidden: hiddenCount,
        total: data.totalElements || allComments.length,
      });
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      toast.error("Failed to load comments");
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    rowsPerPage,
    sortColumn,
    sortDirection,
    filterQuery,
    statusFilter,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComments();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchComments]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "ASC" ? "DESC" : "ASC");
    } else {
      setSortColumn(column);
      setSortDirection("ASC");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(comments.map((c) => c.id)));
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

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await commentsApi.deleteComment(id);
        toast.success("Comment deleted");
        fetchComments();
      } catch (error) {
        toast.error("Failed to delete comment");
      }
    }
  };

  const openHideModal = (comment: CommentResponseDTO) => {
    setSelectedComment(comment);
    setHideReason("");
    setIsHideModalOpen(true);
  };

  const handleToggleHidden = async (id: number, reason?: string) => {
    try {
      await commentsApi.toggleHidden(id, reason);
      toast.success(reason ? "Comment hidden" : "Comment restored");
      fetchComments();
      setIsHideModalOpen(false);
      setHideReason("");
      // If modal is open and we are updating the selected comment, update it
      if (selectedComment && selectedComment.id === id) {
        const updated = { ...selectedComment, isHidden: !selectedComment.isHidden };
        if (reason) {
          updated.hiddenBy = "ADMIN";
          updated.hiddenReason = reason;
          updated.hiddenAt = new Date().toISOString();
        } else {
          updated.hiddenBy = undefined;
          updated.hiddenReason = undefined;
          updated.hiddenAt = undefined;
        }
        setSelectedComment(updated);
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const handleConfirmHide = async () => {
    if (!selectedComment) return;
    
    if (!hideReason.trim()) {
      toast.error("Please provide a reason for hiding this comment");
      return;
    }

    await handleToggleHidden(selectedComment.id, hideReason.trim());
  };

  const SortIcon: React.FC<{ column: string }> = ({ column }) => {
    if (sortColumn !== column) return null;
    return sortDirection === "ASC" ? (
      <ArrowUp className="h-4 w-4 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 inline-block ml-1" />
    );
  };

  const openDetailModal = (comment: CommentResponseDTO) => {
    setSelectedComment(comment);
    setIsDetailModalOpen(true);
  };

  const openEditModal = (comment: CommentResponseDTO | null = null) => {
    setSelectedComment(comment);
    setIsEditModalOpen(true);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Title and Description */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Comments Management
          </h1>
          <p className="text-gray-500 text-sm">
            Review, approve, or moderate user comments across your posts.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {statusCounts.total}
                </div>
                <div className="text-xs text-gray-500 uppercase">Total</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {statusCounts.visible}
                </div>
                <div className="text-xs text-gray-500 uppercase">Visible</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {statusCounts.hidden}
                </div>
                <div className="text-xs text-gray-500 uppercase">Hidden</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6 bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Search comments, users, or posts..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="w-full pl-4 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Status Filter Dropdown */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "visible" | "hidden")
            }
            className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none pr-8"
          >
            <option value="all">All Status</option>
            <option value="visible">Visible Comments</option>
            <option value="hidden">Hidden Comments</option>
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <Filter className="h-4 w-4 text-gray-400" />
          </div>
        </div>

        <div className="h-8 w-px bg-gray-200 mx-2"></div>
        <button
          onClick={() => {
            setFilterQuery("");
            setStatusFilter("all");
          }}
          className="text-sm text-red-600 font-medium hover:text-red-700 transition-colors"
        >
          Clear all filters
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 w-12">
                  <input
                    type="checkbox"
                    checked={
                      selectedRows.size === comments.length &&
                      comments.length > 0
                    }
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th
                  className="px-6 py-4 text-gray-700 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort("fullName")}
                >
                  <div className="flex items-center">
                    User
                    <SortIcon column="fullName" />
                  </div>
                </th>
                <th className="px-6 py-4 text-gray-700 font-semibold">
                  Comment Content
                </th>
                <th
                  className="px-6 py-4 text-gray-700 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort("article.title")}
                >
                  <div className="flex items-center">
                    On Post
                    <SortIcon column="article.title" />
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-gray-700 font-semibold cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort("createdAt")}
                >
                  <div className="flex items-center">
                    Date
                    <SortIcon column="createdAt" />
                  </div>
                </th>
                <th className="px-6 py-4 text-gray-700 font-semibold">
                  Status
                </th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    Loading comments...
                  </td>
                </tr>
              ) : comments.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-10 text-center text-gray-500"
                  >
                    No comments found.
                  </td>
                </tr>
              ) : (
                comments.map((comment) => (
                  <tr
                    key={comment.id}
                    className="hover:bg-gray-50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedRows.has(comment.id)}
                        onChange={(e) =>
                          handleSelectRow(comment.id, e.target.checked)
                        }
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                          {comment.fullName?.charAt(0) || "U"}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {comment.fullName}
                          </div>
                          <div className="text-xs text-gray-500">
                            @{comment.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-600 line-clamp-2 max-w-xs">
                        {comment.content}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {comment.articleTitle}
                    </td>
                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                      {new Date(comment.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {comment.isHidden ? (
                        <button onClick={() => handleToggleHidden(comment.id)}>
                          <StatusBadge comment={comment} />
                        </button>
                      ) : (
                        <button onClick={() => openHideModal(comment)}>
                          <StatusBadge comment={comment} />
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openDetailModal(comment)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500 hover:text-blue-600 transition-all"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(comment)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500 hover:text-green-600 transition-all"
                          title="Edit Comment"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(comment.id)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500 hover:text-red-600 transition-all"
                          title="Delete Comment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={setRowsPerPage}
          />
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedComment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Comment Details
              </h2>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">
                    User
                  </label>
                  <p className="text-gray-900 font-medium">
                    {selectedComment.fullName} (@{selectedComment.username})
                  </p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase">
                    Date
                  </label>
                  <p className="text-gray-900">
                    {new Date(selectedComment.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">
                  Post
                </label>
                <p className="text-gray-900 font-medium">
                  {selectedComment.articleTitle}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">
                  Status
                </label>
                <div className="mt-1">
                  <StatusBadge comment={selectedComment} />
                </div>
                {selectedComment.isHidden && selectedComment.hiddenReason && (
                  <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                    <div className="font-medium text-yellow-800 mb-1">Hidden Reason:</div>
                    <div className="text-yellow-700">{selectedComment.hiddenReason}</div>
                    {selectedComment.hiddenBy && (
                      <div className="mt-1 text-yellow-600">
                        Type: {selectedComment.hiddenBy === "SYSTEM_SPAM" 
                          ? "Auto-hidden (Spam)" 
                          : selectedComment.hiddenBy === "SYSTEM_BANNED_KEYWORD"
                          ? "Auto-hidden (Banned Keyword)"
                          : "Hidden by Admin"}
                      </div>
                    )}
                    {selectedComment.hiddenAt && (
                      <div className="mt-1 text-yellow-600">
                        Hidden at: {new Date(selectedComment.hiddenAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase">
                  Content
                </label>
                <div className="mt-1 p-3 bg-gray-50 rounded-lg border border-gray-100 text-gray-700 italic">
                  "{selectedComment.content}"
                </div>
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
              {selectedComment.isHidden ? (
                <button
                  onClick={() => {
                    handleToggleHidden(selectedComment.id);
                    setIsDetailModalOpen(false);
                  }}
                  className="px-4 py-2 text-sm font-medium bg-green-600 text-white hover:bg-green-700 rounded-md transition-colors"
                >
                  Show Comment
                </button>
              ) : (
                <button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    openHideModal(selectedComment);
                  }}
                  className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors"
                >
                  Hide Comment
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Hide Comment Modal - Nhập lý do khi ẩn */}
      {isHideModalOpen && selectedComment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Hide Comment</h2>
              <button
                onClick={() => {
                  setIsHideModalOpen(false);
                  setHideReason("");
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  You are about to hide a comment from <strong>{selectedComment.fullName}</strong>.
                </p>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 mb-4">
                  <p className="text-sm text-gray-700 italic">"{selectedComment.content}"</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for hiding <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={hideReason}
                  onChange={(e) => setHideReason(e.target.value)}
                  placeholder="Enter the reason for hiding this comment (e.g., Inappropriate content, Spam, Violates community guidelines...)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 min-h-[100px] text-sm"
                  rows={4}
                />
                <p className="mt-1 text-xs text-gray-500">
                  This reason will be visible in the comment details and helps track moderation actions.
                </p>
              </div>
            </div>
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => {
                  setIsHideModalOpen(false);
                  setHideReason("");
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmHide}
                className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors"
              >
                Hide Comment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit/Add Modal - Limited functionality for admin */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {selectedComment
                  ? "Edit Comment Status"
                  : "Add New Comment (Simulated)"}
              </h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {selectedComment ? (
                <div>
                  <p className="text-sm text-gray-600 mb-4">
                    You are moderating the comment from{" "}
                    <strong>{selectedComment.fullName}</strong>.
                  </p>
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium">
                      Comment visibility:
                    </span>
                    {selectedComment.isHidden ? (
                      <button
                        onClick={() => {
                          handleToggleHidden(selectedComment.id);
                          setIsEditModalOpen(false);
                        }}
                        className="px-4 py-2 rounded-md text-sm font-semibold bg-green-100 text-green-700"
                      >
                        Approve / Show
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setIsEditModalOpen(false);
                          openHideModal(selectedComment);
                        }}
                        className="px-4 py-2 rounded-md text-sm font-semibold bg-red-100 text-red-700"
                      >
                        Hide / Spam
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  Adding comments is usually done on the post page. This form
                  would require article IDs and user context.
                </p>
              )}
              <div className="pt-4 flex justify-end gap-3">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Comments;
