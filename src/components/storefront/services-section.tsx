"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "./service-card";
import { 
  Instagram, 
  Music, 
  Facebook, 
  Youtube, 
  Sparkles,
  ArrowRight,
  Loader2
} from "lucide-react";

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

interface Service {
  id: number;
  providerId: number;
  name: string;
  platform: string;
  category: string;
  rateJual: string;
  minOrder: number;
  maxOrder: number;
  labels?: { label: ServiceLabel }[];
  tags?: { tag: ServiceTag }[];
  averageTime?: string;
  description?: string;
  refill?: boolean;
  cancel?: boolean;
  trafficStats?: TrafficStats | null;
  showStats?: boolean;
  isFeatured: boolean;
}

const platformConfig: Record<string, { 
  icon: React.ReactNode; 
  color: string; 
  bgColor: string;
  gradient: string;
}> = {
  INSTAGRAM: { 
    icon: <Instagram className="h-5 w-5" />, 
    color: "text-pink-500",
    bgColor: "bg-pink-500/10",
    gradient: "from-pink-500 via-purple-500 to-orange-400",
  },
  TIKTOK: { 
    icon: <Music className="h-5 w-5" />, 
    color: "text-cyan-500",
    bgColor: "bg-cyan-500/10",
    gradient: "from-cyan-400 via-pink-500 to-red-500",
  },
  FACEBOOK: { 
    icon: <Facebook className="h-5 w-5" />, 
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    gradient: "from-blue-600 to-blue-400",
  },
  YOUTUBE: { 
    icon: <Youtube className="h-5 w-5" />, 
    color: "text-red-500",
    bgColor: "bg-red-500/10",
    gradient: "from-red-600 to-red-400",
  },
};

export function ServicesSection() {
  const [services, setServices] = useState<Record<string, Service[]>>({});
  const [featuredServices, setFeaturedServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("featured");

  useEffect(() => {
    async function fetchServices() {
      try {
        const res = await fetch("/api/services");
        if (res.ok) {
          const data = await res.json();
          const grouped: Record<string, Service[]> = {};
          const featured: Service[] = [];

          data.forEach((service: Service) => {
            if (!grouped[service.platform]) {
              grouped[service.platform] = [];
            }
            grouped[service.platform].push(service);
            if (service.isFeatured) {
              featured.push(service);
            }
          });

          setServices(grouped);
          setFeaturedServices(featured);
        }
      } catch (error) {
        console.error("Failed to fetch services:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  const platforms = Object.keys(services);

  return (
    <section id="layanan" className="py-20 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-violet-50/30 to-background dark:via-violet-950/10" />
      
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-200 dark:border-violet-800 mb-6"
          >
            <Sparkles className="h-4 w-4 text-violet-500" />
            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              LAYANAN KAMI
            </span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Pilih Layanan{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Terbaik
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Berbagai layanan untuk meningkatkan engagement sosial media Anda
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
          </div>
        ) : platforms.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="max-w-md mx-auto">
              <div className="mb-6 relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 opacity-20"
                />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 text-violet-500" />
              </div>
              <h3 className="text-2xl font-bold mb-2">Segera Hadir!</h3>
              <p className="text-muted-foreground">
                Layanan sedang dalam persiapan. Kami akan segera meluncurkan layanan terbaik untuk Anda.
              </p>
            </div>
          </motion.div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="flex flex-wrap justify-center gap-2 bg-transparent h-auto mb-6 md:mb-10 px-2">
              {featuredServices.length > 0 && (
                <TabsTrigger
                  value="featured"
                  className={`data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-violet-500/25 px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl transition-all duration-300 text-sm md:text-base`}
                >
                  <Sparkles className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                  <span className="hidden sm:inline">Unggulan</span>
                  <span className="sm:hidden">Hot</span>
                  <Badge variant="secondary" className="ml-1 md:ml-2 bg-white/20 text-xs">
                    {featuredServices.length}
                  </Badge>
                </TabsTrigger>
              )}
              {platforms.map((platform) => {
                const config = platformConfig[platform];
                return (
                  <TabsTrigger
                    key={platform}
                    value={platform}
                    className={`data-[state=active]:bg-gradient-to-r data-[state=active]:${config?.gradient || "from-violet-600 to-indigo-600"} data-[state=active]:text-white data-[state=active]:shadow-lg px-3 md:px-6 py-2 md:py-3 rounded-lg md:rounded-xl transition-all duration-300 text-sm md:text-base`}
                  >
                    {config?.icon}
                    <span className="ml-1 md:ml-2 hidden sm:inline">{platform}</span>
                    <Badge variant="secondary" className="ml-1 md:ml-2 bg-white/20 text-xs">
                      {services[platform]?.length || 0}
                    </Badge>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <AnimatePresence mode="wait">
              {featuredServices.length > 0 && (
                <TabsContent value="featured" className="mt-0">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="grid gap-4 md:gap-6 grid-cols-2 lg:grid-cols-4"
                  >
                    {featuredServices.map((service, index) => (
                      <ServiceCard
                        key={service.id}
                        id={service.id}
                        providerId={service.providerId}
                        name={service.name}
                        platform={service.platform}
                        category={service.category}
                        rateJual={service.rateJual}
                        minOrder={service.minOrder}
                        maxOrder={service.maxOrder}
                        labels={service.labels}
                        tags={service.tags}
                        averageTime={service.averageTime}
                        description={service.description}
                        refill={service.refill}
                        cancel={service.cancel}
                        trafficStats={service.trafficStats}
                        showStats={service.showStats}
                        isFeatured={true}
                        index={index}
                      />
                    ))}
                  </motion.div>
                </TabsContent>
              )}

              {platforms.map((platform) => (
                <TabsContent key={platform} value={platform} className="mt-0">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="grid gap-4 md:gap-6 grid-cols-2 lg:grid-cols-4"
                  >
                    {services[platform]?.slice(0, 12).map((service, index) => (
                      <ServiceCard
                        key={service.id}
                        id={service.id}
                        providerId={service.providerId}
                        name={service.name}
                        platform={service.platform}
                        category={service.category}
                        rateJual={service.rateJual}
                        minOrder={service.minOrder}
                        maxOrder={service.maxOrder}
                        labels={service.labels}
                        tags={service.tags}
                        averageTime={service.averageTime}
                        description={service.description}
                        refill={service.refill}
                        cancel={service.cancel}
                        trafficStats={service.trafficStats}
                        showStats={service.showStats}
                        isFeatured={service.isFeatured}
                        index={index}
                      />
                    ))}
                  </motion.div>
                  
                  {services[platform]?.length > 12 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center mt-10"
                    >
                      <Button variant="outline" size="lg" className="group">
                        Lihat Semua {services[platform].length} Layanan
                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </motion.div>
                  )}
                </TabsContent>
              ))}
            </AnimatePresence>
          </Tabs>
        )}
      </div>
    </section>
  );
}
