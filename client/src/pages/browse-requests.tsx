import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import HelpRequestCard from "@/components/help-request-card";

export default function BrowseRequests() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    urgency: "",
    location: "",
  });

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

  const { data: helpRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ["/api/help-requests", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.urgency) params.append('urgency', filters.urgency);
      if (filters.location) params.append('location', filters.location);
      params.append('status', 'approved'); // Only show approved requests
      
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

  const offerHelpMutation = useMutation({
    mutationFn: async (helpRequestId: string) => {
      return apiRequest("POST", "/api/help-offers", {
        helpRequestId,
        message: "I'd like to help with this request!",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your help offer has been sent! The person in need will be notified.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/help-requests"] });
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
        description: "Failed to send help offer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleOfferHelp = (requestId: string) => {
    offerHelpMutation.mutate(requestId);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      urgency: "",
      location: "",
    });
  };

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
            Browse Help Requests
          </h1>
          <p className="text-help-text-light text-lg">
            Find opportunities to make a difference in your community
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-poppins">Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <Input
                  placeholder="Search requests..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <div>
                <Select 
                  value={filters.category} 
                  onValueChange={(value) => handleFilterChange("category", value)}
                >
                  <SelectTrigger data-testid="select-category-filter">
                    <SelectValue placeholder="Category" />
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
                    <SelectValue placeholder="Urgency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Urgency</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Input
                  placeholder="Location..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange("location", e.target.value)}
                  data-testid="input-location-filter"
                />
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

        {/* Results */}
        {requestsLoading ? (
          <div className="text-center py-12">
            <i className="fas fa-spinner fa-spin text-help-green text-2xl mb-4"></i>
            <p className="text-help-text-light">Loading help requests...</p>
          </div>
        ) : helpRequests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <i className="fas fa-search text-help-text-light text-4xl mb-4 opacity-50"></i>
              <h3 className="font-poppins font-semibold text-lg text-help-text mb-2" data-testid="text-no-results">
                No help requests found
              </h3>
              <p className="text-help-text-light mb-4">
                Try adjusting your filters or check back later for new requests.
              </p>
              <Button onClick={clearFilters} variant="outline">
                Clear All Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {helpRequests.map((request: any) => (
              <HelpRequestCard
                key={request.id}
                request={request}
                onOfferHelp={handleOfferHelp}
                showOfferButton={request.authorId !== user?.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
