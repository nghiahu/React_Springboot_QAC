import { useState, useEffect, useCallback } from "react";
import type { SortColumn } from "../interfaces/article.interface";
import {
  fetchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  countArticlesPending,
} from "../apis/articles.api";
import {
  Article,
  ArticlePayload,
  FetchArticlesParams,
} from "../interfaces/article.interface";

export interface UseArticlesOptions {
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: "asc" | "desc";
}

export const useArticles = (options: UseArticlesOptions = {}) => {
  const {
    page: initialPage = 1,
    size: initialSize = 10,
    sortBy: initialSortBy = "publishedAt",
    sortDir: initialSortDir = "asc",
  } = options;

  // State
  const [articles, setArticles] = useState<Article[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [rowsPerPage, setRowsPerPage] = useState(initialSize);
  const [sortColumn, setSortColumn] = useState<string | null>(initialSortBy);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    initialSortDir
  );
  const [filterQuery, setFilterQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
    const [filterAuthor, setFilterAuthor] = useState<number | undefined>(undefined);
    const [filterCategory, setFilterCategory] = useState<number | undefined>(undefined);
    const [reloadFlag, setReloadFlag] = useState(0);
  const [pendingCount, setPendingCount] = useState<number | null>(0);

  /**
   * Fetch articles from API
   */
  const loadArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

        const params: FetchArticlesParams = {
            page: currentPage - 1,
            size: rowsPerPage,
            keyword: filterQuery || undefined,
            sortBy: sortColumn || "publishedAt",
            sortDir: sortDirection === "asc" ? "ASC" : "DESC",
            status: filterStatus || undefined,
            authorId: filterAuthor || undefined,
            categoryId: filterCategory || undefined,
        };

        const pageData = await fetchArticles(params);
      if (pageData) {
        setArticles(pageData.content || []);
        setTotalPages(pageData.totalPages || 0);
      } else {
        setArticles([]);
        setTotalPages(0);
      }
    } catch (err) {
      console.error("Failed to fetch articles", err);
      setError("Không thể tải danh sách bài viết");
      setArticles([]);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    rowsPerPage,
    filterQuery,
    sortColumn,
    sortDirection,
    filterStatus,
    filterAuthor,
    filterCategory,
    reloadFlag,
  ]);

  // Fetch articles when dependencies change
  useEffect(() => {
    loadArticles();
  }, [loadArticles]);
  const loadPendingCount = useCallback(async () => {
    try {
      const count = await countArticlesPending();
      setPendingCount(typeof count === "number" ? count : 0);
    } catch (err) {
      console.error("Failed to fetch pending count", err);
      setPendingCount(0);
    }
  }, [reloadFlag]);

  // Fetch pending count on mount and whenever reloadFlag changes
  useEffect(() => {
    loadPendingCount();
  }, [loadPendingCount, reloadFlag]);
  /**
   * Create new article
   */
  const handleCreateArticle = async (payload: ArticlePayload) => {
    try {
      await createArticle(payload);
      setCurrentPage(1);
      setReloadFlag((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to create article", err);
      throw err;
    }
  };

  /**
   * Update existing article
   */
  const handleUpdateArticle = async (id: number, payload: ArticlePayload) => {
    try {
      await updateArticle(id, payload);
      setReloadFlag((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to update article", err);
      throw err;
    }
  };

  /**
   * Delete article
   */
  const handleDeleteArticle = async (id: number) => {
    try {
      await deleteArticle(id);
      setReloadFlag((prev) => prev + 1);
    } catch (err) {
      console.error("Failed to delete article", err);
      throw err;
    }
  };

  /**
   * Reset filters and pagination
   */
  const resetFilters = () => {
      setCurrentPage(1);
      setFilterQuery("");
      setFilterStatus("");
      setFilterAuthor(undefined);
      setFilterCategory(undefined);
  };

    /**
   * Handle sort column change
   */
  const handleSort = (column: SortColumn) => {
      if (sortColumn === column) {
          setSortDirection(sortDirection === "asc" ? "desc" : "asc");
      } else {
          setSortColumn(column);
          setSortDirection("asc");
      }
  };

    return {
    // Data
    articles,
    totalPages,
    loading,
    error,

    // Pagination
    currentPage,
    setCurrentPage,
    rowsPerPage,
    setRowsPerPage,

    // Sorting
    sortColumn,
    sortDirection,
    handleSort,

    // Filters
    filterQuery,
    setFilterQuery,
    filterStatus,
    setFilterStatus,
    filterAuthor,
    setFilterAuthor,
    filterCategory,
    setFilterCategory,
    resetFilters,

    // Actions
    handleCreateArticle,
    handleUpdateArticle,
    handleDeleteArticle,
    refetch: loadArticles,
    pendingCount,
  };
};
