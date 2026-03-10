import React, { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, MoreHorizontal } from "lucide-react";
import Pagination from "../../components/Pagination";
import { toast } from "react-hot-toast";
import { createPortal } from "react-dom";
import { useArticles } from "../../hooks/useArticles";
import { useEffect } from "react";
import { getAllCategoriesList } from "../../apis/categories.api.ts";
import {
  Article,
  ArticlePayload,
  ArticleForm,
  SortColumn,
} from "../../interfaces/article.interface";

const Articles: React.FC = () => {
    const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);
    const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
    const [deleteInput, setDeleteInput] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
    const [menuAnchorRect, setMenuAnchorRect] = useState<DOMRect | null>(null);
    const [categoryOptions, setCategoryOptions] = useState<
        { id: number; name: string }[]
    >([]);

    const [form, setForm] = useState<ArticleForm>({
        title: "",
        slug: "",
        thumbnailUrl: "",
        content: "",
        authorId: "",
        categoryId: "",
        status: "PENDING",
        type: "ARTICLE",
        tags: "",
        highlightLevel: "0",
    });

    const {
        articles,
        totalPages,
        loading,
        error,
        currentPage,
        setCurrentPage,
        rowsPerPage,
        setRowsPerPage,
        sortColumn,
        sortDirection,
        handleSort: hookHandleSort,
        filterQuery,
        setFilterQuery,
        filterStatus,
        setFilterStatus,
        filterCategory,
        setFilterCategory,
        handleCreateArticle,
        handleUpdateArticle,
        handleDeleteArticle,
    } = useArticles();

  const sortedArticles = useMemo(() => {
    let data = [...articles];

    if (sortColumn) {
      data.sort((a, b) => {
        const aVal = a[sortColumn as keyof Article];
        const bVal = b[sortColumn as keyof Article];

        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [articles, sortColumn, sortDirection]);

  const handleSort = (column: SortColumn) => {
    hookHandleSort(column);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(sortedArticles.map((a) => a.id)));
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

  const SortIcon: React.FC<{ column: SortColumn }> = ({ column }) => {
    if (sortColumn !== column) return null;
    return sortDirection === "asc" ? (
      <ArrowUp className="h-4 w-4 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 inline-block ml-1" />
    );
  };

  const StatusBadge: React.FC<{ status?: string }> = ({ status }) => {
    if (!status) {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
          UNKNOWN
        </span>
      );
    }

    const normalized = status.toUpperCase();
    const styles: Record<string, string> = {
      APPROVED: "bg-green-100 text-green-700",
      PENDING: "bg-yellow-100 text-yellow-700",
      REJECTED: "bg-red-100 text-red-700",
      LOCK: "bg-gray-200 text-gray-800",
    };

    const cls = styles[normalized] || "bg-gray-100 text-gray-700";

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${cls}`}>
        {normalized}
      </span>
    );
  };

  const formatDateTime = (value?: string) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const openEditModal = (article: Article) => {
    setEditingArticleId(article.id);
    setForm({
      title: article.title || "",
      slug: article.slug || "",
      thumbnailUrl: article.thumbnailUrl || "",
      content: article.content || "",
      authorId: article.authorId ? String(article.authorId) : "",
      categoryId: article.categoryId ? String(article.categoryId) : "",
      status: article.status || "PENDING",
      type: article.type || "ARTICLE",
      tags: article.tags || "",
      highlightLevel: article.highlightLevel
        ? String(article.highlightLevel)
        : "0",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeCreateModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingArticleId(null);
  };

  const handleFormChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Sửa hàm handleDelete: chỉ mở modal xác nhận, không xóa trực tiếp
  const handleDelete = (article: Article) => {
    setDeleteTarget(article);
    setDeleteInput("");
    setDeleteError("");
    setDeleteConfirmOpen(true);
  };

  // Hàm xác nhận xóa bài viết
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteInput.trim() !== deleteTarget.title) {
      setDeleteError("Tiêu đề không khớp. Vui lòng nhập đúng tiêu đề để xác nhận xóa.");
      return;
    }
    try {
      await handleDeleteArticle(deleteTarget.id);
      toast.success("Xóa bài viết thành công", { position: "bottom-center" });
      setDeleteConfirmOpen(false);
      setDeleteTarget(null);
      setDeleteInput("");
      setDeleteError("");
    } catch (err) {
      setDeleteError("Không thể xóa bài viết. Vui lòng thử lại.");
      toast.error("Chỉ xóa bài viết của bạn", { position: "bottom-center" });
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    if (!form.title.trim()) {
      setFormError("Tiêu đề là bắt buộc");
      return;
    }
    if (!form.content.trim()) {
      setFormError("Nội dung là bắt buộc");
      return;
    }
    if (!form.authorId.trim()) {
      setFormError("Author ID là bắt buộc");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload: ArticlePayload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        thumbnailUrl: form.thumbnailUrl.trim() || undefined,
        content: form.content.trim(),
        authorId: Number(form.authorId),
        categoryId: form.categoryId ? Number(form.categoryId) : undefined,
        status: form.status || undefined,
        type: form.type || undefined,
        tags: form.tags.trim() || undefined,
        highlightLevel: form.highlightLevel
          ? Number(form.highlightLevel)
          : undefined,
      };

      if (editingArticleId != null) {
        // update
        await handleUpdateArticle(editingArticleId, payload);
        toast.success("Cập nhật bài viết thành công", {
          position: "bottom-center",
        });
      } else {
        // create
        await handleCreateArticle(payload);
        toast.success("Tạo bài viết thành công", { position: "bottom-center" });
      }

      setIsModalOpen(false);
      setEditingArticleId(null);
      setCurrentPage(1);
    } catch (err: any) {
      console.error("Failed to save article", err);
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Không thể lưu bài viết. Vui lòng thử lại.";
      setFormError(msg);
      toast.error(msg, { position: "bottom-center" });
    } finally {
      setIsSubmitting(false);
    }
  };

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await getAllCategoriesList();
                setCategoryOptions(
                    res.map(c => ({
                        id: c.id,
                        name: c.name,
                    }))
                );
            } catch (err) {
                console.error("Failed to load categories", err);
                toast.error("Không thể tải danh mục", { position: "bottom-center" });
            }
        };

        fetchCategories();
    }, []);

    const renderMenuPopup = (article: Article, anchorRect: DOMRect | null) => {
        if (!anchorRect) return null;

        return createPortal(
            <div
                id="admin-article-menu-popup"
                onMouseDown={(e) => e.stopPropagation()}
                className="fixed z-[200] w-40 bg-white border rounded shadow-md"
                style={{
                    top: anchorRect.bottom + 4,
                    left: anchorRect.right - 160,
                }}
            >
                <button
                    onClick={() => {
                        openEditModal(article);
                        setMenuOpenId(null);
                        setMenuAnchorRect(null);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                >
                    Edit
                </button>

                <button
                    onClick={() => {
                        handleDelete(article);
                        setMenuOpenId(null);
                        setMenuAnchorRect(null);
                    }}
                    className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-gray-100 cursor-pointer"
                >
                    Delete
                </button>
            </div>,
            document.body
        );
    };

    return (
    <div className="p-8 bg-white min-h-screen">
      {/* Title and Description */}
      <div className="flex items-center justify-between">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Articles</h1>
          <p className="text-gray-500 text-sm">
            Quản lý danh sách bài viết, trạng thái và lượt xem.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1"></div>
          <div className="flex items-center gap-3">
            {/*<button*/}
            {/*  className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors cursor-pointer"*/}
            {/*  onClick={openCreateModal}*/}
            {/*>*/}
            {/*  <Plus className="h-4 w-4" />*/}
            {/*  Thêm bài viết*/}
            {/*</button>*/}
          </div>
        </div>
      </div>

      {/* Modal thêm / sửa bài viết */}
      {isModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingArticleId
                    ? "Chỉnh sửa bài viết"
                    : "Thêm bài viết mới"}
                </h2>
                <p className="text-sm text-gray-500">
                  {editingArticleId
                    ? "Cập nhật thông tin bài viết, sau đó bấm lưu để cập nhật."
                    : "Nhập thông tin bài viết, sau đó bấm lưu để tạo mới."}
                </p>
              </div>
              <button
                onClick={closeCreateModal}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none px-2 cursor-pointer"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto px-6 py-4 space-y-4"
            >
              {formError && (
                <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 border border-red-200">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    disabled
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nhập tiêu đề bài viết"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    disabled
                    name="slug"
                    value={form.slug}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Tự sinh nếu để trống"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    URL Thumbnail
                  </label>
                  <input
                    type="text"
                    name="thumbnailUrl"
                    value={form.thumbnailUrl}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Author ID<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="authorId"
                      disabled
                      value={form.authorId}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ID tác giả"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category ID
                    </label>
                    <input
                      type="number"
                      name="categoryId"
                      disabled
                      value={form.categoryId}
                      onChange={handleFormChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="ID danh mục"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trạng thái
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="LOCK">LOCK</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại bài
                  </label>
                  <select
                    name="type"
                    disabled
                    value={form.type}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="ARTICLE">ARTICLE</option>
                    <option value="NEWS">NEWS</option>
                    <option value="BLOG">BLOG</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Highlight level
                  </label>
                  <input
                    type="number"
                    name="highlightLevel"
                    value={form.highlightLevel}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min={0}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags
                </label>
                <input
                  type="text"
                  name="tags"
                  disabled
                  value={form.tags}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="VD: tech, javascript, backend"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nội dung<span className="text-red-500">*</span>
                </label>
                <textarea
                  name="content"
                  value={form.content}
                  onChange={handleFormChange}
                  rows={6}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nhập nội dung bài viết..."
                />
              </div>
            </form>

            <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
              <button
                type="button"
                onClick={closeCreateModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100 cursor-pointer"
                disabled={isSubmitting}
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleSubmit()}
                className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-md hover:bg-gray-800 disabled:opacity-60 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang lưu..." : "Lưu bài viết"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Tìm kiếm theo tiêu đề..."
          value={filterQuery}
          onChange={(e) => {
            setFilterQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="flex-1 max-w-sm px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:cursor-pointer"
        />
        <select
          value={filterStatus}
          onChange={e => {
            setFilterStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="PENDING">PENDING</option>
          <option value="APPROVED">APPROVED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="LOCK">LOCK</option>
        </select>
        {/* <select
          value={filterAuthor}
          onChange={e => {
            setFilterAuthor(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
        >
          <option value="">Tất cả tác giả</option>
          {authorOptions.map(a => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select> */}
            <select
                value={filterCategory ?? ""}
                onChange={(e) => {
                    setFilterCategory(
                        e.target.value ? Number(e.target.value) : undefined
                    );
                    setCurrentPage(1);
                }}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
            >
            <option value="">Tất cả danh mục</option>
          {categoryOptions.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={
                    selectedRows.size === sortedArticles.length &&
                    sortedArticles.length > 0
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("title")}
              >
                <div className="flex items-center">
                  Title
                  <SortIcon column="title" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("authorName")}
              >
                <div className="flex items-center">
                  Author
                  <SortIcon column="authorName" />
                </div>
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("categoryName")}
              >
                <div className="flex items-center">
                  Category
                  <SortIcon column="categoryName" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium">
                Status
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("viewCount")}
              >
                <div className="flex items-center">
                  View Count
                  <SortIcon column="viewCount" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium">
                Tags
              </th>
              <th
                className="px-4 py-3 text-left text-gray-700 font-medium cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort("publishedAt")}
              >
                <div className="flex items-center">
                  Published At
                  <SortIcon column="publishedAt" />
                </div>
              </th>
              <th className="px-4 py-3 text-left text-gray-700 font-medium"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-gray-500">
                  Đang tải dữ liệu...
                </td>
              </tr>
            ) : sortedArticles.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-gray-500">
                  Không có bài viết nào
                </td>
              </tr>
            ) : (
              sortedArticles.map((article) => (
                <tr
                  key={article.id}
                  className="hover:bg-gray-50 transition-colors relative"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(article.id)}
                      onChange={(e) =>
                        handleSelectRow(article.id, e.target.checked)
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-4 py-3 text-gray-900">{article.title}</td>
                  <td className="px-4 py-3 text-gray-900">
                    {article.authorName || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {article.categoryName || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={article.status} />
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {article.viewCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {article.tags || "-"}
                  </td>
                  <td className="px-4 py-3 text-gray-900">
                    {formatDateTime(article.publishedAt)}
                  </td>
                  <td className="px-4 py-3 relative">
                    <div
                      className="inline-block relative"
                    >
                      <button
                        className="p-1 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                        onClick={e => {
                          setMenuOpenId(prev => (prev === article.id ? null : article.id));
                          if (e.currentTarget) {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setMenuAnchorRect(rect);
                          }
                        }}
                        aria-expanded={menuOpenId === article.id}
                        aria-haspopup="true"
                      >
                        <MoreHorizontal className="h-4 w-4 text-gray-600" />
                      </button>
                      {/* Menu popup dùng portal */}
                      {menuOpenId === article.id && renderMenuPopup(article, menuAnchorRect)}
                    </div>
                  </td>
                </tr>
              ))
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

      {/* Modal xác nhận xóa bài viết */}
      {deleteConfirmOpen && deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-red-500">
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                  <path
                    d="M12 9v4m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9Z"
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <h2 className="text-lg font-semibold text-red-600">
                Xác nhận xóa bài viết
              </h2>
            </div>
            <p className="mb-2">
              Bạn có chắc muốn xóa bài viết{" "}
              <b>{deleteTarget.title}</b>?
            </p>
            <p className="mb-2 text-sm text-gray-500">
              Hành động này không thể hoàn tác. Vui lòng nhập{" "}
              <b>tiêu đề bài viết</b> để xác nhận xóa.
            </p>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-2"
              placeholder="Nhập tiêu đề bài viết để xác nhận"
              value={deleteInput}
              onChange={(e) => {
                setDeleteInput(e.target.value);
                setDeleteError("");
              }}
            />
            {deleteError && (
              <div className="text-red-600 text-sm mb-2">{deleteError}</div>
            )}
            <div className="flex justify-end gap-2 mt-2">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setDeleteTarget(null);
                  setDeleteInput("");
                  setDeleteError("");
                }}
              >
                Hủy
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-60"
                onClick={handleConfirmDelete}
                disabled={deleteInput.trim() !== deleteTarget.title}
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Articles;