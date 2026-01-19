import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, RefreshControl } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Divider, Avatar, Chip } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import useAuthStore from '../../stores/authStore';
import { api } from '../../api/client';
import { colors } from '../../theme';

const getStatusColor = (status) => {
  switch (status) {
    case 'approved':
      return colors.status.success;
    case 'pending':
      return colors.status.warning;
    case 'rejected':
      return colors.status.error;
    default:
      return colors.amber[400];
  }
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'approved':
      return 'check-circle';
    case 'pending':
      return 'clock-outline';
    case 'rejected':
      return 'close-circle';
    default:
      return 'help-circle';
  }
};

const ProfileScreen = ({ navigation }) => {
  const { user, firebaseUser, logout, isLoading: authLoading } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [myBars, setMyBars] = useState([]);
  const [barsLoading, setBarsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const isBarOwner = user?.role === 'bar_owner';

  useEffect(() => {
    loadStats();
    if (isBarOwner) {
      loadMyBars();
    }
  }, [isBarOwner]);

  // Reload bars when screen comes into focus (after adding/editing)
  useFocusEffect(
    useCallback(() => {
      if (isBarOwner) {
        loadMyBars();
      }
    }, [isBarOwner])
  );

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const data = await api.users.getStats();
      setStats(data);
    } catch (err) {
      // Stats may not be available
    } finally {
      setIsLoading(false);
    }
  };

  const loadMyBars = async () => {
    setBarsLoading(true);
    try {
      const data = await api.bars.getMyBars();
      setMyBars(data.bars || data || []);
    } catch (err) {
      console.log('[Profile] Failed to load my bars:', err);
      // May not have any bars yet
    } finally {
      setBarsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadStats(),
      isBarOwner ? loadMyBars() : Promise.resolve(),
    ]);
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await logout();
            } catch (err) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const getInitials = () => {
    if (user?.displayName) {
      return user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
    }
    if (firebaseUser?.email) {
      return firebaseUser.email[0].toUpperCase();
    }
    return '?';
  };

  const renderStatCard = (icon, label, value) => (
    <Card style={styles.statCard}>
      <Card.Content style={styles.statContent}>
        <MaterialCommunityIcons name={icon} size={28} color={colors.amber[400]} />
        <Text variant="headlineMedium" style={styles.statValue}>
          {value}
        </Text>
        <Text variant="bodySmall" style={styles.statLabel}>
          {label}
        </Text>
      </Card.Content>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.amber[500]}
            colors={[colors.amber[500]]}
          />
        }
      >
        <View style={styles.profileHeader}>
          <Avatar.Text
            size={80}
            label={getInitials()}
            style={styles.avatar}
            labelStyle={styles.avatarLabel}
          />
          <Text variant="headlineSmall" style={styles.displayName}>
            {user?.displayName || 'User'}
          </Text>
          <Text variant="bodyMedium" style={styles.email}>
            {firebaseUser?.email}
          </Text>
          {user?.role && (
            <View style={styles.roleBadge}>
              <MaterialCommunityIcons
                name={user.role === 'admin' ? 'shield-crown' : user.role === 'bar_owner' ? 'store' : 'account'}
                size={16}
                color={colors.amber[400]}
              />
              <Text style={styles.roleText}>
                {user.role === 'admin' ? 'Admin' : user.role === 'bar_owner' ? 'Bar Owner' : 'Patron'}
              </Text>
            </View>
          )}
        </View>

        {isLoading ? (
          <View style={styles.loadingStats}>
            <ActivityIndicator size="small" color={colors.amber[500]} />
          </View>
        ) : stats ? (
          <View style={styles.statsSection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Your Stats
            </Text>
            <View style={styles.statsGrid}>
              {renderStatCard('vote', 'Votes Cast', stats.totalVotes || 0)}
              {renderStatCard('trophy', 'Correct Picks', stats.correctPicks || 0)}
              {renderStatCard('tournament', 'Tournaments', stats.tournamentsParticipated || 0)}
              {renderStatCard('percent', 'Accuracy', `${stats.accuracy || 0}%`)}
            </View>
          </View>
        ) : null}

        {stats?.recentVotes && stats.recentVotes.length > 0 && (
          <View style={styles.historySection}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Recent Votes
            </Text>
            {stats.recentVotes.map((vote, index) => (
              <Card key={index} style={styles.voteCard}>
                <Card.Content>
                  <View style={styles.voteHeader}>
                    <Text variant="bodyLarge" style={styles.voteTournament}>
                      {vote.tournamentName}
                    </Text>
                    {vote.isWinner && (
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={20}
                        color={colors.status.success}
                      />
                    )}
                  </View>
                  <View style={styles.voteDetails}>
                    <Text variant="bodyMedium" style={styles.voteBar}>
                      Voted for: {vote.barName}
                    </Text>
                    <Text variant="bodySmall" style={styles.voteDate}>
                      {vote.date}
                    </Text>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}

        {isBarOwner && (
          <View style={styles.myBarsSection}>
            <View style={styles.myBarsHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                My Bars
              </Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('RegisterBar')}
                icon="plus"
                compact
                style={styles.addBarButton}
                labelStyle={styles.addBarButtonLabel}
              >
                Add Bar
              </Button>
            </View>

            {barsLoading ? (
              <View style={styles.loadingBars}>
                <ActivityIndicator size="small" color={colors.amber[500]} />
              </View>
            ) : myBars.length === 0 ? (
              <Card style={styles.emptyBarsCard}>
                <Card.Content style={styles.emptyBarsContent}>
                  <MaterialCommunityIcons
                    name="store-outline"
                    size={48}
                    color={colors.amber[400]}
                  />
                  <Text variant="bodyLarge" style={styles.emptyBarsText}>
                    No bars registered yet
                  </Text>
                  <Text variant="bodySmall" style={styles.emptyBarsSubtext}>
                    Register your bar to participate in tournaments
                  </Text>
                </Card.Content>
              </Card>
            ) : (
              myBars.map((bar) => (
                <TouchableOpacity
                  key={bar.id}
                  onPress={() => navigation.navigate('EditBar', { barId: bar.id, bar })}
                  activeOpacity={0.7}
                >
                  <Card style={styles.barCard}>
                    <Card.Content style={styles.barCardContent}>
                      <View style={styles.barInfo}>
                        <MaterialCommunityIcons
                          name="store"
                          size={24}
                          color={colors.amber[400]}
                        />
                        <View style={styles.barDetails}>
                          <Text variant="bodyLarge" style={styles.barName}>
                            {bar.name}
                          </Text>
                          <Text variant="bodySmall" style={styles.barAddress}>
                            {bar.address || bar.city}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.barStatus}>
                        <Chip
                          icon={() => (
                            <MaterialCommunityIcons
                              name={getStatusIcon(bar.verification_status)}
                              size={16}
                              color="#fff"
                            />
                          )}
                          style={[
                            styles.statusChip,
                            { backgroundColor: getStatusColor(bar.verification_status) },
                          ]}
                          textStyle={styles.statusChipText}
                          compact
                        >
                          {bar.verification_status || 'pending'}
                        </Chip>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={24}
                          color={colors.amber[300]}
                        />
                      </View>
                    </Card.Content>
                    {bar.verification_status === 'rejected' && bar.verification_notes && (
                      <Card.Content style={styles.rejectionNotes}>
                        <Text variant="bodySmall" style={styles.rejectionText}>
                          Rejection reason: {bar.verification_notes}
                        </Text>
                      </Card.Content>
                    )}
                  </Card>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        <Card style={styles.accountCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.accountTitle}>
              Account
            </Text>
            <Divider style={styles.divider} />
            <View style={styles.accountRow}>
              <MaterialCommunityIcons
                name="email-outline"
                size={20}
                color={colors.amber[400]}
              />
              <Text variant="bodyMedium" style={styles.accountText}>
                {firebaseUser?.email}
              </Text>
            </View>
            {user?.createdAt && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.accountRow}>
                  <MaterialCommunityIcons
                    name="calendar"
                    size={20}
                    color={colors.amber[400]}
                  />
                  <Text variant="bodyMedium" style={styles.accountText}>
                    Member since {user.createdAt}
                  </Text>
                </View>
              </>
            )}
          </Card.Content>
        </Card>

        <Button
          mode="outlined"
          onPress={handleLogout}
          loading={loggingOut}
          disabled={loggingOut || authLoading}
          style={styles.logoutButton}
          textColor={colors.status.error}
          icon="logout"
        >
          Sign Out
        </Button>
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
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    backgroundColor: colors.amber[600],
    marginBottom: 16,
  },
  avatarLabel: {
    color: colors.dark.background,
    fontWeight: 'bold',
  },
  displayName: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  email: {
    color: colors.amber[200],
    marginTop: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    backgroundColor: colors.dark.surfaceVariant,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleText: {
    color: colors.amber[300],
    marginLeft: 6,
    fontWeight: '500',
  },
  loadingStats: {
    padding: 20,
    alignItems: 'center',
  },
  statsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  statValue: {
    color: colors.amber[400],
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    color: colors.amber[200],
    marginTop: 4,
  },
  historySection: {
    marginBottom: 24,
  },
  voteCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  voteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voteTournament: {
    color: colors.amber[100],
    fontWeight: '600',
  },
  voteDetails: {
    marginTop: 8,
  },
  voteBar: {
    color: colors.amber[300],
  },
  voteDate: {
    color: colors.amber[400],
    marginTop: 4,
  },
  accountCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  accountTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 8,
  },
  divider: {
    backgroundColor: colors.dark.border,
    marginVertical: 12,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountText: {
    color: colors.amber[100],
    marginLeft: 12,
  },
  logoutButton: {
    borderColor: colors.status.error,
    marginBottom: 24,
  },
  myBarsSection: {
    marginBottom: 24,
  },
  myBarsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addBarButton: {
    backgroundColor: colors.amber[500],
    borderRadius: 20,
  },
  addBarButtonLabel: {
    color: colors.dark.background,
    fontSize: 12,
  },
  loadingBars: {
    padding: 20,
    alignItems: 'center',
  },
  emptyBarsCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
    borderStyle: 'dashed',
  },
  emptyBarsContent: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyBarsText: {
    color: colors.amber[300],
    marginTop: 12,
  },
  emptyBarsSubtext: {
    color: colors.amber[400],
    marginTop: 4,
    textAlign: 'center',
  },
  barCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  barCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  barInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  barDetails: {
    marginLeft: 12,
    flex: 1,
  },
  barName: {
    color: colors.amber[100],
    fontWeight: '600',
  },
  barAddress: {
    color: colors.amber[400],
    marginTop: 2,
  },
  barStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusChip: {
    marginRight: 4,
  },
  statusChipText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  rejectionNotes: {
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
    paddingTop: 8,
    marginTop: 8,
  },
  rejectionText: {
    color: colors.status.error,
    fontStyle: 'italic',
  },
});

export default ProfileScreen;
