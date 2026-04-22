import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { blogService } from '../../../services/blogService';
import BlogCard from '../../blog-listing/components/BlogCard';

const PersonalizedLatestBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadLatestBlogs();
  }, []);

  const loadLatestBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await blogService?.getAllBlogs({});
      setBlogs(result?.slice(0, 3) || []);
    } catch (err) {
      console.error('Error loading latest blogs:', err);
      setError('Failed to load blogs');
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAllBlogs = () => {
    navigate('/blogs');
  };

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-12">
            <Icon name="Loader2" size={32} className="animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (error || blogs?.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Latest Blogs
            </h2>
            <p className="text-muted-foreground">
              Stay informed with the latest insights from our community
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleViewAllBlogs}
            iconName="ArrowRight"
            iconPosition="right"
          >
            View All Blogs
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs?.map((blog) => (
            <BlogCard key={blog?.id} blog={blog} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PersonalizedLatestBlogs;