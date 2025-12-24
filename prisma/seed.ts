import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@nextgensmm.com" },
    update: {},
    create: {
      email: "admin@nextgensmm.com",
      phone: "6281234567890",
      name: "Admin",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("Created admin user:", admin.email);

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@nextgensmm.com" },
    update: {},
    create: {
      email: "superadmin@nextgensmm.com",
      phone: "6281234567891",
      name: "Super Admin",
      password: hashedPassword,
      role: "SUPER_ADMIN",
    },
  });

  console.log("Created super admin user:", superAdmin.email);

  await prisma.setting.upsert({
    where: { id: "app_settings" },
    update: {},
    create: {
      id: "app_settings",
      value: {
        appName: "NextGen SMM",
        appDescription: "Platform SMM Panel terpercaya untuk meningkatkan engagement sosial media",
        contactWhatsapp: "6281234567890",
        contactEmail: "support@nextgensmm.com",
        lowBalanceAlert: 50000,
        paymentReminderMinutes: 10,
      },
    },
  });

  console.log("Created app settings");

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

  console.log(`Created ${sampleServices.length} sample services`);

  console.log("Database seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
