"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, CheckCircle, Loader2, Twitter, RefreshCw } from "lucide-react";

export default function TestTwitter() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [twitterConnection, setTwitterConnection] = useState<any>(null);
  
  const [testData, setTestData] = useState({
    message: "Test tweet from Tweeply! 🚀",
    accessToken: "",
  });

  useEffect(() => {
    // Load campaigns from localStorage
    const savedCampaigns = localStorage.getItem('tweeply_campaigns');
    if (savedCampaigns) {
      setCampaigns(JSON.parse(savedCampaigns));
    }

    // Load Twitter connection
    const savedConnection = localStorage.getItem('tweeply_twitter_connection');
    if (savedConnection) {
      const connection = JSON.parse(savedConnection);
      setTwitterConnection(connection);
      if (connection.accessToken) {
        setTestData(prev => ({ ...prev, accessToken: connection.accessToken }));
      }
    }
  }, []);

  const connectTwitter = () => {
    setIsConnecting(true);
    window.location.href = '/api/twitter/auth';
  };

  const testTweet = async () => {
    setIsTesting(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/twitter/test-tweet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData),
      });

      const data = await response.json();
      
      if (response.ok) {
        setResults(data);
      } else {
        setError(data.error + (data.details ? `: ${data.details}` : ''));
      }
    } catch (err) {
      setError('Failed to send test tweet');
    } finally {
      setIsTesting(false);
    }
  };

  const triggerPolling = async (useReal = false) => {
    setIsPolling(true);
    setError(null);

    try {
      if (useReal && testData.accessToken && campaigns.length > 0) {
        // Use real polling endpoint
        const response = await fetch('/api/cron/poll-real', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            campaigns: campaigns,
            accessToken: testData.accessToken
          })
        });

        const data = await response.json();
        
        if (response.ok) {
          setResults(data);
        } else {
          setError(data.error + (data.hint ? ` - ${data.hint}` : ''));
        }
      } else {
        // Use demo polling
        const response = await fetch('/api/cron/poll', {
          headers: {
            'Authorization': 'Bearer demo-secret',
          },
        });

        const data = await response.json();
        
        if (response.ok) {
          setResults(data);
        } else {
          setError(data.error);
        }
      }
    } catch (err) {
      setError('Failed to trigger polling');
    } finally {
      setIsPolling(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Twitter API Test Page</h1>

        {/* Connection Status */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>1. Twitter Connection Status</CardTitle>
            <CardDescription>
              {twitterConnection ? `Connected as ${twitterConnection.username}` : 'Not connected'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {twitterConnection ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded p-4">
                  <p className="text-sm text-green-800">✅ Connected successfully!</p>
                  <p className="text-sm text-green-700 mt-1">Access token is available</p>
                </div>
                <Button
                  onClick={connectTwitter}
                  variant="outline"
                  size="sm"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Reconnect Twitter
                </Button>
              </div>
            ) : (
              <Button
                onClick={connectTwitter}
                disabled={isConnecting}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Twitter className="mr-2 h-4 w-4" />
                {isConnecting ? 'Connecting...' : 'Connect Twitter Account'}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Active Campaigns */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>2. Active Campaigns</CardTitle>
            <CardDescription>
              {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {campaigns.length > 0 ? (
              <div className="space-y-3">
                {campaigns.map((campaign, idx) => (
                  <div key={campaign.id} className="bg-gray-50 rounded p-3 text-sm">
                    <p className="font-medium">Campaign {idx + 1}: {campaign.keyword}</p>
                    <p className="text-gray-600">Tweet ID: {campaign.tweet_id}</p>
                    <p className="text-gray-600">Reply: {campaign.reply_message}</p>
                    <p className="text-gray-600">Status: {campaign.is_active ? '🟢 Active' : '🔴 Paused'}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No campaigns found. Create one in the dashboard first.</p>
            )}
          </CardContent>
        </Card>

        {/* Test Tweet */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>3. Test Tweet (Optional)</CardTitle>
            <CardDescription>
              Send a test tweet to verify your connection
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="accessToken">Access Token</Label>
              <Input
                id="accessToken"
                placeholder="Your access token"
                value={testData.accessToken}
                onChange={(e) => setTestData({ ...testData, accessToken: e.target.value })}
                disabled={!!twitterConnection?.accessToken}
              />
              {twitterConnection?.accessToken && (
                <p className="text-xs text-gray-500">Using token from connection</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Test Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your test tweet"
                value={testData.message}
                onChange={(e) => setTestData({ ...testData, message: e.target.value })}
                className="min-h-[80px]"
              />
            </div>

            <Button
              onClick={testTweet}
              disabled={isTesting || !testData.accessToken || !testData.message}
              className="w-full"
            >
              {isTesting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending Tweet...
                </>
              ) : (
                'Send Test Tweet'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Trigger Polling */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>4. Test Auto-Reply Polling</CardTitle>
            <CardDescription>
              Check for mentions and send auto-replies
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {testData.accessToken && campaigns.length > 0 ? (
              <>
                <Button
                  onClick={() => triggerPolling(true)}
                  disabled={isPolling}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isPolling ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Polling Twitter for Real Mentions...
                    </>
                  ) : (
                    <>
                      <Twitter className="mr-2 h-4 w-4" />
                      Trigger Real Twitter Polling
                    </>
                  )}
                </Button>
                <p className="text-sm text-green-600 text-center">
                  This will check for real mentions and send actual replies!
                </p>
              </>
            ) : (
              <div className="space-y-4">
                <Button
                  onClick={() => triggerPolling(false)}
                  disabled={isPolling}
                  variant="outline"
                  className="w-full"
                >
                  {isPolling ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Running Demo Polling...
                    </>
                  ) : (
                    'Trigger Demo Polling'
                  )}
                </Button>
                {!testData.accessToken && (
                  <p className="text-sm text-amber-600">
                    Connect Twitter to enable real polling
                  </p>
                )}
                {campaigns.length === 0 && (
                  <p className="text-sm text-amber-600">
                    Create a campaign in the dashboard first
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {results && (
          <Card className="mb-8 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle className="h-5 w-5" />
                {results.mode === 'production' ? 'Real Twitter Results' : 'Demo Results'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-sm bg-white p-4 rounded border overflow-x-auto">
                {JSON.stringify(results, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* Error */}
        {error && (
          <Card className="mb-8 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertCircle className="h-5 w-5" />
                Error
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-red-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Test Real Auto-Reply</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded p-4">
              <p className="text-sm font-medium text-blue-900 mb-2">✨ Quick Test Steps:</p>
              <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
                <li>Connect your Twitter account (you'll get an access token)</li>
                <li>Create a campaign in the dashboard with:
                  <ul className="list-disc list-inside ml-6 mt-1">
                    <li>A real tweet URL from your account</li>
                    <li>A keyword like "GUIDE" or "INFO"</li>
                    <li>Your auto-reply message</li>
                  </ul>
                </li>
                <li>Have someone reply to that tweet with your keyword</li>
                <li>Click "Trigger Real Twitter Polling"</li>
                <li>The bot will find the mention and auto-reply!</li>
              </ol>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mt-4">
              <p className="text-sm text-yellow-800">
                <strong>Important:</strong> Make sure you have:
              </p>
              <ul className="list-disc list-inside text-sm text-yellow-700 mt-2">
                <li>Valid Twitter API credentials in .env.local</li>
                <li>Connected your Twitter account</li>
                <li>Created at least one active campaign</li>
                <li>Someone has replied to your tweet with the keyword</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 