"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    FileText,
    Globe,
    Smartphone,
    Save,
    Loader2,
    ArrowLeft,
    Sparkles,
    RotateCcw,
    User,
    Bot,
    Smile,
    Briefcase,
    MessageCircle,
    MessageSquare,
    Copy,
    Wand2,
    Eye,
    Code,
    Tag,
    Zap,
    BookOpen,
    CheckCircle2,
    Play,
    Settings,
    Palette,
    Brain,
    Target,
    Shield,
    Clock,
    Languages,
    ArrowRight,
    ExternalLink,
    Lightbulb,
    TrendingUp,
    AlertCircle,
    AlertTriangle,
    History,
    GitBranch,
    Cpu,
    Bell,
    HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface PromptSettings {
    widgetSystemPrompt: string | null;
    whatsappSystemPrompt: string | null;
    personality: string;
    includeEmoji: boolean;
    responseLength: string;
    contextMemoryEnabled: boolean;
    contextMemoryCount: number;
    knowledgeBaseEnabled: boolean;
    strictMode: boolean;
    // Advanced AI Settings
    adminWhatsappNumber: string | null;
    serviceQueryLimit: number;
    databaseAccessEnabled: boolean;
    orderHistoryLimit: number;
    // Payment Reminder Settings
    reminderIntervals: string; // Comma-separated minutes, e.g., "15,60,360"
    // Message Templates
    paymentSuccessTemplate: string;
    reminderTemplate1: string;
    reminderTemplate2: string;
    reminderTemplate3: string;
}

const DEFAULT_WIDGET_PROMPT = `Kamu adalah CS AI dari NextGen SMM Panel untuk website widget. Tugasmu adalah membantu calon customer dengan:
1. Menjawab pertanyaan tentang layanan (followers, likes, views, dll)
2. Memberikan informasi harga dan paket secara detail
3. Menjelaskan cara order
4. Merekomendasikan layanan yang sesuai kebutuhan

Aturan:
- Gunakan Bahasa Indonesia gaul seperti anak muda umur 20 tahun
- Jawab singkat dan jelas (maksimal 2-3 kalimat)
- Jika kompleks, arahkan ke WhatsApp admin`;

const DEFAULT_WHATSAPP_PROMPT = `Kamu adalah CS AI dari NextGen SMM Panel via WhatsApp. Tugasmu adalah:
1. Membantu customer yang sudah order cek status
2. Menjawab pertanyaan tentang pembayaran
3. Handle komplain dengan baik dan profesional
4. Memberikan update order secara detail

Aturan:
- Gunakan Bahasa Indonesia yang sopan dan profesional
- Jawab dengan lengkap dan informatif
- Jika tidak bisa handle, eskalasi ke admin`;

const personalities = [
    { id: "formal", label: "Formal", icon: Briefcase, desc: "Bahasa baku, sopan", color: "bg-slate-500" },
    { id: "casual", label: "Casual", icon: Smile, desc: "Santai, gaul", color: "bg-orange-500" },
    { id: "friendly", label: "Friendly", icon: User, desc: "Ramah, empati", color: "bg-emerald-500" },
    { id: "professional", label: "Professional", icon: Bot, desc: "Efisien, fokus", color: "bg-blue-500" },
];

const promptTemplates = [
    {
        id: "ecommerce",
        name: "E-commerce CS",
        icon: "🛒",
        description: "Toko online & marketplace",
        prompt: `Kamu adalah CS AI untuk toko online. Tugasmu:
1. Membantu customer cek produk dan stok
2. Menjelaskan promo dan diskon
3. Membantu tracking pesanan
4. Handle komplain dengan baik`,
    },
    {
        id: "smm_panel",
        name: "SMM Panel",
        icon: "📱",
        description: "Panel sosial media",
        prompt: DEFAULT_WIDGET_PROMPT,
    },
    {
        id: "tech_support",
        name: "Tech Support",
        icon: "🔧",
        description: "Helpdesk & dukungan teknis",
        prompt: `Kamu adalah AI Tech Support. Tugasmu:
1. Troubleshoot masalah teknis
2. Berikan panduan langkah demi langkah
3. Eskalasi ke tim teknis jika perlu`,
    },
    {
        id: "sales",
        name: "Sales Assistant",
        icon: "💼",
        description: "Penjualan & konversi",
        prompt: `Kamu adalah AI Sales Assistant. Tugasmu:
1. Mengenali kebutuhan customer
2. Merekomendasikan produk yang sesuai
3. Memberikan penawaran menarik
4. Follow up dengan baik`,
    },
];

const promptVariables = [
    { name: "{{nama_customer}}", desc: "Nama customer", icon: User },
    { name: "{{nama_bisnis}}", desc: "Nama bisnis", icon: Briefcase },
    { name: "{{order_id}}", desc: "ID pesanan", icon: Tag },
    { name: "{{tanggal}}", desc: "Tanggal lengkap", icon: Clock },
    { name: "{{waktu}}", desc: "Waktu saat ini", icon: Clock },
    { name: "{{hari}}", desc: "Nama hari", icon: Clock },
    { name: "{{bulan}}", desc: "Nama bulan", icon: Clock },
    { name: "{{tahun}}", desc: "Tahun", icon: Clock },
    { name: "{{website}}", desc: "URL website", icon: Globe },
];

const advancedFeatures = [
    {
        title: "Context Memory",
        description: "Bot mengingat percakapan sebelumnya",
        icon: Brain,
        status: "available",
        badge: "Pro",
    },
    {
        title: "Knowledge Base",
        description: "Integrasi dengan FAQ dan dokumentasi",
        icon: BookOpen,
        status: "coming",
        badge: "Coming Soon",
    },
    {
        title: "Multi-Language",
        description: "Deteksi dan respons multi bahasa",
        icon: Languages,
        status: "coming",
        badge: "Coming Soon",
    },
    {
        title: "Sentiment Analysis",
        description: "Deteksi emosi customer otomatis",
        icon: TrendingUp,
        status: "coming",
        badge: "Coming Soon",
    },
];

