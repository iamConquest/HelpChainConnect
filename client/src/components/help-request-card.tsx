import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { HelpRequest, User } from "@shared/schema";

interface HelpRequestCardProps {
  request: HelpRequest;
  author?: User;
  onOfferHelp?: (requestId: string) => void;
  showOfferButton?: boolean;
}

export default function HelpRequestCard({ 
  request, 
  author, 
  onOfferHelp, 
  showOfferButton = true 
}: HelpRequestCardProps) {
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'financial':
        return 'bg-blue-100 text-blue-800';
      case 'physical':
        return 'bg-purple-100 text-purple-800';
      case 'supplies':
        return 'bg-green-100 text-green-800';
      case 'emotional':
        return 'bg-pink-100 text-pink-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  const formatTimeAgo = (date: Date | string) => {
    const now = new Date();
    const requestDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - requestDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  return (
    <Card 
      className="hover:shadow-xl transition-shadow duration-200" 
      data-testid={`card-help-request-${request.id}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <Avatar className="h-12 w-12">
              <AvatarImage src={author?.profileImageUrl || ""} alt="Author" />
              <AvatarFallback className="bg-help-green text-white">
                {getInitials(author?.firstName, author?.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="ml-3">
              <h4 
                className="font-poppins font-semibold text-help-text" 
                data-testid={`text-author-${request.id}`}
              >
                {author?.firstName && author?.lastName 
                  ? `${author.firstName} ${author.lastName}` 
                  : 'Anonymous User'}
              </h4>
              <p 
                className="text-sm text-help-text-light" 
                data-testid={`text-location-${request.id}`}
              >
                {request.location}
              </p>
              {author?.isVerified && (
                <div className="flex items-center mt-1">
                  <i className="fas fa-shield-alt text-help-green text-xs mr-1"></i>
                  <span className="text-xs text-help-green font-medium">Verified</span>
                </div>
              )}
            </div>
          </div>
          <Badge 
            className={`px-3 py-1 text-xs font-medium ${getUrgencyColor(request.urgency)}`}
            data-testid={`badge-urgency-${request.id}`}
          >
            {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}
          </Badge>
        </div>
        
        <h3 
          className="font-poppins font-semibold text-lg text-help-text mb-3" 
          data-testid={`text-title-${request.id}`}
        >
          {request.title}
        </h3>
        <p 
          className="text-help-text-light mb-4 line-clamp-3" 
          data-testid={`text-description-${request.id}`}
        >
          {request.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Badge 
              className={`px-2 py-1 text-xs font-medium ${getCategoryColor(request.category)}`}
              data-testid={`badge-category-${request.id}`}
            >
              {request.category.charAt(0).toUpperCase() + request.category.slice(1)}
            </Badge>
            <span 
              className="text-sm text-help-text-light" 
              data-testid={`text-time-${request.id}`}
            >
              {formatTimeAgo(request.createdAt!)}
            </span>
          </div>
          {showOfferButton && onOfferHelp && request.status === 'approved' && (
            <Button 
              onClick={() => onOfferHelp(request.id)} 
              className="bg-help-green hover:bg-help-green-dark text-white px-4 py-2 text-sm"
              data-testid={`button-offer-help-${request.id}`}
            >
              Offer Help
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
