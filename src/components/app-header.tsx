import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserNav } from "@/components/user-nav";
import { cn } from "@/lib/utils";
import Link from "next/link";
import logo from "../imgassets/logo34.png";
import Image from "next/image";
export function AppHeader({ className }: { className?: string }) {
  return (
    <header className={cn("sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 no-print", className)}>
      <div className="flex items-center gap-2">
         <div>
            <SidebarTrigger />
         </div>
         <Link href="/dashboard" className="hidden items-center gap-2 md:flex">
            <Image src={logo} alt="PASS Logo" width={34} height={34} />
            <span className="font-bold text-lg text-primary" style={{ color: '#BB9A54' }}>PASS</span>
         </Link>
      </div>

      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex items-center gap-4">
        </div>
        <UserNav />
      </div>
    </header>
  );
}
