"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, getPlatformIcon } from "@/lib/helpers";
import { 
  ArrowRight, 
  Clock,
  Star,
  Zap,
  Flame,
  Sparkles,
  Crown,
  Heart,
  Shield,
  Gift,
  TrendingUp,
  Check,
  ThumbsUp,
  Award,
  Target,
  Rocket,
  LucideIcon,
  Eye,
  MousePointerClick,
  ShoppingCart,
  Info,
  CheckCircle2,
  RefreshCw,
  XCircle,
  AlertCircle,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  star: Star,
  zap: Zap,
  flame: Flame,
  sparkles: Sparkles,
  crown: Crown,
  heart: Heart,
  shield: Shield,
  gift: Gift,
  trending: TrendingUp,
  clock: Clock,
  check: Check,
  thumbsup: ThumbsUp,
  award: Award,
  target: Target,
  rocket: Rocket,
};

function getIcon(iconName: string | null) {
  if (!iconName) return null;
  return ICON_MAP[iconName] || null;
}

interface ServiceLabel {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
  position: string;
}

interface ServiceTag {
  id: number;
  name: string;
  icon: string | null;
  color: string;
  bgColor: string;
  textColor: string;
}

interface TrafficStats {
  views: number;
  clicks: number;
  orders: number;
}

interface ServiceCardProps {
  id: number;
  providerId: number;
  name: string;
  platform: string;
  category: string;
  rateJual: string;
  minOrder: number;
  maxOrder: number;
  description?: string;
  averageTime?: string;
  refill?: boolean;
  cancel?: boolean;
  labels?: { label: ServiceLabel }[];
  tags?: { tag: ServiceTag }[];
  trafficStats?: TrafficStats | null;
  showStats?: boolean;
  isFeatured?: boolean;
  index?: number;
}

const platformGradients: Record<string, string> = {
  INSTAGRAM: "from-pink-500 via-purple-500 to-orange-400",
  TIKTOK: "from-cyan-400 via-pink-500 to-red-500",
  FACEBOOK: "from-blue-600 to-blue-400",
  YOUTUBE: "from-red-600 to-red-400",
  TWITTER: "from-sky-400 to-sky-600",
};

const platformBgGradients: Record<string, string> = {
  INSTAGRAM: "from-pink-500/10 to-purple-500/10",
  TIKTOK: "from-cyan-500/10 to-pink-500/10",
  FACEBOOK: "from-blue-500/10 to-blue-400/10",
  YOUTUBE: "from-red-500/10 to-red-400/10",
  TWITTER: "from-sky-400/10 to-sky-500/10",
};

// Track service view/click
async function trackService(serviceId: number, type: "view" | "click") {
  try {
    await fetch("/api/services/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId, type }),
    });
  } catch (error) {
    console.error("Track error:", error);
  }
}

