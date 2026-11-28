import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  mascot?: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((requestError: unknown) => {
        setError(requestError instanceof Error ? requestError.message : 'Unable to load teams');
      });
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {error ? (
        <p role="alert">Unable to load teams: {error}</p>
      ) : teams === undefined ? (
        <p role="status">Loading teams...</p>
      ) : teams.length === 0 ? (
        <p>No teams yet</p>
      ) : (
        <ul>
          {teams.map((team) => (
            <li key={team.name}>
              {team.name}
              {team.mascot ? ` - ${team.mascot}` : ''}
              {Array.isArray(team.members) ? ` - ${team.members.length} members` : ''}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
