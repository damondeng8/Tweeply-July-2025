"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Zap, TrendingUp, Shield, Clock, Users, BarChart3 } from "lucide-react";

export default function Home() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push('/auth');
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section with StoryBrand Framework */}
      <section className="container mx-auto px-6 pt-20 pb-16 max-w-7xl">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          {/* Headline */}
          <h1 className="text-6xl md:text-7xl font-bold tracking-tight">
            Manychat for X
          </h1>
          
          {/* Subheadline - The Problem */}
          <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Stop losing leads in your Twitter replies. Automatically deliver lead magnets when users comment your trigger word.
          </p>

          {/* VSL Section */}
          <div className="my-12 max-w-3xl mx-auto">
            <div className="aspect-video bg-gray-900 rounded-2xl shadow-2xl flex items-center justify-center">
              {/* Placeholder for VSL */}
              <div className="text-white text-center p-8">
                <p className="text-2xl mb-4">📹 Video Sales Letter</p>
                <p className="text-gray-400">Learn how creators 10x their conversions in 2 minutes</p>
              </div>
            </div>
          </div>

          {/* Primary CTA */}
          <Button
            onClick={handleGetStarted}
            size="lg"
            className="h-16 px-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
          >
            Get Started Free
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
          
          <p className="text-sm text-gray-500">No credit card required • 7-day free trial</p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 py-16 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <p className="text-5xl font-bold text-blue-600">87%</p>
            <p className="text-lg text-gray-600 mt-2">Higher conversion rate</p>
          </div>
          <div className="text-center">
            <p className="text-5xl font-bold text-blue-600">&lt;30s</p>
            <p className="text-lg text-gray-600 mt-2">Average response time</p>
          </div>
          <div className="text-center">
            <p className="text-5xl font-bold text-blue-600">10K+</p>
            <p className="text-lg text-gray-600 mt-2">Leads captured monthly</p>
          </div>
        </div>
      </section>

      {/* How It Works - Vertical Timeline */}
      <section className="container mx-auto px-6 py-20 max-w-4xl">
        <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
        
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          
          {/* Steps */}
          <div className="space-y-12">
            {[
              {
                number: "1",
                title: "Post Your Tweet",
                description: "Share valuable content and mention your lead magnet"
              },
              {
                number: "2", 
                title: "Set Your Trigger Word",
                description: "Choose a keyword like 'GUIDE' or 'TEMPLATE'"
              },
              {
                number: "3",
                title: "Users Comment",
                description: "Interested followers reply with your trigger word"
              },
              {
                number: "4",
                title: "Auto-Reply Delivers",
                description: "Bot instantly sends your lead magnet link"
              }
            ].map((step, index) => (
              <div key={index} className="relative flex items-start">
                <div className="absolute left-0 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xl z-10">
                  {step.number}
                </div>
                <div className="ml-24">
                  <h3 className="text-2xl font-semibold mb-2">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What You Get */}
      <section className="container mx-auto px-6 py-20 max-w-7xl bg-gray-50 rounded-3xl">
        <h2 className="text-4xl font-bold text-center mb-16">What You Get</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <Zap className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Instant Auto-Reply</h3>
              <p className="text-gray-600">Respond in seconds, not hours. Never miss a lead again.</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <Shield className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Smart Rate Limiting</h3>
              <p className="text-gray-600">Avoid spam flags with intelligent reply throttling.</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-3">Conversion Analytics</h3>
              <p className="text-gray-600">Track performance and optimize your campaigns.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="container mx-auto px-6 py-20 max-w-4xl text-center">
        <h2 className="text-4xl font-bold mb-6">Ready to 10x Your Twitter Conversions?</h2>
        <p className="text-xl text-gray-600 mb-8">Join 1,000+ creators automating their lead generation</p>
        
        <Button
          onClick={handleGetStarted}
          size="lg"
          className="h-16 px-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all"
        >
          Start Your Free Trial
          <ArrowRight className="ml-3 h-6 w-6" />
        </Button>
        
        <div className="flex items-center justify-center gap-8 mt-12 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span>Cancel anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span>24/7 support</span>
          </div>
        </div>
      </section>
    </div>
  );
} 