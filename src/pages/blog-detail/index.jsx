import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageCircle, Heart, Share2, Bookmark, Calendar, Clock, Eye, ChevronLeft } from 'lucide-react';
import Header from '../../components/ui/Header';
import Image from '../../components/AppImage';
import Icon from '../../components/AppIcon';
import { blogService } from '../../services/blogService';

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const fetchBlogDetail = async () => {
      try {
        setLoading(true);
        const data = await blogService?.getBlogById(id);
        setBlog(data);
        
        // Fetch comments
        const blogComments = await blogService?.getBlogComments(id);
        setComments(blogComments || []);
      } catch (error) {
        console.error('Error fetching blog:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBlogDetail();
    }
  }, [id]);

  const handleLike = async () => {
    try {
      await blogService?.toggleBlogLike(id);
      setLiked(!liked);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleBookmark = async () => {
    try {
      await blogService?.toggleBlogBookmark(id);
      setBookmarked(!bookmarked);
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        text: blog?.excerpt,
        url: window.location?.href,
      });
    } else {
      navigator.clipboard?.writeText(window.location?.href);
      alert('Link copied to clipboard!');
    }
  };

  const handleCommentSubmit = async (e) => {
    e?.preventDefault();
    if (!newComment?.trim()) return;

    try {
      await blogService?.addBlogComment(id, newComment);
      setNewComment('');
      // Refresh comments
      const blogComments = await blogService?.getBlogComments(id);
      setComments(blogComments || []);
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] gap-4">
          <h2 className="text-2xl font-bold text-foreground">Blog post not found</h2>
          <button
            onClick={() => navigate('/blogs')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth"
          >
            Back to Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => navigate('/blogs')}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-smooth mb-6"
        >
          <ChevronLeft size={20} />
          Back to Blogs
        </button>

        {/* Article Header */}
        <article className="bg-card rounded-lg overflow-hidden border border-border">
          {/* Featured Image */}
          <div className="relative h-96 overflow-hidden">
            <Image
              src={blog?.image}
              alt={blog?.imageAlt || blog?.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-background/90 backdrop-blur-sm rounded-full text-sm font-medium text-foreground">
                <Icon name={blog?.categoryIcon || 'Tag'} size={16} />
                {blog?.category}
              </span>
            </div>
          </div>

          <div className="p-8">
            {/* Title */}
            <h1 className="text-4xl font-bold text-foreground mb-4">
              {blog?.title}
            </h1>

            {/* Author & Meta */}
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-border">
              <div className="flex items-center gap-3">
                <Image
                  src={blog?.authorAvatar}
                  alt={blog?.authorAvatarAlt || blog?.authorName}
                  className="w-12 h-12 rounded-full object-cover cursor-pointer"
                  onClick={() => navigate(`/profile/${blog?.authorId}`)}
                />
                <div>
                  <p 
                    className="text-base font-semibold text-foreground cursor-pointer hover:text-primary transition-smooth"
                    onClick={() => navigate(`/profile/${blog?.authorId}`)}
                  >
                    {blog?.authorName}
                  </p>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {blog?.publishDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {blog?.readTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye size={14} />
                      {blog?.views} views
                    </span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-smooth ${
                    liked
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
                  {blog?.likes || 0}
                </button>
                <button
                  onClick={handleBookmark}
                  className={`p-2 rounded-lg transition-smooth ${
                    bookmarked
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={handleShare}
                  className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-muted/80 transition-smooth"
                >
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            {/* Excerpt */}
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              {blog?.excerpt}
            </p>

            {/* Content */}
            <div className="prose prose-lg max-w-none text-foreground">
              <div dangerouslySetInnerHTML={{ __html: blog?.content || blog?.excerpt }} />
            </div>

            {/* Tags */}
            {blog?.tags && blog?.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t border-border">
                {blog?.tags?.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-muted rounded-full text-sm text-muted-foreground cursor-pointer hover:bg-muted/80 transition-smooth"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* Comments Section */}
        <div className="mt-8 bg-card rounded-lg border border-border p-8">
          <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
            <MessageCircle size={24} />
            Comments ({comments?.length || 0})
          </h2>

          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e?.target?.value)}
              placeholder="Share your thoughts..."
              className="w-full p-4 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              rows="4"
            />
            <button
              type="submit"
              className="mt-3 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-smooth"
            >
              Post Comment
            </button>
          </form>

          {/* Comments List */}
          <div className="space-y-6">
            {comments?.length > 0 ? (
              comments?.map((comment) => (
                <div key={comment?.id} className="flex gap-4">
                  <Image
                    src={comment?.userAvatar}
                    alt={comment?.userAvatarAlt || comment?.userName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-foreground">{comment?.userName}</p>
                      <span className="text-xs text-muted-foreground">{comment?.createdAt}</span>
                    </div>
                    <p className="text-muted-foreground">{comment?.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default BlogDetail;