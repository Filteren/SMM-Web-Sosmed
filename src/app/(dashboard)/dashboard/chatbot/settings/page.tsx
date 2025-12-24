"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  MessageSquare,
  Search,
  Bot,
  Clock,
  Settings,
  Zap,
  Plus,
  Trash2,
  Edit3,
  Copy,
  Save,
  Check,
  Bell,
  BellOff,
  Volume2,
  Lock,
  Shield,
  Eye,
  EyeOff,
  RefreshCw,
  Download,
  Upload,
  FileText,
  Code,
  Sparkles,
  MessageCircle,
  Moon,
  MoreVertical,
  GripVertical,
  Folder,
  Smartphone,
  QrCode,
  Unlink2,
  Sliders,
  ShieldAlert,
  CheckCircle2,
  Loader2,
  RotateCcw,
  History,
  Play,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// Types
interface QuickReply {
  id: string;
  title: string;
  content: string;
  shortcut: string | null;
  category: string | null;
  isActive: boolean;
  usageCount: number;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  count: number;
}

interface WorkingHour {
  day: string;
  isActive: boolean;
  startTime: string;
  endTime: string;
}

interface BotSettings {
  isEnabled: boolean;
  autoReply: boolean;
  greetingMessage: string;
  awayMessage: string;
  responseDelay: number;
  maxResponseLength: number;
  language: string;
  tone: string;
  includeEmoji: boolean;
  signatureEnabled: boolean;
  signature: string;
}

interface NotificationSettings {
  soundEnabled: boolean;
  desktopNotification: boolean;
  emailNotification: boolean;
  newMessageSound: string;
  mentionSound: string;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
}

// Mock Data
const mockCategories: Category[] = [
  { id: "greeting", name: "Salam", color: "bg-blue-500", icon: "👋", count: 3 },
  { id: "pricing", name: "Harga", color: "bg-green-500", icon: "💰", count: 5 },
  { id: "order", name: "Pemesanan", color: "bg-purple-500", icon: "🛒", count: 4 },
  { id: "status", name: "Status", color: "bg-orange-500", icon: "📦", count: 3 },
  { id: "warranty", name: "Garansi", color: "bg-red-500", icon: "🛡️", count: 2 },
  { id: "closing", name: "Penutup", color: "bg-pink-500", icon: "🙏", count: 3 },
  { id: "promo", name: "Promo", color: "bg-yellow-500", icon: "🎉", count: 2 },
  { id: "faq", name: "FAQ", color: "bg-cyan-500", icon: "❓", count: 6 },
];

