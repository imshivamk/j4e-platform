import React from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';


const BlogCard = ({ blog, featured = false }) => {
  const navigate = useNavigate();

  const handleReadMore = () => {
    navigate(`/blog-detail/${blog?.id}`);
  };

  const handleAuthorClick = (e) => {
    e?.stopPropagation();
    navigate(`/profile/${blog?.authorId}`);
  };

  const handleShare = (e) => {
    e?.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        text: blog?.excerpt,
        url: `${window.location?.origin}/blog-detail/${blog?.id}`,
      });
    } else {
      const blogUrl = `${window.location?.origin}/blog-detail/${blog?.id}`;
      navigator.clipboard?.writeText(blogUrl);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <article 
      className={`bg-card rounded-lg overflow-hidden border border-border hover:shadow-modal transition-smooth cursor-pointer group ${
        featured ? 'lg:col-span-2' : ''
      }`}
      onClick={handleReadMore}
    >
      <div className={`relative ${featured ? 'lg:flex' : ''}`}>
        <div className={`relative overflow-hidden ${featured ? 'lg:w-1/2' : 'h-48'}`}>
          <Image
            src={blog?.image}
            alt={blog?.imageAlt}
            className="w-full h-full object-cover group-hover:scale-105 transition-slow"
          />
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 bg-background/90 backdrop-blur-sm rounded-full text-xs font-medium text-foreground">
              <Icon name={blog?.categoryIcon} size={14} />
              {blog?.category}
            </span>
          </div>
          {featured && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-accent/90 backdrop-blur-sm rounded-full text-xs font-medium text-accent-foreground">
                <Icon name="Star" size={14} />
                Featured
              </span>
            </div>
          )}
        </div>

        <div className={`p-6 ${featured ? 'lg:w-1/2 lg:flex lg:flex-col lg:justify-center' : ''}`}>
          <div className="flex items-center gap-3 mb-3">
            <button 
              onClick={handleAuthorClick}
              className="flex items-center gap-2 hover:opacity-80 transition-smooth"
            >
              <div className="relative">
                <Image
                  src={blog?.authorAvatar}
                  alt={blog?.authorAvatarAlt}
                  className="w-10 h-10 rounded-full object-cover"
                />
                {blog?.authorVerified && (
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full flex items-center justify-center border-2 border-background">
                    <Icon name="Check" size={10} color="white" />
                  </div>
                )}
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">{blog?.authorName}</p>
                <p className="text-xs text-muted-foreground">{blog?.authorTitle}</p>
              </div>
            </button>
          </div>

          <h3 className={`font-bold text-foreground mb-2 group-hover:text-primary transition-smooth ${
            featured ? 'text-2xl' : 'text-lg'
          }`}>
            {blog?.title}
          </h3>

          <p className={`text-muted-foreground mb-4 line-clamp-2 ${
            featured ? 'text-base' : 'text-sm'
          }`}>
            {blog?.excerpt}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Icon name="Calendar" size={14} />
                {blog?.publishDate}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="Clock" size={14} />
                {blog?.readTime}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="Eye" size={14} />
                {blog?.views}
              </span>
              <span className="flex items-center gap-1">
                <Icon name="MessageCircle" size={14} />
                {blog?.comments}
              </span>
            </div>

            <button
              onClick={handleShare}
              className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-smooth"
              aria-label="Share article"
            >
              <Icon name="Share2" size={16} />
            </button>
          </div>

          {blog?.tags && blog?.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {blog?.tags?.map((tag, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-muted rounded text-xs text-muted-foreground"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default BlogCard;