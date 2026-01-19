import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

const MatchupCard = ({ matchup, userVotedBarId, onPress }) => {
  // Handle both camelCase and snake_case API responses
  const barA = matchup.barA || matchup.bar_a || matchup.bar1 || matchup.bar_1;
  const barB = matchup.barB || matchup.bar_b || matchup.bar2 || matchup.bar_2;
  const winner = matchup.winner || matchup.winnerId || matchup.winner_id;
  const isCompleted = matchup.status === 'completed';
  const isActive = matchup.status === 'active';

  // Get vote counts - handle different API structures
  const barAVotes = matchup.bar_a_votes || matchup.barAVotes || barA?.votes || barA?.vote_count || 0;
  const barBVotes = matchup.bar_b_votes || matchup.barBVotes || barB?.votes || barB?.vote_count || 0;

  const getBarVotes = (bar, isBarA) => {
    if (!bar) return 0;
    if (isBarA) return barAVotes;
    return barBVotes;
  };

  const totalVotes = barAVotes + barBVotes;

  const getVotePercentage = (bar, isBarA) => {
    if (!bar || totalVotes === 0) return 0;
    return Math.round((getBarVotes(bar, isBarA) / totalVotes) * 100);
  };

  const isWinner = (bar) => {
    if (!bar || !winner) return false;
    return winner === bar.id;
  };

  const hasUserVoted = (bar) => {
    if (!bar) return false;
    return userVotedBarId === bar.id;
  };

  const renderBarSide = (bar, isBarA) => {
    if (!bar) {
      return (
        <View style={styles.barSide}>
          <Text style={styles.tbd}>TBD</Text>
        </View>
      );
    }

    const isBarWinner = isWinner(bar);
    const userVoted = hasUserVoted(bar);
    const percentage = getVotePercentage(bar, isBarA);

    return (
      <View
        style={[
          styles.barSide,
          isBarWinner && styles.winnerSide,
          userVoted && styles.votedSide,
        ]}
      >
        <View style={styles.barInfo}>
          <Text
            variant="titleMedium"
            style={[
              styles.barName,
              isBarWinner && styles.winnerText,
            ]}
            numberOfLines={1}
          >
            {bar.name}
          </Text>
          {userVoted && (
            <MaterialCommunityIcons
              name="check-circle"
              size={16}
              color={colors.amber[400]}
              style={styles.votedIcon}
            />
          )}
        </View>

        {totalVotes > 0 && (
          <View style={styles.voteInfo}>
            <View style={styles.voteBarContainer}>
              <View
                style={[
                  styles.voteBar,
                  { width: `${percentage}%` },
                  isBarWinner && styles.winnerBar,
                ]}
              />
            </View>
            <Text style={styles.voteCount}>
              {percentage}%
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} disabled={!onPress}>
      <Card style={styles.card}>
        <Card.Content style={styles.content}>
          <View style={styles.matchupContainer}>
            {renderBarSide(barA, true)}

            <View style={styles.vsContainer}>
              <Text style={styles.vsText}>VS</Text>
              {isActive && (
                <View style={styles.liveBadge}>
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              )}
            </View>

            {renderBarSide(barB, false)}
          </View>

          {isCompleted && winner ? (
            <View style={styles.completedBanner}>
              <MaterialCommunityIcons
                name="trophy"
                size={14}
                color={colors.amber[500]}
              />
              <Text style={styles.completedText}>Matchup Complete</Text>
            </View>
          ) : null}
        </Card.Content>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  content: {
    padding: 12,
  },
  matchupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barSide: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.dark.surfaceVariant,
  },
  winnerSide: {
    borderWidth: 2,
    borderColor: colors.amber[500],
  },
  votedSide: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  barInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barName: {
    color: colors.amber[100],
    fontWeight: '600',
    flex: 1,
  },
  winnerText: {
    color: colors.amber[500],
  },
  votedIcon: {
    marginLeft: 4,
  },
  tbd: {
    color: colors.amber[300],
    fontStyle: 'italic',
    textAlign: 'center',
  },
  voteInfo: {
    marginTop: 8,
  },
  voteBarContainer: {
    height: 4,
    backgroundColor: colors.dark.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  voteBar: {
    height: '100%',
    backgroundColor: colors.amber[600],
    borderRadius: 2,
  },
  winnerBar: {
    backgroundColor: colors.amber[500],
  },
  voteCount: {
    color: colors.amber[300],
    fontSize: 12,
    marginTop: 4,
  },
  vsContainer: {
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  vsText: {
    color: colors.amber[500],
    fontWeight: 'bold',
    fontSize: 16,
  },
  liveBadge: {
    backgroundColor: colors.status.success,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  liveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  completedText: {
    color: colors.amber[300],
    fontSize: 12,
    marginLeft: 6,
  },
});

export default MatchupCard;