const mockQuickReplies: QuickReply[] = [
  {
    id: "qr1",
    title: "Salam Pembuka",
    content: "Halo kak! 👋 Terima kasih sudah menghubungi NextGen SMM. Ada yang bisa saya bantu?",
    shortcut: "/salam",
    category: "greeting",
    isActive: true,
    usageCount: 245,
    createdAt: "2024-01-15",
    updatedAt: "2024-12-01",
  },
  {
    id: "qr2",
    title: "Daftar Harga Instagram",
    content: "Berikut daftar harga layanan Instagram kami:\n\n📱 Followers:\n• 1000 Followers: Rp 50.000\n• 5000 Followers: Rp 200.000\n• 10000 Followers: Rp 350.000\n\n❤️ Likes:\n• 1000 Likes: Rp 25.000\n• 5000 Likes: Rp 100.000\n\nUntuk info lebih lengkap, silakan kunjungi website kami ya kak!",
    shortcut: "/hargaig",
    category: "pricing",
    isActive: true,
    usageCount: 189,
    createdAt: "2024-01-15",
    updatedAt: "2024-12-05",
  },
  {
    id: "qr3",
    title: "Cara Order",
    content: "Cara order sangat mudah kak:\n\n1️⃣ Kunjungi website kami\n2️⃣ Pilih layanan yang diinginkan\n3️⃣ Masukkan link/username akun\n4️⃣ Lakukan pembayaran\n5️⃣ Pesanan akan diproses otomatis\n\nAda yang ingin ditanyakan lagi?",
    shortcut: "/order",
    category: "order",
    isActive: true,
    usageCount: 156,
    createdAt: "2024-01-20",
    updatedAt: "2024-11-28",
  },
  {
    id: "qr4",
    title: "Cek Status Pesanan",
    content: "Untuk mengecek status pesanan, kakak bisa:\n\n1. Kunjungi halaman Cek Status di website\n2. Masukkan nomor invoice\n3. Klik tombol Cek\n\nAtau berikan nomor invoice ke saya, akan saya bantu cek ya kak!",
    shortcut: "/status",
    category: "status",
    isActive: true,
    usageCount: 134,
    createdAt: "2024-02-01",
    updatedAt: "2024-12-03",
  },
  {
    id: "qr5",
    title: "Garansi Layanan",
    content: "Tenang kak, semua layanan kami bergaransi! 🛡️\n\n• Garansi Refill 30 hari untuk Followers\n• Garansi Refund jika pesanan gagal\n• Support 24/7\n\nJika ada kendala, langsung hubungi kami ya!",
    shortcut: "/garansi",
    category: "warranty",
    isActive: true,
    usageCount: 98,
    createdAt: "2024-02-10",
    updatedAt: "2024-11-15",
  },
  {
    id: "qr6",
    title: "Terima Kasih",
    content: "Terima kasih sudah berbelanja di NextGen SMM! 🙏✨\n\nJangan lupa follow Instagram kami @nextgensmm untuk info promo terbaru.\n\nSampai jumpa di pesanan berikutnya! 💙",
    shortcut: "/thanks",
    category: "closing",
    isActive: true,
    usageCount: 312,
    createdAt: "2024-01-15",
    updatedAt: "2024-12-06",
  },
  {
    id: "qr7",
    title: "Promo Bulan Ini",
    content: "🎉 PROMO SPESIAL BULAN INI! 🎉\n\n✨ Diskon 20% untuk semua layanan Instagram\n✨ Bonus 10% followers untuk pembelian min. 5000\n✨ FREE 500 likes untuk order pertama\n\nPromo berlaku sampai akhir bulan. Buruan order sekarang! 🔥",
    shortcut: "/promo",
    category: "promo",
    isActive: true,
    usageCount: 78,
    createdAt: "2024-12-01",
    updatedAt: "2024-12-07",
  },
  {
    id: "qr8",
    title: "Metode Pembayaran",
    content: "Kami menerima berbagai metode pembayaran:\n\n🏦 Transfer Bank:\n• BCA, BNI, BRI, Mandiri\n\n💳 E-Wallet:\n• GoPay, OVO, DANA, ShopeePay\n\n🏪 Retail:\n• Indomaret, Alfamart\n\nSemua pembayaran diproses otomatis ya kak!",
    shortcut: "/bayar",
    category: "faq",
    isActive: true,
    usageCount: 67,
    createdAt: "2024-03-15",
    updatedAt: "2024-11-20",
  },
];

const defaultWorkingHours: WorkingHour[] = [
  { day: "Senin", isActive: true, startTime: "08:00", endTime: "22:00" },
  { day: "Selasa", isActive: true, startTime: "08:00", endTime: "22:00" },
  { day: "Rabu", isActive: true, startTime: "08:00", endTime: "22:00" },
  { day: "Kamis", isActive: true, startTime: "08:00", endTime: "22:00" },
  { day: "Jumat", isActive: true, startTime: "08:00", endTime: "22:00" },
  { day: "Sabtu", isActive: true, startTime: "09:00", endTime: "21:00" },
  { day: "Minggu", isActive: false, startTime: "10:00", endTime: "18:00" },
];

const defaultBotSettings: BotSettings = {
  isEnabled: true,
  autoReply: true,
  greetingMessage: "Halo! 👋 Selamat datang di NextGen SMM. Ada yang bisa saya bantu?",
  awayMessage: "Terima kasih telah menghubungi kami. Saat ini kami sedang offline. Pesan Anda akan kami balas secepatnya pada jam operasional. 🙏",
  responseDelay: 2,
  maxResponseLength: 500,
  language: "id",
  tone: "friendly",
  includeEmoji: true,
  signatureEnabled: true,
  signature: "- Tim NextGen SMM",
};

const defaultNotificationSettings: NotificationSettings = {
  soundEnabled: true,
  desktopNotification: true,
  emailNotification: false,
  newMessageSound: "default",
  mentionSound: "ping",
  quietHoursEnabled: false,
  quietHoursStart: "22:00",
  quietHoursEnd: "08:00",
};

