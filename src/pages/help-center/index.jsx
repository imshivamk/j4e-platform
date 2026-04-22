import React from 'react';

const HelpCenter = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Help Center</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Welcome to J4E Help Center</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Find answers to common questions and learn how to make the most of your J4E experience. 
            Browse through our frequently asked questions or contact our support team for personalized assistance.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Getting Started</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I create an account?</h3>
              <p className="text-gray-700 text-sm">
                Click the "Join the Community" button on the homepage and fill out the registration form. You'll receive 
                an email verification link to activate your account.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I complete my profile?</h3>
              <p className="text-gray-700 text-sm">
                After logging in, navigate to your profile page and click "Edit Profile." Add your professional information, 
                skills, interests, and a profile photo to help others connect with you.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is J4E free to use?</h3>
              <p className="text-gray-700 text-sm">
                Yes! J4E offers a free membership tier with access to core features. We also offer J4E Pro packages with 
                additional benefits for professionals seeking enhanced networking opportunities.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Events & Networking</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I find events?</h3>
              <p className="text-gray-700 text-sm">
                Browse the Events page to discover upcoming events. Use filters to narrow down by category, date, location, 
                or format (virtual/in-person).
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I RSVP to an event?</h3>
              <p className="text-gray-700 text-sm">
                Click on an event to view details, then click the "RSVP" button. You'll receive a confirmation email with 
                event details and any necessary joining information.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I create my own event?</h3>
              <p className="text-gray-700 text-sm">
                Yes! Navigate to the Event Creation page from your dashboard. Fill in the event details, set the date and time, 
                and publish your event for the community to discover.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I connect with other members?</h3>
              <p className="text-gray-700 text-sm">
                Visit the Member Directory to browse profiles. Click "Connect" on any profile to send a connection request. 
                Once accepted, you can message each other and collaborate.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Account & Privacy</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I change my password?</h3>
              <p className="text-gray-700 text-sm">
                Go to your profile settings and select "Security." Click "Change Password" and follow the prompts to update 
                your credentials.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I control my privacy settings?</h3>
              <p className="text-gray-700 text-sm">
                Navigate to Settings > Privacy to manage who can view your profile, contact you, and see your activity. 
                You can customize visibility for different aspects of your profile.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I delete my account?</h3>
              <p className="text-gray-700 text-sm">
                Go to Settings > Account and select "Delete Account." Please note that this action is permanent and cannot 
                be undone. All your data will be removed from our platform.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Subscriptions & Billing</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">What are J4E Pro packages?</h3>
              <p className="text-gray-700 text-sm">
                J4E Pro packages offer enhanced features including priority event access, advanced search filters, 
                unlimited connections, and exclusive networking opportunities. Visit our Pricing page to learn more.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">How do I upgrade to J4E Pro?</h3>
              <p className="text-gray-700 text-sm">
                Navigate to the J4E Pro Packages page, select your preferred plan, and complete the checkout process. 
                Your benefits will be activated immediately upon successful payment.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I cancel my subscription?</h3>
              <p className="text-gray-700 text-sm">
                Yes, you can cancel your subscription anytime from the My Subscription page. You'll continue to have access 
                to Pro features until the end of your current billing period.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Still Need Help?</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            If you couldn't find the answer you're looking for, our support team is here to help.
          </p>
          <div className="space-y-2">
            <p className="text-gray-700">
              <strong>Email:</strong> <a href="mailto:support@j4e.com" className="text-blue-600 hover:underline">support@j4e.com</a>
            </p>
            <p className="text-gray-700">
              <strong>Response Time:</strong> Within 24 hours
            </p>
            <p className="text-gray-700 mt-4">
              You can also visit our <a href="/contact" className="text-blue-600 hover:underline">Contact page</a> for more ways to reach us.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpCenter;