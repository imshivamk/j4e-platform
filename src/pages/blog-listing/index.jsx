import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/ui/Header';
import BlogCard from './components/BlogCard';
import CategoryFilter from './components/CategoryFilter';
import PopularTags from './components/PopularTags';
import FeaturedAuthors from './components/FeaturedAuthors';
import { blogService } from '../../services/blogService';
import { Search, Loader2, AlertCircle, FileText, PenTool } from 'lucide-react';

function BlogListing() {
  const navigate = useNavigate();
  
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categoryCounts, setCategoryCounts] = useState({});
  const [popularTags, setPopularTags] = useState([]);
  const [featuredAuthors, setFeaturedAuthors] = useState([]);

  useEffect(() => {
    loadBlogs();
    loadCategoryCounts();
  }, [selectedCategory]);

  const loadBlogs = async () => {
    try {
      setLoading(true);
      setError('');

      // Add timeout protection
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 15000)
      );

      const filters = selectedCategory !== 'All' ? { category: selectedCategory } : {};
      const data = await Promise.race([
        blogService?.getAllBlogs(filters),
        timeoutPromise
      ]);
      
      setBlogs(data);
    } catch (err) {
      console.error('Error loading blogs:', err);
      setError(err?.message || 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryCounts = async () => {
    try {
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Category timeout')), 10000)
      );
      
      const counts = await Promise.race([
        blogService?.getCategoryCounts(),
        timeoutPromise
      ]);
      
      setCategoryCounts(counts);
    } catch (err) {
      console.error('Error loading category counts:', err);
      // Don't block page for category counts failure
    }
  };

  useEffect(() => {
    const loadAdditionalData = async () => {
      try {
        const tags = await blogService?.getPopularTags();
        setPopularTags(tags || []);
        
        const authors = await blogService?.getFeaturedAuthors();
        setFeaturedAuthors(authors || []);
      } catch (err) {
        console.error('Error loading additional data:', err);
      }
    };
    
    loadAdditionalData();
  }, []);

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!searchQuery?.trim()) {
      loadBlogs();
      return;
    }

    try {
      setLoading(true);
      setError('');
      const results = await blogService?.searchBlogs(searchQuery);
      setBlogs(results);
    } catch (err) {
      console.error('Error searching blogs:', err);
      setError(err?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSearchQuery(''); // Clear search when changing category
  };

  const handleBlogClick = (blog) => {
    navigate(`/blog/${blog?.slug}`);
  };

  const featuredBlog = blogs?.[0];
  const regularBlogs = blogs?.slice(1) || [];

  return (
    <>
      <Helmet>
        <title>Blog | J4E Network</title>
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />
        
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Blog & Articles</h1>
              <p className="text-gray-600">Insights, tips, and stories from our community</p>
            </div>
            <button
              onClick={() => navigate('/blog-creation')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <PenTool className="w-5 h-5" />
              <span>Write Article</span>
            </button>
          </div>

          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e?.target?.value)}
                placeholder="Search articles by title or content..."
                className="w-full px-4 py-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600">Loading blogs...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 text-red-800">
                <AlertCircle className="w-5 h-5" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1 space-y-6">
                <CategoryFilter
                  selectedCategory={selectedCategory}
                  onCategoryChange={handleCategoryChange}
                  categoryCounts={categoryCounts}
                />
                <PopularTags tags={popularTags} onTagClick={(tag) => setSearchQuery(tag)} />
                <FeaturedAuthors authors={featuredAuthors} />
              </aside>

              <div className="lg:col-span-3">
                {blogs?.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No articles found</h3>
                    <p className="text-gray-600">Try adjusting your search or filters</p>
                  </div>
                ) : (
                  <>
                    {featuredBlog && (
                      <div className="mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Featured Article</h2>
                        <BlogCard
                          blog={featuredBlog}
                          featured={true}
                          onClick={() => handleBlogClick(featuredBlog)}
                        />
                      </div>
                    )}

                    {regularBlogs?.length > 0 && (
                      <>
                        <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Articles</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {regularBlogs?.map((blog) => (
                            <BlogCard
                              key={blog?.id}
                              blog={blog}
                              onClick={() => handleBlogClick(blog)}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}

export default BlogListing;