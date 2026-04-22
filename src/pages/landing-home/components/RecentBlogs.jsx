import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BlogCard from '../../blog-listing/components/BlogCard';
import { blogService } from '../../../services/blogService';

const RecentBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentBlogs = async () => {
      try {
        setLoading(true);
        const data = await blogService?.getRecentBlogs(3);
        setBlogs(data || []);
      } catch (error) {
        console.error('Error fetching recent blogs:', error);
        setBlogs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentBlogs();
  }, []);

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Recent Blog Posts
            </h2>
            <p className="text-muted-foreground">
              Insights and stories from our entrepreneur community
            </p>
          </div>
          <button
            onClick={() => navigate('/blogs')}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth"
          >
            View All
            <ArrowRight size={20} />
          </button>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3]?.map((i) => (
              <div
                key={i}
                className="bg-card rounded-lg overflow-hidden border border-border animate-pulse"
              >
                <div className="h-48 bg-muted"></div>
                <div className="p-6">
                  <div className="h-4 bg-muted rounded mb-4"></div>
                  <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : blogs?.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs?.map((blog) => (
              <BlogCard key={blog?.id} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No blog posts available yet.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentBlogs;