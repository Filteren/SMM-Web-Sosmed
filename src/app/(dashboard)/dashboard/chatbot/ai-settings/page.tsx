"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Bot,
    Plus,
    Trash2,
    Edit3,
    Save,
    Check,
    X,
    Eye,
    EyeOff,
    Loader2,
    Sparkles,
    Cpu,
    Key,
    Settings,
    Zap,
    Star,
    AlertCircle,
    CheckCircle2,
    ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface AIModel {
    id: string;
    providerId: string;
    modelId: string;
    displayName: string;
    description?: string;
    isDefault: boolean;
    isActive: boolean;
    maxTokens?: number;
}

interface AIProvider {
    id: string;
    name: string;
    displayName: string;
    apiKey?: string;
    isActive: boolean;
    isConfigured: boolean;
    models: AIModel[];
}

const providerIcons: Record<string, React.ReactNode> = {
    gemini: <Sparkles className="h-5 w-5 text-blue-500" />,
    openai: <Cpu className="h-5 w-5 text-green-500" />,
    anthropic: <Bot className="h-5 w-5 text-purple-500" />,
};

const providerColors: Record<string, string> = {
    gemini: "from-blue-500 to-cyan-500",
    openai: "from-green-500 to-emerald-500",
    anthropic: "from-purple-500 to-pink-500",
};

