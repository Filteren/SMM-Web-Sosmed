import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getBalance } from "@/lib/v1pedia";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await getBalance();
    
    if (result.data?.balance !== undefined) {
      await prisma.apiBalanceLog.create({
        data: {
          balance: typeof result.data.balance === 'number' ? result.data.balance : parseFloat(String(result.data.balance)),
        },
      });
    }

    return NextResponse.json({ balance: result.data?.balance });
  } catch (error) {
    console.error("Error fetching balance:", error);
    return NextResponse.json(
      { error: "Failed to fetch balance" },
      { status: 500 }
    );
  }
}
