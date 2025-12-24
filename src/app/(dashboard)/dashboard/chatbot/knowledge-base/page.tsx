"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    BookOpen,
    Plus,
    Search,
    Edit2,
    Trash2,
    Loader2,
    ArrowLeft,
    Tag,
    MessageSquare,
    TrendingUp,
    Filter,
    Save,
    X,
    HelpCircle,
    FileText,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface KnowledgeEntry {
    id: string;
    question: string;
    answer: string;
    category: string | null;
    keywords: string[];
    usageCount: number;
    isActive: boolean;
    createdAt: string;
}

interface Category {
    name: string;
    count: number;
}

const CATEGORIES = [
    { id: "pembayaran", label: "Pembayaran", emoji: "💳" },
    { id: "order", label: "Order", emoji: "🛒" },
    { id: "status", label: "Status", emoji: "📊" },
    { id: "layanan", label: "Layanan", emoji: "📦" },
    { id: "ketentuan", label: "Ketentuan", emoji: "📋" },
    { id: "faq", label: "FAQ", emoji: "❓" },
    { id: "promo", label: "Promo", emoji: "🎉" },
];

export default function KnowledgeBasePage() {
    const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState<KnowledgeEntry | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        question: "",
        answer: "",
        category: "",
        keywords: "",
    });

    const fetchEntries = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (selectedCategory !== "all") params.set("category", selectedCategory);
            if (searchQuery) params.set("search", searchQuery);

            const res = await fetch(`/api/chatbot/knowledge-base?${params}`);
            if (res.ok) {
                const data = await res.json();
                setEntries(data.entries || []);
                setCategories(data.categories || []);
            }
        } catch (error) {
            console.error("Failed to fetch entries:", error);
            toast.error("Gagal memuat data");
        } finally {
            setLoading(false);
        }
    }, [selectedCategory, searchQuery]);

    useEffect(() => {
        fetchEntries();
    }, [fetchEntries]);

    const handleOpenDialog = (entry?: KnowledgeEntry) => {
        if (entry) {
            setEditingEntry(entry);
            setFormData({
                question: entry.question,
                answer: entry.answer,
                category: entry.category || "",
                keywords: entry.keywords.join(", "),
            });
        } else {
            setEditingEntry(null);
            setFormData({
                question: "",
                answer: "",
                category: "",
                keywords: "",
            });
        }
        setIsDialogOpen(true);
    };

    const handleSave = async () => {
        if (!formData.question.trim() || !formData.answer.trim()) {
            toast.error("Pertanyaan dan jawaban harus diisi");
            return;
        }

        setSaving(true);
        try {
            const keywordsArray = formData.keywords
                .split(",")
                .map((k) => k.trim().toLowerCase())
                .filter((k) => k.length > 0);

            const payload = {
                question: formData.question.trim(),
                answer: formData.answer.trim(),
                category: formData.category || null,
                keywords: keywordsArray,
                ...(editingEntry && { id: editingEntry.id }),
            };

            const res = await fetch("/api/chatbot/knowledge-base", {
                method: editingEntry ? "PATCH" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                toast.success(editingEntry ? "Entry diperbarui" : "Entry ditambahkan");
                setIsDialogOpen(false);
                fetchEntries();
            } else {
                const error = await res.json();
                toast.error(error.error || "Gagal menyimpan");
            }
        } catch {
            toast.error("Gagal menyimpan");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Hapus entry ini?")) return;

        try {
            const res = await fetch(`/api/chatbot/knowledge-base?id=${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                toast.success("Entry dihapus");
                fetchEntries();
            }
        } catch {
            toast.error("Gagal menghapus");
        }
    };

    const handleToggleActive = async (entry: KnowledgeEntry) => {
        try {
            const res = await fetch("/api/chatbot/knowledge-base", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: entry.id, isActive: !entry.isActive }),
            });
            if (res.ok) {
                toast.success(entry.isActive ? "Entry dinonaktifkan" : "Entry diaktifkan");
                fetchEntries();
            }
        } catch {
            toast.error("Gagal mengubah status");
        }
    };

    const getCategoryEmoji = (category: string | null) => {
        const cat = CATEGORIES.find((c) => c.id === category);
        return cat?.emoji || "📄";
    };

    const getCategoryLabel = (category: string | null) => {
        const cat = CATEGORIES.find((c) => c.id === category);
        return cat?.label || category || "Umum";
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/chatbot/prompts">
                        <Button variant="ghost" size="icon" className="shrink-0">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                                <BookOpen className="h-5 w-5 text-white" />
                            </div>
                            Knowledge Base
                        </h1>
                        <p className="text-muted-foreground text-sm mt-1">
                            FAQ dan dokumentasi untuk AI chatbot
                        </p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button
                            onClick={() => handleOpenDialog()}
                            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Tambah FAQ
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                {editingEntry ? <Edit2 className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                                {editingEntry ? "Edit Entry" : "Tambah FAQ Baru"}
                            </DialogTitle>
                            <DialogDescription>
                                FAQ akan digunakan AI untuk menjawab pertanyaan customer
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Pertanyaan / Topik *</Label>
                                <Input
                                    value={formData.question}
                                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                    placeholder="Contoh: Bagaimana cara melakukan pembayaran?"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Jawaban *</Label>
                                <Textarea
                                    value={formData.answer}
                                    onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                                    placeholder="Jawaban lengkap yang akan digunakan AI..."
                                    rows={5}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Kategori</Label>
                                    <Select
                                        value={formData.category}
                                        onValueChange={(v) => setFormData({ ...formData, category: v })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Pilih kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CATEGORIES.map((cat) => (
                                                <SelectItem key={cat.id} value={cat.id}>
                                                    <span className="flex items-center gap-2">
                                                        {cat.emoji} {cat.label}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Keywords (pisah dengan koma)</Label>
                                    <Input
                                        value={formData.keywords}
                                        onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                                        placeholder="bayar, transfer, qris"
                                    />
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                <X className="h-4 w-4 mr-2" />
                                Batal
                            </Button>
                            <Button onClick={handleSave} disabled={saving}>
                                {saving ? (
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4 mr-2" />
                                )}
                                {editingEntry ? "Simpan Perubahan" : "Tambah FAQ"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                                <FileText className="h-5 w-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{entries.length}</p>
                                <p className="text-xs text-muted-foreground">Total Entries</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <Tag className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{categories.length}</p>
                                <p className="text-xs text-muted-foreground">Kategori</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                                <TrendingUp className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {entries.reduce((sum, e) => sum + e.usageCount, 0)}
                                </p>
                                <p className="text-xs text-muted-foreground">Total Digunakan</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                                <Sparkles className="h-5 w-5 text-violet-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{entries.filter((e) => e.isActive).length}</p>
                                <p className="text-xs text-muted-foreground">Aktif</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari pertanyaan atau jawaban..."
                                className="pl-10"
                            />
                        </div>
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger className="w-full md:w-48">
                                <Filter className="h-4 w-4 mr-2" />
                                <SelectValue placeholder="Filter kategori" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Kategori</SelectItem>
                                {CATEGORIES.map((cat) => (
                                    <SelectItem key={cat.id} value={cat.id}>
                                        {cat.emoji} {cat.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Entries Grid */}
            <div className="grid md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                    {entries.length === 0 ? (
                        <Card className="md:col-span-2">
                            <CardContent className="p-12 text-center">
                                <div className="flex flex-col items-center gap-4">
                                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                                        <HelpCircle className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Belum ada FAQ</h3>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            Tambahkan FAQ untuk membantu AI menjawab pertanyaan customer
                                        </p>
                                    </div>
                                    <Button onClick={() => handleOpenDialog()}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah FAQ Pertama
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ) : (
                        entries.map((entry) => (
                            <motion.div
                                key={entry.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                            >
                                <Card className={`h-full ${!entry.isActive && "opacity-60"}`}>
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl">{getCategoryEmoji(entry.category)}</span>
                                                <Badge variant="secondary" className="text-xs">
                                                    {getCategoryLabel(entry.category)}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Switch
                                                    checked={entry.isActive}
                                                    onCheckedChange={() => handleToggleActive(entry)}
                                                />
                                            </div>
                                        </div>
                                        <CardTitle className="text-base line-clamp-2 mt-2">
                                            {entry.question}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
                                            {entry.answer}
                                        </p>

                                        {entry.keywords.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-4">
                                                {entry.keywords.slice(0, 4).map((kw) => (
                                                    <Badge key={kw} variant="outline" className="text-[10px]">
                                                        {kw}
                                                    </Badge>
                                                ))}
                                                {entry.keywords.length > 4 && (
                                                    <Badge variant="outline" className="text-[10px]">
                                                        +{entry.keywords.length - 4}
                                                    </Badge>
                                                )}
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <MessageSquare className="h-3 w-3" />
                                                <span>Digunakan {entry.usageCount}x</span>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleOpenDialog(entry)}
                                                >
                                                    <Edit2 className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => handleDelete(entry.id)}
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
