"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Instagram, MessageCircle, Mail, Sparkles, Heart, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const paymentMethods = [
  { name: "QRIS", color: "from-violet-500 to-purple-500" },
  { name: "BCA", color: "from-blue-500 to-blue-600" },
  { name: "BNI", color: "from-orange-500 to-orange-600" },
  { name: "BRI", color: "from-blue-600 to-blue-700" },
  { name: "DANA", color: "from-blue-400 to-cyan-500" },
  { name: "OVO", color: "from-purple-500 to-purple-600" },
  { name: "GoPay", color: "from-green-500 to-green-600" },
  { name: "ShopeePay", color: "from-orange-500 to-red-500" },
];

const socialLinks = [
  { icon: Instagram, href: "#", label: "Instagram", color: "hover:text-pink-500" },
  { icon: MessageCircle, href: "#", label: "WhatsApp", color: "hover:text-green-500" },
  { icon: Mail, href: "#", label: "Email", color: "hover:text-blue-500" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t bg-gradient-to-b from-background to-muted/30">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container relative py-12 md:py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Brand Section */}
          <motion.div variants={itemVariants} className="lg:col-span-1 space-y-6">
            <Link href="/" className="flex items-center gap-3 group">
              <motion.div
                whileHover={{ scale: 1.05, rotate: 5 }}
                className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25"
              >
                <Sparkles className="h-6 w-6" />
              </motion.div>
              <div className="flex flex-col">
                <span className="font-bold text-2xl bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                  NextGen
                </span>
                <span className="text-xs text-muted-foreground tracking-widest">
                  SMM PANEL
                </span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Platform SMM Panel terpercaya #1 di Indonesia untuk meningkatkan engagement sosial media Anda dengan cepat dan aman.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-muted/50 backdrop-blur-sm text-muted-foreground transition-colors ${social.color}`}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants} className="space-y-4">
            <h4 className="font-bold text-lg">Layanan</h4>
            <ul className="space-y-3">
              {["Instagram", "TikTok", "Facebook", "YouTube", "Twitter"].map((item) => (
                <li key={item}>
                  <Link
                    href="#"
                    className="group flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item}
                    <ArrowUpRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-4">
            <h4 className="font-bold text-lg">Bantuan</h4>
            <ul className="space-y-3">
              {[
                { label: "Cara Order", href: "/#cara-order" },
                { label: "FAQ", href: "/#faq" },
                { label: "Hubungi Kami", href: "#" },
                { label: "Syarat & Ketentuan", href: "#" },
                { label: "Kebijakan Privasi", href: "#" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Payment Methods */}
          <motion.div variants={itemVariants} className="space-y-4">
            <h4 className="font-bold text-lg">Metode Pembayaran</h4>
            <div className="grid grid-cols-4 gap-2">
              {paymentMethods.map((method, i) => (
                <motion.div
                  key={method.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className={`bg-gradient-to-br ${method.color} text-white rounded-lg p-2 text-center text-[10px] font-bold shadow-lg cursor-default`}
                >
                  {method.name}
                </motion.div>
              ))}
            </div>
            <div className="pt-4">
              <Button 
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 gap-2 shadow-lg shadow-green-500/25"
              >
                <MessageCircle className="h-4 w-4" />
                Chat WhatsApp
              </Button>
            </div>
          </motion.div>
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="border-t mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            © {new Date().getFullYear()} NextGen SMM. Made with
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <Heart className="h-4 w-4 text-red-500 fill-red-500" />
            </motion.span>
            in Indonesia
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">
              Syarat & Ketentuan
            </Link>
            <span>•</span>
            <Link href="#" className="hover:text-foreground transition-colors">
              Kebijakan Privasi
            </Link>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
