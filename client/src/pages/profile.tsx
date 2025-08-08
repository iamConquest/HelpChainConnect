import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/navbar";
import HelpRequestCard from "@/components/help-request-card";

const profileUpdateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  location: z.string().min(3, "Location must be at least 3 characters"),
});

type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>;

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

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

  const form = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      location: user?.location || "",
    },
  });

  // Update form when user data loads
  useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        location: user.location || "",
      });
    }
  }, [user, form]);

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

  const { data: userReviews = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "reviews"],
    enabled: !!user?.id,
    retry: false,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileUpdateForm) => {
      return apiRequest("PATCH", "/api/profile", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your profile has been updated!",
      });
      setIsEditing(false);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileUpdateForm) => {
    updateProfileMutation.mutate(data);
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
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

  const calculateAverageRating = () => {
    if (userReviews.length === 0) return 0;
    const sum = userReviews.reduce((acc: number, review: any) => acc + review.rating, 0);
    return (sum / userReviews.length).toFixed(1);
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
            My Profile
          </h1>
          <p className="text-help-text-light text-lg">
            Manage your account information and view your HelpChain activity
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="font-poppins">Profile Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center mb-6">
                  <Avatar className="h-24 w-24 mx-auto mb-4">
                    <AvatarImage src={user?.profileImageUrl || ""} alt="Profile" />
                    <AvatarFallback className="bg-help-green text-white text-xl">
                      {getInitials(user?.firstName, user?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 
                    className="font-poppins font-semibold text-xl text-help-text"
                    data-testid="text-user-name"
                  >
                    {user?.firstName && user?.lastName 
                      ? `${user.firstName} ${user.lastName}` 
                      : 'Complete Your Profile'}
                  </h3>
                  <p className="text-help-text-light" data-testid="text-user-email">
                    {user?.email}
                  </p>
                  {user?.isVerified && (
                    <div className="flex items-center justify-center mt-2">
                      <i className="fas fa-shield-alt text-help-green mr-1"></i>
                      <span className="text-help-green text-sm font-medium">Verified</span>
                    </div>
                  )}
                </div>

                {!isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-help-text-light">Location</label>
                      <p className="text-help-text" data-testid="text-user-location">
                        {user?.location || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-help-text-light">Member Since</label>
                      <p className="text-help-text" data-testid="text-member-since">
                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                      </p>
                    </div>
                    <Button 
                      onClick={() => setIsEditing(true)} 
                      className="w-full bg-help-green hover:bg-help-green-dark"
                      data-testid="button-edit-profile"
                    >
                      <i className="fas fa-edit mr-2"></i>
                      Edit Profile
                    </Button>
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="form-edit-profile">
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>First Name</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-first-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Last Name</FormLabel>
                            <FormControl>
                              <Input {...field} data-testid="input-last-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="City, State" data-testid="input-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex gap-2">
                        <Button 
                          type="submit" 
                          disabled={updateProfileMutation.isPending}
                          className="flex-1 bg-help-green hover:bg-help-green-dark"
                          data-testid="button-save-profile"
                        >
                          Save
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setIsEditing(false)}
                          data-testid="button-cancel-edit"
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="font-poppins">Your Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div 
                      className="font-poppins font-bold text-2xl text-help-green"
                      data-testid="stat-helps-given"
                    >
                      {user?.helpsGiven || 0}
                    </div>
                    <div className="text-sm text-help-text-light">Helps Given</div>
                  </div>
                  <div className="text-center">
                    <div 
                      className="font-poppins font-bold text-2xl text-help-green"
                      data-testid="stat-helps-received"
                    >
                      {user?.helpsReceived || 0}
                    </div>
                    <div className="text-sm text-help-text-light">Helps Received</div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t text-center">
                  <div className="flex items-center justify-center mb-2">
                    <div className="flex text-help-yellow mr-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i 
                          key={star}
                          className={`fas fa-star ${
                            star <= Math.round(parseFloat(calculateAverageRating())) 
                              ? 'text-help-yellow' 
                              : 'text-gray-300'
                          }`}
                        ></i>
                      ))}
                    </div>
                    <span className="font-semibold" data-testid="text-average-rating">
                      {calculateAverageRating()}
                    </span>
                  </div>
                  <div className="text-sm text-help-text-light" data-testid="text-review-count">
                    {userReviews.length} review{userReviews.length !== 1 ? 's' : ''}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Tabs */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="requests" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="requests" data-testid="tab-requests">My Requests</TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="requests" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-poppins">My Help Requests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userRequests.length === 0 ? (
                      <div className="text-center py-12" data-testid="text-no-requests">
                        <i className="fas fa-inbox text-help-text-light text-4xl mb-4 opacity-50"></i>
                        <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                          No help requests yet
                        </h3>
                        <p className="text-help-text-light mb-4">
                          Create your first help request to get started.
                        </p>
                        <Button className="bg-help-green hover:bg-help-green-dark">
                          Create Request
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userRequests.map((request: any) => (
                          <div key={request.id} className="border rounded-lg p-4" data-testid={`request-${request.id}`}>
                            <div className="flex justify-between items-start mb-3">
                              <h4 className="font-poppins font-semibold text-lg text-help-text">
                                {request.title}
                              </h4>
                              <Badge className={`${getStatusColor(request.status)} px-3 py-1`}>
                                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                              </Badge>
                            </div>
                            <p className="text-help-text-light mb-3 line-clamp-2">
                              {request.description}
                            </p>
                            <div className="flex justify-between items-center text-sm text-help-text-light">
                              <div className="flex items-center space-x-4">
                                <span>{request.location}</span>
                                <span>{request.category}</span>
                                <span>{request.urgency}</span>
                              </div>
                              <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-poppins">Reviews Received</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {userReviews.length === 0 ? (
                      <div className="text-center py-12" data-testid="text-no-reviews">
                        <i className="fas fa-star text-help-text-light text-4xl mb-4 opacity-50"></i>
                        <h3 className="font-poppins font-semibold text-lg text-help-text mb-2">
                          No reviews yet
                        </h3>
                        <p className="text-help-text-light">
                          Reviews will appear here after you help others or receive help.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {userReviews.map((review: any) => (
                          <div key={review.id} className="border rounded-lg p-4" data-testid={`review-${review.id}`}>
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex text-help-yellow">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <i 
                                    key={star}
                                    className={`fas fa-star ${
                                      star <= review.rating ? 'text-help-yellow' : 'text-gray-300'
                                    }`}
                                  ></i>
                                ))}
                              </div>
                              <span className="text-sm text-help-text-light">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            {review.comment && (
                              <p className="text-help-text-light">{review.comment}</p>
                            )}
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
      </div>
    </div>
  );
}
