"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDemoLogin = async () => {
    setLoading(true);
    
    // For demo, just redirect to dashboard
    // In production, this would use real Supabase auth
    setTimeout(() => {
      router.push("/dashboard");
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome to Tweeply</CardTitle>
            <CardDescription>
              Get started with your Twitter auto-reply campaigns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                onClick={handleDemoLogin}
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Continue to Dashboard"
                )}
              </Button>

              <div className="mt-6 text-center text-sm text-gray-600">
                <p className="bg-yellow-50 border border-yellow-200 rounded p-3">
                  <strong>Demo Mode:</strong> Click continue to access the dashboard. 
                  Add your Twitter API credentials to enable real auto-replies.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 