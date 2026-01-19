import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, ActivityIndicator, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import VoteButton from '../../components/VoteButton';
import useTournamentStore from '../../stores/tournamentStore';
import { colors } from '../../theme';

const MatchupScreen = ({ route, navigation }) => {
  const { matchupId, tournamentId } = route.params;
  const {
    currentMatchup,
    fetchMatchup,
    vote,
    hasVoted,
    getVotedBar,
    isLoading,
    error,
  } = useTournamentStore();
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    loadMatchup();
  }, [matchupId, tournamentId]);

  const loadMatchup = async () => {
    try {
      await fetchMatchup(tournamentId, matchupId);
    } catch (err) {
      // Error handled by store
    }
  };

  const handleVote = async (barId) => {
    setVoting(true);
    try {
      await vote(matchupId, barId, tournamentId);
      Alert.alert(
        'Vote Recorded!',
        'Your vote has been submitted successfully.',
        [{ text: 'OK' }]
      );
    } catch (err) {
      Alert.alert(
        'Vote Failed',
        err.message || 'Unable to submit your vote. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setVoting(false);
    }
  };

  const handleBarPress = (barId) => {
    navigation.navigate('BarDetail', { barId });
  };

  if (isLoading && !currentMatchup) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (error && !currentMatchup) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color={colors.status.error}
          />
          <Text variant="titleMedium" style={styles.errorTitle}>
            Unable to Load Matchup
          </Text>
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentMatchup) {
    return null;
  }

  const matchup = currentMatchup;

  // Handle both camelCase and snake_case API responses
  const barA = matchup.barA || matchup.bar_a || matchup.bar1 || matchup.bar_1;
  const barB = matchup.barB || matchup.bar_b || matchup.bar2 || matchup.bar_2;
  const winner = matchup.winner || matchup.winner_id;
  const isActive = matchup.status === 'active';
  const isCompleted = matchup.status === 'completed';
  const userVotedBarId = getVotedBar(matchupId);
  const userHasVoted = hasVoted(matchupId);

  // Get vote counts - handle different API structures
  const barAVotes = matchup.bar_a_votes || matchup.barAVotes || barA?.votes || barA?.vote_count || 0;
  const barBVotes = matchup.bar_b_votes || matchup.barBVotes || barB?.votes || barB?.vote_count || 0;

  const getBarVotes = (bar, isBarA) => {
    if (!bar) return 0;
    if (isBarA !== undefined) {
      return isBarA ? barAVotes : barBVotes;
    }
    return matchup.votes?.[bar.id] || bar.votes || 0;
  };

  const totalVotes = barAVotes + barBVotes;

  const getVotePercentage = (bar) => {
    if (!bar || totalVotes === 0) return 0;
    return Math.round((getBarVotes(bar) / totalVotes) * 100);
  };

  const renderBarCard = (bar, isWinner) => {
    if (!bar) {
      return (
        <Card style={styles.barCard}>
          <Card.Content style={styles.tbdContent}>
            <Text style={styles.tbdText}>To Be Determined</Text>
          </Card.Content>
        </Card>
      );
    }

    return (
      <Card
        style={[styles.barCard, isWinner && styles.winnerCard]}
        onPress={() => handleBarPress(bar.id)}
      >
        <Card.Content>
          <View style={styles.barHeader}>
            <View style={styles.barInfo}>
              <MaterialCommunityIcons
                name="store"
                size={32}
                color={colors.amber[400]}
              />
              <View style={styles.barDetails}>
                <Text variant="titleLarge" style={styles.barName}>
                  {bar.name}
                </Text>
                {bar.address ? (
                  <Text variant="bodySmall" style={styles.barAddress}>
                    {bar.address}
                  </Text>
                ) : null}
              </View>
            </View>
            {isWinner ? (
              <MaterialCommunityIcons
                name="trophy"
                size={28}
                color={colors.amber[500]}
              />
            ) : null}
          </View>

          {bar.description ? (
            <Text variant="bodyMedium" style={styles.barDescription}>
              {bar.description}
            </Text>
          ) : null}

          <Divider style={styles.divider} />

          <View style={styles.voteStats}>
            <View style={styles.voteStat}>
              <Text variant="headlineMedium" style={styles.voteCount}>
                {getBarVotes(bar)}
              </Text>
              <Text variant="bodySmall" style={styles.voteLabel}>
                votes
              </Text>
            </View>
            <View style={styles.voteStat}>
              <Text variant="headlineMedium" style={styles.votePercentage}>
                {getVotePercentage(bar)}%
              </Text>
              <Text variant="bodySmall" style={styles.voteLabel}>
                of total
              </Text>
            </View>
          </View>

          {isActive && !isCompleted ? (
            <VoteButton
              bar={bar}
              onVote={handleVote}
              disabled={!isActive}
              hasVoted={userHasVoted}
              isVotedBar={userVotedBarId === bar.id}
              loading={voting}
            />
          ) : null}
        </Card.Content>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusBanner}>
          {isActive ? (
            <>
              <View style={styles.liveDot} />
              <Text style={styles.statusText}>Voting is Open</Text>
            </>
          ) : isCompleted ? (
            <>
              <MaterialCommunityIcons
                name="check-circle"
                size={18}
                color={colors.amber[500]}
              />
              <Text style={styles.statusText}>Matchup Complete</Text>
            </>
          ) : (
            <>
              <MaterialCommunityIcons
                name="clock-outline"
                size={18}
                color={colors.amber[400]}
              />
              <Text style={styles.statusText}>Coming Soon</Text>
            </>
          )}
        </View>

        {renderBarCard(barA, winner === barA?.id)}

        <View style={styles.vsContainer}>
          <View style={styles.vsLine} />
          <Text style={styles.vsText}>VS</Text>
          <View style={styles.vsLine} />
        </View>

        {renderBarCard(barB, winner === barB?.id)}

        {totalVotes > 0 ? (
          <View style={styles.totalVotes}>
            <Text style={styles.totalVotesText}>
              Total Votes: {totalVotes}
            </Text>
          </View>
        ) : null}

        {userHasVoted ? (
          <View style={styles.votedNotice}>
            <MaterialCommunityIcons
              name="check-circle"
              size={20}
              color={colors.status.success}
            />
            <Text style={styles.votedText}>
              You voted for {userVotedBarId === barA?.id ? barA?.name : barB?.name}
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  scrollContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    color: colors.status.error,
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    color: colors.amber[200],
    textAlign: 'center',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.dark.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.status.success,
    marginRight: 8,
  },
  statusText: {
    color: colors.amber[100],
    fontWeight: '600',
    marginLeft: 8,
  },
  barCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  winnerCard: {
    borderColor: colors.amber[500],
    borderWidth: 2,
  },
  tbdContent: {
    alignItems: 'center',
    padding: 32,
  },
  tbdText: {
    color: colors.amber[300],
    fontStyle: 'italic',
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  barInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  barDetails: {
    marginLeft: 12,
    flex: 1,
  },
  barName: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  barAddress: {
    color: colors.amber[300],
    marginTop: 2,
  },
  barDescription: {
    color: colors.amber[100],
    marginTop: 12,
    lineHeight: 20,
  },
  divider: {
    marginVertical: 16,
    backgroundColor: colors.dark.border,
  },
  voteStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  voteStat: {
    alignItems: 'center',
  },
  voteCount: {
    color: colors.amber[400],
    fontWeight: 'bold',
  },
  votePercentage: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  voteLabel: {
    color: colors.amber[300],
    marginTop: 2,
  },
  vsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  vsLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.dark.border,
  },
  vsText: {
    color: colors.amber[500],
    fontWeight: 'bold',
    fontSize: 20,
    marginHorizontal: 16,
  },
  totalVotes: {
    alignItems: 'center',
    marginTop: 20,
    padding: 12,
    backgroundColor: colors.dark.surfaceVariant,
    borderRadius: 8,
  },
  totalVotesText: {
    color: colors.amber[300],
    fontWeight: '600',
  },
  votedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.status.success,
  },
  votedText: {
    color: colors.status.success,
    marginLeft: 8,
    fontWeight: '600',
  },
});

export default MatchupScreen;
