import api from "../../services/api";

export const dashboardApi = {
    getArticleStats: () => api.get('/admin/dashboard/articles'),
    getUserStats: () => api.get('/admin/dashboard/users'),
    getInteractionStats: () => api.get('/admin/dashboard/interactions'),
    getArticleNew: () => api.get('/admin/dashboard/recent-articles'),
    getCategoryViews: () => api.get('/admin/dashboard/category-views'),
}
