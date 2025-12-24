"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Palette,
    MessageCircle,
    Save,
    Loader2,
    ArrowLeft,
    Bot,
    Sparkles,
    Eye,
    Send,
    X,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface WidgetSettings {
    widgetPrimaryColor: string;
    widgetPosition: string;
    widgetGreeting: string | null;
    widgetAvatarUrl: string | null;
    widgetAutoOpenDelay: number;
    widgetEnabled: boolean;
}

const colorPresets = [
    { name: "Violet", value: "#7c3aed" },
    { name: "Blue", value: "#2563eb" },
    { name: "Green", value: "#16a34a" },
    { name: "Red", value: "#dc2626" },
    { name: "Orange", value: "#ea580c" },
    { name: "Pink", value: "#db2777" },
    { name: "Cyan", value: "#0891b2" },
    { name: "Slate", value: "#475569" },
];

export default function WidgetCustomizationPage() {
    const [settings, setSettings] = useState<WidgetSettings>({
        widgetPrimaryColor: "#7c3aed",
        widgetPosition: "bottom-right",
        widgetGreeting: "Halo! 👋 Selamat datang di NextGen SMM Panel. Ada yang bisa saya bantu?",
        widgetAvatarUrl: null,
        widgetAutoOpenDelay: 0,
        widgetEnabled: true,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/chatbot/settings");
            if (res.ok) {
                const data = await res.json();
                setSettings({
                    widgetPrimaryColor: data.widgetPrimaryColor || "#7c3aed",
                    widgetPosition: data.widgetPosition || "bottom-right",
                    widgetGreeting: data.widgetGreeting,
                    widgetAvatarUrl: data.widgetAvatarUrl,
                    widgetAutoOpenDelay: data.widgetAutoOpenDelay || 0,
                    widgetEnabled: data.widgetEnabled ?? true,
                });
            }
        } catch (error) {
            console.error("Failed to fetch settings:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/chatbot/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings),
            });
            if (res.ok) {
                toast.success("Widget settings berhasil disimpan!");
            } else {
                toast.error("Gagal menyimpan settings");
            }
        } catch {
            toast.error("Gagal menyimpan settings");
        } finally {
            setSaving(false);
        }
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
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <Palette className="h-6 w-6 text-primary" />
                            Widget Customization
                        </h1>
                        <p className="text-muted-foreground">
                            Kustomisasi tampilan chat widget di website
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">Widget Aktif</span>
                        <Switch
                            checked={settings.widgetEnabled}
                            onCheckedChange={(checked) => setSettings({ ...settings, widgetEnabled: checked })}
                        />
                    </div>
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                        Simpan
                    </Button>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Settings */}
                <div className="space-y-6">
                    {/* Color Picker */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Palette className="h-4 w-4" />
                                Warna Utama
                            </CardTitle>
                            <CardDescription>Pilih warna tema untuk widget chat</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                                {colorPresets.map((color) => (
                                    <button
                                        key={color.value}
                                        onClick={() => setSettings({ ...settings, widgetPrimaryColor: color.value })}
                                        className={`w-10 h-10 rounded-lg border-2 transition-all ${settings.widgetPrimaryColor === color.value
                                                ? "border-foreground scale-110"
                                                : "border-transparent hover:scale-105"
                                            }`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                            <div className="flex gap-2 items-center">
                                <Label className="text-sm">Custom:</Label>
                                <Input
                                    type="color"
                                    value={settings.widgetPrimaryColor}
                                    onChange={(e) => setSettings({ ...settings, widgetPrimaryColor: e.target.value })}
                                    className="w-16 h-10 p-1 cursor-pointer"
                                />
                                <Input
                                    value={settings.widgetPrimaryColor}
                                    onChange={(e) => setSettings({ ...settings, widgetPrimaryColor: e.target.value })}
                                    className="w-28 font-mono text-sm"
                                    placeholder="#7c3aed"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Position */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Posisi Widget</CardTitle>
                            <CardDescription>Pilih posisi widget di layar</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    variant={settings.widgetPosition === "bottom-right" ? "default" : "outline"}
                                    className="h-20 flex-col"
                                    onClick={() => setSettings({ ...settings, widgetPosition: "bottom-right" })}
                                >
                                    <div className="w-12 h-8 border-2 rounded relative mb-1">
                                        <div className="w-3 h-3 bg-current rounded-full absolute bottom-1 right-1" />
                                    </div>
                                    <span className="text-xs">Kanan Bawah</span>
                                </Button>
                                <Button
                                    variant={settings.widgetPosition === "bottom-left" ? "default" : "outline"}
                                    className="h-20 flex-col"
                                    onClick={() => setSettings({ ...settings, widgetPosition: "bottom-left" })}
                                >
                                    <div className="w-12 h-8 border-2 rounded relative mb-1">
                                        <div className="w-3 h-3 bg-current rounded-full absolute bottom-1 left-1" />
                                    </div>
                                    <span className="text-xs">Kiri Bawah</span>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Greeting */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <MessageCircle className="h-4 w-4" />
                                Greeting Message
                            </CardTitle>
                            <CardDescription>Pesan sambutan saat visitor membuka widget</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                value={settings.widgetGreeting || ""}
                                onChange={(e) => setSettings({ ...settings, widgetGreeting: e.target.value })}
                                placeholder="Halo! 👋 Ada yang bisa saya bantu?"
                                className="min-h-[100px]"
                            />
                            <p className="text-xs text-muted-foreground mt-2">
                                Tips: Gunakan emoji untuk kesan lebih ramah 😊
                            </p>
                        </CardContent>
                    </Card>

                    {/* Auto Open */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">Auto Open</CardTitle>
                            <CardDescription>Buka widget otomatis setelah beberapa detik</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select
                                value={settings.widgetAutoOpenDelay.toString()}
                                onValueChange={(v) => setSettings({ ...settings, widgetAutoOpenDelay: parseInt(v) })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">Tidak auto-open</SelectItem>
                                    <SelectItem value="3">3 detik</SelectItem>
                                    <SelectItem value="5">5 detik</SelectItem>
                                    <SelectItem value="10">10 detik</SelectItem>
                                    <SelectItem value="30">30 detik</SelectItem>
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>
                </div>

                {/* Preview */}
                <div className="lg:sticky lg:top-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <Eye className="h-4 w-4" />
                                Preview
                            </CardTitle>
                            <CardDescription>Tampilan widget di website Anda</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 min-h-[500px] relative">
                                {/* Mock Browser */}
                                <div className="bg-white dark:bg-gray-950 rounded-lg shadow-lg h-full">
                                    {/* Browser Bar */}
                                    <div className="h-8 bg-muted rounded-t-lg flex items-center gap-2 px-3">
                                        <div className="flex gap-1.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                                            <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                                        </div>
                                        <div className="flex-1 bg-background rounded h-4 mx-4" />
                                    </div>

                                    {/* Content Area */}
                                    <div className="p-4 h-[400px] relative">
                                        <div className="space-y-2 text-muted-foreground">
                                            <div className="h-3 bg-muted rounded w-3/4" />
                                            <div className="h-3 bg-muted rounded w-1/2" />
                                            <div className="h-3 bg-muted rounded w-2/3" />
                                        </div>

                                        {/* Widget Preview */}
                                        <div
                                            className={`absolute ${settings.widgetPosition === "bottom-right" ? "right-4" : "left-4"} bottom-4`}
                                        >
                                            {/* Chat Window */}
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="w-[280px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border mb-2 overflow-hidden"
                                            >
                                                {/* Header */}
                                                <div
                                                    className="p-3 text-white"
                                                    style={{ background: `linear-gradient(135deg, ${settings.widgetPrimaryColor}, ${adjustColor(settings.widgetPrimaryColor, -20)})` }}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                                                                <Bot className="h-4 w-4" />
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-sm">NextGen AI</p>
                                                                <p className="text-[10px] opacity-80">Online</p>
                                                            </div>
                                                        </div>
                                                        <X className="h-4 w-4 opacity-70" />
                                                    </div>
                                                </div>

                                                {/* Messages */}
                                                <div className="p-3 h-[120px]">
                                                    <div className="flex items-end gap-2">
                                                        <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: settings.widgetPrimaryColor }}>
                                                            <Sparkles className="h-2.5 w-2.5 text-white" />
                                                        </div>
                                                        <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-3 py-2 max-w-[85%]">
                                                            <p className="text-xs">{settings.widgetGreeting || "Halo! Ada yang bisa saya bantu?"}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Input */}
                                                <div className="p-2 border-t bg-gray-50 dark:bg-gray-900">
                                                    <div className="flex gap-2">
                                                        <div className="flex-1 bg-white dark:bg-gray-800 rounded-xl h-8 border" />
                                                        <div
                                                            className="w-8 h-8 rounded-xl flex items-center justify-center"
                                                            style={{ backgroundColor: settings.widgetPrimaryColor }}
                                                        >
                                                            <Send className="h-3.5 w-3.5 text-white" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>

                                            {/* Floating Button */}
                                            <div
                                                className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center ${settings.widgetPosition === "bottom-right" ? "ml-auto" : ""}`}
                                                style={{ backgroundColor: settings.widgetPrimaryColor }}
                                            >
                                                <MessageCircle className="h-5 w-5 text-white" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

// Helper to darken/lighten color
function adjustColor(hex: string, amount: number): string {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
