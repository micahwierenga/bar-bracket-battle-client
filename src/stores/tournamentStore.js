import { create } from 'zustand';
import { api } from '../api/client';

const useTournamentStore = create((set, get) => ({
  tournaments: [],
  currentTournament: null,
  bracket: null,
  currentMatchup: null,
  userVotes: {},
  isLoading: false,
  error: null,

  fetchTournaments: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.tournaments.list(params);
      const tournaments = response.tournaments || response || [];
      console.log('[Store] Tournaments list sample:', JSON.stringify(tournaments[0], null, 2));
      set({ tournaments, isLoading: false });
      return response;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  fetchTournament: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.tournaments.get(id);
      // Handle both wrapped { tournament: {...} } and direct tournament object
      const tournament = response.tournament || response;
      console.log('[Store] Tournament data:', JSON.stringify(tournament, null, 2));
      set({ currentTournament: tournament, isLoading: false });
      return tournament;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  fetchBracket: async (tournamentId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.tournaments.getBracket(tournamentId);
      console.log('[Store] Bracket response:', JSON.stringify(response, null, 2));
      console.log('[Store] Bracket response keys:', response ? Object.keys(response) : 'null');
      // Handle wrapped response
      const bracket = response?.bracket || response;
      set({ bracket, isLoading: false });
      return bracket;
    } catch (error) {
      console.log('[Store] Bracket fetch error:', error.message);
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  fetchMatchup: async (tournamentId, matchupId) => {
    console.log('[Store] Fetching matchup:', matchupId, 'for tournament:', tournamentId);
    set({ isLoading: true, error: null });
    try {
      const response = await api.matchups.get(tournamentId, matchupId);
      console.log('[Store] Matchup response:', JSON.stringify(response, null, 2));
      // Handle wrapped response
      const matchup = response?.matchup || response;
      set({ currentMatchup: matchup, isLoading: false });
      return matchup;
    } catch (error) {
      console.log('[Store] Matchup fetch error:', error.message);
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  vote: async (matchupId, barId, tournamentId) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.matchups.vote(matchupId, barId);

      set((state) => ({
        userVotes: { ...state.userVotes, [matchupId]: barId },
        isLoading: false,
      }));

      // Refresh matchup data if we have the tournament ID
      const currentMatchup = get().currentMatchup;
      const tId = tournamentId || currentMatchup?.tournament_id || currentMatchup?.tournamentId;
      if (currentMatchup?.id === matchupId && tId) {
        await get().fetchMatchup(tId, matchupId);
      }

      return result;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  hasVoted: (matchupId) => {
    return !!get().userVotes[matchupId];
  },

  getVotedBar: (matchupId) => {
    return get().userVotes[matchupId];
  },

  clearCurrentTournament: () => {
    set({ currentTournament: null, bracket: null });
  },

  clearCurrentMatchup: () => {
    set({ currentMatchup: null });
  },

  clearError: () => set({ error: null }),
}));

export default useTournamentStore;
