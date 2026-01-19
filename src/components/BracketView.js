import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import MatchupCard from './MatchupCard';
import { colors } from '../theme';

const BracketView = ({ bracket, userVotes = {}, onMatchupPress }) => {
  // Handle different API response structures
  // Could be: { rounds: [...] } or just an array of rounds or { matchups: [...] }
  let rounds = [];

  if (bracket) {
    if (Array.isArray(bracket)) {
      // Bracket is directly an array of rounds
      rounds = bracket;
    } else if (bracket.rounds && Array.isArray(bracket.rounds)) {
      // Bracket has a rounds property
      rounds = bracket.rounds;
    } else if (bracket.matchups && Array.isArray(bracket.matchups)) {
      // Bracket has matchups directly - group by round
      const matchupsByRound = {};
      bracket.matchups.forEach((matchup) => {
        const roundNum = matchup.round || matchup.round_number || 1;
        if (!matchupsByRound[roundNum]) {
          matchupsByRound[roundNum] = [];
        }
        matchupsByRound[roundNum].push(matchup);
      });
      rounds = Object.keys(matchupsByRound)
        .sort((a, b) => Number(a) - Number(b))
        .map((roundNum) => ({
          roundNumber: Number(roundNum),
          round_number: Number(roundNum),
          matchups: matchupsByRound[roundNum],
        }));
    }
  }

  if (!rounds || rounds.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No bracket data available</Text>
      </View>
    );
  }

  const getRoundName = (roundNumber, totalRounds) => {
    const roundsFromEnd = totalRounds - roundNumber + 1;

    switch (roundsFromEnd) {
      case 1:
        return 'Finals';
      case 2:
        return 'Semi-Finals';
      case 3:
        return 'Quarter-Finals';
      default:
        return `Round ${roundNumber}`;
    }
  };

  const renderRound = (round, index) => {
    const roundNum = round.roundNumber || round.round_number || index + 1;
    const roundName = getRoundName(roundNum, rounds.length);
    const isCurrentRound = round.status === 'active';
    const matchups = round.matchups || [];

    return (
      <View key={round.id || index} style={styles.roundContainer}>
        <View style={styles.roundHeader}>
          <Text variant="titleMedium" style={styles.roundTitle}>
            {roundName}
          </Text>
          {isCurrentRound && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentText}>Current</Text>
            </View>
          )}
        </View>

        <View style={styles.matchupsContainer}>
          {matchups.map((matchup, matchIndex) => (
            <MatchupCard
              key={matchup.id || matchIndex}
              matchup={matchup}
              userVotedBarId={userVotes[matchup.id]}
              onPress={() => onMatchupPress?.(matchup)}
            />
          ))}

          {matchups.length === 0 && (
            <View style={styles.noMatchups}>
              <Text style={styles.noMatchupsText}>
                Matchups not yet determined
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {rounds.map((round, index) => renderRound(round, index))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    color: colors.amber[300],
    fontSize: 16,
  },
  roundContainer: {
    marginBottom: 24,
  },
  roundHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.dark.surfaceVariant,
    marginBottom: 8,
  },
  roundTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  currentBadge: {
    marginLeft: 12,
    backgroundColor: colors.status.success,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  currentText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  matchupsContainer: {
    paddingTop: 8,
  },
  noMatchups: {
    padding: 24,
    alignItems: 'center',
  },
  noMatchupsText: {
    color: colors.amber[300],
    fontStyle: 'italic',
  },
});

export default BracketView;
