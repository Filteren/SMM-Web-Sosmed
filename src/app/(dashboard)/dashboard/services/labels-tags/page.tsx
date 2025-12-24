"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { 
  Plus,
  Edit,
  Trash2,
  Loader2,
  Tag,
  Bookmark,
  Eye,
  EyeOff,
  GripVertical,
  Sparkles,
  Zap,
  Star,
  TrendingUp,
  Shield,
  Flame,
  Gift,
  Clock,
  Check,
  Crown,
  Heart,
  ThumbsUp,
  Award,
  Target,
  Rocket,
} from "lucide-react";
import { toast } from "sonner";

interface ServiceLabel {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
  position: string;
  isActive: boolean;
  sortOrder: number;
  _count: { services: number };
}

interface ServiceTag {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
  isActive: boolean;
  sortOrder: number;
  _count: { services: number };
}

const ICON_OPTIONS = [
  { value: "star", label: "Star", icon: Star },
  { value: "zap", label: "Zap", icon: Zap },
  { value: "flame", label: "Flame", icon: Flame },
  { value: "sparkles", label: "Sparkles", icon: Sparkles },
  { value: "crown", label: "Crown", icon: Crown },
  { value: "heart", label: "Heart", icon: Heart },
  { value: "shield", label: "Shield", icon: Shield },
  { value: "gift", label: "Gift", icon: Gift },
  { value: "trending", label: "Trending", icon: TrendingUp },
  { value: "clock", label: "Clock", icon: Clock },
  { value: "check", label: "Check", icon: Check },
  { value: "thumbsup", label: "Thumbs Up", icon: ThumbsUp },
  { value: "award", label: "Award", icon: Award },
  { value: "target", label: "Target", icon: Target },
  { value: "rocket", label: "Rocket", icon: Rocket },
];

const POSITION_OPTIONS = [
  { value: "top-left", label: "Kiri Atas" },
  { value: "top-right", label: "Kanan Atas" },
  { value: "bottom-left", label: "Kiri Bawah" },
  { value: "bottom-right", label: "Kanan Bawah" },
];

const PRESET_COLORS = [
  { name: "Red", color: "#EF4444", bgColor: "#FEE2E2" },
  { name: "Orange", color: "#F97316", bgColor: "#FFEDD5" },
  { name: "Amber", color: "#F59E0B", bgColor: "#FEF3C7" },
  { name: "Yellow", color: "#EAB308", bgColor: "#FEF9C3" },
  { name: "Lime", color: "#84CC16", bgColor: "#ECFCCB" },
  { name: "Green", color: "#22C55E", bgColor: "#DCFCE7" },
  { name: "Emerald", color: "#10B981", bgColor: "#D1FAE5" },
  { name: "Teal", color: "#14B8A6", bgColor: "#CCFBF1" },
  { name: "Cyan", color: "#06B6D4", bgColor: "#CFFAFE" },
  { name: "Sky", color: "#0EA5E9", bgColor: "#E0F2FE" },
  { name: "Blue", color: "#3B82F6", bgColor: "#DBEAFE" },
  { name: "Indigo", color: "#6366F1", bgColor: "#E0E7FF" },
  { name: "Violet", color: "#8B5CF6", bgColor: "#EDE9FE" },
  { name: "Purple", color: "#A855F7", bgColor: "#F3E8FF" },
  { name: "Fuchsia", color: "#D946EF", bgColor: "#FAE8FF" },
  { name: "Pink", color: "#EC4899", bgColor: "#FCE7F3" },
  { name: "Rose", color: "#F43F5E", bgColor: "#FFE4E6" },
];

function getIconComponent(iconName: string | null) {
  if (!iconName) return null;
  const found = ICON_OPTIONS.find(i => i.value === iconName);
  return found ? found.icon : null;
}

