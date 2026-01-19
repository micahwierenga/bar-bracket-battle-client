import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Linking, Dimensions, TouchableOpacity } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Divider } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { colors } from '../../theme';
import ImageGallery from '../../components/ImageGallery';

const { width: screenWidth } = Dimensions.get('window');

const BarDetailScreen = ({ route }) => {
  const { barId } = route.params;
  const [bar, setBar] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);

  useEffect(() => {
    loadBar();
  }, [barId]);

  const loadBar = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.bars.get(barId);
      console.log('[Bar] Response:', JSON.stringify(response, null, 2));
      // Handle wrapped response
      const data = response?.bar || response;
      setBar(data);
    } catch (err) {
      console.log('[Bar] Error:', err.message);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const openMaps = () => {
    const addr = bar?.address || (bar?.city && bar?.state ? `${bar.city}, ${bar.state}` : '');
    if (!addr) return;
    const encodedAddress = encodeURIComponent(addr);
    const url = `https://maps.apple.com/?q=${encodedAddress}`;
    Linking.openURL(url);
  };

  const openWebsite = () => {
    const site = bar?.website || bar?.website_url;
    if (!site) return;
    let url = site;
    if (!url.startsWith('http')) {
      url = `https://${url}`;
    }
    Linking.openURL(url);
  };

  const callBar = () => {
    const phoneNum = bar?.phone || bar?.phone_number;
    if (!phoneNum) return;
    Linking.openURL(`tel:${phoneNum}`);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={48}
            color={colors.status.error}
          />
          <Text variant="titleMedium" style={styles.errorTitle}>
            Unable to Load Bar
          </Text>
          <Text variant="bodyMedium" style={styles.errorText}>
            {error}
          </Text>
          <Button mode="contained" onPress={loadBar} style={styles.retryButton}>
            Retry
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  if (!bar) {
    return null;
  }

  // Helper to safely convert value to string (handles objects)
  const safeString = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return String(value);
    return String(value);
  };

  // Parse photos array from JSON or use as-is if already an array
  const parsePhotos = (photosData) => {
    if (!photosData) return [];
    if (Array.isArray(photosData)) return photosData;
    if (typeof photosData === 'string') {
      try {
        const parsed = JSON.parse(photosData);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  // Format hours object into readable format
  const formatHours = (hoursData) => {
    if (!hoursData) return null;

    let hoursObj = hoursData;
    if (typeof hoursData === 'string') {
      try {
        hoursObj = JSON.parse(hoursData);
      } catch {
        return null;
      }
    }

    if (typeof hoursObj !== 'object' || Object.keys(hoursObj).length === 0) {
      return null;
    }

    const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayAbbrev = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' };

    const formattedHours = [];
    for (const day of dayOrder) {
      const dayData = hoursObj[day];
      if (dayData) {
        if (dayData.closed) {
          formattedHours.push({ day: dayAbbrev[day], hours: 'Closed' });
        } else if (dayData.open && dayData.close) {
          formattedHours.push({ day: dayAbbrev[day], hours: `${dayData.open} - ${dayData.close}` });
        }
      }
    }
    return formattedHours.length > 0 ? formattedHours : null;
  };

  // Handle both camelCase and snake_case API responses
  const name = safeString(bar.name);
  const description = safeString(bar.description);
  const photos = parsePhotos(bar.photos);
  const heroPhoto = photos.length > 0 ? photos[0] : (bar.photoUrl || bar.photo_url);
  const additionalPhotos = photos.slice(1);
  const address = safeString(bar.address);
  const city = safeString(bar.city);
  const state = safeString(bar.state);
  const fullAddress = address || (city && state ? `${city}, ${state}` : city || state);
  const phone = safeString(bar.phone || bar.phone_number);
  const website = safeString(bar.website || bar.website_url);
  const hoursRaw = bar.hours || bar.opening_hours;
  const formattedHours = formatHours(hoursRaw);
  const rating = typeof bar.rating === 'number' ? bar.rating : null;

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {heroPhoto ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setGalleryInitialIndex(0);
              setGalleryVisible(true);
            }}
          >
            <Image source={{ uri: heroPhoto }} style={styles.heroImage} />
            {photos.length > 1 ? (
              <View style={styles.photoCountBadge}>
                <MaterialCommunityIcons name="image-multiple" size={16} color="#fff" />
                <Text style={styles.photoCountText}>{photos.length}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ) : (
          <View style={styles.heroPlaceholder}>
            <MaterialCommunityIcons
              name="store"
              size={80}
              color={colors.amber[400]}
            />
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.header}>
            <Text variant="headlineMedium" style={styles.name}>
              {name}
            </Text>
            {rating ? (
              <View style={styles.ratingContainer}>
                <MaterialCommunityIcons
                  name="star"
                  size={20}
                  color={colors.amber[400]}
                />
                <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
              </View>
            ) : null}
          </View>

          {description ? (
            <Text variant="bodyLarge" style={styles.description}>
              {description}
            </Text>
          ) : null}

          <Card style={styles.infoCard}>
            <Card.Content>
              {fullAddress ? (
                <View style={styles.infoRow}>
                  <MaterialCommunityIcons
                    name="map-marker"
                    size={24}
                    color={colors.amber[400]}
                  />
                  <View style={styles.infoContent}>
                    <Text variant="labelMedium" style={styles.infoLabel}>
                      Address
                    </Text>
                    <Text variant="bodyMedium" style={styles.infoValue}>
                      {fullAddress}
                    </Text>
                  </View>
                  <Button
                    mode="text"
                    onPress={openMaps}
                    textColor={colors.amber[500]}
                    compact
                  >
                    Directions
                  </Button>
                </View>
              ) : null}

              {phone ? (
                <>
                  <Divider style={styles.divider} />
                  <View style={styles.infoRow}>
                    <MaterialCommunityIcons
                      name="phone"
                      size={24}
                      color={colors.amber[400]}
                    />
                    <View style={styles.infoContent}>
                      <Text variant="labelMedium" style={styles.infoLabel}>
                        Phone
                      </Text>
                      <Text variant="bodyMedium" style={styles.infoValue}>
                        {phone}
                      </Text>
                    </View>
                    <Button
                      mode="text"
                      onPress={callBar}
                      textColor={colors.amber[500]}
                      compact
                    >
                      Call
                    </Button>
                  </View>
                </>
              ) : null}

              {website ? (
                <>
                  <Divider style={styles.divider} />
                  <View style={styles.infoRow}>
                    <MaterialCommunityIcons
                      name="web"
                      size={24}
                      color={colors.amber[400]}
                    />
                    <View style={styles.infoContent}>
                      <Text variant="labelMedium" style={styles.infoLabel}>
                        Website
                      </Text>
                      <Text
                        variant="bodyMedium"
                        style={styles.infoValue}
                        numberOfLines={1}
                      >
                        {website}
                      </Text>
                    </View>
                    <Button
                      mode="text"
                      onPress={openWebsite}
                      textColor={colors.amber[500]}
                      compact
                    >
                      Visit
                    </Button>
                  </View>
                </>
              ) : null}

              {formattedHours ? (
                <>
                  <Divider style={styles.divider} />
                  <View style={styles.hoursSection}>
                    <View style={styles.hoursHeader}>
                      <MaterialCommunityIcons
                        name="clock-outline"
                        size={24}
                        color={colors.amber[400]}
                      />
                      <Text variant="labelMedium" style={styles.hoursLabel}>
                        Hours
                      </Text>
                    </View>
                    <View style={styles.hoursGrid}>
                      {formattedHours.map((item, index) => (
                        <View key={index} style={styles.hoursRow}>
                          <Text style={styles.dayText}>{item.day}</Text>
                          <Text style={styles.hoursText}>{item.hours}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                </>
              ) : null}
            </Card.Content>
          </Card>

          {additionalPhotos.length > 0 ? (
            <View style={styles.photosSection}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Photos
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.photosScroll}
              >
                {additionalPhotos.map((photo, index) => (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.8}
                    onPress={() => {
                      setGalleryInitialIndex(index + 1); // +1 because hero is index 0
                      setGalleryVisible(true);
                    }}
                  >
                    <Image source={{ uri: photo }} style={styles.galleryPhoto} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {bar.tournamentHistory && bar.tournamentHistory.length > 0 && (
            <View style={styles.historySection}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Tournament History
              </Text>
              {bar.tournamentHistory.map((tournament, index) => (
                <Card key={index} style={styles.historyCard}>
                  <Card.Content style={styles.historyContent}>
                    <View>
                      <Text variant="bodyLarge" style={styles.historyName}>
                        {tournament.name}
                      </Text>
                      <Text variant="bodySmall" style={styles.historyDate}>
                        {tournament.date}
                      </Text>
                    </View>
                    <View style={styles.historyResult}>
                      {tournament.isWinner && (
                        <MaterialCommunityIcons
                          name="trophy"
                          size={24}
                          color={colors.amber[500]}
                        />
                      )}
                      <Text style={styles.historyPlacement}>
                        {tournament.placement}
                      </Text>
                    </View>
                  </Card.Content>
                </Card>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {photos.length > 0 ? (
        <ImageGallery
          images={photos}
          initialIndex={galleryInitialIndex}
          visible={galleryVisible}
          onClose={() => setGalleryVisible(false)}
        />
      ) : null}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  scrollContent: {
    flexGrow: 1,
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
  heroImage: {
    width: '100%',
    height: 200,
  },
  photoCountBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  photoCountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  heroPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: colors.dark.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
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
    marginRight: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.surfaceVariant,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    color: colors.amber[300],
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
  },
  description: {
    color: colors.amber[100],
    lineHeight: 24,
    marginBottom: 20,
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
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoContent: {
    flex: 1,
    marginLeft: 12,
  },
  infoLabel: {
    color: colors.amber[300],
    marginBottom: 2,
  },
  infoValue: {
    color: colors.amber[100],
  },
  divider: {
    backgroundColor: colors.dark.border,
    marginVertical: 8,
  },
  hoursSection: {
    paddingVertical: 8,
  },
  hoursHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  hoursLabel: {
    color: colors.amber[300],
    marginLeft: 12,
  },
  hoursGrid: {
    marginLeft: 36,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  dayText: {
    color: colors.amber[200],
    fontSize: 14,
    width: 40,
  },
  hoursText: {
    color: colors.amber[100],
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  photosSection: {
    marginBottom: 20,
  },
  photosScroll: {
    paddingRight: 16,
  },
  galleryPhoto: {
    width: screenWidth * 0.6,
    height: 150,
    borderRadius: 8,
    marginRight: 12,
  },
  historySection: {
    marginTop: 8,
  },
  sectionTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 12,
  },
  historyCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  historyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyName: {
    color: colors.amber[100],
    fontWeight: '600',
  },
  historyDate: {
    color: colors.amber[300],
    marginTop: 2,
  },
  historyResult: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyPlacement: {
    color: colors.amber[400],
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default BarDetailScreen;
