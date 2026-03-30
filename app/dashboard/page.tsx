"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Pause, Play, Trash2, Calendar, MessageSquare, Plus, Clock, Settings, Twitter, Check, ExternalLink, AlertCircle, LogOut } from "lucide-react";
import Link from "next/link";

// Demo campaign type
interface Campaign {
  id: string;
  tweet_id: string;
  keyword: string;
  reply_message: string;
  rate_limit: number;
  daily_limit: number;
  is_active: boolean;
  created_at: string;
}

interface TwitterConnection {
  connected: boolean;
  username?: string;
  connectedAt?: string;
  permissions?: string[];
  accessToken?: string; // Added for testing
}

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [isConnectingTwitter, setIsConnectingTwitter] = useState(false);
  const [twitterConnection, setTwitterConnection] = useState<TwitterConnection>({ connected: false });
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [formData, setFormData] = useState({
    tweetUrl: '',
    keyword: '',
    replyMessage: '',
    rateLimit: '10',
    dailyLimit: '100',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // Handle Twitter callback
    const twitterStatus = searchParams.get('twitter');
    const errorParam = searchParams.get('error');
    const connectionData = searchParams.get('data');

    if (twitterStatus === 'connected' && connectionData) {
      try {
        const data = JSON.parse(decodeURIComponent(connectionData));
        setTwitterConnection(data);
        localStorage.setItem('tweeply_twitter_connection', JSON.stringify(data));
        
        // Clean URL
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.delete('twitter');
        newUrl.searchParams.delete('data');
        newUrl.searchParams.delete('error');
        window.history.replaceState({}, '', newUrl);
        
        // Show success message with access token for testing
        if (data.accessToken) {
          alert(`Twitter connected successfully!\n\nUsername: ${data.username}\n\nAccess Token (for testing):\n${data.accessToken}\n\nSave this token to test the auto-reply functionality!`);
        } else {
          alert(`Twitter connected successfully!\n\nUsername: ${data.username}`);
        }
      } catch (e) {
        console.error('Failed to parse connection data:', e);
      }
    }

    if (errorParam) {
      const errorMessages: Record<string, string> = {
        invalid_callback: 'Invalid callback from Twitter',
        invalid_state: 'Security validation failed',
        missing_verifier: 'Missing verification code',
        unauthorized: 'Please sign in first',
        twitter_auth_failed: 'Twitter authentication failed',
      };
      
      setError(errorMessages[errorParam] || 'An error occurred');
      
      // Clean URL
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('error');
      window.history.replaceState({}, '', newUrl);
    }

    // Load campaigns from localStorage for demo
    const savedCampaigns = localStorage.getItem('tweeply_campaigns');
    if (savedCampaigns) {
      setCampaigns(JSON.parse(savedCampaigns));
    }
    
    // Load Twitter connection status
    const savedConnection = localStorage.getItem('tweeply_twitter_connection');
    if (savedConnection) {
      setTwitterConnection(JSON.parse(savedConnection));
    }
    
    setLoading(false);
  };

  const handleSignOut = async () => {
    router.push('/');
  };

  const saveCampaigns = (updatedCampaigns: Campaign[]) => {
    setCampaigns(updatedCampaigns);
    localStorage.setItem('tweeply_campaigns', JSON.stringify(updatedCampaigns));
  };

  const handleTwitterConnect = async () => {
    setIsConnectingTwitter(true);
    setError(null);
    
    try {
      // Use the real Twitter OAuth flow
      window.location.href = '/api/twitter/auth';
    } catch (error) {
      setError('Failed to connect Twitter. Please try again.');
      setIsConnectingTwitter(false);
    }
  };

  const handleTwitterDisconnect = () => {
    if (confirm('Are you sure you want to disconnect your Twitter account?')) {
      setTwitterConnection({ connected: false });
      localStorage.removeItem('tweeply_twitter_connection');
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!twitterConnection.connected) {
      alert('Please connect your Twitter account first');
      return;
    }
    
    // Extract tweet ID from URL
    const tweetIdMatch = formData.tweetUrl.match(/status\/(\d+)/);
    const tweetId = tweetIdMatch ? tweetIdMatch[1] : null;
    
    if (!tweetId) {
      alert('Invalid Tweet URL. Please use a format like: https://twitter.com/username/status/1234567890');
      return;
    }

    const newCampaign: Campaign = {
      id: Date.now().toString(),
      tweet_id: tweetId,
      keyword: formData.keyword,
      reply_message: formData.replyMessage,
      rate_limit: parseInt(formData.rateLimit),
      daily_limit: parseInt(formData.dailyLimit),
      is_active: true,
      created_at: new Date().toISOString(),
    };

    const updatedCampaigns = [...campaigns, newCampaign];
    saveCampaigns(updatedCampaigns);
    
    setShowNewCampaign(false);
    setFormData({
      tweetUrl: '',
      keyword: '',
      replyMessage: '',
      rateLimit: '10',
      dailyLimit: '100',
    });
  };

  const toggleActive = (id: string, isActive: boolean) => {
    const updatedCampaigns = campaigns.map(c => 
      c.id === id ? { ...c, is_active: !isActive } : c
    );
    saveCampaigns(updatedCampaigns);
  };

  const deleteCampaign = (id: string) => {
    if (confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
      const updatedCampaigns = campaigns.filter(c => c.id !== id);
      saveCampaigns(updatedCampaigns);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="text-gray-500">Loading campaigns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-6 py-8 max-w-7xl">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h1 className="text-3xl font-bold">Campaign Dashboard</h1>
              <p className="text-gray-600">
                Welcome to Tweeply
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/test-twitter" className="text-sm text-blue-600 hover:text-blue-700 underline">
                Test Twitter API
              </Link>
              <Button
                onClick={handleSignOut}
                variant="outline"
                size="sm"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Exit Demo
              </Button>
              {twitterConnection.connected ? (
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="px-3 py-1.5 bg-green-50 border-green-200">
                    <Check className="mr-2 h-3 w-3 text-green-600" />
                    <span className="text-green-700">{twitterConnection.username}</span>
                  </Badge>
                  <Button
                    onClick={handleTwitterDisconnect}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    Disconnect
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={handleTwitterConnect}
                  variant="outline"
                  disabled={isConnectingTwitter}
                >
                  <Twitter className="mr-2 h-4 w-4" />
                  {isConnectingTwitter ? 'Connecting...' : 'Connect Twitter'}
                </Button>
              )}
              <Button
                onClick={() => setShowNewCampaign(!showNewCampaign)}
                className="bg-blue-600 hover:bg-blue-700"
                disabled={!twitterConnection.connected}
              >
                <Plus className="mr-2 h-4 w-4" />
                New Campaign
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-red-800">Connection Error</p>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Setup Instructions */}
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Quick Setup:</strong> Make sure you've added your credentials to .env.local:
          </p>
          <ul className="list-disc list-inside text-sm text-blue-700 mt-2">
            <li>Twitter Client ID and Client Secret</li>
            <li>Optionally: Supabase credentials for production</li>
          </ul>
        </div>

        {/* Twitter Connection Info */}
        {twitterConnection.connected && (
          <Card className="mb-8 border-0 shadow-md bg-blue-50">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-blue-900 mb-2">Twitter Account Connected</h3>
                  <p className="text-sm text-blue-700">
                    Connected as: <strong>{twitterConnection.username}</strong>
                  </p>
                  <p className="text-sm text-blue-700">
                    Connected on: {new Date(twitterConnection.connectedAt!).toLocaleDateString()}
                  </p>
                  <div className="mt-3">
                    <p className="text-sm text-blue-700 mb-1">Permissions granted:</p>
                    <div className="flex flex-wrap gap-2">
                      {twitterConnection.permissions?.map((perm) => (
                        <Badge key={perm} variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {twitterConnection.accessToken && (
                    <div className="mt-4 p-3 bg-white rounded border border-blue-200">
                      <p className="text-xs text-blue-800 mb-1">Access Token (for testing):</p>
                      <code className="text-xs break-all">{twitterConnection.accessToken}</code>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* New Campaign Form */}
        {showNewCampaign && (
          <Card className="mb-8 border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Create New Campaign</CardTitle>
              <CardDescription>
                Set up a new auto-reply campaign for your tweet
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCampaign} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="tweetUrl">Tweet URL</Label>
                    <Input
                      id="tweetUrl"
                      placeholder="https://twitter.com/username/status/123..."
                      value={formData.tweetUrl}
                      onChange={(e) => setFormData({ ...formData, tweetUrl: e.target.value })}
                      required
                    />
                    <p className="text-xs text-gray-500">The tweet where people will reply with your keyword</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="keyword">Trigger Keyword</Label>
                    <Input
                      id="keyword"
                      placeholder="GUIDE"
                      value={formData.keyword}
                      onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
                      required
                    />
                    <p className="text-xs text-gray-500">When someone replies with this word, they'll get your auto-reply</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="replyMessage">Auto-Reply Message</Label>
                  <Textarea
                    id="replyMessage"
                    placeholder="Thanks for your interest! Here's your free guide: [link]"
                    value={formData.replyMessage}
                    onChange={(e) => setFormData({ ...formData, replyMessage: e.target.value })}
                    required
                    className="min-h-[100px]"
                  />
                  <p className="text-sm text-gray-500">Keep it under 280 characters</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="rateLimit">Rate Limit (replies/hour)</Label>
                    <Input
                      id="rateLimit"
                      type="number"
                      min="1"
                      max="60"
                      value={formData.rateLimit}
                      onChange={(e) => setFormData({ ...formData, rateLimit: e.target.value })}
                      required
                    />
                    <p className="text-sm text-gray-500">Max replies per hour to avoid spam</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dailyLimit">Daily Limit</Label>
                    <Input
                      id="dailyLimit"
                      type="number"
                      min="1"
                      max="1000"
                      value={formData.dailyLimit}
                      onChange={(e) => setFormData({ ...formData, dailyLimit: e.target.value })}
                      required
                    />
                    <p className="text-sm text-gray-500">Max replies per day</p>
                  </div>
                </div>

                <div className="flex justify-end gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewCampaign(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Create Campaign
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Campaign Stats */}
        {campaigns.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Campaigns</p>
                    <p className="text-2xl font-bold mt-1">{campaigns.length}</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active</p>
                    <p className="text-2xl font-bold mt-1 text-green-600">
                      {campaigns.filter(c => c.is_active).length}
                    </p>
                  </div>
                  <Play className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Paused</p>
                    <p className="text-2xl font-bold mt-1 text-yellow-600">
                      {campaigns.filter(c => !c.is_active).length}
                    </p>
                  </div>
                  <Pause className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Replies</p>
                    <p className="text-2xl font-bold mt-1">0</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Campaigns List */}
        {campaigns.length === 0 ? (
          <Card className="border-0 shadow-lg">
            <CardContent className="text-center py-16">
              <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No campaigns yet</h3>
              <p className="text-gray-600 mb-6">
                {twitterConnection.connected 
                  ? "Create your first campaign to start automating replies"
                  : "Connect your Twitter account to get started"
                }
              </p>
              {twitterConnection.connected ? (
                <Button
                  onClick={() => setShowNewCampaign(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Campaign
                </Button>
              ) : (
                <Button
                  onClick={handleTwitterConnect}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Twitter className="mr-2 h-4 w-4" />
                  Connect Twitter to Get Started
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <Card key={campaign.id} className="border-0 shadow-lg hover:shadow-xl transition-all">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-4">
                        <h3 className="text-xl font-semibold">
                          Keyword: {campaign.keyword}
                        </h3>
                        <Badge
                          variant={campaign.is_active ? "default" : "secondary"}
                          className={campaign.is_active ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                        >
                          {campaign.is_active ? 'Active' : 'Paused'}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Tweet ID: {campaign.tweet_id}</p>
                          <p className="text-gray-600">
                            Rate Limit: {campaign.rate_limit} replies/hour
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">
                            Daily Limit: {campaign.daily_limit} replies/day
                          </p>
                          <p className="text-gray-600 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Created {new Date(campaign.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-sm font-medium text-gray-600 mb-1">Auto-Reply Message:</p>
                        <p className="text-gray-900">{campaign.reply_message}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        onClick={() => toggleActive(campaign.id, campaign.is_active)}
                        variant="outline"
                        size="sm"
                      >
                        {campaign.is_active ? (
                          <>
                            <Pause className="h-4 w-4 mr-1" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 mr-1" />
                            Resume
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={() => deleteCampaign(campaign.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 