import React, { useEffect, useState } from 'react'
import { dashboardApi } from '../../apis/admins/dashboard.api'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

import {
    Download,
    Users,
    FileText,
    Activity,
} from 'lucide-react'

const Dashboard: React.FC = () => {
    const [articleStats, setArticleStats] = useState<any>(null)
    const [userStats, setUserStats] = useState<any>(null)
    const [interactionStats, setInteractionStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [recentArticles, setRecentArticles] = useState<any[]>([])
    const [chartData, setChartData] = useState<any[]>([])

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const [
                    articlesRes,
                    usersRes,
                    interactionsRes,
                    recentArticlesRes,
                    categoryViewsRes
                ] = await Promise.all([
                    dashboardApi.getArticleStats(),
                    dashboardApi.getUserStats(),
                    dashboardApi.getInteractionStats(),
                    dashboardApi.getArticleNew(),
                    dashboardApi.getCategoryViews(),
                ])

                setArticleStats(articlesRes.data.data)
                setUserStats(usersRes.data.data)
                setInteractionStats(interactionsRes.data.data)
                setRecentArticles(recentArticlesRes.data.data || [])
                setChartData(categoryViewsRes.data.data || [])
            } catch (error) {
                console.error('Fetch dashboard stats failed', error)
            } finally {
                setLoading(false)
            }
        }

        fetchDashboardStats()
    }, [])

    const stats = [
        {
            title: 'Total Articles',
            value: articleStats?.total ?? 0,
            sub: `${articleStats?.approved ?? 0} approved`,
            icon: FileText,
        },
        {
            title: 'Total Users',
            value: userStats?.totalUsers ?? 0,
            sub: `${userStats?.activeUsers ?? 0} active`,
            icon: Users,
        },
        {
            title: 'Inactive Users',
            value: userStats?.inactiveUsers ?? 0,
            sub: 'Inactive / Blocked',
            icon: Activity,
        },
        {
            title: 'Total Views',
            value: interactionStats?.totalViews ?? 0,
            sub: `${interactionStats?.totalComments ?? 0} comments`,
            icon: Activity,
        },
    ]

    if (loading) {
        return (
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                    <div
                        key={i}
                        className="h-28 rounded-xl bg-gray-200 animate-pulse"
                    />
                ))}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8 space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                {/* Export button removed as per requirement if needed, or kept */}
                
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map(item => (
                    <div
                        key={item.title}
                        className="rounded-xl border bg-white p-5"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">{item.title}</p>
                            <item.icon className="h-4 w-4 text-gray-400" />
                        </div>
                        <p className="mt-2 text-2xl font-bold text-gray-900">
                            {item.value}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            {item.sub}
                        </p>
                    </div>
                ))}
            </div>

            {/* Main content */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Overview chart */}
                <div className="lg:col-span-2 rounded-xl border bg-white p-6">
                    <h3 className="mb-4 font-semibold text-gray-900">
                        Views by Category
                    </h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="categoryName" />
                                <YAxis />
                                <Tooltip />
                                <Bar
                                    dataKey="totalViews"
                                    radius={[4, 4, 0, 0]}
                                    fill="#0f172a"
                                    name="Views"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-xl border bg-white p-6">
                    <h3 className="font-semibold text-gray-900">
                        Recent Article Activity
                    </h3>
                    <p className="mb-4 text-sm text-gray-500">
                        Latest article updates.
                    </p>

                    <div className="space-y-4">
                        {recentArticles.length === 0 ? (
                            <p className="text-sm text-gray-500">
                                Chưa có bài viết mới
                            </p>
                        ) : (
                            recentArticles.map((article) => (
                                <div
                                    key={article.email + article.name}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-700">
                                            {article.name
                                                ?.split(' ')
                                                .map((n: string) => n[0])
                                                .join('')
                                                .slice(0, 2)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                {article.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {article.email}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`text-xs font-medium px-2 py-1 rounded-full
                        ${
                                            article.amount === 'APPROVED'
                                                ? 'bg-green-100 text-green-700'
                                                : article.amount === 'PENDING'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-gray-100 text-gray-600'
                                        }
                    `}
                                    >
                    {article.amount}
                </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard
