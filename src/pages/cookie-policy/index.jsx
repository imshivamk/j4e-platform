import React from 'react';

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Cookie Policy</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <p className="text-gray-600 text-sm mb-6">Last Updated: January 15, 2026</p>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">What Are Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Cookies are small text files that are placed on your device when you visit our website. They help us provide 
            you with a better experience by remembering your preferences, analyzing site traffic, and personalizing content.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">How We Use Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            J4E uses cookies for the following purposes:
          </p>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Essential Cookies</h3>
              <p className="text-gray-700 text-sm">
                These cookies are necessary for the website to function properly. They enable core functionality such as 
                security, authentication, and accessibility. The website cannot function properly without these cookies.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Performance Cookies</h3>
              <p className="text-gray-700 text-sm">
                These cookies help us understand how visitors interact with our website by collecting and reporting information 
                anonymously. This helps us improve the performance and user experience of our platform.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Functional Cookies</h3>
              <p className="text-gray-700 text-sm">
                These cookies enable enhanced functionality and personalization, such as remembering your preferences, 
                language settings, and login information.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Targeting/Advertising Cookies</h3>
              <p className="text-gray-700 text-sm">
                These cookies are used to deliver advertisements that are relevant to you and your interests. They also help 
                us measure the effectiveness of our advertising campaigns.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Third-Party Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may use third-party service providers who may set cookies on your device to provide their services. 
            These include:
          </p>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Analytics providers (e.g., Google Analytics) to understand user behavior</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Social media platforms for sharing and integration features</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Advertising networks to deliver targeted advertisements</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Managing Cookies</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            You have the right to decide whether to accept or reject cookies. You can exercise your cookie preferences by:
          </p>
          <ul className="space-y-2 text-gray-700 mb-4">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Using our cookie consent tool when you first visit our website</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Adjusting your browser settings to refuse or delete cookies</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Opting out of third-party cookies through their respective websites</span>
            </li>
          </ul>
          <p className="text-gray-600 text-sm">
            Please note that blocking or deleting cookies may impact your experience on our website and limit certain features.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Updates to This Policy</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, operational, 
            or regulatory reasons. We encourage you to review this policy periodically.
          </p>
          <p className="text-gray-700 leading-relaxed">
            If you have questions about our use of cookies, please contact us at <a href="mailto:privacy@j4e.com" className="text-blue-600 hover:underline">privacy@j4e.com</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CookiePolicy;