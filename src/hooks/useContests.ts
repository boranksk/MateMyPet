import { useState, useCallback } from 'react';
import { Contest, ContestEntry } from '../types/database';
import { getContests, getContestEntries, voteForEntry, removeVote, checkIfVoted } from '../api/contests';

export const useContests = () => {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getContests();
      setContests(data);
    } catch {
      setError('contests.loadError');
    } finally {
      setLoading(false);
    }
  }, []);

  return { contests, loading, error, load };
};

export const useContestEntries = (contestId: string) => {
  const [entries, setEntries] = useState<ContestEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getContestEntries(contestId);
      setEntries(data);

      const voteChecks = await Promise.all(
        data.slice(0, 10).map((e) =>
          checkIfVoted(e.id).then((voted) => voted ? e.id : null)
        )
      );
      setVotedIds(new Set(voteChecks.filter(Boolean) as string[]));
    } finally {
      setLoading(false);
    }
  }, [contestId]);

  const toggleVote = useCallback(async (entryId: string, contestStatus: Contest['status']) => {
    if (contestStatus !== 'voting') return;
    const alreadyVoted = votedIds.has(entryId);

    setVotedIds((prev) => {
      const next = new Set(prev);
      alreadyVoted ? next.delete(entryId) : next.add(entryId);
      return next;
    });
    setEntries((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? { ...e, votes_count: e.votes_count + (alreadyVoted ? -1 : 1) }
          : e
      )
    );

    try {
      alreadyVoted ? await removeVote(entryId) : await voteForEntry(entryId);
    } catch {
      // Revert
      setVotedIds((prev) => {
        const next = new Set(prev);
        alreadyVoted ? next.add(entryId) : next.delete(entryId);
        return next;
      });
      setEntries((prev) =>
        prev.map((e) =>
          e.id === entryId
            ? { ...e, votes_count: e.votes_count + (alreadyVoted ? 1 : -1) }
            : e
        )
      );
    }
  }, [votedIds]);

  return { entries, loading, votedIds, load, toggleVote };
};