export function ServiceCard({
  id,
  providerId,
  name,
  platform,
  category,
  rateJual,
  minOrder,
  maxOrder,
  description,
  averageTime,
  refill,
  cancel,
  labels,
  tags,
  trafficStats,
  showStats = true,
  isFeatured,
  index = 0,
}: ServiceCardProps) {
  const [showDetail, setShowDetail] = useState(false);
  const [hasTrackedView, setHasTrackedView] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  const rate = parseFloat(rateJual);
  const priceFor1000 = rate;
  const priceForMin = (rate * minOrder) / 1000;
  
  const stats = trafficStats || { views: 0, clicks: 0, orders: 0 };

  // View tracking with IntersectionObserver
  useEffect(() => {
    if (!cardRef.current || hasTrackedView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTrackedView) {
            trackService(id, "view");
            setHasTrackedView(true);
          }
        });
      },
      { threshold: 0.5, rootMargin: "0px" }
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [id, hasTrackedView]);

  // Handle click tracking
  const handleClickTrack = useCallback(() => {
    trackService(id, "click");
  }, [id]);

  // Open detail popup
  const openDetail = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleClickTrack();
    setShowDetail(true);
  }, [handleClickTrack]);

  const getLabelPosition = (position: string) => {
    switch (position) {
      case "top-left": return "top-2 left-2";
      case "top-right": return "top-2 right-2";
      case "bottom-left": return "bottom-14 left-2";
      case "bottom-right": return "bottom-14 right-2";
      default: return "top-2 right-2";
    }
  };

  return (
    <>
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ 
          duration: 0.5, 
          delay: index * 0.1,
          ease: [0.21, 0.47, 0.32, 0.98]
        }}
        viewport={{ once: true, margin: "-50px" }}
        whileHover={{ y: -8 }}
        className="h-full"
      >
        <Card className={`group relative overflow-hidden h-full flex flex-col border-0 shadow-lg shadow-black/5 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500 bg-gradient-to-br ${platformBgGradients[platform] || "from-gray-100 to-gray-50"}`}>
          {/* Animated background gradient */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <div className={`absolute inset-0 bg-gradient-to-br ${platformGradients[platform] || "from-violet-600 to-indigo-600"} opacity-5`} />
          </div>

          {/* Custom Label Badges */}
          {labels && labels.length > 0 && (
            <div className={`absolute ${getLabelPosition(labels[0]?.label.position || 'top-right')} z-10 flex flex-wrap gap-1`}>
              {labels.map(({ label }, i) => {
                const LabelIcon = getIcon(label.icon);
                return (
                  <motion.div
                    key={label.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + i * 0.1, type: "spring" }}
                  >
                    <Badge 
                      className="border-0 shadow-lg gap-1 text-[10px] md:text-xs font-semibold"
                      style={{ 
                        backgroundColor: label.bgColor,
                        color: label.color,
                        boxShadow: `0 4px 14px ${label.bgColor}80`,
                      }}
                    >
                      {LabelIcon && <LabelIcon className="h-3 w-3" />}
                      {label.name}
                    </Badge>
                  </motion.div>
                );
              })}
            </div>
          )}

          <CardHeader className="p-3 md:p-4 pb-2 relative">
            {/* Platform icon with glow effect */}
            <div className="flex items-start justify-between">
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring" as const, stiffness: 400, damping: 10 }}
              >
                <span className="text-2xl md:text-4xl filter drop-shadow-lg">{getPlatformIcon(platform)}</span>
                <div className={`absolute inset-0 text-2xl md:text-4xl blur-lg opacity-50 bg-gradient-to-br ${platformGradients[platform]}`} />
              </motion.div>
              <Badge 
                variant="secondary" 
                className={`bg-gradient-to-r ${platformGradients[platform]} text-white border-0 text-[8px] md:text-[10px] font-semibold px-1.5 md:px-2`}
              >
                {platform}
              </Badge>
            </div>
            
            <h3 className="font-bold text-xs md:text-base leading-tight line-clamp-2 mt-2 md:mt-3 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:bg-clip-text transition-all duration-300">
              {name}
            </h3>
            <p className="text-[10px] md:text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-2.5 w-2.5 md:h-3 md:w-3" />
              {category}
            </p>
          </CardHeader>

          <CardContent className="flex-1 pt-1 md:pt-2 px-3 md:px-4">
            {/* Price section with animation */}
            <motion.div 
              className="space-y-2 md:space-y-3 p-2 md:p-3 rounded-lg md:rounded-xl bg-white/50 dark:bg-black/20 backdrop-blur-sm"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring" as const, stiffness: 400, damping: 20 }}
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] md:text-sm text-muted-foreground">Harga /1K</span>
                <motion.span 
                  className={`text-sm md:text-xl font-bold bg-gradient-to-r ${platformGradients[platform] || "from-violet-600 to-indigo-600"} bg-clip-text text-transparent`}
                  initial={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                >
                  {formatCurrency(priceFor1000)}
                </motion.span>
              </div>
              <div className="flex justify-between text-[9px] md:text-xs text-muted-foreground">
                <span>Min: {minOrder.toLocaleString()}</span>
                <span>Max: {maxOrder.toLocaleString()}</span>
              </div>
              {averageTime && (
                <div className="flex items-center justify-center gap-1 text-[9px] md:text-xs text-blue-600 pt-1 border-t border-blue-100">
                  <Clock className="h-2.5 w-2.5 md:h-3 md:w-3" />
                  <span>~{averageTime}</span>
                </div>
              )}
            </motion.div>

            {/* Custom Tags */}
            {tags && tags.length > 0 && (
              <div className="hidden sm:flex flex-wrap gap-1.5 mt-2">
                {tags.slice(0, 2).map(({ tag }, i) => {
                  const TagIcon = getIcon(tag.icon);
                  return (
                    <motion.div
                      key={tag.id}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                    >
                      <Badge 
                        variant="outline" 
                        className="text-[10px] gap-1 backdrop-blur-sm"
                        style={{
                          backgroundColor: `${tag.bgColor}CC`,
                          color: tag.color,
                          borderColor: tag.color,
                        }}
                      >
                        {TagIcon && <TagIcon className="h-3 w-3" />}
                        {tag.name}
                      </Badge>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Stats Row - Only show if showStats is enabled */}
            {showStats && (
              <div className="flex items-center justify-center mt-2 md:mt-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-4 text-[9px] md:text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3 text-blue-500" />
                    <span className="font-medium">{stats.views.toLocaleString()}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MousePointerClick className="h-3 w-3 text-purple-500" />
                    <span className="font-medium">{stats.clicks.toLocaleString()}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <ShoppingCart className="h-3 w-3 text-emerald-500" />
                    <span className="font-medium text-emerald-600">{stats.orders.toLocaleString()}</span>
                  </span>
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="pt-0 pb-3 md:pb-4 px-3 md:px-4 gap-2 relative z-20">
            <button 
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleClickTrack();
                setShowDetail(true);
              }}
              className="w-[76px] shrink-0 inline-flex items-center justify-center gap-1.5 text-sm h-10 md:h-11 px-3 rounded-lg font-medium transition-all duration-200 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-200 shadow-sm hover:shadow"
            >
              <Eye className="h-4 w-4" />
              Lihat
            </button>
            <a 
              href={`/order/${providerId}`}
              onClick={() => handleClickTrack()}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 text-sm h-10 md:h-11 px-3 rounded-lg font-semibold text-white transition-all duration-200 bg-gradient-to-r ${platformGradients[platform] || "from-violet-600 to-indigo-600"} hover:opacity-90 hover:shadow-lg shadow-md`}
            >
              <span className="hidden sm:inline">Mulai</span> {formatCurrency(priceForMin)}
              <ArrowRight className="h-4 w-4" />
            </a>
          </CardFooter>
        </Card>
      </motion.div>

      {/* Detail Popup Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start gap-3">
              <span className="text-3xl">{getPlatformIcon(platform)}</span>
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-lg leading-tight">{name}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">{category}</p>
              </div>
              <Badge className={`bg-gradient-to-r ${platformGradients[platform]} text-white border-0`}>
                {platform}
              </Badge>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {/* Stats Cards - Only show if showStats is enabled */}
            {showStats && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-3 rounded-lg bg-blue-50 text-center">
                    <Eye className="h-5 w-5 mx-auto text-blue-500 mb-1" />
                    <p className="text-lg font-bold text-blue-600">{stats.views.toLocaleString()}</p>
                    <p className="text-[10px] text-blue-600/70">Views</p>
                  </div>
                  <div className="p-3 rounded-lg bg-purple-50 text-center">
                    <MousePointerClick className="h-5 w-5 mx-auto text-purple-500 mb-1" />
                    <p className="text-lg font-bold text-purple-600">{stats.clicks.toLocaleString()}</p>
                    <p className="text-[10px] text-purple-600/70">Clicks</p>
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-50 text-center">
                    <ShoppingCart className="h-5 w-5 mx-auto text-emerald-500 mb-1" />
                    <p className="text-lg font-bold text-emerald-600">{stats.orders.toLocaleString()}</p>
                    <p className="text-[10px] text-emerald-600/70">Orders</p>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Price Info */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Informasi Harga</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Harga per 1000</p>
                  <p className={`text-xl font-bold bg-gradient-to-r ${platformGradients[platform]} bg-clip-text text-transparent`}>
                    {formatCurrency(priceFor1000)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Mulai dari</p>
                  <p className="text-xl font-bold text-foreground">
                    {formatCurrency(priceForMin)}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Limits */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Batasan Order</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                  <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                    <AlertCircle className="h-4 w-4 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Minimum</p>
                    <p className="font-semibold">{minOrder.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Maximum</p>
                    <p className="font-semibold">{maxOrder.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Fitur Layanan</h4>
              <div className="flex flex-wrap gap-2">
                {averageTime && (
                  <Badge variant="secondary" className="gap-1">
                    <Clock className="h-3 w-3" />
                    Est. {averageTime}
                  </Badge>
                )}
                {refill && (
                  <Badge variant="secondary" className="gap-1 bg-green-100 text-green-700">
                    <RefreshCw className="h-3 w-3" />
                    Refill
                  </Badge>
                )}
                {cancel && (
                  <Badge variant="secondary" className="gap-1 bg-red-100 text-red-700">
                    <XCircle className="h-3 w-3" />
                    Cancel
                  </Badge>
                )}
                {!refill && !cancel && !averageTime && (
                  <span className="text-sm text-muted-foreground">Tidak ada fitur khusus</span>
                )}
              </div>
            </div>

            {/* Description */}
            {description && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Deskripsi</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{description}</p>
              </div>
            )}

            {/* Labels & Tags */}
            {((labels && labels.length > 0) || (tags && tags.length > 0)) && (
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Label & Tags</h4>
                <div className="flex flex-wrap gap-2">
                  {labels?.map(({ label }) => {
                    const LabelIcon = getIcon(label.icon);
                    return (
                      <Badge 
                        key={label.id}
                        className="gap-1"
                        style={{ 
                          backgroundColor: label.bgColor,
                          color: label.color,
                        }}
                      >
                        {LabelIcon && <LabelIcon className="h-3 w-3" />}
                        {label.name}
                      </Badge>
                    );
                  })}
                  {tags?.map(({ tag }) => {
                    const TagIcon = getIcon(tag.icon);
                    return (
                      <Badge 
                        key={tag.id}
                        variant="outline"
                        className="gap-1"
                        style={{
                          backgroundColor: `${tag.bgColor}CC`,
                          color: tag.color,
                          borderColor: tag.color,
                        }}
                      >
                        {TagIcon && <TagIcon className="h-3 w-3" />}
                        {tag.name}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}

            <Separator />

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowDetail(false)}
              >
                Tutup
              </Button>
              <a 
                href={`/order/${id}`}
                onClick={() => handleClickTrack()}
                className={`flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md font-medium text-white bg-gradient-to-r ${platformGradients[platform]} hover:opacity-90 transition-opacity`}
              >
                <ShoppingCart className="h-4 w-4" />
                Order Sekarang
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