export default function AISettingsPage() {
    const [providers, setProviders] = useState<AIProvider[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState<AIProvider | null>(null);
    const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({});
    const [isAddModelOpen, setIsAddModelOpen] = useState(false);
    const [editingModel, setEditingModel] = useState<AIModel | null>(null);
    const [newModel, setNewModel] = useState({
        modelId: "",
        displayName: "",
        description: "",
        maxTokens: 8192,
    });

    useEffect(() => {
        fetchProviders();
    }, []);

    const fetchProviders = async () => {
        try {
            const res = await fetch("/api/chatbot/ai-providers");
            if (res.ok) {
                const data = await res.json();
                setProviders(data);
                if (data.length > 0 && !selectedProvider) {
                    setSelectedProvider(data[0]);
                }
            }
        } catch (error) {
            console.error("Failed to fetch providers:", error);
            toast.error("Gagal memuat daftar AI provider");
        } finally {
            setLoading(false);
        }
    };

    const updateProvider = async (providerId: string, data: Partial<AIProvider>) => {
        setSaving(true);
        try {
            const res = await fetch("/api/chatbot/ai-providers", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: providerId, ...data }),
            });
            if (res.ok) {
                toast.success("Provider berhasil diupdate");
                fetchProviders();
            } else {
                toast.error("Gagal mengupdate provider");
            }
        } catch {
            toast.error("Gagal mengupdate provider");
        } finally {
            setSaving(false);
        }
    };

    const addModel = async () => {
        if (!selectedProvider || !newModel.modelId || !newModel.displayName) {
            toast.error("Model ID dan Display Name wajib diisi");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch("/api/chatbot/ai-models", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    providerId: selectedProvider.id,
                    ...newModel,
                }),
            });
            if (res.ok) {
                toast.success("Model berhasil ditambahkan");
                setIsAddModelOpen(false);
                setNewModel({ modelId: "", displayName: "", description: "", maxTokens: 8192 });
                fetchProviders();
            } else {
                toast.error("Gagal menambahkan model");
            }
        } catch {
            toast.error("Gagal menambahkan model");
        } finally {
            setSaving(false);
        }
    };

    const updateModel = async (modelId: string, data: Partial<AIModel>) => {
        setSaving(true);
        try {
            const res = await fetch("/api/chatbot/ai-models", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: modelId, ...data }),
            });
            if (res.ok) {
                toast.success("Model berhasil diupdate");
                fetchProviders();
            } else {
                toast.error("Gagal mengupdate model");
            }
        } catch {
            toast.error("Gagal mengupdate model");
        } finally {
            setSaving(false);
        }
    };

    const deleteModel = async (modelId: string) => {
        if (!confirm("Yakin ingin menghapus model ini?")) return;

        setSaving(true);
        try {
            const res = await fetch(`/api/chatbot/ai-models?id=${modelId}`, {
                method: "DELETE",
            });
            if (res.ok) {
                toast.success("Model berhasil dihapus");
                fetchProviders();
            } else {
                toast.error("Gagal menghapus model");
            }
        } catch {
            toast.error("Gagal menghapus model");
        } finally {
            setSaving(false);
        }
    };

    const setDefaultModel = async (modelId: string) => {
        await updateModel(modelId, { isDefault: true });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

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
                        <h1 className="text-2xl font-bold">AI Provider Settings</h1>
                        <p className="text-muted-foreground">
                            Kelola provider dan model AI untuk chatbot
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Provider List */}
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Providers</h2>
                    <div className="space-y-3">
                        {providers.map((provider) => (
                            <motion.div
                                key={provider.id}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Card
                                    className={`cursor-pointer transition-all ${selectedProvider?.id === provider.id
                                            ? "ring-2 ring-primary"
                                            : "hover:shadow-md"
                                        }`}
                                    onClick={() => setSelectedProvider(provider)}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${providerColors[provider.name] || "from-gray-500 to-gray-600"} flex items-center justify-center text-white`}>
                                                    {providerIcons[provider.name] || <Bot className="h-5 w-5" />}
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold">{provider.displayName}</h3>
                                                    <p className="text-xs text-muted-foreground">
                                                        {provider.models.length} model
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                {provider.isConfigured ? (
                                                    <Badge variant="default" className="bg-green-500 text-xs">
                                                        <CheckCircle2 className="h-3 w-3 mr-1" />
                                                        Configured
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary" className="text-xs">
                                                        <AlertCircle className="h-3 w-3 mr-1" />
                                                        Not Configured
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Provider Detail */}
                {selectedProvider && (
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${providerColors[selectedProvider.name] || "from-gray-500 to-gray-600"} flex items-center justify-center text-white`}>
                                            {providerIcons[selectedProvider.name] || <Bot className="h-6 w-6" />}
                                        </div>
                                        <div>
                                            <CardTitle>{selectedProvider.displayName}</CardTitle>
                                            <CardDescription>
                                                {selectedProvider.name === "gemini" && "Google AI - Fast and powerful"}
                                                {selectedProvider.name === "openai" && "OpenAI - Industry standard"}
                                                {selectedProvider.name === "anthropic" && "Anthropic - Safe and reliable"}
                                            </CardDescription>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={selectedProvider.isActive}
                                        onCheckedChange={(checked) =>
                                            updateProvider(selectedProvider.id, { isActive: checked })
                                        }
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* API Key */}
                                <div className="space-y-2">
                                    <Label className="flex items-center gap-2">
                                        <Key className="h-4 w-4" />
                                        API Key
                                    </Label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <Input
                                                type={showApiKey[selectedProvider.id] ? "text" : "password"}
                                                placeholder={selectedProvider.isConfigured ? "••••••••••••••••" : "Masukkan API key..."}
                                                defaultValue={selectedProvider.apiKey || ""}
                                                onChange={(e) => {
                                                    // Store locally, don't save yet
                                                }}
                                                onBlur={(e) => {
                                                    if (e.target.value && e.target.value !== selectedProvider.apiKey) {
                                                        updateProvider(selectedProvider.id, { apiKey: e.target.value });
                                                    }
                                                }}
                                            />
                                            <button
                                                type="button"
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                onClick={() => setShowApiKey((prev) => ({ ...prev, [selectedProvider.id]: !prev[selectedProvider.id] }))}
                                            >
                                                {showApiKey[selectedProvider.id] ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {selectedProvider.name === "gemini" && "Dapatkan API key di aistudio.google.com"}
                                        {selectedProvider.name === "openai" && "Dapatkan API key di platform.openai.com"}
                                        {selectedProvider.name === "anthropic" && "Dapatkan API key di console.anthropic.com"}
                                    </p>
                                </div>

                                {/* Models */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="flex items-center gap-2">
                                            <Cpu className="h-4 w-4" />
                                            Model AI
                                        </Label>
                                        <Dialog open={isAddModelOpen} onOpenChange={setIsAddModelOpen}>
                                            <DialogTrigger asChild>
                                                <Button variant="outline" size="sm">
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Tambah Model
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Tambah Model Baru</DialogTitle>
                                                    <DialogDescription>
                                                        Tambahkan model AI baru untuk {selectedProvider.displayName}
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="space-y-4 py-4">
                                                    <div className="space-y-2">
                                                        <Label>Model ID *</Label>
                                                        <Input
                                                            placeholder="contoh: gemini-3.0-pro"
                                                            value={newModel.modelId}
                                                            onChange={(e) => setNewModel((prev) => ({ ...prev, modelId: e.target.value }))}
                                                        />
                                                        <p className="text-xs text-muted-foreground">
                                                            ID model yang digunakan API
                                                        </p>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Display Name *</Label>
                                                        <Input
                                                            placeholder="contoh: Gemini 3.0 Pro"
                                                            value={newModel.displayName}
                                                            onChange={(e) => setNewModel((prev) => ({ ...prev, displayName: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Deskripsi</Label>
                                                        <Input
                                                            placeholder="contoh: Next-gen AI model"
                                                            value={newModel.description}
                                                            onChange={(e) => setNewModel((prev) => ({ ...prev, description: e.target.value }))}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Max Tokens</Label>
                                                        <Input
                                                            type="number"
                                                            value={newModel.maxTokens}
                                                            onChange={(e) => setNewModel((prev) => ({ ...prev, maxTokens: parseInt(e.target.value) || 8192 }))}
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button variant="outline" onClick={() => setIsAddModelOpen(false)}>
                                                        Batal
                                                    </Button>
                                                    <Button onClick={addModel} disabled={saving}>
                                                        {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                                                        Simpan
                                                    </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </div>

                                    <div className="space-y-2">
                                        <AnimatePresence>
                                            {selectedProvider.models.map((model) => (
                                                <motion.div
                                                    key={model.id}
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg ${model.isActive ? "bg-primary/10" : "bg-muted"} flex items-center justify-center`}>
                                                            <Zap className={`h-4 w-4 ${model.isActive ? "text-primary" : "text-muted-foreground"}`} />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-medium">{model.displayName}</span>
                                                                {model.isDefault && (
                                                                    <Badge variant="secondary" className="text-xs">
                                                                        <Star className="h-3 w-3 mr-1 fill-current" />
                                                                        Default
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <p className="text-xs text-muted-foreground">{model.modelId}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Switch
                                                            checked={model.isActive}
                                                            onCheckedChange={(checked) => updateModel(model.id, { isActive: checked })}
                                                        />
                                                        {!model.isDefault && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => setDefaultModel(model.id)}
                                                                title="Set as default"
                                                            >
                                                                <Star className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => deleteModel(model.id)}
                                                            className="text-destructive hover:text-destructive"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>

                                        {selectedProvider.models.length === 0 && (
                                            <div className="text-center py-8 text-muted-foreground">
                                                <Cpu className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                                <p>Belum ada model</p>
                                                <p className="text-xs">Klik "Tambah Model" untuk menambahkan</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Info */}
                        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                        <Settings className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold">Tips</h4>
                                        <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                                            <li>• Model default akan digunakan untuk semua chat baru</li>
                                            <li>• Anda bisa menambahkan model baru kapan saja</li>
                                            <li>• Provider tanpa API key akan ditampilkan sebagai "Not Configured"</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
}
