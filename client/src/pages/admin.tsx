import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import HelpRequestCard from "@/components/help-request-card";

export default function Admin() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    status: "",
    category: "",
    urgency: "",
  });

  // Redirect to home if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Unauthorized",
        description: "Admin access required. Redirecting...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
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

  const { data: helpRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ["/api/help-requests", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);
      if (filters.urgency) params.append('urgency', filters.urgency);
      
      const url = `/api/help-requests?${params.toString()}`;
      const response = await fetch(url, { credentials: "include" });
      if (!response.ok) throw new Error(`${response.status}: ${response.statusText}`);
      return response.json();
    },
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

  const updateRequestStatusMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: string }) => {
      return apiRequest("PATCH", `/api/help-requests/${requestId}/status`, { status });
    },
    onSuccess: (_, { status }) => {
      toast({
        title: "Success",
        description: `Request ${status} successfully!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/help-requests"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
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
      toast({
        title: "Error",
        description: "Failed to update request status. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (requestId: string) => {
    updateRequestStatusMutation.mutate({ requestId, status: 'approved' });
  };

  const handleDeny = (requestId: string) => {
    updateRequestStatusMutation.mutate({ requestId, status: 'cancelled' });
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      status: "",
      category: "",
      urgency: "",
    });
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

  const pendingRequests = helpRequests.filter((req: any) => req.status === 'pending');
  const approvedRequests = helpRequests.filter((req: any) => req.status === 'approved');
  const completedRequests = helpRequests.filter((req: any) => req.status === 'completed');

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

  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-lock text-help-text-light text-4xl mb-4 opacity-50"></i>
              <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                Access Denied
              </h3>
              <p className="text-help-text-light">
                You don't have permission to access the admin panel.
              </p>
            </CardContent>
          </Card>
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
            Admin Dashboard
          </h1>
          <p className="text-help-text-light text-lg">
            Manage help requests and monitor platform activity
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-500 bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-blue-500 text-xl"></i>
              </div>
              <div 
                className="font-poppins font-bold text-2xl text-help-text mb-2"
                data-testid="stat-total-users"
              >
                {stats?.totalUsers?.toLocaleString() || '0'}
              </div>
              <div className="text-help-text-light text-sm">Total Users</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-yellow-500 bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-clock text-yellow-500 text-xl"></i>
              </div>
              <div 
                className="font-poppins font-bold text-2xl text-help-text mb-2"
                data-testid="stat-pending-requests"
              >
                {pendingRequests.length}
              </div>
              <div className="text-help-text-light text-sm">Pending Requests</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-help-green bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check text-help-green text-xl"></i>
              </div>
              <div 
                className="font-poppins font-bold text-2xl text-help-text mb-2"
                data-testid="stat-approved-requests"
              >
                {approvedRequests.length}
              </div>
              <div className="text-help-text-light text-sm">Active Requests</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-purple-500 bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-heart text-purple-500 text-xl"></i>
              </div>
              <div 
                className="font-poppins font-bold text-2xl text-help-text mb-2"
                data-testid="stat-completed-requests"
              >
                {stats?.helpsFulfilled?.toLocaleString() || '0'}
              </div>
              <div className="text-help-text-light text-sm">Completed Helps</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-poppins">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <Select 
                  value={filters.status} 
                  onValueChange={(value) => handleFilterChange("status", value)}
                >
                  <SelectTrigger data-testid="select-status-filter">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select 
                  value={filters.category} 
                  onValueChange={(value) => handleFilterChange("category", value)}
                >
                  <SelectTrigger data-testid="select-category-filter">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Categories</SelectItem>
                    <SelectItem value="financial">Financial</SelectItem>
                    <SelectItem value="physical">Physical Help</SelectItem>
                    <SelectItem value="supplies">Supplies</SelectItem>
                    <SelectItem value="emotional">Emotional Support</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select 
                  value={filters.urgency} 
                  onValueChange={(value) => handleFilterChange("urgency", value)}
                >
                  <SelectTrigger data-testid="select-urgency-filter">
                    <SelectValue placeholder="All Urgency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Urgency</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-sm text-help-text-light" data-testid="text-results-count">
                {helpRequests.length} request{helpRequests.length !== 1 ? 's' : ''} found
              </div>
              <Button 
                variant="outline" 
                onClick={clearFilters}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Requests Management */}
        <Tabs defaultValue="pending" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending" data-testid="tab-pending">
              Pending ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="approved" data-testid="tab-approved">
              Approved ({approvedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed ({completedRequests.length})
            </TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all">
              All ({helpRequests.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-poppins">Pending Approval</CardTitle>
              </CardHeader>
              <CardContent>
                {pendingRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-pending">
                    <i className="fas fa-inbox text-help-text-light text-4xl mb-4 opacity-50"></i>
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                      No pending requests
                    </h3>
                    <p className="text-help-text-light">
                      All requests have been reviewed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingRequests.map((request: any) => (
                      <div key={request.id} className="border rounded-lg p-4" data-testid={`pending-request-${request.id}`}>
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-poppins font-semibold text-lg text-help-text">
                                {request.title}
                              </h4>
                              <div className="flex items-center space-x-2">
                                <Badge className={`px-2 py-1 text-xs ${
                                  request.urgency === 'urgent' ? 'bg-red-100 text-red-800' :
                                  request.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                                }`}>
                                  {request.urgency}
                                </Badge>
                                <Badge className={`px-2 py-1 text-xs ${
                                  request.category === 'financial' ? 'bg-blue-100 text-blue-800' :
                                  request.category === 'physical' ? 'bg-purple-100 text-purple-800' :
                                  request.category === 'supplies' ? 'bg-green-100 text-green-800' :
                                  'bg-pink-100 text-pink-800'
                                }`}>
                                  {request.category}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-help-text-light mb-3">{request.description}</p>
                            <div className="flex items-center text-sm text-help-text-light space-x-4">
                              <span><i className="fas fa-map-marker-alt mr-1"></i>{request.location}</span>
                              <span><i className="fas fa-calendar mr-1"></i>{new Date(request.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end space-x-2 pt-3 border-t">
                          <Button 
                            variant="outline" 
                            onClick={() => handleDeny(request.id)}
                            disabled={updateRequestStatusMutation.isPending}
                            className="text-red-600 hover:bg-red-50"
                            data-testid={`button-deny-${request.id}`}
                          >
                            <i className="fas fa-times mr-2"></i>
                            Deny
                          </Button>
                          <Button 
                            onClick={() => handleApprove(request.id)}
                            disabled={updateRequestStatusMutation.isPending}
                            className="bg-help-green hover:bg-help-green-dark"
                            data-testid={`button-approve-${request.id}`}
                          >
                            <i className="fas fa-check mr-2"></i>
                            Approve
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approved" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-poppins">Approved & Active</CardTitle>
              </CardHeader>
              <CardContent>
                {approvedRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-approved">
                    <i className="fas fa-check-circle text-help-text-light text-4xl mb-4 opacity-50"></i>
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                      No approved requests
                    </h3>
                    <p className="text-help-text-light">
                      Approved requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-2 gap-4">
                    {approvedRequests.map((request: any) => (
                      <div key={request.id} className="border rounded-lg p-4" data-testid={`approved-request-${request.id}`}>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-poppins font-semibold text-help-text">{request.title}</h4>
                          <Badge className="bg-green-100 text-green-800 px-2 py-1 text-xs">
                            Active
                          </Badge>
                        </div>
                        <p className="text-help-text-light text-sm line-clamp-2 mb-3">{request.description}</p>
                        <div className="flex justify-between items-center text-xs text-help-text-light">
                          <span>{request.location}</span>
                          <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-poppins">Completed Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {completedRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-completed">
                    <i className="fas fa-trophy text-help-text-light text-4xl mb-4 opacity-50"></i>
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                      No completed requests yet
                    </h3>
                    <p className="text-help-text-light">
                      Completed requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="grid lg:grid-cols-2 gap-4">
                    {completedRequests.map((request: any) => (
                      <div key={request.id} className="border rounded-lg p-4" data-testid={`completed-request-${request.id}`}>
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-poppins font-semibold text-help-text">{request.title}</h4>
                          <Badge className="bg-blue-100 text-blue-800 px-2 py-1 text-xs">
                            Completed
                          </Badge>
                        </div>
                        <p className="text-help-text-light text-sm line-clamp-2 mb-3">{request.description}</p>
                        <div className="flex justify-between items-center text-xs text-help-text-light">
                          <span>{request.location}</span>
                          <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="all" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-poppins">All Requests</CardTitle>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="text-center py-12">
                    <i className="fas fa-spinner fa-spin text-help-green text-2xl mb-4"></i>
                    <p className="text-help-text-light">Loading requests...</p>
                  </div>
                ) : helpRequests.length === 0 ? (
                  <div className="text-center py-12" data-testid="text-no-requests">
                    <i className="fas fa-inbox text-help-text-light text-4xl mb-4 opacity-50"></i>
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                      No requests found
                    </h3>
                    <p className="text-help-text-light">
                      Try adjusting your filters.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {helpRequests.map((request: any) => (
                      <div key={request.id} className="border rounded-lg p-4" data-testid={`all-request-${request.id}`}>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-poppins font-semibold text-help-text">{request.title}</h4>
                              <Badge className={`px-2 py-1 text-xs ${getStatusColor(request.status)}`}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              </Badge>
                            </div>
                            <p className="text-help-text-light text-sm line-clamp-2 mb-2">{request.description}</p>
                            <div className="flex justify-between items-center text-xs text-help-text-light">
                              <div className="flex items-center space-x-4">
                                <span>{request.location}</span>
                                <span>{request.category}</span>
                                <span>{request.urgency}</span>
                              </div>
                              <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
