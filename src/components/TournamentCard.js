import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { colors } from '../theme';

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
      return 'Live';
    case 'upcoming':
      return 'Upcoming';
    case 'completed':
      return 'Completed';
    default:
      return status || 'Unknown';
  }
};

const TournamentCard = ({ tournament, onPress }) => {
  const statusColor = getStatusColor(tournament.status);

  // Handle both camelCase and snake_case API responses
  const name = tournament.name || '';
  const startDate = tournament.startDate || tournament.start_date;
  const endDate = tournament.endDate || tournament.end_date;
  const city = tournament.city;
  const state = tournament.state;
  const location = tournament.location || (city && state ? `${city}, ${state}` : city || state);
  const barCount = tournament.barCount || tournament.bar_count || tournament.bracketSize || tournament.bracket_size;
  const currentRound = tournament.currentRound || tournament.current_round;

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <Text variant="titleLarge" style={styles.name} numberOfLines={2}>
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

          {location ? (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="map-marker"
                size={16}
                color={colors.amber[300]}
              />
              <Text variant="bodyMedium" style={styles.infoText}>
                {location}
              </Text>
            </View>
          ) : null}

          {startDate ? (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="calendar"
                size={16}
                color={colors.amber[300]}
              />
              <Text variant="bodyMedium" style={styles.infoText}>
                {formatDate(startDate)}{endDate ? ` - ${formatDate(endDate)}` : ''}
              </Text>
            </View>
          ) : null}

          <View style={styles.footer}>
            <View style={styles.stat}>
              <MaterialCommunityIcons
                name="store"
                size={18}
                color={colors.amber[400]}
              />
              <Text variant="bodySmall" style={styles.statText}>
                {barCount || 8} bars
              </Text>
            </View>

            {currentRound ? (
              <View style={styles.stat}>
                <MaterialCommunityIcons
                  name="tournament"
                  size={18}
                  color={colors.amber[400]}
                />
                <Text variant="bodySmall" style={styles.statText}>
                  Round {currentRound}
                </Text>
              </View>
            ) : null}
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  name: {
    color: colors.amber[500],
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  statusChip: {
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    color: colors.amber[100],
    marginLeft: 8,
  },
  footer: {
    flexDirection: 'row',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  statText: {
    color: colors.amber[200],
    marginLeft: 6,
  },
});

export default TournamentCard;