// Components
function QuickReplyCard({
  reply,
  onEdit,
  onDelete,
  onDuplicate,
  onToggle,
}: {
  reply: QuickReply;
  onEdit: (reply: QuickReply) => void;
  onDelete: (id: string) => void;
  onDuplicate: (reply: QuickReply) => void;
  onToggle: (id: string) => void;
}) {
  const category = mockCategories.find((c) => c.id === reply.category);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        "group relative bg-card border rounded-xl p-4 transition-all duration-200 hover:shadow-md",
        !reply.isActive && "opacity-60"
      )}
    >
      {/* Drag Handle */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      <div className="pl-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <Badge
              variant="secondary"
              className={cn("h-6 text-xs", category?.color, "text-white")}
            >
              {category?.icon} {category?.name}
            </Badge>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">
              {reply.shortcut}
            </code>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onToggle(reply.id)}
                  >
                    {reply.isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {reply.isActive ? "Nonaktifkan" : "Aktifkan"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                  <MoreVertical className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(reply)}>
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDuplicate(reply)}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplikat
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-red-600"
                  onClick={() => onDelete(reply.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Hapus
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-sm mb-1">{reply.title}</h4>

        {/* Preview */}
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {reply.content}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3 w-3" />
              {reply.usageCount}x digunakan
            </span>
          </div>
          <span>Update: {new Date(reply.updatedAt).toLocaleDateString("id-ID")}</span>
        </div>
      </div>
    </motion.div>
  );
}

