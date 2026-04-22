import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';

const ActivitySection = ({ posts = [], blogs = [], events = [] }) => {
  const [activeTab, setActiveTab] = useState('posts');

  const tabs = [
    { id: 'posts', label: 'Posts', count: posts?.length, icon: 'FileText' },
    { id: 'blogs', label: 'Blogs', count: blogs?.length, icon: 'BookOpen' },
    { id: 'events', label: 'Events', count: events?.length, icon: 'Calendar' }
  ];

  const renderContent = () => {
    if (activeTab === 'posts') {
      return posts?.length > 0 ? (
        <div className="space-y-4">
          {posts?.map((post) => (
            <div key={post?.id} className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-foreground mb-2">{post?.content}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{post?.date}</span>
                <div className="flex items-center gap-1">
                  <Icon name="Heart" size={14} />
                  <span>{post?.likes}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Icon name="MessageCircle" size={14} />
                  <span>{post?.comments}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">No posts yet</p>
      );
    }

    if (activeTab === 'blogs') {
      return blogs?.length > 0 ? (
        <div className="space-y-4">
          {blogs?.map((blog) => (
            <div key={blog?.id} className="p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-semibold text-foreground mb-1">{blog?.title}</h4>
              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{blog?.excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{blog?.date}</span>
                <span>{blog?.readTime} min read</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">No blogs yet</p>
      );
    }

    if (activeTab === 'events') {
      return events?.length > 0 ? (
        <div className="space-y-4">
          {events?.map((event) => (
            <div key={event?.id} className="p-4 bg-muted/50 rounded-lg">
              <h4 className="text-sm font-semibold text-foreground mb-1">{event?.name}</h4>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Icon name="Calendar" size={14} />
                  <span>{event?.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Icon name="MapPin" size={14} />
                  <span>{event?.location}</span>
                </div>
                <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs">
                  {event?.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">No events yet</p>
      );
    }
  };

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-4">
        <Icon name="Activity" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Activity</h2>
      </div>

      <div className="flex gap-2 mb-6 border-b border-border">
        {tabs?.map((tab) => (
          <button
            key={tab?.id}
            onClick={() => setActiveTab(tab?.id)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-smooth border-b-2 ${
              activeTab === tab?.id
                ? 'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Icon name={tab?.icon} size={16} />
            <span>{tab?.label}</span>
            <span className="px-2 py-0.5 bg-muted rounded-full text-xs">{tab?.count}</span>
          </button>
        ))}
      </div>

      {renderContent()}
    </div>
  );
};

export default ActivitySection;