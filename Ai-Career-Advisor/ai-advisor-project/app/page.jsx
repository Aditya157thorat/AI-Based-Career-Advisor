import HeroSection from "@/components/hero";
import { Button } from "@/components/ui/button";
import { features } from "@/data/features";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import { CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <div>
      <div className="grid-background"></div>

      <HeroSection />
      <section>
        <div>
          <h2>Powerful Tools for Smarter Career Decisions</h2>
          <div>
            {features.map((feature) => (
              <Card key={feature.id}>
                <CardContent>
                  {feature.icon}
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
