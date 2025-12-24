import { Suspense } from "react";
import { Navbar } from "@/components/storefront/navbar";
import { Footer } from "@/components/storefront/footer";
import { HeroSection } from "@/components/storefront/hero-section";
import { FeaturesSection } from "@/components/storefront/features-section";
import { ServicesSection } from "@/components/storefront/services-section";
import { HowToOrderSection } from "@/components/storefront/how-to-order-section";
import { StatsSection } from "@/components/storefront/stats-section";
import { TestimonialsSection } from "@/components/storefront/testimonials-section";
import { FAQSection } from "@/components/storefront/faq-section";
import { CTASection } from "@/components/storefront/cta-section";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ChatWidget } from "@/components/chat-widget/ChatWidget";

function ServicesLoading() {
  return (
    <section className="py-20">
      <div className="container">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="pt-6 space-y-4">
                <Skeleton className="h-12 w-12 rounded-xl" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20 w-full rounded-xl" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Navbar />
      <main className="flex-1 pt-16 lg:pt-20">
        <HeroSection />
        <FeaturesSection />
        <Suspense fallback={<ServicesLoading />}>
          <ServicesSection />
        </Suspense>
        <StatsSection />
        <HowToOrderSection />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}

