import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Entry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Entry[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    getJson<{ leaderboard: Entry[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
      });
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {error ? (
        <p role="alert">Unable to load leaderboard: {error}</p>
      ) : leaderboard === undefined ? (
        <p role="status">Loading leaderboard...</p>
      ) : leaderboard.length === 0 ? (
        <p>No leaderboard scores yet</p>
      ) : (
        <ol>
          {leaderboard.map((entry) => (
            <li key={entry.teamName}>
              {entry.teamName} - {entry.totalPoints} points (rank {entry.rank})
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
