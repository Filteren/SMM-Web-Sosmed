"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  Sparkles, 
  Zap, 
  Star,
  Play,
  Instagram,
  Music,
  Youtube,
  Facebook,
} from "lucide-react";
import { useRef } from "react";

const floatingIcons = [
  { icon: Instagram, color: "from-pink-500 to-purple-500", delay: 0 },
  { icon: Music, color: "from-cyan-500 to-pink-500", delay: 0.2 },
  { icon: Youtube, color: "from-red-500 to-red-600", delay: 0.4 },
  { icon: Facebook, color: "from-blue-500 to-blue-600", delay: 0.6 },
];

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section 
      ref={containerRef}
      className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-violet-50 via-background to-background dark:from-violet-950/20"
    >
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-violet-500/20 via-purple-500/10 to-transparent rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-indigo-500/20 via-blue-500/10 to-transparent rounded-full blur-3xl"
        />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px]" />

      {/* Floating social icons - hidden on mobile */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none hidden md:block">
        {floatingIcons.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
              scale: [1, 1.1, 1],
              y: [0, -20, 0],
            }}
            transition={{
              duration: 4,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`absolute ${
              index === 0 ? "top-1/4 left-[5%]" :
              index === 1 ? "top-1/3 right-[5%]" :
              index === 2 ? "bottom-1/3 left-[8%]" :
              "bottom-1/4 right-[5%]"
            }`}
          >
            <div className={`p-3 lg:p-4 rounded-2xl bg-gradient-to-br ${item.color} shadow-xl`}>
              <item.icon className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        style={{ y, opacity }}
        className="container relative z-10"
      >
        <div className="mx-auto max-w-4xl text-center">
          {/* Animated badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge 
              className="mb-6 py-2 px-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border-violet-200 dark:border-violet-800 backdrop-blur-sm"
              variant="outline"
            >
              <motion.span
                animate={{ rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="mr-2 h-4 w-4 text-violet-500" />
              </motion.span>
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent font-semibold">
                SMM Panel Terpercaya #1 Indonesia
              </span>
              <Star className="ml-2 h-4 w-4 text-amber-500 fill-amber-500" />
            </Badge>
          </motion.div>

          {/* Main heading with gradient animation */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-tight"
          >
            Tingkatkan{" "}
            <span className="relative">
              <span className="relative z-10 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Engagement
              </span>
              <motion.span
                className="absolute -inset-1 bg-gradient-to-r from-violet-600/20 to-indigo-600/20 blur-lg rounded-lg"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </span>
            <br />
            <span className="text-3xl sm:text-4xl lg:text-6xl">
              Sosial Media Anda
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto"
          >
            Dapatkan followers, likes, views, dan engagement untuk 
            <span className="text-pink-500 font-semibold"> Instagram</span>, 
            <span className="text-cyan-500 font-semibold"> TikTok</span>, 
            <span className="text-blue-500 font-semibold"> Facebook</span>, 
            <span className="text-red-500 font-semibold"> YouTube</span> dengan harga terjangkau dan proses instan.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button 
              size="lg" 
              className="h-14 px-8 text-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-xl shadow-violet-500/25 group"
              asChild
            >
              <Link href="#layanan">
                Lihat Layanan
                <motion.span
                  className="ml-2"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5" />
                </motion.span>
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 px-8 text-lg border-2 hover:bg-muted/50 group"
              asChild
            >
              <Link href="#cara-order">
                <Play className="mr-2 h-5 w-5 text-violet-500 group-hover:scale-110 transition-transform" />
                Cara Order
              </Link>
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-8 text-muted-foreground"
          >
            {[
              { label: "10K+", desc: "Pelanggan Puas" },
              { label: "100K+", desc: "Pesanan Selesai" },
              { label: "24/7", desc: "Support Online" },
              { label: "99%", desc: "Rating Positif" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="text-center"
              >
                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  {stat.label}
                </div>
                <div className="text-sm">{stat.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-violet-300 dark:border-violet-700 flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ height: ["20%", "80%", "20%"] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-1 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
