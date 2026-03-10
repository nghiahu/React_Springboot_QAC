export interface Article {
  id: number;
  title: string;
  slug: string;
  thumbnailUrl?: string;
  content?: string;
  authorId?: number;
  authorName?: string;
  categoryId?: number;
  categoryName?: string;
  status?: string;
  type?: string;
  viewCount?: number;
  highlightLevel?: number;
  tags?: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export interface ArticlePayload {
  title: string;
  slug?: string;
  thumbnailUrl?: string;
  content: string;
  authorId: number;
  categoryId?: number;
  status?: string;
  type?: string;
  tags?: string;
  highlightLevel?: number;
}

export interface ArticleForm {
  title: string;
  slug: string;
  thumbnailUrl: string;
  content: string;
  authorId: string;
  categoryId: string;
  status: string;
  type: string;
  tags: string;
  highlightLevel: string;
}

export type SortColumn = keyof Pick<
  Article,
  | "title"
  | "authorName"
  | "categoryName"
  | "status"
  | "viewCount"
  | "tags"
  | "publishedAt"
>;

export interface FetchArticlesParams {
    page: number;
    size: number;
    keyword?: string;
    sortBy?: string;
    sortDir?: "ASC" | "DESC";
    status?: string;
    authorId?: number;
    categoryId?: number;
}
