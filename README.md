# J4E Platform - Jobs for Entrepreneurs

A comprehensive React-based networking and collaboration platform for entrepreneurs, built with modern web technologies.

## 🚀 Features

- **React 18** - Modern React with improved rendering and concurrent features
- **Vite** - Lightning-fast build tool and development server
- **Redux Toolkit** - State management with simplified Redux setup
- **TailwindCSS** - Utility-first CSS framework with extensive customization
- **React Router v6** - Declarative routing for React applications
- **Supabase** - Backend as a Service (Authentication, Database, Storage, Real-time)
- **Data Visualization** - Integrated D3.js and Recharts for analytics
- **Form Management** - React Hook Form for efficient form handling
- **Animation** - Framer Motion for smooth UI animations
- **Error Boundaries** - Comprehensive error handling for production stability

## 📋 Prerequisites

- Node.js (v14.x or higher)
- npm or yarn
- Supabase account and project setup

## 🛠️ Installation

1. Install dependencies:
   ```bash
   npm install
   ```
   
2. Configure environment variables in `.env`:
   ```
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## 📁 Project Structure

```
j4e-platform/
├── public/             # Static assets
├── src/
│   ├── components/     # Reusable UI components
│   │   ├── ui/        # UI components (Header, Button, Input, etc.)
│   │   └── icons/     # Icon components
│   ├── pages/          # Page components (see sitemap below)
│   ├── services/       # API service layer (Supabase integration)
│   ├── context/        # React Context (AuthContext)
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Third-party library configurations
│   ├── styles/         # Global styles and Tailwind configuration
│   ├── utils/          # Utility functions
│   ├── App.jsx         # Main application component
│   ├── Routes.jsx      # Application routes configuration
│   └── index.jsx       # Application entry point
├── supabase/
│   ├── functions/      # Edge functions (email notifications, OTP)
│   └── migrations/     # Database migrations
├── .env                # Environment variables
├── index.html          # HTML template
├── package.json        # Project dependencies and scripts
├── tailwind.config.js  # Tailwind CSS configuration
└── vite.config.js      # Vite configuration
```

---

## 🗺️ COMPLETE SITEMAP

### **PUBLIC PAGES** (No Authentication Required)

#### 1. **Landing Home** - `/`
**Purpose**: Public homepage showcasing platform features and benefits

**Components**:
- Header (Navigation, Login/Signup CTAs)
- HeroCarousel (Dynamic banner carousel with CTA buttons)
- StatsSection (Platform statistics: members, events, connections)
- FeaturedMembers (Showcase of top members)
- UpcomingEvents (Preview of upcoming events)
- CTASection (Call-to-action for registration)
- Footer (Links, social media, copyright)

**Features**:
- Responsive hero carousel with auto-play
- Real-time platform statistics
- Featured member profiles preview
- Upcoming events preview (limited view)
- Mobile-responsive navigation

**Generation Prompt**:
```
Create a landing page for J4E Platform with:
- Hero carousel component with dynamic banners from Supabase
- Stats section displaying total members, events, and connections
- Featured members grid with profile cards
- Upcoming events preview section
- CTA section encouraging user registration
- Responsive header with navigation and auth buttons
- Footer with platform links and social media
```

---

#### 2. **Authentication** - `/login`
**Purpose**: User login, registration, OTP verification, and password reset

**Components**:
- LoginForm (Email/password login)
- RegisterForm (User registration with role selection)
- OTPVerification (Email OTP verification)
- ForgotPassword (Password reset request)
- ResetSuccess (Password reset confirmation)
- SecurityBadge (Security indicators)

**Features**:
- Email/password authentication via Supabase
- OTP-based email verification
- Role selection (Member, Business Owner, Admin)
- Password strength validation
- Forgot password flow
- Session management
- Form validation with React Hook Form

**Generation Prompt**:
```
Create authentication page with:
- Login form with email/password fields and Supabase auth integration
- Registration form with role selection (Member/Business Owner/Admin)
- OTP verification component for email confirmation
- Forgot password flow with email input and reset link
- Password reset success screen
- Form validation using React Hook Form
- Error handling and loading states
- Redirect to dashboard after successful login
```

---

### **PROTECTED PAGES** (Authentication Required)

#### 3. **Dashboard** - `/dashboard`
**Purpose**: Personalized user dashboard with analytics and quick actions

**Components**:
- QuickActions (Create event, write blog, search members)
- AnalyticsWidgets (Profile views, connection requests, event RSVPs)
- RecentConnections (Latest connections with profile links)
- UpcomingEventsWidget (User's registered events)
- RecentActivityFeed (Activity timeline)
- CollaborationRequests (Pending collaboration invitations)
- Recommendations (Suggested members and events)

**Features**:
- Personalized analytics dashboard
- Quick action buttons for common tasks
- Real-time notifications
- Recent activity feed
- Upcoming events calendar
- Connection recommendations
- Collaboration request management

**Generation Prompt**:
```
Create user dashboard with:
- Quick action cards for creating events, blogs, and searching members
- Analytics widgets showing profile views, connections, and event RSVPs from Supabase
- Recent connections list with profile images and links
- Upcoming events widget with registered events
- Activity feed showing recent platform activities
- Collaboration requests section with accept/decline actions
- Personalized recommendations for members and events
- Real-time notification bell with unread count
```

---

#### 4. **Events Listing** - `/events`
**Purpose**: Browse, search, and filter all platform events

**Components**:
- FilterPanel (Date, category, location, price filters)
- EventsGrid (Grid layout of event cards)
- EventCard (Individual event preview)
- StatsBar (Total events, attendees, cities)

**Features**:
- Event search and filtering
- Category-based filtering (Networking, Workshop, Conference, etc.)
- Date range filtering (Today, This Week, This Month, All)
- Location filtering (Virtual, In-person, Hybrid)
- Price filtering (Free, Paid)
- Event registration
- Pagination
- Mobile-responsive grid

**Generation Prompt**:
```
Create events listing page with:
- Filter panel with date, category, location, and price filters
- Events grid displaying event cards with image, title, date, location, and attendees
- Search bar for event title/description search
- Stats bar showing total events, attendees, and cities
- Event card with RSVP button and event details preview
- Pagination for large event lists
- Mobile-responsive layout with collapsible filters
- Integration with Supabase events table
```

---

#### 5. **Event Creation** - `/event-creation`
**Purpose**: Multi-step event creation wizard

**Components**:
- StepIndicator (Progress indicator for 3 steps)
- BasicDetailsStep (Event title, category, type, date/time)
- EventInformationStep (Description, max attendees, location)
- ReviewPublishStep (Review and publish event)
- SuccessModal (Event creation confirmation)

**Features**:
- 3-step event creation wizard
- Form validation at each step
- Event type selection (Online, In-person, Hybrid)
- Date/time picker
- Location autocomplete
- Image upload for event banner
- Draft saving
- Preview before publishing

**Generation Prompt**:
```
Create multi-step event creation wizard with:
- Step 1: Basic details (title, category, event type, date/time picker)
- Step 2: Event information (description textarea, max attendees, location input, image upload)
- Step 3: Review and publish (summary of all details, edit buttons, publish action)
- Step indicator showing current progress
- Form validation preventing navigation until required fields are filled
- Success modal with event link and sharing options
- Integration with Supabase events table and storage for images
```

---

#### 6. **Event Details** - `/events/:id`
**Purpose**: Detailed event page with registration and discussion

**Components**:
- EventHeader (Event title, date, location, RSVP button)
- EventDescription (Full event description)
- EventOverview (Quick details: type, category, attendees)
- HostSection (Event host profile)
- SpeakersSection (Speaker profiles if applicable)
- AttendeesSection (List of registered attendees)
- DiscussionSection (Event comments and Q&A)
- RelatedEvents (Similar events)
- EventPolicies (Cancellation, refund policies)
- ModificationHistory (Event edit history for admins)
- EventManagementModal (Edit/cancel event for hosts)

**Features**:
- Event registration/RSVP
- Add to calendar functionality
- Share event (social media, email, link)
- Discussion/comments section
- Attendee list with profiles
- Host and speaker profiles
- Related events recommendations
- Event management for hosts (edit, cancel, reschedule)
- Modification history tracking

**Generation Prompt**:
```
Create event details page with:
- Event header with banner image, title, date, location, and RSVP button
- Full event description with rich text formatting
- Event overview sidebar with quick details (type, category, attendees count)
- Host section with profile card and contact button
- Speakers section if event has speakers
- Attendees list showing registered users with profile links
- Discussion section with comments, replies, and Q&A
- Related events carousel at bottom
- Event policies section (cancellation, refund)
- Event management modal for hosts to edit/cancel/reschedule
- Modification history for admins
- Integration with Supabase for event data, attendees, and comments
```

---

#### 7. **Member Directory** - `/directory`
**Purpose**: Browse and search platform members and businesses

**Components**:
- FilterPanel (Industry, location, skills, availability)
- MemberCard (Member profile preview)
- BusinessCard (Business profile preview)
- ConnectModal (Send connection request with message)
- SavedSearchesPanel (Saved search queries)
- SaveSearchModal (Save current search)

**Features**:
- Tab switching (Members / Businesses)
- Advanced filtering (industry, location, skills, stage)
- Member search
- Connection requests
- Save searches
- View saved searches
- Profile quick view
- Pagination

**Generation Prompt**:
```
Create member directory with:
- Tab navigation for Members and Businesses
- Filter panel with industry, location, skills, and availability filters
- Member cards showing profile image, name, title, location, and skills
- Business cards showing logo, name, industry, and description
- Connect button opening modal to send connection request with custom message
- Search bar for member/business name search
- Save search functionality with modal to name and save current filters
- Saved searches panel showing previously saved searches
- Pagination for large result sets
- Integration with Supabase profiles and businesses tables
```

---

#### 8. **Member Profile** - `/profile/:id`
**Purpose**: View other member's public profile

**Components**:
- ProfileHeader (Profile image, name, title, location, connect button)
- AboutSection (Bio and background)
- SkillsSection (Skills and expertise)
- InterestsSection (Interests and industries)
- BusinessSection (Associated business if any)
- ServicesSection (Services offered)
- ConnectionsSection (Mutual connections)
- ActivitySection (Recent activity on platform)
- ContactSection (Contact information)
- CollaborationModal (Send collaboration request)

**Features**:
- View member profile
- Send connection request
- Send collaboration request
- View mutual connections
- View member's events and blogs
- Message member
- View activity history

**Generation Prompt**:
```
Create member profile page with:
- Profile header with cover image, profile picture, name, title, location, and connect button
- About section with bio and background information
- Skills section displaying skill tags with proficiency levels
- Interests section showing industries and topics of interest
- Business section if member owns a business
- Services section listing services offered
- Connections section showing mutual connections
- Activity section with recent posts, events, and blogs
- Contact section with email and social links
- Collaboration modal for sending collaboration requests
- Integration with Supabase profiles, connections, and activities tables
```

---

#### 9. **Business Profile** - `/business/:id`
**Purpose**: View business profile and details

**Components**:
- BusinessHeader (Logo, name, industry, follow button)
- AboutBusinessSection (Company description and mission)
- BusinessStatsSection (Founded year, team size, revenue)
- ServicesSection (Products and services offered)
- FoundersSection (Founder profiles)
- ContactBusinessSection (Contact details and location)

**Features**:
- View business details
- Follow business
- Contact business
- View founders
- View services/products
- View business statistics

**Generation Prompt**:
```
Create business profile page with:
- Business header with cover image, logo, name, industry, and follow button
- About section with company description, mission, and vision
- Business stats showing founded year, team size, and revenue range
- Services section displaying products/services with descriptions
- Founders section with founder profile cards and roles
- Contact section with email, phone, website, and office location
- Integration with Supabase businesses and profiles tables
```

---

#### 10. **User Profile (My Profile)** - `/my-profile`
**Purpose**: View and edit own profile

**Components**:
- ProfileHeader (Editable profile image, cover image, name, title)
- AboutSection (Editable bio and background)
- ActivitySection (User's posts, events, blogs)
- PrivacySettings (Profile visibility settings)

**Features**:
- Edit profile information
- Upload profile and cover images
- Update bio and background
- Privacy settings (profile visibility)
- View own activity history
- Account settings

**Generation Prompt**:
```
Create user profile page with:
- Editable profile header with image upload for profile and cover photos
- Editable about section with bio textarea and background fields
- Activity section showing user's created events, blogs, and posts
- Privacy settings panel for controlling profile visibility
- Form validation and auto-save functionality
- Integration with Supabase profiles table and storage for images
```

---

#### 11. **Blog Listing** - `/blogs`
**Purpose**: Browse and search blog posts

**Components**:
- FilterPanel (Category, date, author filters)
- CategoryFilter (Quick category selection)
- BlogCard (Blog preview with image, title, excerpt)
- FeaturedAuthors (Top blog authors)
- PopularTags (Trending blog tags)

**Features**:
- Blog search
- Category filtering
- Date filtering
- Author filtering
- Tag-based filtering
- Featured authors section
- Popular tags
- Pagination

**Generation Prompt**:
```
Create blog listing page with:
- Filter panel with category, date, and author filters
- Blog cards showing featured image, title, excerpt, author, and date
- Category filter with quick category buttons
- Featured authors section with author cards
- Popular tags section with clickable tag chips
- Search bar for blog title/content search
- Pagination for large blog lists
- Integration with Supabase blogs table
```

---

#### 12. **Blog Detail** - `/blog-detail/:id`
**Purpose**: Read full blog post with comments

**Components**:
- Blog header (Title, author, date, featured image)
- Blog content (Rich text content)
- Author section (Author profile card)
- Comments section (Comments and replies)
- Related blogs (Similar blog posts)

**Features**:
- Read full blog post
- Like blog
- Comment on blog
- Reply to comments
- Share blog
- View author profile
- Related blogs recommendations

**Generation Prompt**:
```
Create blog detail page with:
- Blog header with featured image, title, author info, and publish date
- Full blog content with rich text formatting
- Like and share buttons
- Author section with profile card and follow button
- Comments section with nested replies
- Comment form with text input and submit button
- Related blogs carousel at bottom
- Integration with Supabase blogs, comments, and likes tables
```

---

#### 13. **Blog Creation** - `/blog-creation`
**Purpose**: Create and publish blog posts

**Components**:
- Blog editor (Rich text editor)
- Title input
- Category selection
- Tags input
- Featured image upload
- Preview mode
- Publish/Draft buttons

**Features**:
- Rich text editor for blog content
- Image upload for featured image
- Category selection
- Tag management
- Preview before publishing
- Save as draft
- Publish blog

**Generation Prompt**:
```
Create blog creation page with:
- Title input field
- Rich text editor for blog content (formatting, images, links)
- Category dropdown selection
- Tags input with tag chips
- Featured image upload with preview
- Preview mode to see blog before publishing
- Save as draft button
- Publish button
- Form validation ensuring title and content are provided
- Integration with Supabase blogs table and storage for images
```

---

#### 14. **Messages** - `/messages`
**Purpose**: Real-time messaging between members

**Components**:
- ConversationList (List of conversations)
- ChatArea (Active conversation messages)
- MessageBubble (Individual message)
- MessageInput (Text input with send button)
- EmptyState (No conversations placeholder)

**Features**:
- Real-time messaging
- Conversation list
- Message history
- Typing indicators
- Read receipts
- Search conversations
- Delete conversations

**Generation Prompt**:
```
Create messaging page with:
- Conversation list sidebar showing recent conversations with last message preview
- Chat area displaying messages for selected conversation
- Message bubbles with sender info, timestamp, and read status
- Message input with text field and send button
- Real-time message updates using Supabase real-time subscriptions
- Typing indicators when other user is typing
- Empty state when no conversations exist
- Search functionality for conversations
- Integration with Supabase messages table
```

---

### **ADMIN PAGES** (Admin Role Required)

#### 15. **Admin Dashboard** - `/admin-dashboard`
**Purpose**: Admin overview with platform statistics and management

**Components**:
- Platform statistics (Users, events, blogs, connections)
- Recent activity feed
- User growth chart
- Event analytics
- Content moderation queue
- Quick actions (Manage users, content, settings)

**Features**:
- Platform-wide analytics
- User growth charts
- Event statistics
- Content moderation queue
- Quick access to admin functions
- Recent platform activity

**Generation Prompt**:
```
Create admin dashboard with:
- Statistics cards showing total users, events, blogs, and connections
- User growth chart using Recharts with monthly data
- Event analytics showing upcoming, past, and cancelled events
- Content moderation queue with pending approvals
- Recent activity feed showing platform-wide activities
- Quick action buttons for managing users, content, and settings
- Integration with Supabase for aggregated statistics and analytics
```

---

#### 16. **Content Management** - `/content-management`
**Purpose**: Manage platform content (hero banners, users, moderation)

**Components**:
- HeroBannerManagement (Manage homepage carousel banners)
- ContentModeration (Review and approve/reject content)
- UserManagement (Manage user accounts and roles)

**Features**:
- Hero banner CRUD operations
- Content moderation (approve/reject blogs, events)
- User management (view, edit, suspend users)
- Role assignment
- Bulk actions

**Generation Prompt**:
```
Create content management page with tabs:
- Hero Banner Management: CRUD interface for homepage carousel banners with image upload, title, description, CTA button, and active status
- Content Moderation: Queue of pending blogs and events with approve/reject actions
- User Management: Table of all users with search, filter, edit, suspend, and role assignment actions
- Integration with Supabase hero_banners, blogs, events, and profiles tables
```

---

#### 17. **Admin Settings** - `/admin-settings`
**Purpose**: Platform configuration and settings

**Components**:
- SiteConfiguration (Site name, logo, contact info)
- IntegrationSettings (API keys, third-party integrations)
- EmailTemplates (Manage email notification templates)
- NotificationManagement (Configure notification settings)
- FeatureToggles (Enable/disable platform features)
- AuditLog (View admin action history)
- SecurityPolicy (Password policies, session settings)

**Features**:
- Site configuration
- Email template management
- Notification settings
- Feature toggles
- Audit log viewing
- Security policy configuration
- Integration settings

**Generation Prompt**:
```
Create admin settings page with tabs:
- Site Configuration: Edit site name, logo, contact email, and social links
- Integration Settings: Manage API keys for third-party services
- Email Templates: Edit email templates for notifications (OTP, welcome, event reminders)
- Notification Management: Configure notification preferences and delivery methods
- Feature Toggles: Enable/disable features like messaging, events, blogs
- Audit Log: Table showing admin actions with timestamp, admin, and action details
- Security Policy: Configure password requirements, session timeout, and 2FA settings
- Integration with Supabase admin_settings and audit_logs tables
```

---

### **ERROR PAGES**

#### 18. **Not Found** - `*` (404)
**Purpose**: Handle invalid routes

**Features**:
- 404 error message
- Navigation back to home
- Search functionality

**Generation Prompt**:
```
Create 404 page with:
- Large 404 heading
- "Page not found" message
- Button to return to homepage
- Search bar to find content
- Suggested popular pages links
```

---

## 🔐 Authentication & Authorization

### User Roles:
1. **Member** - Standard user with access to all protected pages
2. **Business Owner** - Member with business profile management
3. **Admin** - Full platform access including admin pages

### Protected Routes:
- All pages except `/` and `/login` require authentication
- Admin pages require `admin` role
- Implemented via `ProtectedRoute` component

---

## 🗄️ Database Schema (Supabase)

### Core Tables:
- `profiles` - User profiles and authentication data
- `businesses` - Business profiles
- `events` - Platform events
- `event_attendees` - Event registrations
- `blogs` - Blog posts
- `comments` - Comments on blogs and events
- `connections` - User connections/network
- `messages` - Direct messages between users
- `notifications` - User notifications
- `hero_banners` - Homepage carousel banners
- `admin_settings` - Platform configuration
- `audit_logs` - Admin action history
- `search_history` - User search history
- `saved_searches` - Saved search queries

---

## 🎨 Styling & Design System

### Tailwind Configuration:
- Custom color palette (primary, secondary, accent)
- Responsive breakpoints (sm, md, lg, xl, 2xl)
- Custom spacing and typography
- Animation utilities

### Component Library:
- Button (Primary, Secondary, Outline variants)
- Input (Text, Email, Password, Textarea)
- Select (Dropdown)
- Checkbox
- Header (Navigation with auth state)
- NotificationBell (Real-time notifications)

---

## 🔧 Services Layer

All Supabase interactions are abstracted into service files:

- `authService.js` - Authentication (login, signup, logout)
- `profileService.js` - User profile management
- `eventService.js` - Event CRUD operations
- `blogService.js` - Blog CRUD operations
- `memberService.js` - Member directory and search
- `connectionService.js` - Connection requests and management
- `messageService.js` - Real-time messaging
- `dashboardService.js` - Dashboard data aggregation
- `adminService.js` - Admin operations
- `searchService.js` - Search and saved searches
- `analyticsService.js` - Platform analytics
- `heroBannerService.js` - Hero banner management
- `emailNotificationService.js` - Email notifications
- `otpService.js` - OTP generation and verification

---

## 🚀 Deployment

### Build for Production:
```bash
npm run build
```

### Environment Variables Required:
```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Deployment Platforms:
- Netlify (Recommended - includes `_redirects` file)
- Vercel
- AWS Amplify
- Any static hosting service

