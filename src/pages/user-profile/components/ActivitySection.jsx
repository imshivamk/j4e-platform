import React from 'react';
import Icon from '../../../components/AppIcon';


const ActivitySection = ({ member }) => {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Posts</h3>
          <span className="text-sm text-muted-foreground">{member?.posts?.length} posts</span>
        </div>
        <div className="space-y-4">
          {member?.posts?.map((post) => (
            <div key={post?.id} className="bg-muted rounded-lg p-4">
              <p className="text-foreground mb-3">{post?.content}</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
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
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Blogs</h3>
          <span className="text-sm text-muted-foreground">{member?.blogs?.length} articles</span>
        </div>
        <div className="space-y-4">
          {member?.blogs?.map((blog) => (
            <div key={blog?.id} className="bg-muted rounded-lg p-4 hover:bg-muted/80 transition-smooth cursor-pointer">
              <h4 className="font-medium text-foreground mb-2">{blog?.title}</h4>
              <p className="text-sm text-muted-foreground mb-3">{blog?.excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>{blog?.date}</span>
                <div className="flex items-center gap-1">
                  <Icon name="Clock" size={12} />
                  <span>{blog?.readTime} min read</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Events Attended</h3>
          <span className="text-sm text-muted-foreground">{member?.eventsAttended?.length} events</span>
        </div>
        <div className="space-y-3">
          {member?.eventsAttended?.map((event) => (
            <div key={event?.id} className="flex items-center gap-3 bg-muted rounded-lg p-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon name="Calendar" size={20} color="var(--color-primary)" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground text-sm">{event?.name}</h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <span>{event?.date}</span>
                  <span>•</span>
                  <span>{event?.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {member?.eventsHosted && member?.eventsHosted?.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">Events Hosted</h3>
            <span className="text-sm text-muted-foreground">{member?.eventsHosted?.length} events</span>
          </div>
          <div className="space-y-3">
            {member?.eventsHosted?.map((event) => (
              <div key={event?.id} className="flex items-center gap-3 bg-accent/10 rounded-lg p-3">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon name="Star" size={20} color="var(--color-accent)" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-foreground text-sm">{event?.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <span>{event?.date}</span>
                    <span>•</span>
                    <span>{event?.attendees} attendees</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivitySection;