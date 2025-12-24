"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  MessageSquare,
  Wallet,
  Settings,
  ChevronDown,
  Menu,
  LogOut,
  Users,
  Tag,
  Activity,
  Bookmark,
} from "lucide-react";
import { signOut } from "next-auth/react";

interface NavItem {
  title: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: { title: string; href: string }[];
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Pemesanan",
    icon: ShoppingCart,
    children: [
      { title: "Status Pemesanan", href: "/dashboard/orders/auto" },
      { title: "Pemesanan Layanan", href: "/dashboard/orders/manual" },
      { title: "Riwayat Pemesanan", href: "/dashboard/orders/history" },
    ],
  },
  {
    title: "Layanan",
    icon: Package,
    children: [
      { title: "Buat Layanan", href: "/dashboard/services/create" },
      { title: "Status Layanan", href: "/dashboard/services/status" },
      { title: "Label & Tag", href: "/dashboard/services/labels-tags" },
      { title: "Traffic Layanan", href: "/dashboard/services/traffic" },
      { title: "Daftar Layanan API", href: "/dashboard/services/api-list" },
      { title: "Sync API", href: "/dashboard/services/sync" },
    ],
  },
  {
    title: "Chatbot AI",
    icon: MessageSquare,
    children: [
      { title: "Live Monitoring", href: "/dashboard/chatbot/live" },
      { title: "Analytics", href: "/dashboard/chatbot/analytics" },
      { title: "Prompts", href: "/dashboard/chatbot/prompts" },
      { title: "Knowledge", href: "/dashboard/chatbot/knowledge-base" },
      { title: "Pengaturan", href: "/dashboard/chatbot/settings" },
    ],
  },
  {
    title: "Keuangan",
    icon: Wallet,
    children: [
      { title: "Overview", href: "/dashboard/finance" },
      { title: "Arus Kas", href: "/dashboard/finance/cashflow" },
      { title: "Transaksi", href: "/dashboard/finance/transactions" },
      { title: "Laporan Profit", href: "/dashboard/finance/reports" },
    ],
  },
  {
    title: "Pelanggan",
    href: "/dashboard/customers",
    icon: Users,
  },
  {
    title: "Promo & Diskon",
    href: "/dashboard/promos",
    icon: Tag,
  },
  {
    title: "Activity Log",
    href: "/dashboard/logs",
    icon: Activity,
  },
  {
    title: "Pengaturan",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

function NavItemComponent({ item, isOpen, onToggle }: {
  item: NavItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const hasChildren = item.children && item.children.length > 0;
  const isActive = item.href ? pathname === item.href :
    item.children?.some(child => pathname === child.href);

  if (hasChildren) {
    return (
      <div className="space-y-1">
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-between",
            isActive && "bg-accent"
          )}
          onClick={onToggle}
        >
          <span className="flex items-center gap-3">
            <item.icon className="h-4 w-4" />
            {item.title}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform",
              isOpen && "rotate-180"
            )}
          />
        </Button>
        {isOpen && (
          <div className="ml-4 space-y-1 border-l pl-4">
            {item.children?.map((child) => (
              <Button
                key={child.href}
                variant="ghost"
                className={cn(
                  "w-full justify-start text-sm",
                  pathname === child.href && "bg-accent"
                )}
                asChild
              >
                <Link href={child.href}>{child.title}</Link>
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Button
      variant="ghost"
      className={cn(
        "w-full justify-start gap-3",
        isActive && "bg-accent"
      )}
      asChild
    >
      <Link href={item.href!}>
        <item.icon className="h-4 w-4" />
        {item.title}
      </Link>
    </Button>
  );
}

function SidebarContent() {
  const [openItems, setOpenItems] = useState<string[]>(["Pemesanan", "Layanan"]);

  const toggleItem = (title: string) => {
    setOpenItems(prev =>
      prev.includes(title)
        ? prev.filter(item => item !== title)
        : [...prev, title]
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            N
          </div>
          <span className="font-bold text-lg">NextGen SMM</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavItemComponent
              key={item.title}
              item={item}
              isOpen={openItems.includes(item.title)}
              onToggle={() => toggleItem(item.title)}
            />
          ))}
        </nav>
      </ScrollArea>
      <div className="border-t p-4">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-red-600 hover:text-red-600 hover:bg-red-50"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden lg:flex h-screen w-64 flex-col border-r bg-background">
      <SidebarContent />
    </aside>
  );
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SidebarContent />
      </SheetContent>
    </Sheet>
  );
}
