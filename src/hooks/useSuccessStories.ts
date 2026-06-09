import { useState, useCallback } from 'react';
import { SuccessStory } from '../types/database';
import {
  getSuccessStories,
  getMySuccessStories,
  likeSuccessStory,
  unlikeSuccessStory,
  checkIfLikedSuccessStory,
} from '../api/successStories';

export const useSuccessStories = (myStoriesOnly = false) => {
  const [stories, setStories] = useState<SuccessStory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = myStoriesOnly ? await getMySuccessStories() : await getSuccessStories();
      setStories(data);

      const likeChecks = await Promise.all(
        data.map((s) => checkIfLikedSuccessStory(s.id).then((liked) => liked ? s.id : null))
      );
      setLikedIds(new Set(likeChecks.filter(Boolean) as string[]));
    } catch {
      setError('successStories.loadError');
    } finally {
      setLoading(false);
    }
  }, [myStoriesOnly]);

  const toggleLike = useCallback(async (storyId: string) => {
    const alreadyLiked = likedIds.has(storyId);

    setLikedIds((prev) => {
      const next = new Set(prev);
      alreadyLiked ? next.delete(storyId) : next.add(storyId);
      return next;
    });

    setStories((prev) =>
      prev.map((s) =>
        s.id === storyId
          ? { ...s, likes_count: s.likes_count + (alreadyLiked ? -1 : 1) }
          : s
      )
    );

    try {
      alreadyLiked ? await unlikeSuccessStory(storyId) : await likeSuccessStory(storyId);
    } catch {
      // Revert on failure
      setLikedIds((prev) => {
        const next = new Set(prev);
        alreadyLiked ? next.add(storyId) : next.delete(storyId);
        return next;
      });
      setStories((prev) =>
        prev.map((s) =>
          s.id === storyId
            ? { ...s, likes_count: s.likes_count + (alreadyLiked ? 1 : -1) }
            : s
        )
      );
    }
  }, [likedIds]);

  return { stories, loading, error, likedIds, load, toggleLike };
};
