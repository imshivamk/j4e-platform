import React from 'react';
import { useNavigate } from 'react-router-dom';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const FeaturedAuthors = ({ authors }) => {
  const navigate = useNavigate();

  const handleAuthorClick = (authorId) => {
    if (authorId) {
      navigate(`/profile/${authorId}`);
    }
  };

  if (!authors || authors?.length === 0) {
    return null;
  }

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
        <Icon name="Users" size={20} />
        Featured Authors
      </h2>
      <div className="space-y-4">
        {authors?.map((author) => (
          <div
            key={author?.id}
            className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted transition-smooth cursor-pointer"
            onClick={() => handleAuthorClick(author?.id)}
          >
            <div className="relative flex-shrink-0">
              <Image
                src={author?.avatar || author?.avatarUrl || 'https://via.placeholder.com/48?text=Author'}
                alt={author?.avatarAlt || `Profile picture of ${author?.name || author?.fullName || 'Author'}`}
                className="w-12 h-12 rounded-full object-cover"
              />
              {author?.verified && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full flex items-center justify-center border-2 border-background">
                  <Icon name="Check" size={10} color="white" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-foreground truncate">
                {author?.name || author?.fullName || 'Unknown Author'}
              </h3>
              <p className="text-xs text-muted-foreground truncate mb-2">
                {author?.title || author?.designation || 'Author'}
              </p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Icon name="FileText" size={12} />
                  {author?.articleCount || 0} articles
                </span>
                <span className="flex items-center gap-1">
                  <Icon name="Users" size={12} />
                  {author?.followers || '0'}
                </span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="flex-shrink-0"
              onClick={(e) => {
                e?.stopPropagation();
                handleAuthorClick(author?.id);
              }}
            >
              <Icon name="ChevronRight" size={16} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedAuthors;