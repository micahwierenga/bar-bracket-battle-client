import React, { useEffect, useCallback, useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { Text, ActivityIndicator } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BracketView from '../../components/BracketView';
import useTournamentStore from '../../stores/tournamentStore';
import { colors } from '../../theme';

const BracketScreen = ({ route, navigation }) => {
  const { tournamentId } = route.params;
  const { bracket, fetchBracket, userVotes, isLoading, error } = useTournamentStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBracket();
  }, [tournamentId]);

  const loadBracket = async () => {
    try {
      await fetchBracket(tournamentId);
    } catch (err) {
      // Error handled by store
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadBracket();
    setRefreshing(false);
  }, [tournamentId]);

  const handleMatchupPress = (matchup) => {
    console.log('[Bracket] Matchup clicked:', JSON.stringify(matchup, null, 2));
    const matchupId = matchup.id || matchup.matchup_id;
    console.log('[Bracket] Navigating to matchup:', matchupId);
    navigation.navigate('Matchup', {
      matchupId,
      tournamentId,
    });
  };

  if (isLoading && !bracket) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
          <Text style={styles.loadingText}>Loading bracket...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !bracket) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color={colors.status.error}
          />
          <Text variant="titleMedium" style={styles.errorTitle}>
            Unable to Load Bracket
          </Text>
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {bracket?.tournamentName && (
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.headerTitle}>
            {bracket.tournamentName}
          </Text>
          {bracket.currentRound && (
            <Text variant="bodySmall" style={styles.headerSubtitle}>
              Round {bracket.currentRound} in progress
            </Text>
          )}
        </View>
      )}

      <BracketView
        bracket={bracket}
        userVotes={userVotes}
        onMatchupPress={handleMatchupPress}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.amber[500]}
            colors={[colors.amber[500]]}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  headerTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: colors.amber[300],
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: colors.amber[300],
    marginTop: 12,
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
});

export default BracketScreen;
