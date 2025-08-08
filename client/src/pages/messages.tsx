import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import MessageThread from "@/components/message-thread";

export default function Messages() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [match, params] = useRoute("/messages/:requestId?");
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    params?.requestId || null
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Get user's help requests to find conversations
  const { data: userRequests = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "help-requests"],
    enabled: !!user?.id,
    retry: false,
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  // Get all help requests to find ones user has offered help on
  const { data: allRequests = [] } = useQuery({
    queryKey: ["/api/help-requests"],
    retry: false,
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
    },
  });

  // Get help offers to find conversations
  const { data: helpOffers = [] } = useQuery({
    queryKey: ["/api/help-offers"],
    queryFn: async () => {
      // This is a simplified approach - in a real app, you'd have a specific endpoint
      // For now, we'll simulate by checking all requests the user is involved in
      return [];
    },
    enabled: !!user?.id,
    retry: false,
  });

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  const formatTimeAgo = (date: Date | string) => {
    const now = new Date();
    const messageDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - messageDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days}d ago`;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Create conversation list from user's requests
  const conversations = userRequests.filter((request: any) => 
    request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    request.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-help-gray">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="font-poppins font-bold text-3xl text-help-text mb-2" data-testid="text-page-title">
            Messages
          </h1>
          <p className="text-help-text-light text-lg">
            Communicate with helpers and people you're helping
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="font-poppins">Conversations</CardTitle>
                <div className="pt-2">
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full"
                    data-testid="input-search-conversations"
                  />
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                {conversations.length === 0 ? (
                  <div className="text-center py-12 px-6" data-testid="text-no-conversations">
                    <i className="fas fa-comments text-help-text-light text-4xl mb-4 opacity-50"></i>
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                      No conversations yet
                    </h3>
                    <p className="text-help-text-light text-sm">
                      Conversations will appear here when people offer to help with your requests or when you offer help to others.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {conversations.map((request: any) => (
                      <div
                        key={request.id}
                        className={`p-4 hover:bg-help-gray cursor-pointer border-b transition-colors ${
                          selectedRequestId === request.id ? 'bg-help-green bg-opacity-10' : ''
                        }`}
                        onClick={() => setSelectedRequestId(request.id)}
                        data-testid={`conversation-${request.id}`}
                      >
                        <div className="flex items-start">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-semibold text-help-text text-sm truncate">
                                {request.title}
                              </h4>
                              <Badge className={`ml-2 px-2 py-1 text-xs ${getStatusColor(request.status)}`}>
                                {request.status}
                              </Badge>
                            </div>
                            <p className="text-help-text-light text-xs truncate mb-1">
                              {request.description}
                            </p>
                            <div className="flex items-center justify-between text-xs text-help-text-light">
                              <span>{request.location}</span>
                              <span>{formatTimeAgo(request.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Message Thread */}
          <div className="lg:col-span-2">
            {selectedRequestId ? (
              <MessageThread 
                helpRequestId={selectedRequestId} 
                otherUser={undefined} // In a real implementation, you'd pass the other user
              />
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <i className="fas fa-envelope text-help-text-light text-4xl mb-4 opacity-50"></i>
                  <h3 className="font-poppins font-semibold text-lg text-help-text mb-2" data-testid="text-select-conversation">
                    Select a conversation
                  </h3>
                  <p className="text-help-text-light">
                    Choose a conversation from the left to start messaging.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Quick Actions for Mobile */}
        <div className="mt-8 lg:hidden">
          <Card>
            <CardHeader>
              <CardTitle className="font-poppins">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  className="bg-help-green hover:bg-help-green-dark"
                  onClick={() => window.location.href = '/create-request'}
                  data-testid="button-create-request-mobile"
                >
                  <i className="fas fa-plus mr-2"></i>
                  Create Request
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => window.location.href = '/browse-requests'}
                  data-testid="button-browse-requests-mobile"
                >
                  <i className="fas fa-search mr-2"></i>
                  Browse Requests
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Help Section */}
        <div className="mt-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-blue-500 bg-opacity-10 rounded-full flex items-center justify-center mr-4">
                  <i className="fas fa-info-circle text-blue-500 text-xl"></i>
                </div>
                <div>
                  <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                    How Messages Work
                  </h3>
                  <div className="text-help-text-light text-sm space-y-1">
                    <p>• Messages are tied to specific help requests</p>
                    <p>• You can communicate with people who offer to help your requests</p>
                    <p>• You can also message people whose requests you've offered to help</p>
                    <p>• All conversations are monitored for safety and community guidelines</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