export default function LabelsTagsPage() {
  const [labels, setLabels] = useState<ServiceLabel[]>([]);
  const [tags, setTags] = useState<ServiceTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Dialog states
  const [labelDialog, setLabelDialog] = useState<{ open: boolean; mode: "create" | "edit"; data: Partial<ServiceLabel> | null }>({
    open: false,
    mode: "create",
    data: null,
  });
  const [tagDialog, setTagDialog] = useState<{ open: boolean; mode: "create" | "edit"; data: Partial<ServiceTag> | null }>({
    open: false,
    mode: "create",
    data: null,
  });
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; type: "label" | "tag"; item: ServiceLabel | ServiceTag | null }>({
    open: false,
    type: "label",
    item: null,
  });

  // Form states
  const [labelForm, setLabelForm] = useState({
    name: "",
    icon: "",
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    textColor: "#FFFFFF",
    position: "top-right",
    isActive: true,
    sortOrder: 0,
  });

  const [tagForm, setTagForm] = useState({
    name: "",
    icon: "",
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    textColor: "#FFFFFF",
    isActive: true,
    sortOrder: 0,
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [labelsRes, tagsRes] = await Promise.all([
        fetch("/api/labels"),
        fetch("/api/tags"),
      ]);
      
      if (labelsRes.ok) {
        setLabels(await labelsRes.json());
      }
      if (tagsRes.ok) {
        setTags(await tagsRes.json());
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }

  // Label functions
  function openLabelDialog(mode: "create" | "edit", label?: ServiceLabel) {
    if (mode === "edit" && label) {
      setLabelForm({
        name: label.name,
        icon: label.icon || "",
        color: label.color,
        bgColor: label.bgColor,
        textColor: label.textColor,
        position: label.position,
        isActive: label.isActive,
        sortOrder: label.sortOrder,
      });
      setLabelDialog({ open: true, mode: "edit", data: label });
    } else {
      setLabelForm({
        name: "",
        icon: "",
        color: "#3B82F6",
        bgColor: "#DBEAFE",
        textColor: "#FFFFFF",
        position: "top-right",
        isActive: true,
        sortOrder: labels.length,
      });
      setLabelDialog({ open: true, mode: "create", data: null });
    }
  }

  async function saveLabel() {
    if (!labelForm.name.trim()) {
      toast.error("Nama label harus diisi");
      return;
    }

    setSaving(true);
    try {
      const url = labelDialog.mode === "edit" 
        ? `/api/labels/${(labelDialog.data as ServiceLabel).id}`
        : "/api/labels";
      
      const res = await fetch(url, {
        method: labelDialog.mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(labelForm),
      });

      if (res.ok) {
        toast.success(labelDialog.mode === "edit" ? "Label berhasil diperbarui" : "Label berhasil dibuat");
        setLabelDialog({ open: false, mode: "create", data: null });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || "Gagal menyimpan label");
      }
    } catch (error) {
      console.error("Error saving label:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  // Tag functions
  function openTagDialog(mode: "create" | "edit", tag?: ServiceTag) {
    if (mode === "edit" && tag) {
      setTagForm({
        name: tag.name,
        icon: tag.icon || "",
        color: tag.color,
        bgColor: tag.bgColor,
        textColor: tag.textColor,
        isActive: tag.isActive,
        sortOrder: tag.sortOrder,
      });
      setTagDialog({ open: true, mode: "edit", data: tag });
    } else {
      setTagForm({
        name: "",
        icon: "",
        color: "#3B82F6",
        bgColor: "#DBEAFE",
        textColor: "#FFFFFF",
        isActive: true,
        sortOrder: tags.length,
      });
      setTagDialog({ open: true, mode: "create", data: null });
    }
  }

  async function saveTag() {
    if (!tagForm.name.trim()) {
      toast.error("Nama tag harus diisi");
      return;
    }

    setSaving(true);
    try {
      const url = tagDialog.mode === "edit" 
        ? `/api/tags/${(tagDialog.data as ServiceTag).id}`
        : "/api/tags";
      
      const res = await fetch(url, {
        method: tagDialog.mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tagForm),
      });

      if (res.ok) {
        toast.success(tagDialog.mode === "edit" ? "Tag berhasil diperbarui" : "Tag berhasil dibuat");
        setTagDialog({ open: false, mode: "create", data: null });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || "Gagal menyimpan tag");
      }
    } catch (error) {
      console.error("Error saving tag:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  // Delete function
  async function confirmDelete() {
    if (!deleteDialog.item) return;

    setSaving(true);
    try {
      const url = deleteDialog.type === "label" 
        ? `/api/labels/${deleteDialog.item.id}`
        : `/api/tags/${deleteDialog.item.id}`;
      
      const res = await fetch(url, { method: "DELETE" });

      if (res.ok) {
        toast.success(`${deleteDialog.type === "label" ? "Label" : "Tag"} berhasil dihapus`);
        setDeleteDialog({ open: false, type: "label", item: null });
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || "Gagal menghapus");
      }
    } catch (error) {
      console.error("Error deleting:", error);
      toast.error("Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(type: "label" | "tag", item: ServiceLabel | ServiceTag) {
    try {
      const url = type === "label" ? `/api/labels/${item.id}` : `/api/tags/${item.id}`;
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });

      if (res.ok) {
        fetchData();
        toast.success(`${type === "label" ? "Label" : "Tag"} ${!item.isActive ? "diaktifkan" : "dinonaktifkan"}`);
      }
    } catch (error) {
      console.error("Error toggling active:", error);
    }
  }

  function applyPresetColor(preset: typeof PRESET_COLORS[0], type: "label" | "tag") {
    if (type === "label") {
      setLabelForm(prev => ({ ...prev, color: preset.color, bgColor: preset.bgColor }));
    } else {
      setTagForm(prev => ({ ...prev, color: preset.color, bgColor: preset.bgColor }));
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Label & Tag Layanan</h1>
        <p className="text-muted-foreground">
          Kelola label dan tag untuk layanan di storefront
        </p>
      </div>

      <Tabs defaultValue="labels" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="labels" className="gap-2">
            <Bookmark className="h-4 w-4" />
            Label ({labels.length})
          </TabsTrigger>
          <TabsTrigger value="tags" className="gap-2">
            <Tag className="h-4 w-4" />
            Tag ({tags.length})
          </TabsTrigger>
        </TabsList>

        {/* Labels Tab */}
        <TabsContent value="labels" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Bookmark className="h-5 w-5" />
                  Label Layanan
                </CardTitle>
                <CardDescription>
                  Label ditampilkan sebagai badge di atas card layanan (seperti &quot;HOT&quot;, &quot;Promo&quot;, &quot;New&quot;)
                </CardDescription>
              </div>
              <Button onClick={() => openLabelDialog("create")} className="gap-2">
                <Plus className="h-4 w-4" />
                Tambah Label
              </Button>
            </CardHeader>
            <CardContent>
              {labels.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bookmark className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Belum ada label</p>
                  <Button variant="outline" className="mt-4" onClick={() => openLabelDialog("create")}>
                    Buat Label Pertama
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3">
                  {labels.map((label) => {
                    const IconComponent = getIconComponent(label.icon);
                    return (
                      <div 
                        key={label.id} 
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          label.isActive ? "bg-card" : "bg-muted/50 opacity-60"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                          <div 
                            className="px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5 shadow-sm"
                            style={{ 
                              backgroundColor: label.bgColor,
                              color: label.color,
                            }}
                          >
                            {IconComponent && <IconComponent className="h-3.5 w-3.5" />}
                            {label.name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{label._count.services}</span> layanan
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {POSITION_OPTIONS.find(p => p.value === label.position)?.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={label.isActive}
                            onCheckedChange={() => toggleActive("label", label)}
                          />
                          <Button variant="ghost" size="icon" onClick={() => openLabelDialog("edit", label)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive"
                            onClick={() => setDeleteDialog({ open: true, type: "label", item: label })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tags Tab */}
        <TabsContent value="tags" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  Tag Layanan
                </CardTitle>
                <CardDescription>
                  Tag ditampilkan sebagai badge kecil di dalam card layanan (seperti &quot;Populer&quot;, &quot;Best Seller&quot;)
                </CardDescription>
              </div>
              <Button onClick={() => openTagDialog("create")} className="gap-2">
                <Plus className="h-4 w-4" />
                Tambah Tag
              </Button>
            </CardHeader>
            <CardContent>
              {tags.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Belum ada tag</p>
                  <Button variant="outline" className="mt-4" onClick={() => openTagDialog("create")}>
                    Buat Tag Pertama
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3">
                  {tags.map((tag) => {
                    const IconComponent = getIconComponent(tag.icon);
                    return (
                      <div 
                        key={tag.id} 
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all ${
                          tag.isActive ? "bg-card" : "bg-muted/50 opacity-60"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                          <Badge 
                            className="gap-1.5"
                            style={{ 
                              backgroundColor: tag.bgColor,
                              color: tag.color,
                              borderColor: tag.color,
                            }}
                          >
                            {IconComponent && <IconComponent className="h-3 w-3" />}
                            {tag.name}
                          </Badge>
                          <div className="text-sm text-muted-foreground">
                            <span className="font-medium">{tag._count.services}</span> layanan
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={tag.isActive}
                            onCheckedChange={() => toggleActive("tag", tag)}
                          />
                          <Button variant="ghost" size="icon" onClick={() => openTagDialog("edit", tag)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-destructive"
                            onClick={() => setDeleteDialog({ open: true, type: "tag", item: tag })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Label Dialog */}
      <Dialog open={labelDialog.open} onOpenChange={(open) => setLabelDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bookmark className="h-5 w-5" />
              {labelDialog.mode === "edit" ? "Edit Label" : "Buat Label Baru"}
            </DialogTitle>
            <DialogDescription>
              Label akan ditampilkan sebagai badge di pojok card layanan
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Preview */}
            <div className="p-4 rounded-lg bg-muted/50 flex items-center justify-center">
              <div className="relative w-48 h-32 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/20 border">
                <div 
                  className={`absolute ${
                    labelForm.position === "top-left" ? "top-2 left-2" :
                    labelForm.position === "top-right" ? "top-2 right-2" :
                    labelForm.position === "bottom-left" ? "bottom-2 left-2" :
                    "bottom-2 right-2"
                  }`}
                >
                  <div 
                    className="px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 shadow-sm"
                    style={{ 
                      backgroundColor: labelForm.bgColor,
                      color: labelForm.color,
                    }}
                  >
                    {labelForm.icon && (() => {
                      const IconComp = getIconComponent(labelForm.icon);
                      return IconComp ? <IconComp className="h-3 w-3" /> : null;
                    })()}
                    {labelForm.name || "Label"}
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 right-2 text-center text-xs text-muted-foreground">
                  Preview Card
                </div>
              </div>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label>Nama Label</Label>
              <Input 
                value={labelForm.name}
                onChange={(e) => setLabelForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Contoh: HOT, Promo, New"
              />
            </div>

            {/* Icon */}
            <div className="space-y-2">
              <Label>Icon (Opsional)</Label>
              <Select value={labelForm.icon || "none"} onValueChange={(v) => setLabelForm(prev => ({ ...prev, icon: v === "none" ? "" : v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih icon" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa Icon</SelectItem>
                  {ICON_OPTIONS.map((icon) => (
                    <SelectItem key={icon.value} value={icon.value}>
                      <span className="flex items-center gap-2">
                        <icon.icon className="h-4 w-4" />
                        {icon.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Position */}
            <div className="space-y-2">
              <Label>Posisi</Label>
              <Select value={labelForm.position} onValueChange={(v) => setLabelForm(prev => ({ ...prev, position: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {POSITION_OPTIONS.map((pos) => (
                    <SelectItem key={pos.value} value={pos.value}>
                      {pos.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Color Presets */}
            <div className="space-y-2">
              <Label>Warna</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                      labelForm.color === preset.color ? "ring-2 ring-offset-2 ring-primary" : ""
                    }`}
                    style={{ backgroundColor: preset.color }}
                    onClick={() => applyPresetColor(preset, "label")}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Warna Teks</Label>
                <div className="flex gap-2">
                  <Input 
                    type="color"
                    value={labelForm.color}
                    onChange={(e) => setLabelForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input 
                    value={labelForm.color}
                    onChange={(e) => setLabelForm(prev => ({ ...prev, color: e.target.value }))}
                    className="flex-1 font-mono text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Warna Background</Label>
                <div className="flex gap-2">
                  <Input 
                    type="color"
                    value={labelForm.bgColor}
                    onChange={(e) => setLabelForm(prev => ({ ...prev, bgColor: e.target.value }))}
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input 
                    value={labelForm.bgColor}
                    onChange={(e) => setLabelForm(prev => ({ ...prev, bgColor: e.target.value }))}
                    className="flex-1 font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Active */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                {labelForm.isActive ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4" />}
                <span className="text-sm font-medium">Aktif</span>
              </div>
              <Switch 
                checked={labelForm.isActive}
                onCheckedChange={(c) => setLabelForm(prev => ({ ...prev, isActive: c }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setLabelDialog(prev => ({ ...prev, open: false }))}>
              Batal
            </Button>
            <Button onClick={saveLabel} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {labelDialog.mode === "edit" ? "Simpan Perubahan" : "Buat Label"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tag Dialog */}
      <Dialog open={tagDialog.open} onOpenChange={(open) => setTagDialog(prev => ({ ...prev, open }))}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              {tagDialog.mode === "edit" ? "Edit Tag" : "Buat Tag Baru"}
            </DialogTitle>
            <DialogDescription>
              Tag akan ditampilkan sebagai badge kecil di dalam card layanan
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Preview */}
            <div className="p-4 rounded-lg bg-muted/50 flex items-center justify-center">
              <Badge 
                className="gap-1.5 text-sm"
                style={{ 
                  backgroundColor: tagForm.bgColor,
                  color: tagForm.color,
                  borderColor: tagForm.color,
                }}
              >
                {tagForm.icon && (() => {
                  const IconComp = getIconComponent(tagForm.icon);
                  return IconComp ? <IconComp className="h-3.5 w-3.5" /> : null;
                })()}
                {tagForm.name || "Tag"}
              </Badge>
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label>Nama Tag</Label>
              <Input 
                value={tagForm.name}
                onChange={(e) => setTagForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Contoh: Populer, Best Seller, Garansi"
              />
            </div>

            {/* Icon */}
            <div className="space-y-2">
              <Label>Icon (Opsional)</Label>
              <Select value={tagForm.icon || "none"} onValueChange={(v) => setTagForm(prev => ({ ...prev, icon: v === "none" ? "" : v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih icon" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa Icon</SelectItem>
                  {ICON_OPTIONS.map((icon) => (
                    <SelectItem key={icon.value} value={icon.value}>
                      <span className="flex items-center gap-2">
                        <icon.icon className="h-4 w-4" />
                        {icon.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Color Presets */}
            <div className="space-y-2">
              <Label>Warna</Label>
              <div className="flex flex-wrap gap-2">
                {PRESET_COLORS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                      tagForm.color === preset.color ? "ring-2 ring-offset-2 ring-primary" : ""
                    }`}
                    style={{ backgroundColor: preset.color }}
                    onClick={() => applyPresetColor(preset, "tag")}
                    title={preset.name}
                  />
                ))}
              </div>
            </div>

            {/* Custom Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Warna Teks</Label>
                <div className="flex gap-2">
                  <Input 
                    type="color"
                    value={tagForm.color}
                    onChange={(e) => setTagForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input 
                    value={tagForm.color}
                    onChange={(e) => setTagForm(prev => ({ ...prev, color: e.target.value }))}
                    className="flex-1 font-mono text-sm"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Warna Background</Label>
                <div className="flex gap-2">
                  <Input 
                    type="color"
                    value={tagForm.bgColor}
                    onChange={(e) => setTagForm(prev => ({ ...prev, bgColor: e.target.value }))}
                    className="w-12 h-10 p-1 cursor-pointer"
                  />
                  <Input 
                    value={tagForm.bgColor}
                    onChange={(e) => setTagForm(prev => ({ ...prev, bgColor: e.target.value }))}
                    className="flex-1 font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Active */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                {tagForm.isActive ? <Eye className="h-4 w-4 text-green-500" /> : <EyeOff className="h-4 w-4" />}
                <span className="text-sm font-medium">Aktif</span>
              </div>
              <Switch 
                checked={tagForm.isActive}
                onCheckedChange={(c) => setTagForm(prev => ({ ...prev, isActive: c }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTagDialog(prev => ({ ...prev, open: false }))}>
              Batal
            </Button>
            <Button onClick={saveTag} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {tagDialog.mode === "edit" ? "Simpan Perubahan" : "Buat Tag"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {deleteDialog.type === "label" ? "Label" : "Tag"}?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.type === "label" ? "Label" : "Tag"} &quot;{deleteDialog.item?.name}&quot; akan dihapus. 
              {deleteDialog.item && deleteDialog.item._count.services > 0 && (
                <span className="text-destructive font-medium">
                  {" "}Saat ini digunakan oleh {deleteDialog.item._count.services} layanan.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
