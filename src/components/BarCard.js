import React from 'react';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

const BarCard = ({ bar, onPress, compact = false }) => {
  const renderRating = () => {
    if (!bar.rating) return null;

    return (
      <View style={styles.ratingContainer}>
        <MaterialCommunityIcons
          name="star"
          size={14}
          color={colors.amber[400]}
        />
        <Text style={styles.ratingText}>{bar.rating.toFixed(1)}</Text>
      </View>
    );
  };

  if (compact) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View style={styles.compactCard}>
          {bar.photoUrl ? (
            <Image source={{ uri: bar.photoUrl }} style={styles.compactImage} />
          ) : (
            <View style={[styles.compactImage, styles.placeholder]}>
              <MaterialCommunityIcons
                name="store"
                size={24}
                color={colors.amber[400]}
              />
            </View>
          )}
          <View style={styles.compactInfo}>
            <Text variant="titleSmall" style={styles.barName} numberOfLines={1}>
              {bar.name}
            </Text>
            {renderRating()}
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <Card style={styles.card}>
        {bar.photoUrl ? (
          <Card.Cover source={{ uri: bar.photoUrl }} style={styles.coverImage} />
        ) : (
          <View style={styles.coverPlaceholder}>
            <MaterialCommunityIcons
              name="store"
              size={48}
              color={colors.amber[400]}
            />
          </View>
        )}
        <Card.Content style={styles.content}>
          <View style={styles.header}>
            <Text variant="titleMedium" style={styles.barName} numberOfLines={1}>
              {bar.name}
            </Text>
            {renderRating()}
          </View>

          {bar.address && (
            <View style={styles.infoRow}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={14}
                color={colors.amber[300]}
              />
              <Text variant="bodySmall" style={styles.infoText} numberOfLines={1}>
                {bar.address}
              </Text>
            </View>
          )}

          {bar.description && (
            <Text
              variant="bodySmall"
              style={styles.description}
              numberOfLines={2}
            >
              {bar.description}
            </Text>
          )}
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
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  coverImage: {
    height: 120,
  },
  coverPlaceholder: {
    height: 120,
    backgroundColor: colors.dark.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  barName: {
    color: colors.amber[500],
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surfaceVariant,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  ratingText: {
    color: colors.amber[300],
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    color: colors.amber[200],
    marginLeft: 6,
    flex: 1,
  },
  description: {
    color: colors.amber[100],
    marginTop: 8,
    lineHeight: 18,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.dark.surface,
    borderRadius: 8,
    marginVertical: 4,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  compactImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  placeholder: {
    backgroundColor: colors.dark.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  compactInfo: {
    marginLeft: 12,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default BarCard;
