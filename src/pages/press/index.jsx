import React from 'react';

const Press = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Press & Media</h1>
        
        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">About J4E</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            J4E (Join For Events) is a leading professional networking platform that connects professionals, entrepreneurs, 
            and enthusiasts through curated events and meaningful collaborations. Founded with a mission to democratize 
            professional networking, J4E has grown to serve thousands of members across various industries.
          </p>
          <p className="text-gray-700 leading-relaxed">
            Our platform facilitates event discovery, professional connections, knowledge sharing, and collaboration 
            opportunities, helping individuals and businesses grow their networks and achieve their goals.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Press Kit</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Download our press kit for logos, brand assets, and company information.
          </p>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-gray-900">Company Logo Pack</h3>
                <p className="text-gray-600 text-sm">PNG, SVG, and vector formats</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Download
              </button>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-gray-900">Brand Guidelines</h3>
                <p className="text-gray-600 text-sm">PDF format</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Download
              </button>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h3 className="font-semibold text-gray-900">Company Fact Sheet</h3>
                <p className="text-gray-600 text-sm">PDF format</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Download
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Key Facts</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Founded</h3>
              <p className="text-gray-700">2024</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Headquarters</h3>
              <p className="text-gray-700">San Francisco, California</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Active Members</h3>
              <p className="text-gray-700">100+ professionals</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Events Hosted</h3>
              <p className="text-gray-700">100+ events annually</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Industry Focus</h3>
              <p className="text-gray-700">Cross-industry networking</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Platform Type</h3>
              <p className="text-gray-700">Web-based networking platform</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Recent News</h2>
          
          <div className="space-y-4">
            <div className="border-l-4 border-blue-600 pl-4">
              <p className="text-gray-600 text-sm mb-1">January 2026</p>
              <h3 className="font-semibold text-gray-900 mb-2">J4E Launches Enhanced Networking Features</h3>
              <p className="text-gray-700 text-sm">Platform introduces advanced search capabilities and improved member matching algorithms.</p>
            </div>

            <div className="border-l-4 border-blue-600 pl-4">
              <p className="text-gray-600 text-sm mb-1">December 2025</p>
              <h3 className="font-semibold text-gray-900 mb-2">J4E Reaches 100+ Active Members Milestone</h3>
              <p className="text-gray-700 text-sm">Community growth reflects increasing demand for authentic professional networking.</p>
            </div>

            <div className="border-l-4 border-blue-600 pl-4">
              <p className="text-gray-600 text-sm mb-1">November 2025</p>
              <h3 className="font-semibold text-gray-900 mb-2">J4E Pro Subscription Packages Launched</h3>
              <p className="text-gray-700 text-sm">New premium tiers offer enhanced features for power networkers and businesses.</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Media Inquiries</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            For press inquiries, interview requests, or additional information, please contact our media relations team:
          </p>
          <div className="space-y-2">
            <p className="text-gray-700">
              <strong>Email:</strong> <a href="mailto:press@j4e.com" className="text-blue-600 hover:underline">press@j4e.com</a>
            </p>
            <p className="text-gray-700">
              <strong>Phone:</strong> +1 (555) 123-4567
            </p>
            <p className="text-gray-700 mt-4">
              <strong>Media Contact:</strong> Sarah Johnson, Director of Communications
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Follow Us</h2>
          <p className="text-gray-700 leading-relaxed mb-4">
            Stay updated with the latest news and announcements from J4E:
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#" className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              Twitter
            </a>
            <a href="#" className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              LinkedIn
            </a>
            <a href="#" className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              Facebook
            </a>
            <a href="#" className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Press;