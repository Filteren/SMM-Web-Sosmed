import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getServices } from "@/lib/v1pedia";

export async function GET() {
  try {
    const session = await auth();
    
    if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const services = await getServices();
    return NextResponse.json(services);
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}
