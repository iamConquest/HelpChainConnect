import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center" data-testid="link-home">
              <i className="fas fa-hands-helping text-help-green text-2xl mr-2"></i>
              <span className="font-poppins font-bold text-xl text-help-text">HelpChain</span>
            </Link>
          </div>
          
          {isAuthenticated && (
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <Link 
                  href="/browse-requests" 
                  className={`font-medium transition-colors duration-200 ${
                    location === '/browse-requests' 
                      ? 'text-help-green' 
                      : 'text-help-text hover:text-help-green'
                  }`}
                  data-testid="link-browse-requests"
                >
                  Browse Requests
                </Link>
                <Link 
                  href="/create-request" 
                  className={`font-medium transition-colors duration-200 ${
                    location === '/create-request' 
                      ? 'text-help-green' 
                      : 'text-help-text hover:text-help-green'
                  }`}
                  data-testid="link-create-request"
                >
                  Create Request
                </Link>
                {user?.isAdmin && (
                  <Link 
                    href="/admin" 
                    className={`font-medium transition-colors duration-200 ${
                      location === '/admin' 
                        ? 'text-help-green' 
                        : 'text-help-text hover:text-help-green'
                    }`}
                    data-testid="link-admin"
                  >
                    Admin
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4">
            {!isAuthenticated ? (
              <>
                <a 
                  href="/api/login" 
                  className="text-help-text hover:text-help-green font-medium transition-colors duration-200"
                  data-testid="button-signin"
                >
                  Sign In
                </a>
                <a 
                  href="/api/login" 
                  className="bg-help-green hover:bg-help-green-dark text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 transform hover:scale-105"
                  data-testid="button-join"
                >
                  Join HelpChain
                </a>
              </>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-profile-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.profileImageUrl || ""} alt="Profile" />
                      <AvatarFallback className="bg-help-green text-white">
                        {getInitials(user?.firstName, user?.lastName)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" data-testid="link-profile">
                      <i className="fas fa-user mr-2"></i>
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/messages" data-testid="link-messages">
                      <i className="fas fa-envelope mr-2"></i>
                      Messages
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/api/logout" data-testid="button-logout">
                      <i className="fas fa-sign-out-alt mr-2"></i>
                      Log out
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
