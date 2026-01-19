import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Button, Card, ActivityIndicator, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import useTournamentStore from '../../stores/tournamentStore';
import { colors } from '../../theme';

const getStatusColor = (status) => {
  switch (status) {
    case 'active':
      return colors.status.success;
    case 'upcoming':
      return colors.status.info;
    case 'completed':
      return colors.amber[600];
    default:
      return colors.amber[400];
  }
};

const getStatusLabel = (status) => {
  switch (status) {
    case 'active':
      return 'Live Now';
    case 'upcoming':
      return 'Upcoming';
    case 'completed':
      return 'Completed';
    default:
      return status || 'Unknown';
  }
};

const TournamentDetailScreen = ({ route, navigation }) => {
  const { tournamentId } = route.params;
  const { currentTournament, fetchTournament, isLoading, error } = useTournamentStore();

  useEffect(() => {
    loadTournament();
  }, [tournamentId]);

  const loadTournament = async () => {
    try {
      await fetchTournament(tournamentId);
    } catch (err) {
      // Error handled by store
    }
  };

  const handleViewBracket = () => {
    navigation.navigate('Bracket', { tournamentId });
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  if (isLoading && !currentTournament) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (error && !currentTournament) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color={colors.status.error}
          />
          <Text variant="titleMedium" style={styles.errorTitle}>
            Unable to Load Tournament
          </Text>
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
          <Button
            mode="contained"
            onPress={loadTournament}
            style={styles.retryButton}
          >
            Retry
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentTournament) {
    return null;
  }

  const tournament = currentTournament;

  // Debug: log the tournament object to see what fields are available
  console.log('[Detail] Tournament keys:', Object.keys(tournament));
  console.log('[Detail] Tournament data:', JSON.stringify(tournament, null, 2));

  const statusColor = getStatusColor(tournament.status);

  // Handle both camelCase and snake_case API responses
  const name = tournament.name || tournament.title || '';
  const description = tournament.description || '';
  const startDate = tournament.startDate || tournament.start_date;
  const endDate = tournament.endDate || tournament.end_date;
  const city = tournament.city;
  const state = tournament.state;
  const location = tournament.location || (city && state ? `${city}, ${state}` : city || state);
  const barCount = tournament.barCount || tournament.bar_count || tournament.bracket_size || tournament.bracketSize;
  const currentRound = tournament.currentRound || tournament.current_round;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.title}>
            {name}
          </Text>
          <Chip
            style={[styles.statusChip, { backgroundColor: statusColor }]}
            textStyle={styles.statusText}
            compact
          >
            {getStatusLabel(tournament.status)}
          </Chip>
        </View>

        {description ? (
          <Text variant="bodyMedium" style={styles.description}>
            {description}
          </Text>
        ) : null}

        <Card style={styles.infoCard}>
          <Card.Content>
            {location ? (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={20}
                  color={colors.amber[400]}
                />
                <View style={styles.infoContent}>
                  <Text variant="labelMedium" style={styles.infoLabel}>
                    Location
                  </Text>
                  <Text variant="bodyMedium" style={styles.infoValue}>
                    {location}
                  </Text>
                </View>
              </View>
            ) : null}

            {startDate ? (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons
                  name="calendar"
                  size={20}
                  color={colors.amber[400]}
                />
                <View style={styles.infoContent}>
                  <Text variant="labelMedium" style={styles.infoLabel}>
                    Dates
                  </Text>
                  <Text variant="bodyMedium" style={styles.infoValue}>
                    {formatDate(startDate)}{endDate ? ` - ${formatDate(endDate)}` : ''}
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="store"
                size={20}
                color={colors.amber[400]}
              />
              <View style={styles.infoContent}>
                <Text variant="labelMedium" style={styles.infoLabel}>
                  Competing Bars
                </Text>
                <Text variant="bodyMedium" style={styles.infoValue}>
                  {barCount || 8} bars
                </Text>
              </View>
            </View>

            {currentRound ? (
              <View style={styles.infoRow}>
                <MaterialCommunityIcons
                  name="tournament"
                  size={20}
                  color={colors.amber[400]}
                />
                <View style={styles.infoContent}>
                  <Text variant="labelMedium" style={styles.infoLabel}>
                    Current Round
                  </Text>
                  <Text variant="bodyMedium" style={styles.infoValue}>
                    Round {currentRound}
                  </Text>
                </View>
              </View>
            ) : null}
          </Card.Content>
        </Card>

        {tournament.status === 'upcoming' ? (
          <Card style={styles.upcomingCard}>
            <Card.Content style={styles.upcomingContent}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={24}
                color={colors.amber[400]}
              />
              <Text variant="bodyMedium" style={styles.upcomingText}>
                Bracket will be available when the tournament starts
              </Text>
            </Card.Content>
          </Card>
        ) : (
          <Button
            mode="contained"
            onPress={handleViewBracket}
            style={styles.bracketButton}
            contentStyle={styles.bracketButtonContent}
            labelStyle={styles.bracketButtonLabel}
            icon="tournament"
          >
            View Bracket
          </Button>
        )}

        {tournament.bars && tournament.bars.length > 0 ? (
          <View style={styles.barsSection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Participating Bars
            </Text>
            {tournament.bars.map((bar) => (
              <Card
                key={bar.id}
                style={styles.barCard}
                onPress={() => navigation.navigate('BarDetail', { barId: bar.id })}
              >
                <Card.Content style={styles.barCardContent}>
                  <MaterialCommunityIcons
                    name="store"
                    size={24}
                    color={colors.amber[400]}
                  />
                  <Text variant="bodyLarge" style={styles.barName}>
                    {bar.name}
                  </Text>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={24}
                    color={colors.amber[300]}
                  />
                </Card.Content>
              </Card>
            ))}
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
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.amber[500],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: colors.amber[500],
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  statusChip: {
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  description: {
    color: colors.amber[100],
    marginBottom: 20,
    lineHeight: 22,
  },
  infoCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  infoContent: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    color: colors.amber[300],
    marginBottom: 2,
  },
  infoValue: {
    color: colors.amber[100],
  },
  upcomingCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
    marginBottom: 24,
  },
  upcomingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upcomingText: {
    color: colors.amber[200],
    marginLeft: 12,
    flex: 1,
  },
  bracketButton: {
    backgroundColor: colors.amber[500],
    borderRadius: 12,
    marginBottom: 24,
  },
  bracketButtonContent: {
    paddingVertical: 8,
  },
  bracketButtonLabel: {
    color: colors.dark.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
  barsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 12,
  },
  barCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  barCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barName: {
    color: colors.amber[100],
    flex: 1,
    marginLeft: 12,
  },
});

export default TournamentDetailScreen;
