"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    BarChart3,
    MessageSquare,
    Bot,
    UserCheck,
    Clock,
    TrendingUp,
    AlertTriangle,
    Globe,
    Smartphone,
    RefreshCw,
    Loader2,
    ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface AnalyticsData {
    overview: {
        totalChats: number;
        totalMessages: number;
        widgetChats: number;
        whatsappChats: number;
        botHandled: number;
        adminHandled: number;
        complaints: number;
        avgResponseMs: number;
        avgResponseSeconds: number;
    };
    dailyStats: { date: string; chats: number; messages: number }[];
}

export default function AnalyticsPage() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState("7");
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            const res = await fetch(`/api/chatbot/analytics?days=${period}`);
            if (res.ok) {
                const result = await res.json();
                setData(result);
            }
        } catch (error) {
            console.error("Failed to fetch analytics:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [period]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const formatResponseTime = (ms: number) => {
        if (ms < 1000) return `${ms}ms`;
        return `${(ms / 1000).toFixed(1)}s`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    const overview = data?.overview || {
        totalChats: 0,
        totalMessages: 0,
        widgetChats: 0,
        whatsappChats: 0,
        botHandled: 0,
        adminHandled: 0,
        complaints: 0,
        avgResponseMs: 0,
        avgResponseSeconds: 0,
    };

    const maxChats = Math.max(...(data?.dailyStats.map((d) => d.chats) || [1]), 1);
    const maxMessages = Math.max(...(data?.dailyStats.map((d) => d.messages) || [1]), 1);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/chatbot/settings">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <BarChart3 className="h-6 w-6 text-primary" />
                            Response Analytics
                        </h1>
                        <p className="text-muted-foreground">
                            Statistik chat dan response time
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Select value={period} onValueChange={setPeriod}>
                        <SelectTrigger className="w-[130px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">7 Hari</SelectItem>
                            <SelectItem value="14">14 Hari</SelectItem>
                            <SelectItem value="30">30 Hari</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
                        <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
                    <Card className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-indigo-500/10" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Total Chat</p>
                                    <p className="text-3xl font-bold">{overview.totalChats}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {overview.totalMessages} pesan
                                    </p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-blue-500 flex items-center justify-center">
                                    <MessageSquare className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                    <Card className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Avg Response</p>
                                    <p className="text-3xl font-bold">{formatResponseTime(overview.avgResponseMs)}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        waktu rata-rata
                                    </p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-green-500 flex items-center justify-center">
                                    <Clock className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <Card className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-purple-500/10" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Bot Handled</p>
                                    <p className="text-3xl font-bold">{overview.botHandled}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        {overview.adminHandled} oleh admin
                                    </p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-violet-500 flex items-center justify-center">
                                    <Bot className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                    <Card className="relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-pink-500/10" />
                        <CardContent className="p-6 relative">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Komplain</p>
                                    <p className="text-3xl font-bold">{overview.complaints}</p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        butuh perhatian
                                    </p>
                                </div>
                                <div className="h-12 w-12 rounded-xl bg-red-500 flex items-center justify-center">
                                    <AlertTriangle className="h-6 w-6 text-white" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Daily Chats Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            Chat per Hari
                        </CardTitle>
                        <CardDescription>Jumlah chat dalam {period} hari terakhir</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[200px] flex items-end gap-2">
                            {data?.dailyStats.map((day, i) => (
                                <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${(day.chats / maxChats) * 160}px` }}
                                        transition={{ delay: i * 0.05, duration: 0.3 }}
                                        className="w-full bg-gradient-to-t from-blue-500 to-indigo-500 rounded-t-md min-h-[4px]"
                                        title={`${day.chats} chat`}
                                    />
                                    <span className="text-[10px] text-muted-foreground">
                                        {new Date(day.date).toLocaleDateString("id-ID", { weekday: "short" })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Source Distribution */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            Sumber Chat
                        </CardTitle>
                        <CardDescription>Distribusi chat berdasarkan sumber</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-violet-100 flex items-center justify-center">
                                        <Globe className="h-5 w-5 text-violet-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">Website Widget</p>
                                        <p className="text-xs text-muted-foreground">Chat dari website</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{overview.widgetChats}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {overview.totalChats > 0
                                            ? `${Math.round((overview.widgetChats / overview.totalChats) * 100)}%`
                                            : "0%"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                                        <Smartphone className="h-5 w-5 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium">WhatsApp</p>
                                        <p className="text-xs text-muted-foreground">Chat dari WA</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold">{overview.whatsappChats}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {overview.totalChats > 0
                                            ? `${Math.round((overview.whatsappChats / overview.totalChats) * 100)}%`
                                            : "0%"}
                                    </p>
                                </div>
                            </div>

                            {/* Visual Bar */}
                            <div className="h-4 bg-muted rounded-full overflow-hidden flex">
                                <div
                                    className="h-full bg-gradient-to-r from-violet-500 to-violet-600"
                                    style={{
                                        width: `${overview.totalChats > 0 ? (overview.widgetChats / overview.totalChats) * 100 : 50}%`,
                                    }}
                                />
                                <div
                                    className="h-full bg-gradient-to-r from-green-500 to-green-600"
                                    style={{
                                        width: `${overview.totalChats > 0 ? (overview.whatsappChats / overview.totalChats) * 100 : 50}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Handler Distribution */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <UserCheck className="h-4 w-4" />
                        Handler Distribution
                    </CardTitle>
                    <CardDescription>Perbandingan chat yang di-handle bot vs admin</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                                <Bot className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{overview.botHandled}</p>
                                <p className="text-muted-foreground">Diselesaikan Bot</p>
                                <Badge variant="secondary" className="mt-1">
                                    {overview.botHandled + overview.adminHandled > 0
                                        ? `${Math.round((overview.botHandled / (overview.botHandled + overview.adminHandled)) * 100)}%`
                                        : "0%"} dari total
                                </Badge>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                                <UserCheck className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold">{overview.adminHandled}</p>
                                <p className="text-muted-foreground">Dieskalasi ke Admin</p>
                                <Badge variant="secondary" className="mt-1">
                                    {overview.botHandled + overview.adminHandled > 0
                                        ? `${Math.round((overview.adminHandled / (overview.botHandled + overview.adminHandled)) * 100)}%`
                                        : "0%"} dari total
                                </Badge>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
