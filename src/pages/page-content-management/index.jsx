import React, { useState, useEffect } from 'react';
import { Save, Eye, FileText, Clock, CheckCircle } from 'lucide-react';
import pageContentService from '../../services/pageContentService';

const PageContentManagement = () => {
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [editedContent, setEditedContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    try {
      const data = await pageContentService?.getAll();
      setPages(data);
      if (data?.length > 0) {
        setSelectedPage(data?.[0]);
        setEditedContent(data?.[0]?.content);
      }
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePageSelect = (page) => {
    setSelectedPage(page);
    setEditedContent(page?.content);
    setPreviewMode(false);
    setSuccessMessage('');
    setError('');
  };

  const handleContentChange = (section, field, value) => {
    setEditedContent(prev => ({
      ...prev,
      [section]: {
        ...prev?.[section],
        [field]: value
      }
    }));
  };

  const handleArrayItemChange = (section, index, field, value) => {
    setEditedContent(prev => ({
      ...prev,
      [section]: {
        ...prev?.[section],
        items: prev?.[section]?.items?.map((item, i) => 
          i === index ? { ...item, [field]: value } : item
        )
      }
    }));
  };

  const handleSave = async () => {
    if (!selectedPage) return;

    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      await pageContentService?.update(selectedPage?.id, {
        content: editedContent
      });
      setSuccessMessage('Page content saved successfully!');
      await loadPages();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err?.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading pages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Page Content Management</h1>
          <p className="text-gray-600">Edit dynamic website content for About Us, Contact, and other static pages</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {successMessage && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            <p className="text-green-800">{successMessage}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Page Selector Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Pages
              </h2>
              <div className="space-y-2">
                {pages?.map(page => (
                  <button
                    key={page?.id}
                    onClick={() => handlePageSelect(page)}
                    className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                      selectedPage?.id === page?.id
                        ? 'bg-blue-50 border-2 border-blue-500 text-blue-900' :'bg-gray-50 border-2 border-transparent text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="font-medium">{page?.pageTitle}</div>
                    <div className="text-xs text-gray-500 mt-1 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {new Date(page.updatedAt)?.toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Content Editor */}
          <div className="lg:col-span-3">
            {selectedPage && (
              <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="border-b border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedPage?.pageTitle}</h2>
                      <p className="text-sm text-gray-500 mt-1">Slug: {selectedPage?.pageSlug}</p>
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setPreviewMode(!previewMode)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        {previewMode ? 'Edit' : 'Preview'}
                      </button>
                      <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Content Editor/Preview */}
                <div className="p-6">
                  {previewMode ? (
                    <PreviewContent content={editedContent} pageSlug={selectedPage?.pageSlug} />
                  ) : (
                    <ContentEditor
                      content={editedContent}
                      pageSlug={selectedPage?.pageSlug}
                      onContentChange={handleContentChange}
                      onArrayItemChange={handleArrayItemChange}
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Content Editor Component
const ContentEditor = ({ content, pageSlug, onContentChange, onArrayItemChange }) => {
  if (pageSlug === 'about-us') {
    return (
      <div className="space-y-8">
        {/* Mission Section */}
        {content?.mission && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mission Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.mission?.title || ''}
                  onChange={(e) => onContentChange('mission', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  value={content?.mission?.content || ''}
                  onChange={(e) => onContentChange('mission', 'content', e?.target?.value)}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
        {/* Offerings Section */}
        {content?.offerings && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Offerings Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.offerings?.title || ''}
                  onChange={(e) => onContentChange('offerings', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {content?.offerings?.items?.map((item, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Item {index + 1} - Title</label>
                    <input
                      type="text"
                      value={item?.title || ''}
                      onChange={(e) => onArrayItemChange('offerings', index, 'title', e?.target?.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={item?.description || ''}
                      onChange={(e) => onArrayItemChange('offerings', index, 'description', e?.target?.value)}
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Story Section */}
        {content?.story && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Story Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.story?.title || ''}
                  onChange={(e) => onContentChange('story', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  value={content?.story?.content || ''}
                  onChange={(e) => onContentChange('story', 'content', e?.target?.value)}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
        {/* Values Section */}
        {content?.values && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Values Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.values?.title || ''}
                  onChange={(e) => onContentChange('values', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              {content?.values?.items?.map((item, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Value {index + 1} - Title</label>
                    <input
                      type="text"
                      value={item?.title || ''}
                      onChange={(e) => onArrayItemChange('values', index, 'title', e?.target?.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={item?.description || ''}
                      onChange={(e) => onArrayItemChange('values', index, 'description', e?.target?.value)}
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (pageSlug === 'contact') {
    return (
      <div className="space-y-8">
        {/* Intro Section */}
        {content?.intro && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Introduction Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.intro?.title || ''}
                  onChange={(e) => onContentChange('intro', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  value={content?.intro?.content || ''}
                  onChange={(e) => onContentChange('intro', 'content', e?.target?.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
        {/* Contacts Section */}
        {content?.contacts && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-4">
              {content?.contacts?.map((contact, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact {index + 1} - Title</label>
                    <input
                      type="text"
                      value={contact?.title || ''}
                      onChange={(e) => {
                        const newContacts = [...content?.contacts];
                        newContacts[index] = { ...newContacts?.[index], title: e?.target?.value };
                        onContentChange('contacts', 'replace', newContacts);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  {contact?.email !== undefined && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={contact?.email || ''}
                        onChange={(e) => {
                          const newContacts = [...content?.contacts];
                          newContacts[index] = { ...newContacts?.[index], email: e?.target?.value };
                          onContentChange('contacts', 'replace', newContacts);
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}
                  {contact?.phone !== undefined && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="text"
                        value={contact?.phone || ''}
                        onChange={(e) => {
                          const newContacts = [...content?.contacts];
                          newContacts[index] = { ...newContacts?.[index], phone: e?.target?.value };
                          onContentChange('contacts', 'replace', newContacts);
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}
                  {contact?.note !== undefined && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Note</label>
                      <input
                        type="text"
                        value={contact?.note || ''}
                        onChange={(e) => {
                          const newContacts = [...content?.contacts];
                          newContacts[index] = { ...newContacts?.[index], note: e?.target?.value };
                          onContentChange('contacts', 'replace', newContacts);
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Office Section */}
        {content?.office && (
          <div className="border-b border-gray-200 pb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Office Location</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.office?.title || ''}
                  onChange={(e) => onContentChange('office', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  value={content?.office?.address || ''}
                  onChange={(e) => onContentChange('office', 'address', e?.target?.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Office Hours</label>
                <input
                  type="text"
                  value={content?.office?.hours || ''}
                  onChange={(e) => onContentChange('office', 'hours', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
        {/* FAQ Section */}
        {content?.faq && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">FAQ Section</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={content?.faq?.title || ''}
                  onChange={(e) => onContentChange('faq', 'title', e?.target?.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                <textarea
                  value={content?.faq?.content || ''}
                  onChange={(e) => onContentChange('faq', 'content', e?.target?.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return <div className="text-gray-500">No editor available for this page type</div>;
};

// Preview Component
const PreviewContent = ({ content, pageSlug }) => {
  if (pageSlug === 'about-us') {
    const { mission, offerings, story, values } = content;
    return (
      <div className="space-y-6">
        {mission && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{mission?.title}</h2>
            {mission?.content?.split('\n\n')?.map((paragraph, index) => (
              <p key={index} className="text-gray-700 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        )}
        {offerings && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{offerings?.title}</h2>
            <ul className="space-y-3 text-gray-700">
              {offerings?.items?.map((item, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span><strong>{item?.title}:</strong> {item?.description}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {story && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{story?.title}</h2>
            {story?.content?.split('\n\n')?.map((paragraph, index) => (
              <p key={index} className="text-gray-700 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        )}
        {values && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{values?.title}</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {values?.items?.map((item, index) => (
                <div key={index}>
                  <h3 className="font-semibold text-gray-900 mb-2">{item?.title}</h3>
                  <p className="text-gray-700 text-sm">{item?.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (pageSlug === 'contact') {
    const { intro, contacts, office, faq } = content;
    return (
      <div className="space-y-6">
        {intro && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{intro?.title}</h2>
            <p className="text-gray-700 leading-relaxed mb-6">{intro?.content}</p>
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
                    {contact?.phone && <p className="text-gray-700">Phone: {contact?.phone}</p>}
                    {contact?.note && <p className="text-gray-600 text-sm mt-1">{contact?.note}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {office && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{office?.title}</h2>
            <p className="text-gray-700 leading-relaxed mb-2" style={{ whiteSpace: 'pre-line' }}>
              {office?.address}
            </p>
            {office?.hours && <p className="text-gray-600 text-sm mt-4">{office?.hours}</p>}
          </div>
        )}
        {faq && (
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">{faq?.title}</h2>
            {faq?.content?.split('\n\n')?.map((paragraph, index) => (
              <p key={index} className="text-gray-700 leading-relaxed mb-4">{paragraph}</p>
            ))}
          </div>
        )}
      </div>
    );
  }

  return <div className="text-gray-500">No preview available</div>;
};

export default PageContentManagement;