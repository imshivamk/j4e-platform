import React, { useState, useEffect, useRef } from 'react';
import Image from '../../../components/AppImage';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { commentService } from '../../../services/commentService';
import { useAuth } from '../../../context/AuthContext';

const DiscussionSection = ({ eventId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [attachedFiles, setAttachedFiles] = useState([]);
  const fileInputRef = React.useRef(null);

  // Load comments from database
  useEffect(() => {
    if (eventId) {
      loadComments();
    }
  }, [eventId]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const { data, error } = await commentService?.getEventComments(eventId);
      
      if (error) {
        console.error('Error loading comments:', error);
        setComments([]);
        return;
      }

      // Transform to match component structure
      const transformedComments = (data || [])?.map(comment => ({
        id: comment?.id,
        author: comment?.author?.full_name || 'Unknown User',
        avatar: comment?.author?.avatar_url || '/assets/images/no_image.png',
        avatarAlt: `${comment?.author?.full_name || 'User'} profile picture`,
        content: comment?.content,
        timestamp: formatTimestamp(comment?.created_at),
        isPinned: false,
        isHost: false,
        replies: (comment?.replies || [])?.map(reply => ({
          id: reply?.id,
          author: reply?.author?.full_name || 'Unknown User',
          avatar: reply?.author?.avatar_url || '/assets/images/no_image.png',
          avatarAlt: `${reply?.author?.full_name || 'User'} profile picture`,
          content: reply?.content,
          timestamp: formatTimestamp(reply?.created_at),
          isHost: false
        }))
      }));

      setComments(transformedComments);
    } catch (error) {
      console.error('Error loading comments:', error);
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date?.toLocaleDateString();
  };

  const handlePostComment = async () => {
    if (!newComment?.trim()) return;
    if (!user) {
      alert('Please log in to comment');
      return;
    }

    try {
      // Handle file upload if attachment exists
      let attachment = null;
      if (attachedFiles?.length > 0) {
        attachment = attachedFiles?.[0];
      }

      const { data, error } = await commentService?.createEventComment({
        eventId,
        content: newComment,
        attachment
      });

      if (error) {
        console.error('Error posting comment:', error);
        alert('Failed to post comment');
        return;
      }

      // Reload comments to get the new one
      await loadComments();
      setNewComment('');
      setAttachedFiles([]);
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Failed to post comment');
    }
  };

  const handlePostReply = async (commentId) => {
    if (!replyText?.trim()) return;
    if (!user) {
      alert('Please log in to reply');
      return;
    }

    try {
      const { data, error } = await commentService?.createEventComment({
        eventId,
        content: replyText,
        parentCommentId: commentId
      });

      if (error) {
        console.error('Error posting reply:', error);
        alert('Failed to post reply');
        return;
      }

      // Reload comments to get the new reply
      await loadComments();
      setReplyText('');
      setReplyingTo(null);
    } catch (error) {
      console.error('Error posting reply:', error);
      alert('Failed to post reply');
    }
  };

  const handleAttachClick = () => {
    fileInputRef?.current?.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e?.target?.files || []);
    setAttachedFiles(files);
  };

  return (
    <div className="bg-card rounded-lg shadow-card p-6">
      <div className="flex items-center gap-2 mb-6">
        <Icon name="MessageSquare" size={20} className="text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Discussion</h2>
        <span className="text-sm text-muted-foreground">({comments?.length})</span>
      </div>
      {/* Post Comment */}
      <div className="mb-6">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
            <Image
              src={user?.user_metadata?.avatar_url || '/assets/images/no_image.png'}
              alt="Your avatar"
              className="w-full h-full object-cover" />

          </div>
          <div className="flex-1">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e?.target?.value)}
              placeholder="Share your thoughts or ask a question..."
              rows={3}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-smooth resize-none" />

            {attachedFiles?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {attachedFiles?.map((file, index) => (
                  <div key={index} className="flex items-center gap-1 px-2 py-1 bg-muted rounded text-xs text-foreground">
                    <Icon name="Paperclip" size={12} />
                    <span>{file?.name}</span>
                    <button
                      onClick={() => setAttachedFiles(attachedFiles?.filter((_, i) => i !== index))}
                      className="ml-1 text-muted-foreground hover:text-foreground"
                    >
                      <Icon name="X" size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 mt-2">
              <Button
                size="sm"
                onClick={handlePostComment}
                disabled={!newComment?.trim()}
                iconName="Send">

                Post Comment
              </Button>
              <Button
                variant="ghost"
                size="sm"
                iconName="Paperclip"
                onClick={handleAttachClick}>

                Attach
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        </div>
      </div>
      {/* Comments List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Icon name="Loader2" size={32} className="animate-spin text-primary" />
        </div>
      ) : comments?.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Icon name="MessageSquare" size={48} className="mx-auto mb-2 opacity-30" />
          <p>No comments yet. Be the first to comment!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {comments?.map((comment) => (
            <div key={comment?.id} className="space-y-3">
              <div className={`p-4 rounded-lg ${comment?.isPinned ? 'bg-primary/5 border border-primary/20' : 'bg-muted/50'}`}>
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
                    <Image
                      src={comment?.avatar}
                      alt={comment?.avatarAlt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-foreground">
                        {comment?.author}
                      </span>
                      {comment?.isHost && (
                        <span className="text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded-full">
                          Host
                        </span>
                      )}
                      {comment?.isPinned && (
                        <Icon name="Pin" size={14} className="text-primary" />
                      )}
                      <span className="text-xs text-muted-foreground">
                        {comment?.timestamp}
                      </span>
                    </div>
                    <p className="text-sm text-foreground mb-2">
                      {comment?.content}
                    </p>
                    <button
                      onClick={() => setReplyingTo(comment?.id)}
                      className="text-xs text-primary hover:underline"
                    >
                      Reply
                    </button>
                  </div>
                </div>

                {/* Reply Input */}
                {replyingTo === comment?.id && (
                  <div className="mt-3 ml-13 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e?.target?.value)}
                      placeholder="Write a reply..."
                      className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-smooth"
                    />
                    <Button
                      size="sm"
                      onClick={() => handlePostReply(comment?.id)}
                      disabled={!replyText?.trim()}
                    >
                      Reply
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>

              {/* Replies */}
              {comment?.replies?.length > 0 && (
                <div className="ml-13 space-y-3">
                  {comment?.replies?.map((reply) => (
                    <div key={reply?.id} className="p-3 bg-muted/30 rounded-lg">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-muted flex-shrink-0">
                          <Image
                            src={reply?.avatar}
                            alt={reply?.avatarAlt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-foreground">
                              {reply?.author}
                            </span>
                            {reply?.isHost && (
                              <span className="text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded-full">
                                Host
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {reply?.timestamp}
                            </span>
                          </div>
                          <p className="text-sm text-foreground">
                            {reply?.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

};

export default DiscussionSection;