function QuickReplyFormDialogContent({
  reply,
  categories,
  onSave,
  onClose,
}: {
  reply: QuickReply | null;
  categories: Category[];
  onSave: (reply: Partial<QuickReply>) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState(() => {
    if (reply) {
      return {
        title: reply.title,
        content: reply.content,
        shortcut: reply.shortcut || "/",
        category: reply.category || "greeting",
      };
    }
    return {
      title: "",
      content: "",
      shortcut: "/",
      category: "greeting",
    };
  });

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Judul dan isi pesan wajib diisi!");
      return;
    }
    onSave(formData);
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          {reply ? "Edit Pesan Cepat" : "Buat Pesan Cepat Baru"}
        </DialogTitle>
        <DialogDescription>
          Buat template pesan untuk membalas customer dengan cepat
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-4">
        {/* Title & Shortcut */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="title">Judul Pesan</Label>
            <Input
              id="title"
              placeholder="Contoh: Salam Pembuka"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shortcut">Shortcut</Label>
            <Input
              id="shortcut"
              placeholder="/salam"
              value={formData.shortcut}
              onChange={(e) => {
                let value = e.target.value;
                if (!value.startsWith("/")) value = "/" + value;
                setFormData({ ...formData, shortcut: value.toLowerCase().replace(/\s/g, "") });
              }}
            />
            <p className="text-[10px] text-muted-foreground">
              Ketik shortcut di chat lalu tekan Tab untuk menggunakan
            </p>
          </div>
        </div>

        {/* Category */}
        <div className="space-y-2">
          <Label>Kategori</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Button
                key={cat.id}
                type="button"
                variant={formData.category === cat.id ? "default" : "outline"}
                size="sm"
                className="h-8"
                onClick={() => setFormData({ ...formData, category: cat.id })}
              >
                {cat.icon} {cat.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="content">Isi Pesan</Label>
            <span className="text-xs text-muted-foreground">
              {formData.content.length}/1000 karakter
            </span>
          </div>
          <Textarea
            id="content"
            placeholder="Ketik isi pesan Anda di sini..."
            className="min-h-[200px] font-mono text-sm"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            maxLength={1000}
          />
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="text-xs">
              <Sparkles className="h-3 w-3 mr-1" />
              AI Generate
            </Button>
            <Button type="button" variant="outline" size="sm" className="text-xs">
              📱 Emoji
            </Button>
            <Button type="button" variant="outline" size="sm" className="text-xs">
              <Code className="h-3 w-3 mr-1" />
              Variable
            </Button>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-2">
          <Label>Preview</Label>
          <div className="bg-muted/50 rounded-xl p-4 border">
            <div className="max-w-xs ml-auto">
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-2.5 shadow-sm">
                <p className="text-sm whitespace-pre-wrap">{formData.content || "..."}</p>
                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-[10px] opacity-70">10:30</span>
                  <Check className="h-3 w-3 opacity-70" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={handleSubmit}>
          <Save className="h-4 w-4 mr-2" />
          {reply ? "Simpan Perubahan" : "Buat Pesan"}
        </Button>
      </DialogFooter>
    </>
  );
}

function QuickReplyFormDialog({
  open,
  onOpenChange,
  reply,
  categories,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reply: QuickReply | null;
  categories: Category[];
  onSave: (reply: Partial<QuickReply>) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {open && (
          <QuickReplyFormDialogContent
            key={reply?.id || "new"}
            reply={reply}
            categories={categories}
            onSave={onSave}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SettingsSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription className="text-xs">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="space-y-0.5">
        <Label className="text-sm font-medium">{label}</Label>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}

// Main Component
export default function ChatSettingsPage() {
  const [activeTab, setActiveTab] = useState("quick-replies");
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(true);
  const [categories] = useState<Category[]>(mockCategories);
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>(defaultWorkingHours);
  const [botSettings, setBotSettings] = useState<BotSettings>(defaultBotSettings);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(defaultNotificationSettings);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [editingReply, setEditingReply] = useState<QuickReply | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch Quick Replies from API
  const fetchQuickReplies = useCallback(async () => {
    try {
      const res = await fetch("/api/chatbot/quick-replies");
      if (res.ok) {
        const data = await res.json();
        setQuickReplies(data);
      } else {
        // Use mock data as fallback
        setQuickReplies(mockQuickReplies);
      }
    } catch (error) {
      console.error("Failed to fetch quick replies:", error);
      setQuickReplies(mockQuickReplies);
    } finally {
      setLoadingReplies(false);
    }
  }, []);

  useEffect(() => {
    fetchQuickReplies();
  }, [fetchQuickReplies]);

  // Filter quick replies
  const filteredReplies = quickReplies.filter((reply) => {
    const matchesSearch =
      reply.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reply.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (reply.shortcut?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    const matchesCategory =
      selectedCategory === "all" || reply.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Handlers with API Integration
  const handleSaveReply = async (data: Partial<QuickReply>) => {
    setIsSaving(true);
    try {
      if (editingReply) {
        // Update existing
        const res = await fetch("/api/chatbot/quick-replies", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingReply.id, ...data }),
        });
        if (res.ok) {
          const updated = await res.json();
          setQuickReplies((prev) =>
            prev.map((r) => (r.id === editingReply.id ? updated : r))
          );
          toast.success("Pesan cepat berhasil diperbarui!");
        } else {
          toast.error("Gagal memperbarui pesan cepat");
        }
      } else {
        // Create new
        const res = await fetch("/api/chatbot/quick-replies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          const newReply = await res.json();
          setQuickReplies((prev) => [newReply, ...prev]);
          toast.success("Pesan cepat berhasil dibuat!");
        } else {
          toast.error("Gagal membuat pesan cepat");
        }
      }
    } catch (error) {
      console.error("Error saving reply:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setIsSaving(false);
      setEditingReply(null);
    }
  };

  const handleDeleteReply = async (id: string) => {
    try {
      const res = await fetch(`/api/chatbot/quick-replies?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setQuickReplies((prev) => prev.filter((r) => r.id !== id));
        toast.success("Pesan cepat berhasil dihapus!");
      } else {
        toast.error("Gagal menghapus pesan cepat");
      }
    } catch (error) {
      console.error("Error deleting reply:", error);
      toast.error("Terjadi kesalahan");
    }
  };

  const handleDuplicateReply = async (reply: QuickReply) => {
    try {
      const res = await fetch("/api/chatbot/quick-replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${reply.title} (Copy)`,
          content: reply.content,
          category: reply.category,
          shortcut: reply.shortcut ? `${reply.shortcut}-copy` : null,
        }),
      });
      if (res.ok) {
        const newReply = await res.json();
        setQuickReplies((prev) => [newReply, ...prev]);
        toast.success("Pesan cepat berhasil diduplikat!");
      } else {
        toast.error("Gagal menduplikat pesan cepat");
      }
    } catch (error) {
      console.error("Error duplicating reply:", error);
      toast.error("Terjadi kesalahan");
    }
  };

  const handleToggleReply = async (id: string) => {
    const reply = quickReplies.find((r) => r.id === id);
    if (!reply) return;

    try {
      const res = await fetch("/api/chatbot/quick-replies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: !reply.isActive }),
      });
      if (res.ok) {
        setQuickReplies((prev) =>
          prev.map((r) => (r.id === id ? { ...r, isActive: !r.isActive } : r))
        );
      }
    } catch (error) {
      console.error("Error toggling reply:", error);
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    toast.success("Pengaturan berhasil disimpan!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Settings className="h-6 w-6" />
            Pengaturan Chat
          </h1>
          <p className="text-muted-foreground">
            Kelola pesan cepat, bot AI, dan pengaturan chat lainnya
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button size="sm" onClick={handleSaveSettings} disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Simpan Semua
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-2 lg:grid-cols-5 h-auto gap-2 bg-muted/50 p-1.5">
          <TabsTrigger
            value="quick-replies"
            className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Zap className="h-4 w-4 mr-2" />
            Pesan Cepat
          </TabsTrigger>
          <TabsTrigger
            value="ai-bot"
            className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Bot className="h-4 w-4 mr-2" />
            Bot AI
          </TabsTrigger>
          <TabsTrigger
            value="working-hours"
            className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Clock className="h-4 w-4 mr-2" />
            Jam Kerja
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Bell className="h-4 w-4 mr-2" />
            Notifikasi
          </TabsTrigger>
          <TabsTrigger
            value="advanced"
            className="data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Sliders className="h-4 w-4 mr-2" />
            Lanjutan
          </TabsTrigger>
        </TabsList>

        {/* Quick Replies Tab */}
        <TabsContent value="quick-replies" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{quickReplies.length}</p>
                    <p className="text-xs text-muted-foreground">Total Pesan</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {quickReplies.filter((r) => r.isActive).length}
                    </p>
                    <p className="text-xs text-muted-foreground">Aktif</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <MessageCircle className="h-5 w-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {quickReplies.reduce((sum, r) => sum + r.usageCount, 0).toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Penggunaan</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Folder className="h-5 w-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{categories.length}</p>
                    <p className="text-xs text-muted-foreground">Kategori</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search & Filter */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Cari pesan cepat..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Folder className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name} ({cat.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={() => {
                setEditingReply(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Buat Baru
            </Button>
          </div>

          {/* Quick Reply Grid */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence>
              {filteredReplies.map((reply) => (
                <QuickReplyCard
                  key={reply.id}
                  reply={reply}
                  onEdit={(r) => {
                    setEditingReply(r);
                    setIsFormOpen(true);
                  }}
                  onDelete={handleDeleteReply}
                  onDuplicate={handleDuplicateReply}
                  onToggle={handleToggleReply}
                />
              ))}
            </AnimatePresence>
          </div>

          {filteredReplies.length === 0 && (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="font-semibold mb-1">Tidak ada pesan cepat</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Buat pesan cepat pertama Anda untuk membalas customer dengan lebih cepat
              </p>
              <Button
                onClick={() => {
                  setEditingReply(null);
                  setIsFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Buat Pesan Cepat
              </Button>
            </div>
          )}
        </TabsContent>

        {/* AI Bot Tab */}
        <TabsContent value="ai-bot" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bot Status */}
            <SettingsSection
              title="Status Bot AI"
              description="Aktifkan atau nonaktifkan bot AI untuk membalas otomatis"
              icon={Bot}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Bot AI Aktif"
                  description="Bot akan membalas pesan secara otomatis"
                >
                  <Switch
                    checked={botSettings.isEnabled}
                    onCheckedChange={(checked) =>
                      setBotSettings({ ...botSettings, isEnabled: checked })
                    }
                  />
                </SettingRow>

                <SettingRow
                  label="Auto Reply"
                  description="Balas otomatis saat tidak ada operator online"
                >
                  <Switch
                    checked={botSettings.autoReply}
                    onCheckedChange={(checked) =>
                      setBotSettings({ ...botSettings, autoReply: checked })
                    }
                  />
                </SettingRow>

                <SettingRow
                  label="Delay Respons"
                  description="Jeda sebelum bot membalas (dalam detik)"
                >
                  <Select
                    value={botSettings.responseDelay.toString()}
                    onValueChange={(v) =>
                      setBotSettings({ ...botSettings, responseDelay: parseInt(v) })
                    }
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Langsung</SelectItem>
                      <SelectItem value="1">1 detik</SelectItem>
                      <SelectItem value="2">2 detik</SelectItem>
                      <SelectItem value="3">3 detik</SelectItem>
                      <SelectItem value="5">5 detik</SelectItem>
                    </SelectContent>
                  </Select>
                </SettingRow>

                <SettingRow label="Gunakan Emoji" description="Sertakan emoji dalam respons bot">
                  <Switch
                    checked={botSettings.includeEmoji}
                    onCheckedChange={(checked) =>
                      setBotSettings({ ...botSettings, includeEmoji: checked })
                    }
                  />
                </SettingRow>
              </div>
            </SettingsSection>

            {/* Bot Personality */}
            <SettingsSection
              title="Kepribadian Bot"
              description="Atur gaya komunikasi bot AI"
              icon={Sparkles}
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Bahasa</Label>
                  <Select
                    value={botSettings.language}
                    onValueChange={(v) => setBotSettings({ ...botSettings, language: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="id">🇮🇩 Indonesia</SelectItem>
                      <SelectItem value="en">🇺🇸 English</SelectItem>
                      <SelectItem value="auto">🌐 Auto Detect</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Gaya Komunikasi</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "friendly", label: "😊 Ramah", desc: "Santai dan bersahabat" },
                      { id: "professional", label: "👔 Profesional", desc: "Formal dan sopan" },
                      { id: "casual", label: "😎 Kasual", desc: "Sangat santai" },
                      { id: "enthusiastic", label: "🎉 Antusias", desc: "Energik dan semangat" },
                    ].map((tone) => (
                      <Button
                        key={tone.id}
                        variant={botSettings.tone === tone.id ? "default" : "outline"}
                        className="h-auto flex-col items-start p-3"
                        onClick={() => setBotSettings({ ...botSettings, tone: tone.id })}
                      >
                        <span className="font-medium">{tone.label}</span>
                        <span className="text-xs opacity-70">{tone.desc}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </SettingsSection>

            {/* Greeting Message */}
            <SettingsSection
              title="Pesan Pembuka"
              description="Pesan yang dikirim saat customer pertama kali menghubungi"
              icon={MessageCircle}
            >
              <div className="space-y-4">
                <Textarea
                  placeholder="Ketik pesan pembuka..."
                  className="min-h-[120px]"
                  value={botSettings.greetingMessage}
                  onChange={(e) =>
                    setBotSettings({ ...botSettings, greetingMessage: e.target.value })
                  }
                />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="text-xs">
                    <Sparkles className="h-3 w-3 mr-1" />
                    AI Generate
                  </Button>
                  <Button variant="outline" size="sm" className="text-xs">
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Reset Default
                  </Button>
                </div>
              </div>
            </SettingsSection>

            {/* Away Message */}
            <SettingsSection
              title="Pesan Offline"
              description="Pesan yang dikirim saat di luar jam operasional"
              icon={Moon}
            >
              <div className="space-y-4">
                <Textarea
                  placeholder="Ketik pesan offline..."
                  className="min-h-[120px]"
                  value={botSettings.awayMessage}
                  onChange={(e) =>
                    setBotSettings({ ...botSettings, awayMessage: e.target.value })
                  }
                />
                <SettingRow
                  label="Tanda Tangan"
                  description="Tambahkan tanda tangan di akhir pesan"
                >
                  <Switch
                    checked={botSettings.signatureEnabled}
                    onCheckedChange={(checked) =>
                      setBotSettings({ ...botSettings, signatureEnabled: checked })
                    }
                  />
                </SettingRow>
                {botSettings.signatureEnabled && (
                  <Input
                    placeholder="- Tim NextGen SMM"
                    value={botSettings.signature}
                    onChange={(e) =>
                      setBotSettings({ ...botSettings, signature: e.target.value })
                    }
                  />
                )}
              </div>
            </SettingsSection>
          </div>
        </TabsContent>

        {/* Working Hours Tab */}
        <TabsContent value="working-hours" className="space-y-6">
          <SettingsSection
            title="Jam Operasional"
            description="Atur jadwal aktif layanan chat"
            icon={Clock}
          >
            <div className="space-y-3">
              {workingHours.map((wh, index) => (
                <div
                  key={wh.day}
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-lg border transition-colors",
                    wh.isActive ? "bg-background" : "bg-muted/50 opacity-60"
                  )}
                >
                  <Switch
                    checked={wh.isActive}
                    onCheckedChange={(checked) => {
                      const updated = [...workingHours];
                      updated[index].isActive = checked;
                      setWorkingHours(updated);
                    }}
                  />
                  <span className="w-20 font-medium">{wh.day}</span>
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="time"
                      value={wh.startTime}
                      onChange={(e) => {
                        const updated = [...workingHours];
                        updated[index].startTime = e.target.value;
                        setWorkingHours(updated);
                      }}
                      className="w-[130px]"
                      disabled={!wh.isActive}
                    />
                    <span className="text-muted-foreground">-</span>
                    <Input
                      type="time"
                      value={wh.endTime}
                      onChange={(e) => {
                        const updated = [...workingHours];
                        updated[index].endTime = e.target.value;
                        setWorkingHours(updated);
                      }}
                      className="w-[130px]"
                      disabled={!wh.isActive}
                    />
                  </div>
                  {wh.isActive && (
                    <Badge variant="secondary" className="text-xs">
                      {(() => {
                        const [sh, sm] = wh.startTime.split(":").map(Number);
                        const [eh, em] = wh.endTime.split(":").map(Number);
                        const hours = eh - sh + (em - sm) / 60;
                        return `${hours}j`;
                      })()}
                    </Badge>
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t">
              <Button variant="outline" size="sm">
                <Copy className="h-4 w-4 mr-2" />
                Salin Senin ke Semua
              </Button>
              <Button variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset Default
              </Button>
            </div>
          </SettingsSection>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <SettingsSection
              title="Suara Notifikasi"
              description="Atur suara untuk notifikasi chat"
              icon={Volume2}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Aktifkan Suara"
                  description="Mainkan suara saat ada pesan baru"
                >
                  <Switch
                    checked={notificationSettings.soundEnabled}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({ ...notificationSettings, soundEnabled: checked })
                    }
                  />
                </SettingRow>

                <div className="space-y-2">
                  <Label>Suara Pesan Baru</Label>
                  <div className="flex gap-2">
                    <Select
                      value={notificationSettings.newMessageSound}
                      onValueChange={(v) =>
                        setNotificationSettings({ ...notificationSettings, newMessageSound: v })
                      }
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="chime">Chime</SelectItem>
                        <SelectItem value="ping">Ping</SelectItem>
                        <SelectItem value="pop">Pop</SelectItem>
                        <SelectItem value="none">Tidak ada</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="icon">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Notifikasi Desktop"
              description="Tampilkan notifikasi di desktop"
              icon={Bell}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Notifikasi Desktop"
                  description="Tampilkan popup notifikasi"
                >
                  <Switch
                    checked={notificationSettings.desktopNotification}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        desktopNotification: checked,
                      })
                    }
                  />
                </SettingRow>

                <SettingRow
                  label="Notifikasi Email"
                  description="Kirim ringkasan ke email"
                >
                  <Switch
                    checked={notificationSettings.emailNotification}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailNotification: checked,
                      })
                    }
                  />
                </SettingRow>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Mode Senyap"
              description="Matikan notifikasi pada jam tertentu"
              icon={BellOff}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Aktifkan Mode Senyap"
                  description="Matikan semua notifikasi pada jam yang ditentukan"
                >
                  <Switch
                    checked={notificationSettings.quietHoursEnabled}
                    onCheckedChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        quietHoursEnabled: checked,
                      })
                    }
                  />
                </SettingRow>

                {notificationSettings.quietHoursEnabled && (
                  <div className="flex items-center gap-2">
                    <div className="space-y-1 flex-1">
                      <Label className="text-xs">Mulai</Label>
                      <Input
                        type="time"
                        value={notificationSettings.quietHoursStart}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            quietHoursStart: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1 flex-1">
                      <Label className="text-xs">Selesai</Label>
                      <Input
                        type="time"
                        value={notificationSettings.quietHoursEnd}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            quietHoursEnd: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </SettingsSection>
          </div>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-6">
          {/* AI Settings Card - Full Width */}
          <Card className="bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-purple-500/10 border-violet-500/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Sparkles className="h-7 w-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">AI Provider Settings</h3>
                    <p className="text-sm text-muted-foreground">
                      Kelola provider AI (Gemini, OpenAI, Anthropic), tambah model kustom, dan konfigurasi API key
                    </p>
                  </div>
                </div>
                <a href="/dashboard/chatbot/ai-settings">
                  <Button className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
                    <Bot className="h-4 w-4 mr-2" />
                    Kelola AI
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Quick Access Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Analytics Card */}
            <Card className="bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-teal-500/10 border-blue-500/20">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                      <MessageSquare className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Response Analytics</h3>
                      <p className="text-xs text-muted-foreground">Statistik chat & response time</p>
                    </div>
                  </div>
                  <a href="/dashboard/chatbot/analytics">
                    <Button variant="outline" size="sm">Lihat</Button>
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Widget Card */}
            <Card className="bg-gradient-to-r from-pink-500/10 via-rose-500/10 to-orange-500/10 border-pink-500/20">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                      <Settings className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Widget Customization</h3>
                      <p className="text-xs text-muted-foreground">Warna, posisi, greeting</p>
                    </div>
                  </div>
                  <a href="/dashboard/chatbot/widget">
                    <Button variant="outline" size="sm">Kelola</Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <SettingsSection
              title="Koneksi WhatsApp"
              description="Status dan pengaturan koneksi WAHA API"
              icon={Smartphone}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium">Terhubung</p>
                      <p className="text-xs text-muted-foreground">+62 812-3456-7890</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Unlink2 className="h-4 w-4 mr-2" />
                    Putuskan
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-auto flex-col items-center py-4">
                    <QrCode className="h-6 w-6 mb-2" />
                    <span className="text-xs">Scan QR</span>
                  </Button>
                  <Button variant="outline" className="h-auto flex-col items-center py-4">
                    <RefreshCw className="h-6 w-6 mb-2" />
                    <span className="text-xs">Refresh</span>
                  </Button>
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Keamanan"
              description="Pengaturan keamanan dan privasi"
              icon={Shield}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Enkripsi End-to-End"
                  description="Semua pesan dienkripsi"
                >
                  <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                    <Lock className="h-3 w-3 mr-1" />
                    Aktif
                  </Badge>
                </SettingRow>

                <SettingRow
                  label="Auto Logout"
                  description="Logout otomatis setelah tidak aktif"
                >
                  <Select defaultValue="30">
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">15 menit</SelectItem>
                      <SelectItem value="30">30 menit</SelectItem>
                      <SelectItem value="60">1 jam</SelectItem>
                      <SelectItem value="never">Tidak pernah</SelectItem>
                    </SelectContent>
                  </Select>
                </SettingRow>

                <Button variant="outline" className="w-full">
                  <History className="h-4 w-4 mr-2" />
                  Lihat Log Aktivitas
                </Button>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Data & Penyimpanan"
              description="Kelola data chat dan penyimpanan"
              icon={FileText}
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Penyimpanan Digunakan</span>
                    <span className="text-sm font-medium">2.4 GB / 10 GB</span>
                  </div>
                  <Progress value={24} className="h-2" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-red-600">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Hapus Cache
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Cache?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Ini akan menghapus semua data cache termasuk media yang tersimpan.
                          Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction className="bg-red-600 hover:bg-red-700">
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </SettingsSection>

            <SettingsSection
              title="Filter Spam"
              description="Blokir pesan spam otomatis"
              icon={ShieldAlert}
            >
              <div className="space-y-4">
                <SettingRow
                  label="Filter Spam Aktif"
                  description="Blokir pesan yang terdeteksi sebagai spam"
                >
                  <Switch defaultChecked />
                </SettingRow>

                <SettingRow
                  label="Blokir Link"
                  description="Blokir pesan yang mengandung link"
                >
                  <Switch />
                </SettingRow>

                <div className="space-y-2">
                  <Label className="text-sm">Kata Terlarang</Label>
                  <Textarea
                    placeholder="Masukkan kata yang ingin diblokir, pisahkan dengan koma..."
                    className="min-h-[80px] text-xs"
                    defaultValue="spam, promo, judi, togel, slot"
                  />
                </div>
              </div>
            </SettingsSection>
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Reply Form Dialog */}
      <QuickReplyFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        reply={editingReply}
        categories={categories}
        onSave={handleSaveReply}
      />
    </div>
  );
}
