import api from "../services/api";
import {
  Article,
  PageResponse,
  ArticlePayload,
  FetchArticlesParams,
} from "../interfaces/article.interface";


export const fetchArticles = async (params: FetchArticlesParams) => {
  const response = await api.get("/admin/articles", {
    params: {
      page: params.page,
      size: params.size,
      keyword: params.keyword || undefined,
      sortBy: params.sortBy || "publishedAt",
      sortDir: params.sortDir || "ASC",
      status: params.status || undefined,
      authorId: params.authorId || undefined,
      categoryId: params.categoryId || undefined,
    },
  });
  return response.data?.data as PageResponse<Article>;
};


export const createArticle = async (payload: ArticlePayload) => {
  const response = await api.post("/admin/articles", payload);
  return response.data;
};


export const updateArticle = async (id: number, payload: ArticlePayload) => {
  const response = await api.put(`/admin/articles/${id}`, payload);
  return response.data;
};

export const deleteArticle = async (id: number) => {
  const response = await api.delete(`/admin/articles/${id}`);
  return response.data;
};

export const countArticlesPending = async () => {
  const response = await api.get(`/admin/articles/countPending`);
  return response.data?.data;
};
