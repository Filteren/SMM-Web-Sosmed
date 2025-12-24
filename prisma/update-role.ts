import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Update all users to SUPER_ADMIN
  const result = await prisma.user.updateMany({
    data: {
      role: "SUPER_ADMIN",
    },
  });

  console.log(`Updated ${result.count} user(s) to SUPER_ADMIN`);

  // Show all users
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  console.log("Current users:");
  users.forEach((user) => {
    console.log(`- ${user.email} (${user.name}): ${user.role}`);
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
