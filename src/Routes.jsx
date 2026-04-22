import React from 'react';
import { BrowserRouter, Routes as RouterRoutes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import { AlertCircle, RefreshCw } from 'lucide-react';

// Public pages
import LandingHome from './pages/landing-home';
import Authentication from './pages/authentication';
import NotFound from './pages/NotFound';
import TermsOfService from './pages/terms-of-service';
import PrivacyPolicy from './pages/privacy-policy';
import AboutUs from './pages/about-us';
import Contact from './pages/contact';
import Careers from './pages/careers';
import Press from './pages/press';
import HelpCenter from './pages/help-center';
import CommunityGuidelines from './pages/community-guidelines';
import CookiePolicy from './pages/cookie-policy';

// Protected pages
import Dashboard from './pages/dashboard';
import EventsListing from './pages/events-listing';
import EventCreation from './pages/event-creation';
import EventDetails from './pages/event-details';
import MemberDirectory from './pages/member-directory';
import MemberProfile from './pages/member-profile';
import BusinessProfile from './pages/business-profile';
import UserProfile from './pages/user-profile';
import BlogListing from './pages/blog-listing';
import BlogDetail from './pages/blog-detail';
import BlogCreation from './pages/blog-creation';
import Messages from './pages/messages';
import J4EProPackages from './pages/j4e-pro-packages';
import SubscriptionManagement from './pages/subscription-management';
import MySubscription from './pages/my-subscription';

// Admin pages
import AdminDashboard from './pages/admin-dashboard';
import ContentManagement from './pages/content-management';
import AdminSettings from './pages/admin-settings';

// Page-level Error Boundary Component
class PageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    });

    if (process.env.NODE_ENV === 'development') {
      console.error('Page Error Boundary caught error:', error, errorInfo);
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state?.hasError) {
      const { fallback, pageName } = this.props;

      if (fallback) {
        return fallback({
          error: this.state?.error,
          resetError: this.handleReset
        });
      }

      return (
        <div className="min-h-[60vh] flex items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="flex justify-center mb-4">
              <div className="bg-red-100 p-4 rounded-full">
                <AlertCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>
            
            <h2 className="text-xl font-semibold text-neutral-800 mb-2">
              {pageName ? `Error loading ${pageName}` : 'Page Error'}
            </h2>
            
            <p className="text-neutral-600 mb-6">
              This section encountered an error. You can try refreshing or return to the previous page.
            </p>

            {process.env.NODE_ENV === 'development' && this.state?.error && (
              <div className="mb-4 text-left bg-red-50 border border-red-200 rounded-lg p-3 max-h-32 overflow-auto">
                <p className="text-xs font-medium text-red-800 mb-1">Error:</p>
                <p className="text-xs text-red-700 font-mono break-all">
                  {this.state?.error?.toString()}
                </p>
              </div>
            )}

            <div className="flex justify-center gap-3">
              <button
                onClick={this.handleReset}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
              >
                <RefreshCw size={16} />
                Retry
              </button>
              <button
                onClick={() => window.history?.back()}
                className="bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props?.children;
  }
}

function Routes() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <RouterRoutes>
          {/* Public Routes */}
          <Route 
            path="/" 
            element={
              <PageErrorBoundary pageName="Home">
                <LandingHome />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/login" 
            element={
              <PageErrorBoundary pageName="Authentication">
                <Authentication />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/authentication" 
            element={
              <PageErrorBoundary pageName="Authentication">
                <Authentication />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/terms-of-service" 
            element={
              <PageErrorBoundary pageName="Terms of Service">
                <TermsOfService />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/privacy-policy" 
            element={
              <PageErrorBoundary pageName="Privacy Policy">
                <PrivacyPolicy />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/about-us" 
            element={
              <PageErrorBoundary pageName="About Us">
                <AboutUs />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/contact" 
            element={
              <PageErrorBoundary pageName="Contact">
                <Contact />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/careers" 
            element={
              <PageErrorBoundary pageName="Careers">
                <Careers />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/press" 
            element={
              <PageErrorBoundary pageName="Press">
                <Press />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/help-center" 
            element={
              <PageErrorBoundary pageName="Help Center">
                <HelpCenter />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/community-guidelines" 
            element={
              <PageErrorBoundary pageName="Community Guidelines">
                <CommunityGuidelines />
              </PageErrorBoundary>
            } 
          />
          <Route 
            path="/cookie-policy" 
            element={
              <PageErrorBoundary pageName="Cookie Policy">
                <CookiePolicy />
              </PageErrorBoundary>
            } 
          />
          
          {/* Protected User Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Dashboard">
                  <Dashboard />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/events"
            element={
              <PageErrorBoundary pageName="Events">
                <EventsListing />
              </PageErrorBoundary>
            }
          />
          <Route
            path="/event-creation"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Event Creation">
                  <EventCreation />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/events/:id"
            element={
              <PageErrorBoundary pageName="Event Details">
                <EventDetails />
              </PageErrorBoundary>
            }
          />
          <Route
            path="/directory"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Member Directory">
                  <MemberDirectory />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/:id"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Member Profile">
                  <MemberProfile />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/:id"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Business Profile">
                  <BusinessProfile />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-profile"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="My Profile">
                  <UserProfile />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blogs"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Blogs">
                  <BlogListing />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blog-creation"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Blog Creation">
                  <BlogCreation />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blog-detail/:id"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Blog Detail">
                  <BlogDetail />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="Messages">
                  <Messages />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requireAdmin>
                <PageErrorBoundary pageName="Admin Dashboard">
                  <AdminDashboard />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/content-management"
            element={
              <ProtectedRoute requireAdmin>
                <PageErrorBoundary pageName="Content Management">
                  <ContentManagement />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-settings"
            element={
              <ProtectedRoute requireAdmin>
                <PageErrorBoundary pageName="Admin Settings">
                  <AdminSettings />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/j4e-pro-packages"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="J4E Pro Packages">
                  <J4EProPackages />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/subscription-management"
            element={
              <ProtectedRoute requireAdmin>
                <PageErrorBoundary pageName="Subscription Management">
                  <SubscriptionManagement />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-subscription"
            element={
              <ProtectedRoute>
                <PageErrorBoundary pageName="My Subscription">
                  <MySubscription />
                </PageErrorBoundary>
              </ProtectedRoute>
            }
          />

          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default Routes;