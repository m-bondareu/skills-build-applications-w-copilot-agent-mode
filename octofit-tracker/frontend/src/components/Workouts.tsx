import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

const userEmail = 'mona@example.com';

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
      .then((data) => setSuggestions(data.suggestions))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      });
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {error ? (
        <p role="alert">Unable to load workout suggestions: {error}</p>
      ) : suggestions === undefined ? (
        <p role="status">Loading workout suggestions...</p>
      ) : suggestions.length === 0 ? (
        <p>No workout suggestions yet</p>
      ) : (
        <ul>
          {suggestions.map((workout, index) => (
            <li key={`${workout.title}-${index}`}>
              <strong>{workout.title}</strong>
              {workout.focus ? ` - ${workout.focus}` : ''}
              {workout.minutes ? ` - ${workout.minutes} minutes` : ''}
              {workout.difficulty ? ` - ${workout.difficulty}` : ''}
              {workout.reason ? <p>{workout.reason}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
