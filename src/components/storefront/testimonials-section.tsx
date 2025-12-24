"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Rina Sari",
    role: "Content Creator",
    avatar: "RS",
    rating: 5,
    text: "Layanan yang sangat memuaskan! Followers Instagram saya naik drastis dan semuanya real. Proses cepat dan harga terjangkau. Highly recommended!",
    platform: "Instagram",
  },
  {
    name: "Ahmad Fauzi",
    role: "Online Shop Owner",
    avatar: "AF",
    rating: 5,
    text: "Sudah 2 tahun pakai NextGen SMM untuk boost toko online saya. Pelayanan konsisten bagus dan support sangat responsif. The best!",
    platform: "TikTok",
  },
  {
    name: "Maya Putri",
    role: "YouTuber",
    avatar: "MP",
    rating: 5,
    text: "Views YouTube saya naik signifikan setelah pakai layanan disini. Yang paling saya suka adalah garansi refill jika ada penurunan.",
    platform: "YouTube",
  },
  {
    name: "Dimas Prakoso",
    role: "Digital Marketer",
    avatar: "DP",
    rating: 5,
    text: "Sebagai digital marketer, saya butuh layanan yang reliable. NextGen SMM memberikan kualitas yang konsisten untuk semua klien saya.",
    platform: "Facebook",
  },
  {
    name: "Siti Nurhayati",
    role: "Influencer",
    avatar: "SN",
    rating: 5,
    text: "Engagement rate saya meningkat setelah menggunakan layanan ini. Followers berkualitas dan tidak ada yang fake. Sangat puas!",
    platform: "Instagram",
  },
  {
    name: "Budi Santoso",
    role: "Business Owner",
    avatar: "BS",
    rating: 5,
    text: "Awalnya ragu, tapi setelah coba langsung percaya. Proses otomatis, tidak perlu menunggu lama. Pembayaran juga mudah via QRIS.",
    platform: "TikTok",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-background to-muted/30" />
      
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
            TESTIMONIAL
          </motion.span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Apa Kata{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Pelanggan Kami
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Ribuan pelanggan telah merasakan manfaat layanan kami
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
            >
              <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-background to-muted/30">
                <CardContent className="p-6 relative">
                  {/* Quote icon */}
                  <Quote className="absolute top-4 right-4 h-8 w-8 text-violet-200 dark:text-violet-800" />

                  {/* Rating */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 + i * 0.05 }}
                      >
                        <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
                      </motion.div>
                    ))}
                  </div>

                  {/* Testimonial text */}
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    "{testimonial.text}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-violet-200 dark:border-violet-800">
                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${testimonial.name}`} />
                      <AvatarFallback className="bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="text-xs px-2 py-1 rounded-full bg-violet-100 dark:bg-violet-900 text-violet-600 dark:text-violet-400 font-medium">
                        {testimonial.platform}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
