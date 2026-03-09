"use client"
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button, buttonVariants } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Stars,
} from "lucide-react";

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";

  const scrollToTools = () => {
    // If we're on the dashboard, scroll to the tools section
    if (pathname === "/dashboard") {
      const section = document.getElementById("tools");
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // If we're not on the dashboard, navigate to dashboard and then scroll
      router.push("/dashboard#tools");
    }
  };

  return (
    <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/">
          <Image
            src="/logo.png"
            alt="FY Project Logo"
            width={100}
            height={30}
            className="h-16 py-1 w-auto object-contain"
          />
        </Link>

        <div className="flex items-center space-x-2 md:space-x-4">
          <SignedIn>
            <Link href={"/dashboard"}>
              <Button variant="outline">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden md:block">Industry Insights</span>
              </Button>
            </Link>

            <Button variant="outline" onClick={scrollToTools}>
              <Stars className="h-4 w-4" />
              <span className="hidden md:block">Tools</span>
            </Button>
          </SignedIn>
          <SignedOut>
            <SignInButton>
              <Button varient="outline">Login</Button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
              afterSignOutUrl="/"
            />
          </SignedIn>
        </div>
      </nav>
    </header>
  );
};

export default Header;
