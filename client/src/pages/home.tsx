import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navbar from "@/components/navbar";
import HelpRequestCard from "@/components/help-request-card";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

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

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: recentRequests = [] } = useQuery({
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

  const { data: userRequests = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "help-requests"],
    enabled: !!user?.id,
    retry: false,
  });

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
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-poppins font-bold text-3xl text-help-text mb-2" data-testid="text-welcome">
            Welcome back, {user?.firstName || 'Friend'}!
          </h1>
          <p className="text-help-text-light text-lg">
            Ready to make a difference in your community today?
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-help-green bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-plus text-help-green text-xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-lg mb-2">Create Request</h3>
              <p className="text-help-text-light text-sm mb-4">Need help with something?</p>
              <Link href="/create-request">
                <Button className="w-full bg-help-green hover:bg-help-green-dark" data-testid="button-create-request">
                  Get Help
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-help-yellow bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-search text-help-yellow text-xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-lg mb-2">Browse Requests</h3>
              <p className="text-help-text-light text-sm mb-4">Find ways to help others</p>
              <Link href="/browse-requests">
                <Button className="w-full bg-help-yellow hover:bg-yellow-500" data-testid="button-browse-requests">
                  Offer Help
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-500 bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-envelope text-blue-500 text-xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-lg mb-2">Messages</h3>
              <p className="text-help-text-light text-sm mb-4">Check your conversations</p>
              <Link href="/messages">
                <Button variant="outline" className="w-full" data-testid="button-messages">
                  View Messages
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow duration-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-500 bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-user text-purple-500 text-xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-lg mb-2">Profile</h3>
              <p className="text-help-text-light text-sm mb-4">Update your information</p>
              <Link href="/profile">
                <Button variant="outline" className="w-full" data-testid="button-profile">
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Stats Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-poppins">Community Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-8">
              <div className="text-center">
                <div 
                  className="font-poppins font-bold text-3xl text-help-green mb-2"
                  data-testid="stat-total-users"
                >
                  {stats?.totalUsers?.toLocaleString() || '0'}
                </div>
                <div className="text-help-text-light">Total Members</div>
              </div>
              <div className="text-center">
                <div 
                  className="font-poppins font-bold text-3xl text-help-green mb-2"
                  data-testid="stat-helps-fulfilled"
                >
                  {stats?.helpsFulfilled?.toLocaleString() || '0'}
                </div>
                <div className="text-help-text-light">Helps Completed</div>
              </div>
              <div className="text-center">
                <div 
                  className="font-poppins font-bold text-3xl text-help-green mb-2"
                  data-testid="stat-active-volunteers"
                >
                  {stats?.activeVolunteers?.toLocaleString() || '0'}
                </div>
                <div className="text-help-text-light">Active Helpers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Your Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="font-poppins">Your Help Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {userRequests.length === 0 ? (
                <div className="text-center py-8 text-help-text-light" data-testid="text-no-user-requests">
                  <i className="fas fa-inbox text-4xl mb-4 opacity-50"></i>
                  <p>You haven't created any help requests yet.</p>
                  <Link href="/create-request">
                    <Button className="mt-4 bg-help-green hover:bg-help-green-dark">
                      Create Your First Request
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {userRequests.slice(0, 3).map((request: any) => (
                    <div key={request.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-help-text">{request.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          request.status === 'approved' ? 'bg-green-100 text-green-800' :
                          request.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                      <p className="text-help-text-light text-sm line-clamp-2">{request.description}</p>
                    </div>
                  ))}
                  {userRequests.length > 3 && (
                    <Link href="/profile">
                      <Button variant="outline" className="w-full">
                        View All Requests
                      </Button>
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Community Requests */}
          <Card>
            <CardHeader>
              <CardTitle className="font-poppins">Recent Community Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {recentRequests.length === 0 ? (
                <div className="text-center py-8 text-help-text-light" data-testid="text-no-community-requests">
                  <i className="fas fa-heart text-4xl mb-4 opacity-50"></i>
                  <p>No recent requests in your community.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentRequests
                    .filter((request: any) => request.status === 'approved')
                    .slice(0, 3)
                    .map((request: any) => (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-help-text">{request.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            request.urgency === 'urgent' ? 'bg-red-100 text-red-800' :
                            request.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {request.urgency}
                          </span>
                        </div>
                        <p className="text-help-text-light text-sm line-clamp-2 mb-3">{request.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-help-text-light">{request.location}</span>
                          <Button size="sm" className="bg-help-green hover:bg-help-green-dark">
                            Offer Help
                          </Button>
                        </div>
                      </div>
                    ))}
                  <Link href="/browse-requests">
                    <Button variant="outline" className="w-full">
                      View All Requests
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
