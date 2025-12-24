"use client";

import { motion } from "framer-motion";
import { 
  Search, 
  FileText, 
  CreditCard, 
  Rocket,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

const steps = [
  {
    icon: Search,
    title: "Pilih Layanan",
    description: "Pilih layanan yang sesuai dengan kebutuhan sosial media Anda dari berbagai pilihan yang tersedia",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: FileText,
    title: "Isi Data",
    description: "Masukkan username atau link profile dan jumlah yang diinginkan. Pastikan data sudah benar",
    color: "from-violet-500 to-purple-500",
  },
  {
    icon: CreditCard,
    title: "Bayar",
    description: "Pilih metode pembayaran yang tersedia: QRIS, Bank Transfer, atau E-Wallet",
    color: "from-orange-500 to-amber-500",
  },
  {
    icon: Rocket,
    title: "Selesai!",
    description: "Pesanan diproses otomatis dan Anda akan menerima notifikasi via WhatsApp",
    color: "from-green-500 to-emerald-500",
  },
];

export function HowToOrderSection() {
  return (
    <section id="cara-order" className="py-20 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/30 to-background" />
      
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
            CARA ORDER
          </motion.span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Mudah Dalam{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              4 Langkah
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Proses pemesanan yang simpel dan cepat untuk kenyamanan Anda
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection line - desktop */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500/20 via-purple-500/40 to-violet-500/20 -translate-y-1/2 z-0" />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 relative z-10">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ 
                  delay: index * 0.15,
                  type: "spring" as const,
                  stiffness: 100,
                  damping: 12,
                }}
                className="relative group"
              >
                {/* Step card */}
                <motion.div
                  whileHover={{ y: -8, scale: 1.02 }}
                  transition={{ type: "spring" as const, stiffness: 400, damping: 15 }}
                  className="relative bg-background rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border hover:shadow-2xl hover:shadow-violet-500/10 transition-all duration-300"
                >
                  {/* Step number */}
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 + 0.2, type: "spring" as const, stiffness: 200 }}
                    className="absolute -top-3 -right-3 md:-top-4 md:-right-4 w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-bold text-sm md:text-base flex items-center justify-center shadow-lg shadow-violet-500/30"
                  >
                    {index + 1}
                  </motion.div>

                  {/* Icon */}
                  <motion.div
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.5 }}
                    className={`mb-3 md:mb-6 w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg`}
                  >
                    <step.icon className="h-6 w-6 md:h-8 md:w-8 text-white" />
                  </motion.div>

                  {/* Content */}
                  <h3 className="text-base md:text-xl font-bold mb-1 md:mb-3 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-xs md:text-sm leading-relaxed">
                    {step.description}
                  </p>

                  {/* Check icon on hover */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    whileHover={{ opacity: 1, scale: 1 }}
                    className="absolute bottom-4 right-4"
                  >
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </motion.div>
                </motion.div>

                {/* Arrow connector - desktop only */}
                {index < steps.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15 + 0.3 }}
                    className="hidden lg:flex absolute top-1/2 -right-4 z-20 -translate-y-1/2"
                  >
                    <div className="w-8 h-8 rounded-full bg-background border-2 border-violet-200 dark:border-violet-800 flex items-center justify-center">
                      <ArrowRight className="h-4 w-4 text-violet-500" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
