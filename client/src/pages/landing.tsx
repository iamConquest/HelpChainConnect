import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const { data: featuredRequests = [] } = useQuery({
    queryKey: ["/api/help-requests"],
    retry: false,
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <i className="fas fa-hands-helping text-help-green text-2xl mr-2"></i>
                <span className="font-poppins font-bold text-xl text-help-text">HelpChain</span>
              </div>
            </div>
            
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-8">
                <a href="#how-it-works" className="text-help-text hover:text-help-green transition-colors duration-200 font-medium">How It Works</a>
                <a href="#browse-requests" className="text-help-text hover:text-help-green transition-colors duration-200 font-medium">Browse Requests</a>
                <a href="#about" className="text-help-text hover:text-help-green transition-colors duration-200 font-medium">About</a>
              </div>
            </div>

            <div className="flex items-center space-x-4">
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
            </div>

            <div className="md:hidden">
              <button className="text-help-text hover:text-help-green">
                <i className="fas fa-bars text-xl"></i>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-help-gray to-white py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="font-poppins font-bold text-4xl sm:text-5xl lg:text-6xl text-help-text leading-tight mb-6">
                Connecting help to those who <span className="text-help-green">need it most</span>
              </h1>
              <p className="text-xl text-help-text-light mb-8 leading-relaxed">
                Join a community where kindness meets action. Whether you need help or want to help others, HelpChain makes meaningful connections that change lives.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <a 
                  href="/api/login" 
                  className="bg-help-green hover:bg-help-green-dark text-white px-8 py-4 rounded-xl font-poppins font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg text-center"
                  data-testid="button-get-help"
                >
                  <i className="fas fa-hand-paper mr-2"></i>
                  Get Help
                </a>
                <a 
                  href="/api/login" 
                  className="bg-help-yellow hover:bg-yellow-500 text-white px-8 py-4 rounded-xl font-poppins font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg text-center"
                  data-testid="button-offer-help"
                >
                  <i className="fas fa-heart mr-2"></i>
                  Offer Help
                </a>
              </div>

              {/* Live Statistics */}
              <div className="mt-12 grid grid-cols-3 gap-8">
                <div className="text-center">
                  <div 
                    className="font-poppins font-bold text-2xl text-help-green"
                    data-testid="stat-total-users"
                  >
                    {stats?.totalUsers?.toLocaleString() || '0'}
                  </div>
                  <div className="text-sm text-help-text-light font-medium">Registered Users</div>
                </div>
                <div className="text-center">
                  <div 
                    className="font-poppins font-bold text-2xl text-help-green"
                    data-testid="stat-helps-fulfilled"
                  >
                    {stats?.helpsFulfilled?.toLocaleString() || '0'}
                  </div>
                  <div className="text-sm text-help-text-light font-medium">Helps Fulfilled</div>
                </div>
                <div className="text-center">
                  <div 
                    className="font-poppins font-bold text-2xl text-help-green"
                    data-testid="stat-active-volunteers"
                  >
                    {stats?.activeVolunteers?.toLocaleString() || '0'}
                  </div>
                  <div className="text-sm text-help-text-light font-medium">Active Helpers</div>
                </div>
              </div>
            </div>

            <div className="lg:ml-8">
              <img 
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Diverse community members helping each other" 
                className="rounded-2xl shadow-2xl w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-poppins font-bold text-3xl sm:text-4xl text-help-text mb-4">
              How HelpChain Works
            </h2>
            <p className="text-xl text-help-text-light max-w-2xl mx-auto">
              Simple steps to either get the help you need or make a difference in someone's life
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="bg-help-green bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-edit text-help-green text-3xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-xl text-help-text mb-4">Post a Need</h3>
              <p className="text-help-text-light leading-relaxed">
                Describe your situation and the type of help you need. Our community is here to support you with everything from emotional support to practical assistance.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-help-yellow bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-search text-help-yellow text-3xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-xl text-help-text mb-4">Offer Help</h3>
              <p className="text-help-text-light leading-relaxed">
                Browse help requests in your area or expertise. Connect directly with those in need and offer your support, whether it's time, resources, or skills.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-blue-500 bg-opacity-10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-handshake text-blue-500 text-3xl"></i>
              </div>
              <h3 className="font-poppins font-semibold text-xl text-help-text mb-4">Make a Difference</h3>
              <p className="text-help-text-light leading-relaxed">
                Connect safely through our platform, provide help, and build lasting relationships. Every act of kindness creates a ripple effect in our community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Requests Section */}
      <section id="browse-requests" className="py-20 bg-help-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-poppins font-bold text-3xl sm:text-4xl text-help-text mb-4">
              Recent Help Requests
            </h2>
            <p className="text-xl text-help-text-light max-w-2xl mx-auto">
              See how you can make an immediate impact in your community
            </p>
          </div>

          {featuredRequests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-help-text-light text-lg" data-testid="text-no-requests">
                No help requests available at the moment. Be the first to create one!
              </p>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8 mb-12">
              {featuredRequests.slice(0, 3).map((request: any, index: number) => (
                <Card key={request.id} className="bg-white hover:shadow-xl transition-shadow duration-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-12 h-12 bg-help-green rounded-full flex items-center justify-center">
                          <span className="text-white font-poppins font-semibold">
                            {index === 0 ? 'MR' : index === 1 ? 'JD' : 'AS'}
                          </span>
                        </div>
                        <div className="ml-3">
                          <h4 className="font-poppins font-semibold text-help-text">Anonymous User</h4>
                          <p className="text-sm text-help-text-light">{request.location}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        request.urgency === 'urgent' ? 'bg-red-100 text-red-800' :
                        request.urgency === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {request.urgency.charAt(0).toUpperCase() + request.urgency.slice(1)}
                      </span>
                    </div>
                    
                    <h3 className="font-poppins font-semibold text-lg text-help-text mb-3">
                      {request.title}
                    </h3>
                    <p className="text-help-text-light mb-4 line-clamp-3">
                      {request.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          request.category === 'physical' ? 'bg-blue-100 text-blue-800' :
                          request.category === 'emotional' ? 'bg-purple-100 text-purple-800' :
                          request.category === 'supplies' ? 'bg-green-100 text-green-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {request.category.charAt(0).toUpperCase() + request.category.slice(1)}
                        </span>
                        <span className="text-sm text-help-text-light">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <a 
                        href="/api/login" 
                        className="bg-help-green hover:bg-help-green-dark text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200"
                      >
                        Offer Help
                      </a>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center">
            <a 
              href="/api/login" 
              className="bg-help-yellow hover:bg-yellow-500 text-white px-8 py-3 rounded-xl font-poppins font-semibold transition-all duration-200 transform hover:scale-105"
              data-testid="button-view-all"
            >
              View All Requests
            </a>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 bg-gradient-to-r from-help-green to-help-green-dark">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-poppins font-bold text-3xl sm:text-4xl text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-green-100 mb-8 leading-relaxed">
            Join thousands of community members who are changing lives every day. Whether you need help or want to help others, your journey starts here.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/api/login" 
              className="bg-white hover:bg-gray-100 text-help-green px-8 py-4 rounded-xl font-poppins font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              data-testid="button-get-help-cta"
            >
              <i className="fas fa-hand-paper mr-2"></i>
              Get Help Now
            </a>
            <a 
              href="/api/login" 
              className="bg-help-yellow hover:bg-yellow-500 text-white px-8 py-4 rounded-xl font-poppins font-semibold text-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              data-testid="button-start-helping-cta"
            >
              <i className="fas fa-heart mr-2"></i>
              Start Helping
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-help-text text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            <div className="lg:col-span-2">
              <div className="flex items-center mb-4">
                <i className="fas fa-hands-helping text-help-green text-2xl mr-2"></i>
                <span className="font-poppins font-bold text-xl">HelpChain</span>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Connecting help to those who need it most. Building stronger communities through kindness, one connection at a time.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">
                  <i className="fab fa-facebook-f text-xl"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">
                  <i className="fab fa-twitter text-xl"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">
                  <i className="fab fa-instagram text-xl"></i>
                </a>
                <a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">
                  <i className="fab fa-linkedin text-xl"></i>
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-poppins font-semibold text-lg mb-4">Platform</h4>
              <ul className="space-y-2">
                <li><a href="#how-it-works" className="text-gray-300 hover:text-help-green transition-colors duration-200">How It Works</a></li>
                <li><a href="#browse-requests" className="text-gray-300 hover:text-help-green transition-colors duration-200">Browse Requests</a></li>
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Safety Guidelines</a></li>
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Success Stories</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-poppins font-semibold text-lg mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Help Center</a></li>
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Contact Us</a></li>
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Privacy Policy</a></li>
                <li><a href="#" className="text-gray-300 hover:text-help-green transition-colors duration-200">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-600 mt-12 pt-8 text-center">
            <p className="text-gray-300">
              © 2024 HelpChain. All rights reserved. Built with ❤️ for stronger communities.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
