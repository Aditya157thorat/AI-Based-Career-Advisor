import HeroSection from "@/components/hero";
import { Button } from "@/components/ui/button";
import { features } from "@/data/features";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";
import { howItWorks } from "@/data/howItWorks";

export default function Home() {
  return (
    <div>
      <div className="grid-background"></div>

      <HeroSection />
      <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3x1 font-bold tracking-tighter text-center mb-12">
            Powerful Tools for Smarter Career Decisions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6x1 mx-auto">
            {features.map((feature) => (
              <Card
                key={feature.id}
                className="border-2 hover:border-primary transition-colors duration-300 "
              >
                <CardContent className="pt-6 text-center flex flex-col items-center">
                  <div className="flex flex-col items-center justify-center">
                    {feature.icon}
                    <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                    <p>{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6x1 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4x1 font-bold">Multiple</h3>
              <p className="text-muted-foreground">Industries & Career Paths</p>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4x1 font-bold">1,000+</h3>
              <p className="text-muted-foreground">
                Interview Scenarios Covered
              </p>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4x1 font-bold">High Success</h3>
              <p className="text-muted-foreground">Positive User Outcomes</p>
            </div>
            <div className="flex flex-col items-center justify-center space-y-2">
              <h3 className="text-4x1 font-bold">Always On</h3>
              <p className="text-muted-foreground">AI Support Anytime</p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3x1 mx-auto mb-12">
            <h2 className="text-3x1 font-bold mb-4">How it works</h2>
            <p>Four simple steps to accelarate your career growth</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6x1 mx-auto">
            {howItWorks.map((item,index) => (
              <div>
                <div>
                  {
                    item.icon
                  }
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
