import { useEffect, useState } from 'react';
import { realtimeService } from '../services/realtimeService';

/**
 * Custom hook for tracking online presence of users
 * @param {string} userId - The current user's ID
 * @param {string[]} trackUserIds - Array of user IDs to track
 * @returns {Object} - Object with onlineUsers Set and presence state
 */
export const useRealtimePresence = (userId, trackUserIds = []) => {
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [presenceState, setPresenceState] = useState({});

  useEffect(() => {
    if (!userId) return;

    // Subscribe to presence for the current user
    const subscription = realtimeService?.subscribeToPresence(userId, (state) => {
      if (state?.event === 'sync') {
        // Full sync - update entire online users list
        const online = new Set();
        Object.keys(state)?.forEach((key) => {
          const presences = state?.[key];
          presences?.forEach((presence) => {
            if (trackUserIds?.length === 0 || trackUserIds?.includes(presence?.user_id)) {
              online?.add(presence?.user_id);
            }
          });
        });
        setOnlineUsers(online);
        setPresenceState(state);
      } else if (state?.event === 'join') {
        // User came online
        const newUserId = state?.newPresences?.[0]?.user_id;
        if (newUserId && (trackUserIds?.length === 0 || trackUserIds?.includes(newUserId))) {
          setOnlineUsers((prev) => {
            const newSet = new Set(prev);
            newSet?.add(newUserId);
            return newSet;
          });
        }
      } else if (state?.event === 'leave') {
        // User went offline
        const leftUserId = state?.leftPresences?.[0]?.user_id;
        if (leftUserId) {
          setOnlineUsers((prev) => {
            const newSet = new Set(prev);
            newSet?.delete(leftUserId);
            return newSet;
          });
        }
      }
    });

    // Cleanup subscription on unmount
    return () => {
      realtimeService?.unsubscribe(`presence:${userId}`);
    };
  }, [userId, trackUserIds?.join(',')]);

  return {
    onlineUsers,
    presenceState,
    isUserOnline: (checkUserId) => onlineUsers?.has(checkUserId)
  };
};

export default useRealtimePresence;