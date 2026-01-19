import React, { useEffect, useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Chip, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import TournamentCard from '../../components/TournamentCard';
import useTournamentStore from '../../stores/tournamentStore';
import { colors } from '../../theme';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
];

const TournamentsScreen = ({ navigation }) => {
  const { tournaments, fetchTournaments, isLoading, error } = useTournamentStore();
  const [activeFilter, setActiveFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async () => {
    try {
      await fetchTournaments();
    } catch (err) {
      // Error handled by store
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTournaments();
    setRefreshing(false);
  }, []);

  const handleTournamentPress = (tournament) => {
    navigation.navigate('TournamentDetail', { tournamentId: tournament.id });
  };

  const filteredTournaments = tournaments.filter((t) => {
    if (activeFilter === 'all') return true;
    return t.status === activeFilter;
  });

  const renderTournament = ({ item }) => (
    <TournamentCard
      tournament={item}
      onPress={() => handleTournamentPress(item)}
    />
  );

  const renderFilters = () => (
    <View style={styles.filterContainer}>
      {FILTERS.map((filter) => (
        <Chip
          key={filter.key}
          selected={activeFilter === filter.key}
          onPress={() => setActiveFilter(filter.key)}
          style={[
            styles.filterChip,
            activeFilter === filter.key && styles.activeFilterChip,
          ]}
          textStyle={[
            styles.filterText,
            activeFilter === filter.key && styles.activeFilterText,
          ]}
          compact={false}
          mode="flat"
        >
          {filter.label}
        </Chip>
      ))}
    </View>
  );

  const renderEmpty = () => {
    if (isLoading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          No Tournaments Found
        </Text>
        <Text variant="bodyMedium" style={styles.emptyText}>
          {activeFilter === 'all'
            ? 'Check back later for upcoming tournaments!'
            : `No ${activeFilter} tournaments at the moment.`}
        </Text>
      </View>
    );
  };

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Text variant="titleMedium" style={styles.errorTitle}>
        Unable to Load Tournaments
      </Text>
      <Text variant="bodyMedium" style={styles.errorText}>
        {error}
      </Text>
    </View>
  );

  if (isLoading && tournaments.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        {renderFilters()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {renderFilters()}

      {error && !tournaments.length ? (
        renderError()
      ) : (
        <FlatList
          data={filteredTournaments}
          renderItem={renderTournament}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.amber[500]}
              colors={[colors.amber[500]]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    backgroundColor: colors.dark.surface,
    borderColor: colors.dark.border,
    borderWidth: 1,
    paddingHorizontal: 4,
  },
  activeFilterChip: {
    backgroundColor: colors.amber[500],
    borderColor: colors.amber[500],
  },
  filterText: {
    color: colors.amber[200],
    fontSize: 14,
  },
  activeFilterText: {
    color: colors.dark.background,
    fontWeight: '600',
    fontSize: 14,
  },
  listContent: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    color: colors.amber[500],
    marginBottom: 8,
  },
  emptyText: {
    color: colors.amber[200],
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: {
    color: colors.status.error,
    marginBottom: 8,
  },
  errorText: {
    color: colors.amber[200],
    textAlign: 'center',
  },
});

export default TournamentsScreen;