---

## 📝 Development Guidelines

### Adding New Pages:
1. Create page component in `src/pages/[page-name]/index.jsx`
2. Create page-specific components in `src/pages/[page-name]/components/`
3. Add route in `src/Routes.jsx`
4. Wrap with `PageErrorBoundary` for error handling
5. Add `ProtectedRoute` wrapper if authentication required

### Adding New Features:
1. Create service function in appropriate service file
2. Add Supabase query/mutation
3. Implement UI component
4. Add error handling and loading states
5. Test with real data

### Code Standards:
- Functional components with hooks
- PropTypes for type checking
- Error boundaries for production stability
- Loading states for async operations
- Mobile-first responsive design

---

## 🐛 Error Handling

### Error Boundaries:
- `ErrorBoundary` - App-level error boundary
- `PageErrorBoundary` - Page-level error boundary for each route

### Error States:
- Network errors (timeout after 15 seconds)
- Authentication errors (redirect to login)
- Permission errors (show access denied)
- Data loading errors (show retry button)

---

## 🔄 Real-time Features

### Supabase Real-time Subscriptions:
- New messages in conversations
- Notification updates
- Event attendee updates
- Connection request status changes

---

## 📱 Progressive Web App (PWA)

- `manifest.json` configured for PWA
- Service worker ready
- Offline support (future enhancement)

---

## 🙏 Acknowledgments

- Built with [Rocket.new](https://rocket.new)
- Powered by React and Vite
- Styled with Tailwind CSS
- Backend by Supabase

Built with ❤️ on Rocket.new

---

## 📞 Support

For issues or questions, please refer to the documentation or contact the development team.

---

**Last Updated**: January 2026