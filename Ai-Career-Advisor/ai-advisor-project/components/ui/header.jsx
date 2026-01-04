import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import React from 'react'
import Link from "next/link";
import Image from "next/image"; 
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { LayoutDashboard, Stars, ChevronDown, FileText, GraduationCap, PenBox} from "lucide-react";


const Header = () => {
    return(
        <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
            <nav className="container mx-auto px-4 h-16 flex item-center justify-between">
                <Link href='/'>
                    <Image 
                        src='/logo.jpg' 
                        alt="FY Project Logo" 
                        width={200} 
                        height={60} 
                        className="h-30 py-1 w-auto object-contain"
                    />
                </Link>

                <div className="flex items-center space-x-2 md:space-x-4">
                    <SignedIn>
                        <Link href={'/dashboard'}>
                            <Button varient="outline">
                                <LayoutDashboard className="h-4 w-4" />
                                <span className="hidden md:block">
                                    Industry Insights
                                </span>
                            </Button>
                        </Link>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button>
                                <Stars className="h-4 w-4" />
                                <span className="hidden md:block">Growth Tools</span>
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem>
                                <Link href={'/resume'} className="flex items-center gap-2">
                                     <FileText className="h-4 w-4" />
                                    <span>Build Resume</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Link href={'/ai-cover-letter'} className="flex items-center gap-2">
                                    <PenBox className="h-4 w-4" />
                                    Cover Letter
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                                <Link href={'/interview'} className="flex items-center gap-2">
                                    <GraduationCap className="h-4 w-4" />
                                    Interview Prep
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    </SignedIn>
                    <SignedOut>
                        <SignInButton>
                            <Button varient="outline">Sign in</Button>
                        </SignInButton>
                    </SignedOut>
                    <SignedIn>
                        <UserButton 
                        appearance={{
                            elements:{
                                avatarBox: "w-10 h-10",
                                userButtonPopverCard: "shadow-xl",
                                userPreviewMainIdentifier: "font-semibold",
                            },
                        }} 
                        afterSignOutUrl='/'
                        />
                    </SignedIn>
                </div>
            </nav>
        </header>
    )
}

export default Header