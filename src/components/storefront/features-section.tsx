"use client";

import { motion } from "framer-motion";
import { 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  Headphones,
  Clock,
  RefreshCw,
  CheckCircle2,
  Lock
} from "lucide-react";

const features = [
  { 
    icon: ShieldCheck, 
    title: "100% Aman", 
    desc: "Akun Anda dijamin aman tanpa risiko banned atau suspend",
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
  },
  { 
    icon: Zap, 
    title: "Proses Instan", 
    desc: "Pesanan diproses dalam hitungan detik setelah pembayaran",
    color: "from-yellow-500 to-orange-500",
    bgColor: "bg-yellow-500/10",
  },
  { 
    icon: CreditCard, 
    title: "Pembayaran Mudah", 
    desc: "QRIS, Bank Transfer, E-Wallet semua tersedia",
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10",
  },
  { 
    icon: Headphones, 
    title: "Support 24/7", 
    desc: "Tim support siap membantu kapanpun Anda butuhkan",
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-500/10",
  },
  { 
    icon: Clock, 
    title: "Garansi Penuh", 
    desc: "Jaminan refund jika pesanan tidak sesuai",
    color: "from-indigo-500 to-violet-500",
    bgColor: "bg-indigo-500/10",
  },
  { 
    icon: RefreshCw, 
    title: "Auto Refill", 
    desc: "Otomatis isi ulang jika ada penurunan followers",
    color: "from-teal-500 to-green-500",
    bgColor: "bg-teal-500/10",
  },
  { 
    icon: CheckCircle2, 
    title: "Kualitas Terbaik", 
    desc: "Followers dan likes dari akun real dan aktif",
    color: "from-rose-500 to-pink-500",
    bgColor: "bg-rose-500/10",
  },
  { 
    icon: Lock, 
    title: "Privasi Terjaga", 
    desc: "Data Anda aman dan tidak dibagikan ke pihak lain",
    color: "from-slate-500 to-gray-500",
    bgColor: "bg-slate-500/10",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.9 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 12,
    },
  },
};

export function FeaturesSection() {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-50/50 to-transparent dark:via-violet-950/10" />
      
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.span 
            className="inline-block text-sm font-semibold text-violet-600 dark:text-violet-400 mb-4"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            MENGAPA MEMILIH KAMI?
          </motion.span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Keunggulan{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              NextGen SMM
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Kami menyediakan layanan terbaik dengan kualitas premium dan harga terjangkau
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 lg:gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ 
                y: -8, 
                scale: 1.02,
                transition: { type: "spring" as const, stiffness: 400, damping: 10 }
              }}
              className="group relative"
            >
              <div className={`h-full p-4 md:p-6 rounded-xl md:rounded-2xl ${feature.bgColor} backdrop-blur-sm border border-white/20 dark:border-white/5 hover:shadow-xl transition-all duration-300`}>
                {/* Icon with gradient background */}
                <motion.div
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                  className={`mb-3 md:mb-4 w-10 h-10 md:w-14 md:h-14 rounded-lg md:rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg`}
                >
                  <feature.icon className="h-5 w-5 md:h-7 md:w-7 text-white" />
                </motion.div>
                
                <h3 className="font-bold text-sm md:text-lg mb-1 md:mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>

                {/* Hover glow effect */}
                <div className={`absolute inset-0 rounded-xl md:rounded-2xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-xl`} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
