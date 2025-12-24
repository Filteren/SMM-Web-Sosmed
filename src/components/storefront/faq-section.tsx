"use client";

import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const faqs = [
  {
    question: "Apakah layanan ini aman untuk akun saya?",
    answer: "Ya, 100% aman! Kami tidak memerlukan password akun Anda. Semua proses dilakukan melalui sistem API resmi dan aman. Akun Anda dijamin tidak akan terkena banned atau suspend.",
  },
  {
    question: "Berapa lama proses pengerjaan?",
    answer: "Proses dimulai secara otomatis dalam hitungan menit setelah pembayaran dikonfirmasi. Waktu penyelesaian bervariasi tergantung jumlah pesanan, biasanya 1-24 jam untuk hasil maksimal.",
  },
  {
    question: "Bagaimana jika followers/likes berkurang?",
    answer: "Kami menyediakan garansi auto-refill untuk layanan tertentu. Jika terjadi penurunan dalam masa garansi, followers/likes akan otomatis terisi kembali tanpa biaya tambahan.",
  },
  {
    question: "Metode pembayaran apa saja yang tersedia?",
    answer: "Kami menerima berbagai metode pembayaran: QRIS (semua bank & e-wallet), Transfer Bank (BCA, BNI, BRI, Mandiri, dll), dan E-Wallet (DANA, OVO, GoPay, ShopeePay).",
  },
  {
    question: "Apakah followers/likes yang didapat real?",
    answer: "Ya! Kami menyediakan followers dan likes dari akun real dan aktif. Bukan bot atau akun fake. Ini memastikan engagement yang berkualitas untuk akun Anda.",
  },
  {
    question: "Bagaimana cara melacak status pesanan?",
    answer: "Anda akan menerima notifikasi otomatis via WhatsApp untuk setiap update status pesanan. Anda juga bisa mengecek status langsung di dashboard akun Anda.",
  },
  {
    question: "Apakah ada minimal order?",
    answer: "Ya, setiap layanan memiliki minimal order yang berbeda. Anda bisa melihat minimal dan maksimal order di halaman detail layanan sebelum melakukan pemesanan.",
  },
  {
    question: "Bagaimana jika ada masalah dengan pesanan?",
    answer: "Tim support kami tersedia 24/7 via WhatsApp. Jika ada masalah dengan pesanan, segera hubungi kami dan kami akan membantu menyelesaikan masalah tersebut.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="py-20 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-violet-50/30 to-background dark:via-violet-950/10" />
      
      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border border-violet-200 dark:border-violet-800 mb-6"
          >
            <HelpCircle className="h-4 w-4 text-violet-500" />
            <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              FAQ
            </span>
          </motion.div>
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Pertanyaan{" "}
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
              Umum
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Jawaban untuk pertanyaan yang sering diajukan pelanggan
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <AccordionItem
                  value={`item-${index}`}
                  className="border rounded-xl px-6 bg-background shadow-sm hover:shadow-md transition-shadow data-[state=open]:shadow-lg data-[state=open]:border-violet-200 dark:data-[state=open]:border-violet-800"
                >
                  <AccordionTrigger className="text-left hover:no-underline py-5">
                    <span className="font-semibold text-base pr-4">
                      {faq.question}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </Accordion>

          {/* Still have questions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 text-center p-8 rounded-2xl bg-gradient-to-br from-violet-500/5 to-indigo-500/5 border border-violet-200 dark:border-violet-800"
          >
            <h3 className="text-xl font-bold mb-2">Masih ada pertanyaan?</h3>
            <p className="text-muted-foreground mb-6">
              Tim support kami siap membantu Anda 24/7
            </p>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg shadow-green-500/25 gap-2"
            >
              <MessageCircle className="h-5 w-5" />
              Chat WhatsApp
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