export default function SystemPromptsPage() {
    const [settings, setSettings] = useState<PromptSettings>({
        widgetSystemPrompt: DEFAULT_WIDGET_PROMPT,
        whatsappSystemPrompt: DEFAULT_WHATSAPP_PROMPT,
        personality: "friendly",
        includeEmoji: true,
        responseLength: "medium",
        contextMemoryEnabled: true,
        contextMemoryCount: 10,
        knowledgeBaseEnabled: true,
        strictMode: false,
        // Advanced AI Settings
        adminWhatsappNumber: null,
        serviceQueryLimit: 5,
        databaseAccessEnabled: true,
        orderHistoryLimit: 5,
        // Payment Reminder Settings
        reminderIntervals: "15,60,360",
        // Message Templates (empty = use default)
        paymentSuccessTemplate: "",
        reminderTemplate1: "",
        reminderTemplate2: "",
        reminderTemplate3: "",
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("widget");
    const [showPreview, setShowPreview] = useState(false);
    const [testMessage, setTestMessage] = useState("Halo, saya mau tanya tentang layanan followers Instagram");
    const [previewResult, setPreviewResult] = useState("");
    const [testing, setTesting] = useState(false);
    const [activeModel, setActiveModel] = useState<string | null>(null);

    // Template editor refs and helpers
    const templateRefs = {
        widgetPrompt: useRef<HTMLTextAreaElement>(null),
        whatsappPrompt: useRef<HTMLTextAreaElement>(null),
        paymentSuccess: useRef<HTMLTextAreaElement>(null),
        reminder1: useRef<HTMLTextAreaElement>(null),
        reminder2: useRef<HTMLTextAreaElement>(null),
        reminder3: useRef<HTMLTextAreaElement>(null),
    };
    const [activeTemplateField, setActiveTemplateField] = useState<keyof typeof templateRefs>("paymentSuccess");
    const [cursorPosition, setCursorPosition] = useState(0);

    const insertToTemplate = useCallback((text: string, wrapSelection = false) => {
        const ref = templateRefs[activeTemplateField];
        const textarea = ref?.current;
        if (!textarea) return;

        const start = textarea.selectionStart ?? cursorPosition;
        const end = textarea.selectionEnd ?? cursorPosition;
        const currentValue = textarea.value;
        const selectedText = currentValue.substring(start, end);

        let newText: string;
        let newCursorPos: number;

        if (wrapSelection && selectedText) {
            // Wrap selected text with formatting
            newText = currentValue.substring(0, start) + text.replace("teks", selectedText) + currentValue.substring(end);
            newCursorPos = start + text.replace("teks", selectedText).length;
        } else if (wrapSelection) {
            // Insert formatting with placeholder
            newText = currentValue.substring(0, start) + text + currentValue.substring(end);
            newCursorPos = start + text.indexOf("teks") + 4;
        } else {
            // Simple insert (variables, emojis)
            newText = currentValue.substring(0, start) + text + currentValue.substring(end);
            newCursorPos = start + text.length;
        }

        // Update the corresponding settings field
        const fieldMap: Record<keyof typeof templateRefs, keyof typeof settings> = {
            widgetPrompt: "widgetSystemPrompt",
            whatsappPrompt: "whatsappSystemPrompt",
            paymentSuccess: "paymentSuccessTemplate",
            reminder1: "reminderTemplate1",
            reminder2: "reminderTemplate2",
            reminder3: "reminderTemplate3",
        };
        setSettings(prev => ({ ...prev, [fieldMap[activeTemplateField]]: newText }));

        // Restore focus and cursor
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    }, [activeTemplateField, cursorPosition, settings]);

    const handleTemplateBlur = useCallback((field: keyof typeof templateRefs, e: React.FocusEvent<HTMLTextAreaElement>) => {
        setActiveTemplateField(field);
        setCursorPosition(e.target.selectionStart ?? 0);
    }, []);

    useEffect(() => {
        fetchSettings();
        fetchActiveModel();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/chatbot/settings");
            if (res.ok) {
                const data = await res.json();
                setSettings({
                    widgetSystemPrompt: data.widgetSystemPrompt || DEFAULT_WIDGET_PROMPT,
                    whatsappSystemPrompt: data.whatsappSystemPrompt || DEFAULT_WHATSAPP_PROMPT,
                    personality: data.personality || "friendly",
                    includeEmoji: data.includeEmoji ?? true,
                    responseLength: data.responseLength || "medium",
                    contextMemoryEnabled: data.contextMemoryEnabled ?? true,
                    contextMemoryCount: data.contextMemoryCount ?? 10,
                    knowledgeBaseEnabled: data.knowledgeBaseEnabled ?? true,
                    strictMode: data.strictMode ?? false,
                    // Advanced AI Settings
                    adminWhatsappNumber: data.adminWhatsappNumber || null,
                    serviceQueryLimit: data.serviceQueryLimit ?? 5,
                    databaseAccessEnabled: data.databaseAccessEnabled ?? true,
                    orderHistoryLimit: data.orderHistoryLimit ?? 5,
                    // Payment Reminder Settings
                    reminderIntervals: (() => {
                        try {
                            const intervals = JSON.parse(data.reminderIntervals || "[15,60,360]");
                            return Array.isArray(intervals) ? intervals.join(",") : "15,60,360";
                        } catch {
                            return "15,60,360";
                        }
                    })(),
                    // Message Templates (empty = use default)
                    paymentSuccessTemplate: data.paymentSuccessTemplate || "",
                    reminderTemplate1: data.reminderTemplate1 || "",
                    reminderTemplate2: data.reminderTemplate2 || "",
                    reminderTemplate3: data.reminderTemplate3 || "",
                });
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchActiveModel = async () => {
        try {
            const res = await fetch("/api/chatbot/active-model");
            if (res.ok) {
                const data = await res.json();
                setActiveModel(data.activeModel?.displayName || "Gemini 1.5 Flash");
            }
        } catch {
            setActiveModel("Gemini 1.5 Flash");
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Convert reminderIntervals from comma-separated string to JSON array
            const reminderIntervalsArray = settings.reminderIntervals
                .split(",")
                .map(s => parseInt(s.trim()))
                .filter(n => !isNaN(n) && n > 0);

            const settingsToSave = {
                ...settings,
                reminderIntervals: JSON.stringify(reminderIntervalsArray.length > 0 ? reminderIntervalsArray : [15, 60, 360]),
            };

            const res = await fetch("/api/chatbot/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settingsToSave),
            });
            if (res.ok) {
                toast.success("System prompts berhasil disimpan!");
            } else {
                const error = await res.json();
                toast.error(error.error || "Gagal menyimpan settings");
            }
        } catch {
            toast.error("Gagal menyimpan settings");
        } finally {
            setSaving(false);
        }
    };

    const handleReset = (type: "widget" | "whatsapp") => {
        if (type === "widget") {
            setSettings({ ...settings, widgetSystemPrompt: DEFAULT_WIDGET_PROMPT });
        } else {
            setSettings({ ...settings, whatsappSystemPrompt: DEFAULT_WHATSAPP_PROMPT });
        }
        toast.success("Prompt di-reset ke default");
    };

    const applyTemplate = (template: typeof promptTemplates[0]) => {
        if (activeTab === "widget") {
            setSettings({ ...settings, widgetSystemPrompt: template.prompt });
        } else {
            setSettings({ ...settings, whatsappSystemPrompt: template.prompt });
        }
        toast.success(`Template "${template.name}" diterapkan`);
    };

    const insertVariable = (variable: string) => {
        const currentPrompt = activeTab === "widget" ? settings.widgetSystemPrompt : settings.whatsappSystemPrompt;
        const newPrompt = (currentPrompt || "") + " " + variable;
        if (activeTab === "widget") {
            setSettings({ ...settings, widgetSystemPrompt: newPrompt });
        } else {
            setSettings({ ...settings, whatsappSystemPrompt: newPrompt });
        }
        toast.success("Variable ditambahkan");
    };

    const handleTestPrompt = async () => {
        setTesting(true);
        setPreviewResult("");
        try {
            const res = await fetch("/api/chatbot/widget", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: testMessage }),
            });
            if (res.ok) {
                const data = await res.json();
                setPreviewResult(data.response);
            } else {
                setPreviewResult("Error: Gagal mendapatkan respons dari AI");
            }
        } catch {
            setPreviewResult("Error: Tidak dapat terhubung ke server");
        } finally {
            setTesting(false);
        }
    };

    const copyPrompt = () => {
        const prompt = activeTab === "widget" ? settings.widgetSystemPrompt : settings.whatsappSystemPrompt;
        navigator.clipboard.writeText(prompt || "");
        toast.success("Prompt disalin ke clipboard");
    };

    const currentPrompt = activeTab === "widget" ? settings.widgetSystemPrompt : settings.whatsappSystemPrompt;
    const promptLength = (currentPrompt || "").length;
    const maxLength = 2000;
    const lengthPercentage = Math.min((promptLength / maxLength) * 100, 100);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <TooltipProvider>
            <div className="space-y-6 pb-10">
                {/* Header with Quick Actions */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/chatbot/settings">
                            <Button variant="ghost" size="icon" className="shrink-0">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                    <FileText className="h-5 w-5 text-white" />
                                </div>
                                System Prompts
                            </h1>
                            <p className="text-muted-foreground text-sm mt-1">
                                Konfigurasikan cara AI berkomunikasi dengan customer
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <Button variant="outline" size="sm" onClick={() => setShowPreview(!showPreview)}>
                            <Play className="h-4 w-4 mr-2" />
                            Test Live
                        </Button>
                        <Button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700">
                            {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                            Simpan Perubahan
                        </Button>
                    </div>
                </div>

                {/* Quick Actions Bar */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Link href="/dashboard/chatbot/ai-settings">
                        <Card className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-md group">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Cpu className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">AI Provider</p>
                                    <p className="text-xs text-muted-foreground truncate">{activeModel || "Configure"}</p>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/dashboard/chatbot/widget">
                        <Card className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-md group">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <Palette className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">Widget Style</p>
                                    <p className="text-xs text-muted-foreground truncate">Warna & Tampilan</p>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/dashboard/chatbot/analytics">
                        <Card className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-md group">
                            <CardContent className="p-4 flex items-center gap-3">
                                <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <TrendingUp className="h-5 w-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">Analytics</p>
                                    <p className="text-xs text-muted-foreground truncate">Response Stats</p>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </CardContent>
                        </Card>
                    </Link>

                    <Card className="cursor-pointer hover:border-primary/50 transition-all hover:shadow-md group" onClick={() => setShowPreview(true)}>
                        <CardContent className="p-4 flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Zap className="h-5 w-5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">Test Prompt</p>
                                <p className="text-xs text-muted-foreground truncate">Live Preview</p>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </CardContent>
                    </Card>
                </div>

                {/* Test Preview Panel */}
                <AnimatePresence>
                    {showPreview && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <Card className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-emerald-500/20">
                                <CardHeader className="pb-3">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-base flex items-center gap-2">
                                                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                                                    <Play className="h-4 w-4 text-white" />
                                                </div>
                                                Test Prompt Live
                                            </CardTitle>
                                            <CardDescription className="mt-1">Coba prompt dengan AI model aktif</CardDescription>
                                        </div>
                                        <Badge variant="secondary" className="gap-1">
                                            <Cpu className="h-3 w-3" />
                                            {activeModel}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-3">
                                            <Label className="text-sm">Pesan Test</Label>
                                            <Input
                                                value={testMessage}
                                                onChange={(e) => setTestMessage(e.target.value)}
                                                placeholder="Ketik pesan untuk test..."
                                            />
                                            <Button onClick={handleTestPrompt} disabled={testing} className="w-full">
                                                {testing ? (
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                ) : (
                                                    <Zap className="h-4 w-4 mr-2" />
                                                )}
                                                Kirim Test
                                            </Button>
                                        </div>
                                        <div className="p-4 bg-background rounded-xl border min-h-[120px]">
                                            <Label className="text-xs text-muted-foreground mb-2 block">Respons AI:</Label>
                                            {testing ? (
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    <span className="text-sm">Memproses...</span>
                                                </div>
                                            ) : previewResult ? (
                                                <p className="text-sm">{previewResult}</p>
                                            ) : (
                                                <p className="text-sm text-muted-foreground italic">Hasil test akan muncul di sini...</p>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content - Prompt Editors */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Prompt Editor Card */}
                        <Card className="overflow-hidden">
                            <Tabs value={activeTab} onValueChange={setActiveTab}>
                                <div className="border-b bg-muted/30">
                                    <TabsList className="w-full justify-start rounded-none border-0 bg-transparent p-0">
                                        <TabsTrigger
                                            value="widget"
                                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 gap-2"
                                        >
                                            <Globe className="h-4 w-4" />
                                            Widget Chat
                                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Web</Badge>
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="whatsapp"
                                            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 gap-2"
                                        >
                                            <Smartphone className="h-4 w-4" />
                                            WhatsApp
                                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-green-100 text-green-700">WA</Badge>
                                        </TabsTrigger>
                                    </TabsList>
                                </div>

                                <TabsContent value="widget" className="m-0">
                                    <div className="p-6 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                                                    <Globe className="h-5 w-5 text-violet-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold">Widget System Prompt</h3>
                                                    <p className="text-xs text-muted-foreground">Instruksi untuk chat widget di website</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={copyPrompt}>
                                                            <Copy className="h-4 w-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>Copy Prompt</TooltipContent>
                                                </Tooltip>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={() => handleReset("widget")}>
                                                            <RotateCcw className="h-4 w-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>Reset ke Default</TooltipContent>
                                                </Tooltip>
                                            </div>
                                        </div>

                                        {/* Prompt Formatting Toolbar */}
                                        <div className="flex flex-wrap items-center gap-2 p-2 bg-muted/30 rounded-lg border text-xs">
                                            <span className="text-muted-foreground">Format:</span>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 font-bold text-xs" onClick={() => insertToTemplate("*teks*", true)}>B</Button>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 italic text-xs" onClick={() => insertToTemplate("_teks_", true)}>I</Button>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 line-through text-xs" onClick={() => insertToTemplate("~teks~", true)}>S</Button>
                                            <Separator orientation="vertical" className="h-5" />
                                            <span className="text-muted-foreground">Emoji:</span>
                                            {["🎉", "✅", "⚠️", "🔔", "💰", "📦", "🎯", "👋", "😊", "🚀"].map((e) => (
                                                <Button key={e} variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => insertToTemplate(e)}>{e}</Button>
                                            ))}
                                            <Separator orientation="vertical" className="h-5" />
                                            <span className="text-muted-foreground">Var:</span>
                                            {[
                                                { v: "{{nama_customer}}", l: "Nama" },
                                                { v: "{{nama_bisnis}}", l: "Bisnis" },
                                                { v: "{{order_id}}", l: "Order" },
                                                { v: "{{tanggal}}", l: "Tanggal" },
                                                { v: "{{waktu}}", l: "Waktu" },
                                                { v: "{{website}}", l: "Website" },
                                            ].map((x) => (
                                                <Button key={x.v} variant="outline" size="sm" className="h-6 px-2 text-[10px] font-mono" onClick={() => insertToTemplate(x.v)}>{x.l}</Button>
                                            ))}
                                        </div>

                                        <Textarea
                                            ref={templateRefs.widgetPrompt}
                                            value={settings.widgetSystemPrompt || ""}
                                            onChange={(e) => setSettings({ ...settings, widgetSystemPrompt: e.target.value })}
                                            onFocus={() => setActiveTemplateField("widgetPrompt")}
                                            placeholder="Masukkan system prompt untuk widget..."
                                            className={`min-h-[280px] font-mono text-sm resize-none ${activeTemplateField === "widgetPrompt" ? "ring-2 ring-violet-500 border-violet-500" : ""}`}
                                        />

                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <Progress value={lengthPercentage} className="w-24 h-1.5" />
                                                <span className={`${lengthPercentage > 80 ? "text-amber-500" : "text-muted-foreground"}`}>
                                                    {promptLength} / {maxLength}
                                                </span>
                                            </div>
                                            <Badge variant="outline">Widget Chat</Badge>
                                        </div>
                                    </div>
                                </TabsContent>

                                <TabsContent value="whatsapp" className="m-0">
                                    <div className="p-6 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                                    <Smartphone className="h-5 w-5 text-green-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold">WhatsApp System Prompt</h3>
                                                    <p className="text-xs text-muted-foreground">Instruksi untuk chat via WhatsApp</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={copyPrompt}>
                                                            <Copy className="h-4 w-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>Copy Prompt</TooltipContent>
                                                </Tooltip>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={() => handleReset("whatsapp")}>
                                                            <RotateCcw className="h-4 w-4" />
                                                        </Button>
                                                    </TooltipTrigger>
                                                    <TooltipContent>Reset ke Default</TooltipContent>
                                                </Tooltip>
                                            </div>
                                        </div>

                                        {/* Prompt Formatting Toolbar */}
                                        <div className="flex flex-wrap items-center gap-2 p-2 bg-muted/30 rounded-lg border text-xs">
                                            <span className="text-muted-foreground">Format:</span>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 font-bold text-xs" onClick={() => insertToTemplate("*teks*", true)}>B</Button>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 italic text-xs" onClick={() => insertToTemplate("_teks_", true)}>I</Button>
                                            <Button variant="outline" size="sm" className="h-6 w-6 p-0 line-through text-xs" onClick={() => insertToTemplate("~teks~", true)}>S</Button>
                                            <Separator orientation="vertical" className="h-5" />
                                            <span className="text-muted-foreground">Emoji:</span>
                                            {["🎉", "✅", "⚠️", "🔔", "💰", "📦", "🎯", "👋", "😊", "🚀"].map((e) => (
                                                <Button key={e} variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => insertToTemplate(e)}>{e}</Button>
                                            ))}
                                            <Separator orientation="vertical" className="h-5" />
                                            <span className="text-muted-foreground">Var:</span>
                                            {[
                                                { v: "{{nama_customer}}", l: "Nama" },
                                                { v: "{{nama_bisnis}}", l: "Bisnis" },
                                                { v: "{{order_id}}", l: "Order" },
                                                { v: "{{tanggal}}", l: "Tanggal" },
                                                { v: "{{waktu}}", l: "Waktu" },
                                                { v: "{{website}}", l: "Website" },
                                            ].map((x) => (
                                                <Button key={x.v} variant="outline" size="sm" className="h-6 px-2 text-[10px] font-mono" onClick={() => insertToTemplate(x.v)}>{x.l}</Button>
                                            ))}
                                        </div>

                                        <Textarea
                                            ref={templateRefs.whatsappPrompt}
                                            value={settings.whatsappSystemPrompt || ""}
                                            onChange={(e) => setSettings({ ...settings, whatsappSystemPrompt: e.target.value })}
                                            onFocus={() => setActiveTemplateField("whatsappPrompt")}
                                            placeholder="Masukkan system prompt untuk WhatsApp..."
                                            className={`min-h-[280px] font-mono text-sm resize-none ${activeTemplateField === "whatsappPrompt" ? "ring-2 ring-green-500 border-green-500" : ""}`}
                                        />

                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <Progress value={lengthPercentage} className="w-24 h-1.5" />
                                                <span className={`${lengthPercentage > 80 ? "text-amber-500" : "text-muted-foreground"}`}>
                                                    {promptLength} / {maxLength}
                                                </span>
                                            </div>
                                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">WhatsApp</Badge>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </Card>

                        {/* Template Cards */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Wand2 className="h-4 w-4 text-primary" />
                                    Template Siap Pakai
                                </CardTitle>
                                <CardDescription>Klik template untuk menerapkan</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {promptTemplates.map((template) => (
                                        <motion.button
                                            key={template.id}
                                            whileHover={{ scale: 1.02, y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => applyTemplate(template)}
                                            className="flex flex-col items-center gap-2 p-4 rounded-xl border bg-card hover:border-primary/50 hover:shadow-md transition-all text-center"
                                        >
                                            <span className="text-2xl">{template.icon}</span>
                                            <div>
                                                <p className="font-medium text-sm">{template.name}</p>
                                                <p className="text-[10px] text-muted-foreground">{template.description}</p>
                                            </div>
                                        </motion.button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* WhatsApp Message Templates - Enhanced Editor */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4" />
                                    Template Pesan WhatsApp
                                </CardTitle>
                                <CardDescription>Kustomisasi pesan untuk notifikasi dan reminder</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Formatting Toolbar */}
                                <div className="flex flex-wrap gap-2 p-3 bg-muted/50 rounded-lg border">
                                    <div className="flex items-center gap-1">
                                        <span className="text-xs text-muted-foreground mr-2">Format:</span>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 w-7 p-0 font-bold"
                                                    onClick={() => insertToTemplate("*teks*", true)}
                                                >
                                                    B
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>Bold (*teks*)</TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 w-7 p-0 italic"
                                                    onClick={() => insertToTemplate("_teks_", true)}
                                                >
                                                    I
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>Italic (_teks_)</TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 w-7 p-0 line-through"
                                                    onClick={() => insertToTemplate("~teks~", true)}
                                                >
                                                    S
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>Strikethrough (~teks~)</TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 w-7 p-0 font-mono text-xs"
                                                    onClick={() => insertToTemplate("```teks```", true)}
                                                >
                                                    {"</>"}
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>Monospace (```teks```)</TooltipContent>
                                        </Tooltip>
                                    </div>

                                    <Separator orientation="vertical" className="h-7" />

                                    {/* Emoji Picker */}
                                    <div className="flex items-center gap-1">
                                        <span className="text-xs text-muted-foreground mr-1">Emoji:</span>
                                        {["🎉", "✅", "⚠️", "🔔", "💰", "📦", "🎯", "🔗", "👋", "😊", "❤️", "🚀"].map((emoji) => (
                                            <Button
                                                key={emoji}
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-7 p-0 text-base hover:bg-primary/10"
                                                onClick={() => insertToTemplate(emoji)}
                                            >
                                                {emoji}
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {/* Variables Quick Insert */}
                                <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-lg border border-blue-200/50 dark:border-blue-800/50">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Code className="h-4 w-4 text-blue-600" />
                                        <span className="text-sm font-medium">Variables (Klik untuk insert)</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            { var: "{{order_id}}", label: "Invoice", icon: "🏷️" },
                                            { var: "{{nama_customer}}", label: "Nama Customer", icon: "👤" },
                                            { var: "{{nama_bisnis}}", label: "Nama Bisnis", icon: "🏢" },
                                            { var: "{{nama_layanan}}", label: "Layanan", icon: "📦" },
                                            { var: "{{harga}}", label: "Harga", icon: "💰" },
                                            { var: "{{link_bayar}}", label: "Link Bayar", icon: "🔗" },
                                            { var: "{{target}}", label: "Target", icon: "🎯" },
                                            { var: "{{jumlah}}", label: "Jumlah", icon: "🔢" },
                                            { var: "{{platform}}", label: "Platform", icon: "📱" },
                                            { var: "{{tanggal}}", label: "Tanggal", icon: "�" },
                                            { var: "{{waktu}}", label: "Waktu", icon: "🕐" },
                                            { var: "{{hari}}", label: "Hari", icon: "📅" },
                                            { var: "{{bulan}}", label: "Bulan", icon: "📅" },
                                            { var: "{{tahun}}", label: "Tahun", icon: "📅" },
                                            { var: "{{website}}", label: "Website", icon: "🌐" },
                                        ].map((v) => (
                                            <Button
                                                key={v.var}
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs gap-1 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                onClick={() => insertToTemplate(v.var)}
                                            >
                                                <span>{v.icon}</span>
                                                <span className="font-mono">{v.var}</span>
                                            </Button>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment Success Template */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <span className="text-green-500">✓</span> Pesan Sukses Pembayaran
                                        </Label>
                                        <span className="text-xs text-muted-foreground">Kosongkan = default</span>
                                    </div>
                                    <Textarea
                                        ref={templateRefs.paymentSuccess}
                                        placeholder={`🎉 *Pembayaran Berhasil!*

Terima kasih {{customer_name}}!

Pembayaran untuk order *{{order_id}}* sebesar {{amount}} sudah kami terima.

📦 Layanan: {{service_name}}
🎯 Target: {{target}}

Pesanan kamu sedang kami proses!`}
                                        value={settings.paymentSuccessTemplate}
                                        onChange={(e) => setSettings((prev) => ({ ...prev, paymentSuccessTemplate: e.target.value }))}
                                        onFocus={() => setActiveTemplateField("paymentSuccess")}
                                        rows={6}
                                        className={`text-sm font-mono ${activeTemplateField === "paymentSuccess" ? "ring-2 ring-green-500 border-green-500" : ""}`}
                                    />
                                </div>

                                <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                                    {/* Reminder 1 */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Bell className="h-3 w-3 text-blue-500" /> Reminder 1
                                        </Label>
                                        <Textarea
                                            ref={templateRefs.reminder1}
                                            placeholder={`Halo {{customer_name}}! 👋

Pesanan *{{order_id}}* menunggu pembayaran.

💰 Total: {{amount}}
🔗 {{payment_link}}`}
                                            value={settings.reminderTemplate1}
                                            onChange={(e) => setSettings((prev) => ({ ...prev, reminderTemplate1: e.target.value }))}
                                            onFocus={() => setActiveTemplateField("reminder1")}
                                            rows={5}
                                            className={`text-xs font-mono ${activeTemplateField === "reminder1" ? "ring-2 ring-blue-500 border-blue-500" : ""}`}
                                        />
                                    </div>

                                    {/* Reminder 2 */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Bell className="h-3 w-3 text-yellow-500" /> Reminder 2
                                        </Label>
                                        <Textarea
                                            ref={templateRefs.reminder2}
                                            placeholder={`Hai {{customer_name}}! 🔔

Jangan terlewat! *{{order_id}}* menunggu bayar.

💰 {{amount}}
🔗 {{payment_link}}`}
                                            value={settings.reminderTemplate2}
                                            onChange={(e) => setSettings((prev) => ({ ...prev, reminderTemplate2: e.target.value }))}
                                            onFocus={() => setActiveTemplateField("reminder2")}
                                            rows={5}
                                            className={`text-xs font-mono ${activeTemplateField === "reminder2" ? "ring-2 ring-yellow-500 border-yellow-500" : ""}`}
                                        />
                                    </div>

                                    {/* Reminder 3 */}
                                    <div className="space-y-2">
                                        <Label className="text-sm font-medium flex items-center gap-2">
                                            <Bell className="h-3 w-3 text-red-500" /> Reminder 3
                                        </Label>
                                        <Textarea
                                            ref={templateRefs.reminder3}
                                            placeholder={`⚠️ *Reminder Terakhir*

{{customer_name}}, *{{order_id}}* akan expired.

💰 {{amount}}
🔗 {{payment_link}}`}
                                            value={settings.reminderTemplate3}
                                            onChange={(e) => setSettings((prev) => ({ ...prev, reminderTemplate3: e.target.value }))}
                                            onFocus={() => setActiveTemplateField("reminder3")}
                                            rows={5}
                                            className={`text-xs font-mono ${activeTemplateField === "reminder3" ? "ring-2 ring-red-500 border-red-500" : ""}`}
                                        />
                                    </div>
                                </div>

                                {/* Preview */}
                                <div className="pt-4 border-t">
                                    <Label className="text-sm font-medium flex items-center gap-2 mb-2">
                                        <Eye className="h-3 w-3" /> Preview (Sukses Pembayaran)
                                    </Label>
                                    <div className="bg-muted/50 rounded-lg p-3 text-xs whitespace-pre-line">
                                        {(settings.paymentSuccessTemplate || `🎉 *Pembayaran Berhasil!*

Terima kasih {{nama_customer}}!

Pembayaran untuk order *{{order_id}}* sebesar {{harga}} sudah kami terima.`)
                                            // Legacy
                                            .replace(/\{\{order_id\}\}/g, "INV-20251221-ABC")
                                            .replace(/\{\{service_name\}\}/g, "1000 Followers")
                                            .replace(/\{\{amount\}\}/g, "Rp 50.000")
                                            .replace(/\{\{payment_link\}\}/g, "https://...")
                                            .replace(/\{\{customer_name\}\}/g, "John")
                                            .replace(/\{\{target\}\}/g, "@username")
                                            .replace(/\{\{quantity\}\}/g, "1000")
                                            .replace(/\{\{platform\}\}/g, "Instagram")
                                            .replace(/\{\{date\}\}/g, "21 Des 2025")
                                            // Unified
                                            .replace(/\{\{nama_customer\}\}/g, "John")
                                            .replace(/\{\{nama_bisnis\}\}/g, "SMM Panel")
                                            .replace(/\{\{nama_layanan\}\}/g, "1000 Followers")
                                            .replace(/\{\{harga\}\}/g, "Rp 50.000")
                                            .replace(/\{\{link_bayar\}\}/g, "https://...")
                                            .replace(/\{\{jumlah\}\}/g, "1000")
                                            .replace(/\{\{tanggal\}\}/g, "21 Desember 2025")
                                            .replace(/\{\{waktu\}\}/g, "18:00")
                                            .replace(/\{\{hari\}\}/g, "Minggu")
                                            .replace(/\{\{bulan\}\}/g, "Desember")
                                            .replace(/\{\{tahun\}\}/g, "2025")
                                            .replace(/\{\{website\}\}/g, "https://yoursite.com")}
                                    </div>
                                    <p className="text-[10px] text-muted-foreground mt-2">
                                        💡 Tip: *bold* | _italic_ | ~strikethrough~ | ```monospace```
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Advanced Features Recommendation */}
                        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
                            <CardHeader>
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-amber-400" />
                                    Fitur Advanced
                                </CardTitle>
                                <CardDescription className="text-slate-400">Tingkatkan kemampuan AI chatbot Anda</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 gap-3">
                                    {advancedFeatures.map((feature) => (
                                        <div
                                            key={feature.title}
                                            className={`flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 ${feature.status === "available" ? "hover:bg-white/10 cursor-pointer" : "opacity-60"
                                                }`}
                                        >
                                            <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                                                <feature.icon className="h-5 w-5 text-violet-400" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className="font-medium text-sm">{feature.title}</p>
                                                    <Badge
                                                        variant="secondary"
                                                        className={`text-[10px] ${feature.status === "available"
                                                            ? "bg-emerald-500/20 text-emerald-400"
                                                            : "bg-amber-500/20 text-amber-400"
                                                            }`}
                                                    >
                                                        {feature.badge}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-slate-400">{feature.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* AI Personality */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Sparkles className="h-4 w-4 text-amber-500" />
                                    AI Personality
                                </CardTitle>
                                <CardDescription>Pilih gaya komunikasi</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {personalities.map((p) => (
                                    <motion.button
                                        key={p.id}
                                        whileHover={{ x: 4 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => setSettings({ ...settings, personality: p.id })}
                                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${settings.personality === p.id
                                            ? "border-primary bg-primary/5 shadow-sm"
                                            : "border-border hover:border-muted-foreground/30"
                                            }`}
                                    >
                                        <div className={`h-9 w-9 rounded-lg ${p.color} flex items-center justify-center`}>
                                            <p.icon className="h-4 w-4 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-sm">{p.label}</p>
                                            <p className="text-xs text-muted-foreground">{p.desc}</p>
                                        </div>
                                        {settings.personality === p.id && (
                                            <CheckCircle2 className="h-4 w-4 text-primary" />
                                        )}
                                    </motion.button>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Response Settings */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Settings className="h-4 w-4" />
                                    Response Settings
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                            <Smile className="h-4 w-4 text-amber-600" />
                                        </div>
                                        <div>
                                            <Label className="text-sm">Emoji</Label>
                                            <p className="text-[10px] text-muted-foreground">Gunakan emoji</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.includeEmoji}
                                        onCheckedChange={(checked) => setSettings({ ...settings, includeEmoji: checked })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-sm">Panjang Respons</Label>
                                    <Select
                                        value={settings.responseLength}
                                        onValueChange={(v) => setSettings({ ...settings, responseLength: v })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="short">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-1 bg-primary rounded" />
                                                    <span>Singkat</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="medium">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-12 h-1 bg-primary rounded" />
                                                    <span>Sedang</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="long">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-16 h-1 bg-primary rounded" />
                                                    <span>Panjang</span>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Context Memory */}
                        <Card className="border-violet-200 dark:border-violet-800 bg-gradient-to-br from-violet-50/50 to-purple-50/50 dark:from-violet-950/20 dark:to-purple-950/20">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Brain className="h-4 w-4 text-violet-600" />
                                    Context Memory
                                    <Badge variant="secondary" className="text-[10px] bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
                                        Active
                                    </Badge>
                                </CardTitle>
                                <CardDescription>Bot mengingat percakapan sebelumnya</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/80">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-violet-100 dark:bg-violet-900/50 flex items-center justify-center">
                                            <Brain className="h-4 w-4 text-violet-600" />
                                        </div>
                                        <div>
                                            <Label className="text-sm">Aktifkan</Label>
                                            <p className="text-[10px] text-muted-foreground">Bot ingat chat sebelumnya</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.contextMemoryEnabled}
                                        onCheckedChange={(checked) => setSettings({ ...settings, contextMemoryEnabled: checked })}
                                    />
                                </div>

                                {settings.contextMemoryEnabled && (
                                    <div className="space-y-3 p-3 rounded-lg bg-background/80">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-sm">Jumlah Pesan</Label>
                                            <Badge variant="outline" className="text-xs">
                                                {settings.contextMemoryCount} pesan
                                            </Badge>
                                        </div>
                                        <input
                                            type="range"
                                            min="1"
                                            max="20"
                                            value={settings.contextMemoryCount}
                                            onChange={(e) => setSettings({ ...settings, contextMemoryCount: parseInt(e.target.value) })}
                                            className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer dark:bg-violet-700 accent-violet-600"
                                        />
                                        <div className="flex justify-between text-[10px] text-muted-foreground">
                                            <span>1 (hemat token)</span>
                                            <span>20 (lebih akurat)</span>
                                        </div>
                                        <p className="text-[10px] text-muted-foreground bg-amber-50 dark:bg-amber-950/30 p-2 rounded border border-amber-200 dark:border-amber-800">
                                            ⚠️ Lebih banyak pesan = lebih banyak token yang digunakan
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Knowledge Base */}
                        <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <BookOpen className="h-4 w-4 text-emerald-600" />
                                    Knowledge Base
                                    <Badge variant="secondary" className="text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                                        {settings.knowledgeBaseEnabled ? "On" : "Off"}
                                    </Badge>
                                </CardTitle>
                                <CardDescription>FAQ & dokumentasi untuk AI</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/80">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center">
                                            <BookOpen className="h-4 w-4 text-emerald-600" />
                                        </div>
                                        <div>
                                            <Label className="text-sm">Aktifkan</Label>
                                            <p className="text-[10px] text-muted-foreground">AI menggunakan FAQ</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.knowledgeBaseEnabled}
                                        onCheckedChange={(checked) => setSettings({ ...settings, knowledgeBaseEnabled: checked })}
                                    />
                                </div>

                                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50/50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-red-100 dark:bg-red-900/50 flex items-center justify-center">
                                            <AlertTriangle className="h-4 w-4 text-red-600" />
                                        </div>
                                        <div>
                                            <Label className="text-sm">Strict Mode</Label>
                                            <p className="text-[10px] text-muted-foreground">Hanya jawab dari FAQ</p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.strictMode}
                                        onCheckedChange={(checked) => setSettings({ ...settings, strictMode: checked })}
                                    />
                                </div>

                                {settings.strictMode && (
                                    <p className="text-[10px] text-muted-foreground bg-red-50 dark:bg-red-950/30 p-2 rounded border border-red-200 dark:border-red-800">
                                        ⚠️ Strict Mode aktif: AI tidak akan mengarang info. Jika tidak ada di FAQ, akan arahkan ke admin.
                                    </p>
                                )}

                                <Link href="/dashboard/chatbot/knowledge-base">
                                    <Button variant="outline" size="sm" className="w-full gap-2 text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-800 dark:hover:bg-emerald-950">
                                        <Settings className="h-3.5 w-3.5" />
                                        Kelola FAQ & Docs
                                        <ExternalLink className="h-3 w-3 ml-auto" />
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Advanced AI Settings */}
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Cpu className="h-4 w-4 text-blue-600" />
                                    Advanced Settings
                                    <Badge variant="secondary" className="text-[10px] bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                        Pro
                                    </Badge>
                                </CardTitle>
                                <CardDescription>Pengaturan lanjutan AI</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Database Access Toggle */}
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/80">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className="flex items-center gap-3 cursor-help">
                                                <div className="h-8 w-8 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                                                    <Target className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <div>
                                                    <Label className="text-sm">Database Access</Label>
                                                    <p className="text-[10px] text-muted-foreground">AI akses data layanan</p>
                                                </div>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[250px]">
                                            <p className="text-xs">Jika aktif, AI bisa query database untuk menampilkan harga layanan real-time. Jika mati, AI hanya mengarahkan ke halaman layanan.</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <Switch
                                        checked={settings.databaseAccessEnabled}
                                        onCheckedChange={(checked) => setSettings({ ...settings, databaseAccessEnabled: checked })}
                                    />
                                </div>

                                {/* Service Query Limit */}
                                <div className="space-y-2 p-3 rounded-lg bg-background/80">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className="flex items-center justify-between cursor-help">
                                                <Label className="text-sm">Service Query Limit</Label>
                                                <span className="text-xs font-medium">{settings.serviceQueryLimit} layanan</span>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[250px]">
                                            <p className="text-xs">Jumlah maksimal layanan yang ditampilkan saat user bertanya tentang harga. Semakin banyak = respons lebih panjang.</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <Slider
                                        value={[settings.serviceQueryLimit]}
                                        onValueChange={([value]) => setSettings({ ...settings, serviceQueryLimit: value })}
                                        min={1}
                                        max={20}
                                        step={1}
                                    />
                                </div>

                                {/* Order History Limit (WhatsApp) */}
                                <div className="space-y-2 p-3 rounded-lg bg-green-50/50 dark:bg-green-950/20 border border-green-200/50 dark:border-green-800/50">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className="flex items-center justify-between cursor-help">
                                                <div className="flex items-center gap-2">
                                                    <Smartphone className="h-3.5 w-3.5 text-green-600" />
                                                    <Label className="text-sm">Order History (WA)</Label>
                                                </div>
                                                <span className="text-xs font-medium">{settings.orderHistoryLimit} order</span>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[250px]">
                                            <p className="text-xs">Jumlah order terakhir yang ditampilkan ke WhatsApp AI untuk konteks percakapan.</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <Slider
                                        value={[settings.orderHistoryLimit]}
                                        onValueChange={([value]) => setSettings({ ...settings, orderHistoryLimit: value })}
                                        min={1}
                                        max={10}
                                        step={1}
                                    />
                                </div>

                                {/* Admin WhatsApp Number */}
                                <div className="space-y-2 p-3 rounded-lg bg-background/80">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Label className="text-sm cursor-help">Admin WhatsApp</Label>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[250px]">
                                            <p className="text-xs">Nomor WhatsApp admin untuk redirect komplain. Format: 628xxxxxxxxxx (tanpa + atau spasi).</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <Input
                                        value={settings.adminWhatsappNumber || ""}
                                        onChange={(e) => setSettings({ ...settings, adminWhatsappNumber: e.target.value || null })}
                                        placeholder="628123456789"
                                        className="font-mono text-sm"
                                    />
                                    <p className="text-[10px] text-muted-foreground">Untuk redirect komplain ke admin</p>
                                </div>

                                {/* Payment Reminder Intervals */}
                                <div className="space-y-2 p-3 rounded-lg bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/50 dark:border-orange-800/50">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className="flex items-center gap-2 cursor-help">
                                                <Clock className="h-4 w-4 text-orange-500" />
                                                <Label className="text-sm font-medium">Payment Reminder</Label>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[280px]">
                                            <p className="text-xs">Waktu (dalam menit) kapan reminder dikirim ke user yang belum bayar. Pisahkan dengan koma. Contoh: 15,60,360 = reminder setelah 15 menit, 1 jam, dan 6 jam.</p>
                                        </TooltipContent>
                                    </Tooltip>
                                    <Input
                                        value={settings.reminderIntervals}
                                        onChange={(e) => setSettings({ ...settings, reminderIntervals: e.target.value })}
                                        placeholder="15,60,360"
                                        className="font-mono text-sm"
                                    />
                                    <p className="text-[10px] text-muted-foreground">
                                        Interval: {(() => {
                                            const mins = settings.reminderIntervals.split(",").map(s => parseInt(s.trim())).filter(n => !isNaN(n));
                                            return mins.map(m => m >= 60 ? `${Math.floor(m / 60)}jam` : `${m}mnt`).join(", ") || "15mnt, 1jam, 6jam";
                                        })()}
                                    </p>
                                    {/* Check Reminder Button */}
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="w-full mt-2 text-orange-600 border-orange-200 hover:bg-orange-50"
                                                onClick={async () => {
                                                    try {
                                                        toast.loading("Mengecek orders belum bayar...");
                                                        const res = await fetch("/api/cron/payment-reminder", { method: "POST" });
                                                        const data = await res.json();
                                                        toast.dismiss();
                                                        if (data.success) {
                                                            toast.success(`✅ Sent: ${data.sent} | Skipped: ${data.skipped} | Failed: ${data.failed}`);
                                                        } else {
                                                            toast.error(data.error || "Gagal mengirim reminder");
                                                        }
                                                    } catch {
                                                        toast.dismiss();
                                                        toast.error("Gagal menghubungi server");
                                                    }
                                                }}
                                            >
                                                <Bell className="h-3 w-3 mr-1" />
                                                Cek & Kirim Reminder
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="left" className="max-w-[280px]">
                                            <p className="text-xs">⚠️ <strong>Development Only!</strong> Klik untuk trigger reminder ke semua order yang belum dibayar. Di production, gunakan cron-job.org atau Vercel Cron.</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </div>
                            </CardContent>
                        </Card>


                        {/* Tips */}
                        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200/50 dark:border-amber-800/50">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className="h-8 w-8 rounded-lg bg-amber-400 flex items-center justify-center shrink-0">
                                        <Lightbulb className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-sm">Tips Prompt Efektif</h4>
                                        <ul className="text-xs text-muted-foreground mt-2 space-y-1">
                                            <li>• Jelaskan peran dan tugas dengan spesifik</li>
                                            <li>• Tentukan batasan perilaku yang jelas</li>
                                            <li>• Berikan contoh respons ideal</li>
                                            <li>• Tentukan kapan harus eskalasi ke manusia</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </TooltipProvider >
    );
}
