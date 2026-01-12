import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";


const HeroSection = () => {
  return (
    <section>
      <div>
        <div className="w-full pt-36 md:pt-48 pb-10">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Smarter Career Decisions,
            <br />
            <span className="text-primary">Powered by AI.</span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-xl">
            Analyze skills, explore roles, and plan your future — all in one
            place.
          </p>
        </div>
        <div>
            <Link href="/dashboard">
            <Button size="1g" className="px-2">Get Started</Button>
            </Link>
            <Link href="/hello">
            <Button size="1g" className="px-2">YT Refrence</Button>
            </Link>
        </div>
        <div>
            <div>
                <Image 
                src={"/banner1.jpg"}
                width={1280}
                height={720}
                alt="Aivise Banner"
                className="rounded-1g shadow-2x1 border mx-auto"
                />

        
            </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
