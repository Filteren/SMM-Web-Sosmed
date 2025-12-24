import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

// API untuk setup admin pertama kali
// Akses: GET /api/setup
export async function GET() {
  try {
    // Cek apakah sudah ada admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } },
    });

    if (existingAdmin) {
      return NextResponse.json({
        success: false,
        message: "Admin sudah ada. Silakan login dengan akun admin yang sudah dibuat.",
        hint: "Email: " + existingAdmin.email,
      });
    }

    // Buat admin baru
    const hashedPassword = await bcrypt.hash("admin123", 12);

    const admin = await prisma.user.create({
      data: {
        email: "admin@nextgensmm.com",
        phone: "6281234567890",
        name: "Admin",
        password: hashedPassword,
        role: "ADMIN",
      },
    });

    // Buat settings default
    await prisma.setting.upsert({
      where: { id: "app_settings" },
      update: {},
      create: {
        id: "app_settings",
        value: {
          appName: "NextGen SMM",
          appDescription: "Platform SMM Panel terpercaya",
          contactWhatsapp: "6281234567890",
          lowBalanceAlert: 50000,
        },
      },
    });

    // Buat sample services
    const sampleServices = [
      {
        providerId: 1001,
        name: "Instagram Followers - Real Indonesia",
        category: "Instagram Followers",
        platform: "INSTAGRAM",
        rateAsli: 15000,
        rateJual: 20000,
        minOrder: 100,
        maxOrder: 10000,
        description: "Followers Instagram real dari Indonesia. Akun harus public.",
        isActive: true,
        isFeatured: true,
      },
      {
        providerId: 1002,
        name: "Instagram Likes - Instant",
        category: "Instagram Likes",
        platform: "INSTAGRAM",
        rateAsli: 5000,
        rateJual: 7500,
        minOrder: 50,
        maxOrder: 50000,
        description: "Likes Instagram dengan kecepatan tinggi.",
        isActive: true,
        isFeatured: true,
      },
      {
        providerId: 2001,
        name: "TikTok Followers - Real",
        category: "TikTok Followers",
        platform: "TIKTOK",
        rateAsli: 12000,
        rateJual: 18000,
        minOrder: 100,
        maxOrder: 10000,
        description: "Followers TikTok real dengan engagement tinggi.",
        isActive: true,
        isFeatured: true,
      },
      {
        providerId: 2002,
        name: "TikTok Views - Fast",
        category: "TikTok Views",
        platform: "TIKTOK",
        rateAsli: 2000,
        rateJual: 3500,
        minOrder: 500,
        maxOrder: 1000000,
        description: "Views TikTok dengan kecepatan tinggi dan stabil.",
        isActive: true,
        isFeatured: false,
      },
      {
        providerId: 3001,
        name: "Facebook Page Likes",
        category: "Facebook Likes",
        platform: "FACEBOOK",
        rateAsli: 25000,
        rateJual: 35000,
        minOrder: 100,
        maxOrder: 10000,
        description: "Likes untuk Facebook Page.",
        isActive: true,
        isFeatured: false,
      },
      {
        providerId: 4001,
        name: "YouTube Views - Real",
        category: "YouTube Views",
        platform: "YOUTUBE",
        rateAsli: 30000,
        rateJual: 45000,
        minOrder: 500,
        maxOrder: 100000,
        description: "Views YouTube real dengan retention tinggi.",
        isActive: true,
        isFeatured: true,
      },
    ];

    for (const service of sampleServices) {
      await prisma.service.upsert({
        where: { providerId: service.providerId },
        update: service,
        create: service,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Setup berhasil!",
      admin: {
        email: admin.email,
        password: "admin123",
      },
      servicesCreated: sampleServices.length,
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Setup gagal",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
