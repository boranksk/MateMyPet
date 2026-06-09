import { useState, useCallback } from 'react';
import { PetStory } from '../types/database';
import { getStories, likeStory, unlikeStory, checkIfLikedStory } from '../api/stories';

export const useStories = (mode: 'explore' | 'following' = 'explore') => {
  const [stories, setStories] = useState<PetStory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);

  const PAGE_SIZE = 20;

  const load = useCallback(async (reset = true) => {
    setLoading(true);
    setError(null);
    const nextOffset = reset ? 0 : offset;
    try {
      const data = await getStories(mode, PAGE_SIZE, nextOffset);
      setStories((prev) => reset ? data : [...prev, ...data]);
      setOffset(nextOffset + data.length);
      setHasMore(data.length === PAGE_SIZE);

      if (reset && data.length > 0) {
        const likeChecks = await Promise.all(
          data.slice(0, 5).map((s) =>
            checkIfLikedStory(s.id).then((liked) => liked ? s.id : null)
          )
        );
        setLikedIds(new Set(likeChecks.filter(Boolean) as string[]));
      }
    } catch {
      setError('stories.loadError');
    } finally {
      setLoading(false);
    }
  }, [mode, offset]);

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
      alreadyLiked ? await unlikeStory(storyId) : await likeStory(storyId);
    } catch {
      // Revert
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

  const loadMore = useCallback(() => {
    if (!loading && hasMore) load(false);
  }, [loading, hasMore, load]);

  return { stories, loading, error, likedIds, hasMore, load, loadMore, toggleLike };
};
