import React from 'react';
import Icon from '../../../components/AppIcon';

const PopularTags = ({ tags, onTagClick }) => {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
        <Icon name="Hash" size={20} />
        Popular Tags
      </h2>
      <div className="flex flex-wrap gap-2">
        {tags?.map((tag) => (
          <button
            key={tag?.name}
            onClick={() => onTagClick(tag?.name)}
            className="inline-flex items-center gap-2 px-3 py-2 bg-muted rounded-lg text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary transition-smooth"
          >
            <span>#{tag?.name}</span>
            <span className="px-2 py-0.5 bg-background rounded-full text-xs">
              {tag?.count}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PopularTags;