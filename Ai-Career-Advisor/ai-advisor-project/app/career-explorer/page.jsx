'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Search, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { industries } from '@/data/industries';

export default function CareerExplorerPage() {
  const [expandedIndustry, setExpandedIndustry] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredIndustries = industries.filter(
    (industry) =>
      industry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      industry.subIndustries.some((sub) =>
        sub.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      {/* Header */}
      <section className="w-full py-12 md:py-16 border-b border-white/10">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-primary text-sm font-semibold">
              <Briefcase className="w-4 h-4" />
              EXPLORE CAREERS
            </div>
            <h1 className="text-5xl md:text-6xl font-bold gradient-title">
              Discover Your Industry
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Browse through 50+ industries and explore specialized career paths tailored to your interests.
            </p>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="w-full py-8 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search industries or specializations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>
      </section>

      {/* Industries Grid */}
      <section className="w-full py-12 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto items-start">
            {filteredIndustries.length > 0 ? (
              filteredIndustries.map((industry) => (
                <Card
                  key={industry.id}
                  className="hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden"
                  onClick={() =>
                    setExpandedIndustry(
                      expandedIndustry === industry.id ? null : industry.id
                    )
                  }
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-xl">{industry.name}</CardTitle>
                        <CardDescription>
                          {industry.subIndustries.length} specializations
                        </CardDescription>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-primary transition-transform duration-300 ${
                          expandedIndustry === industry.id ? 'rotate-90' : ''
                        }`}
                      />
                    </div>
                  </CardHeader>

                  {expandedIndustry === industry.id && (
                    <CardContent className="space-y-3">
                      <div className="border-t pt-4">
                        <p className="text-sm font-semibold text-muted-foreground mb-3">
                          Specializations
                        </p>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {industry.subIndustries.map((sub, idx) => (
                            <div
                              key={idx}
                              className="text-sm p-2 rounded bg-muted hover:bg-primary/10 transition-colors"
                            >
                              {sub}
                            </div>
                          ))}
                        </div>
                      </div>

                      <Link href="/career-match" className="block pt-3 border-t">
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                        >
                          Get Recommendations
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No industries found matching "{searchTerm}"
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="w-full py-12 md:py-24 bg-muted/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold">Ready to Explore Your Path?</h2>
            <p className="text-muted-foreground text-lg">
              Get AI-powered career recommendations tailored to your skills and interests.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/career-match">
                <Button size="lg" className="gap-2">
                  AI Career Recommendation
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
