import React, { useState, useEffect } from 'react';
import pageContentService from '../../services/pageContentService';

const Contact = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const data = await pageContentService?.getBySlug('contact');
      setContent(data);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">Error: {error}</p>
        </div>
      </div>
    );
  }

  if (!content) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Content not found</p>
        </div>
      </div>
    );
  }

  const { intro, contacts, office, faq } = content?.content;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-6">{content?.pageTitle}</h1>
        
        {intro && (
          <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{intro?.title}</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              {intro?.content}
            </p>

            {contacts && (
              <div className="space-y-6">
                {contacts?.map((contact, index) => (
                  <div key={index}>
                    <h3 className="font-semibold text-gray-900 mb-2">{contact?.title}</h3>
                    {contact?.email && (
                      <p className="text-gray-700">
                        Email: <a href={`mailto:${contact?.email}`} className="text-blue-600 hover:underline">{contact?.email}</a>
                      </p>
                    )}
                    {contact?.phone && (
                      <p className="text-gray-700">Phone: {contact?.phone}</p>
                    )}
                    {contact?.note && (
                      <p className="text-gray-600 text-sm mt-1">{contact?.note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {office && (
          <div className="bg-white rounded-lg shadow-sm p-8 mb-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{office?.title}</h2>
            <p className="text-gray-700 leading-relaxed mb-2" style={{ whiteSpace: 'pre-line' }}>
              {office?.address}
            </p>
            {office?.hours && (
              <p className="text-gray-600 text-sm mt-4">
                {office?.hours}
              </p>
            )}
          </div>
        )}

        {faq && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{faq?.title}</h2>
            {faq?.content?.split('\n\n')?.map((paragraph, index) => (
              <p key={index} className="text-gray-700 leading-relaxed mb-4">
                {paragraph?.includes('Help Center') ? (
                  <>
                    {paragraph?.split('Help Center')?.[0]}
                    <a href="/help-center" className="text-blue-600 hover:underline">Help Center</a>
                    {paragraph?.split('Help Center')?.[1]}
                  </>
                ) : (
                  paragraph
                )}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Contact;