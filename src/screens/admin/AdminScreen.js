import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  ActivityIndicator,
  Chip,
  Portal,
  Modal,
  TextInput,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import useAuthStore from '../../stores/authStore';
import { api } from '../../api/client';
import { colors } from '../../theme';

const AdminScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const [pendingBars, setPendingBars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [selectedBar, setSelectedBar] = useState(null);
  const [rejectNotes, setRejectNotes] = useState('');

  // Check if user is admin
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isAdmin) {
      loadPendingBars();
    }
  }, [isAdmin]);

  useFocusEffect(
    useCallback(() => {
      if (isAdmin) {
        loadPendingBars();
      }
    }, [isAdmin])
  );

  const loadPendingBars = async () => {
    if (!refreshing) {
      setIsLoading(true);
    }
    try {
      const data = await api.bars.getPending();
      setPendingBars(data.bars || data || []);
    } catch (err) {
      console.log('[Admin] Failed to load pending bars:', err);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPendingBars();
  };

  const handleApprove = async (bar) => {
    Alert.alert(
      'Approve Bar',
      `Are you sure you want to approve "${bar.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            setProcessingId(bar.id);
            try {
              await api.bars.approve(bar.id);
              setPendingBars((prev) => prev.filter((b) => b.id !== bar.id));
              Alert.alert('Success', `"${bar.name}" has been approved.`);
            } catch (err) {
              Alert.alert('Error', 'Failed to approve bar. Please try again.');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleRejectPress = (bar) => {
    setSelectedBar(bar);
    setRejectNotes('');
    setRejectModalVisible(true);
  };

  const handleRejectConfirm = async () => {
    if (!rejectNotes.trim()) {
      Alert.alert('Required', 'Please provide a reason for rejection.');
      return;
    }

    setRejectModalVisible(false);
    setProcessingId(selectedBar.id);
    try {
      await api.bars.reject(selectedBar.id, rejectNotes.trim());
      setPendingBars((prev) => prev.filter((b) => b.id !== selectedBar.id));
      Alert.alert('Success', `"${selectedBar.name}" has been rejected.`);
    } catch (err) {
      Alert.alert('Error', 'Failed to reject bar. Please try again.');
    } finally {
      setProcessingId(null);
      setSelectedBar(null);
    }
  };

  const handleViewDetails = (bar) => {
    navigation.navigate('BarDetail', { barId: bar.id });
  };

  if (!isAdmin) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <View style={styles.accessDenied}>
          <MaterialCommunityIcons
            name="shield-lock"
            size={64}
            color={colors.amber[400]}
          />
          <Text variant="headlineSmall" style={styles.accessDeniedTitle}>
            Access Denied
          </Text>
          <Text variant="bodyMedium" style={styles.accessDeniedText}>
            You do not have permission to access the admin panel.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderBar = ({ item: bar }) => (
    <Card style={styles.barCard}>
      <Card.Content>
        <View style={styles.barHeader}>
          <View style={styles.barInfo}>
            <Text variant="titleMedium" style={styles.barName}>
              {bar.name}
            </Text>
            <Text variant="bodySmall" style={styles.barLocation}>
              {bar.city}, {bar.state}
            </Text>
          </View>
          <Chip
            style={styles.pendingChip}
            textStyle={styles.pendingChipText}
            compact
          >
            Pending
          </Chip>
        </View>

        {bar.address && (
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="map-marker"
              size={16}
              color={colors.amber[400]}
            />
            <Text variant="bodySmall" style={styles.detailText}>
              {bar.address}
            </Text>
          </View>
        )}

        {bar.description && (
          <Text
            variant="bodySmall"
            style={styles.description}
            numberOfLines={3}
          >
            {bar.description}
          </Text>
        )}

        {bar.owner_email && (
          <View style={styles.ownerRow}>
            <MaterialCommunityIcons
              name="account"
              size={16}
              color={colors.amber[400]}
            />
            <Text variant="bodySmall" style={styles.ownerText}>
              Submitted by: {bar.owner_email}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button
            mode="text"
            onPress={() => handleViewDetails(bar)}
            textColor={colors.amber[300]}
            compact
          >
            View Details
          </Button>
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={() => handleApprove(bar)}
              loading={processingId === bar.id}
              disabled={processingId !== null}
              style={styles.approveButton}
              labelStyle={styles.approveButtonLabel}
              compact
              icon="check"
            >
              Approve
            </Button>
            <Button
              mode="outlined"
              onPress={() => handleRejectPress(bar)}
              disabled={processingId !== null}
              style={styles.rejectButton}
              textColor={colors.status.error}
              compact
              icon="close"
            >
              Reject
            </Button>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Bar Approval
        </Text>
        <Chip style={styles.countChip} textStyle={styles.countChipText}>
          {pendingBars.length} pending
        </Chip>
      </View>

      {isLoading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.amber[500]} />
        </View>
      ) : pendingBars.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={64}
            color={colors.status.success}
          />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            All Caught Up!
          </Text>
          <Text variant="bodyMedium" style={styles.emptyText}>
            No pending bar submissions to review.
          </Text>
        </View>
      ) : (
        <FlatList
          data={pendingBars}
          renderItem={renderBar}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.amber[500]}
              colors={[colors.amber[500]]}
            />
          }
        />
      )}

      <Portal>
        <Modal
          visible={rejectModalVisible}
          onDismiss={() => setRejectModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Reject Bar
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Please provide a reason for rejecting "{selectedBar?.name}".
          </Text>
          <TextInput
            label="Rejection Reason"
            value={rejectNotes}
            onChangeText={setRejectNotes}
            style={styles.modalInput}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            multiline
            numberOfLines={3}
            placeholder="e.g., Incomplete information, duplicate entry, etc."
            placeholderTextColor={colors.amber[600]}
          />
          <View style={styles.modalActions}>
            <Button
              mode="text"
              onPress={() => setRejectModalVisible(false)}
              textColor={colors.amber[300]}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleRejectConfirm}
              style={styles.modalRejectButton}
              labelStyle={styles.modalRejectButtonLabel}
            >
              Reject Bar
            </Button>
          </View>
        </Modal>
      </Portal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  title: {
    color: colors.amber[500],
    fontWeight: 'bold',
  },
  countChip: {
    backgroundColor: colors.status.warning,
  },
  countChipText: {
    color: '#fff',
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
  },
  barCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  barInfo: {
    flex: 1,
    marginRight: 12,
  },
  barName: {
    color: colors.amber[100],
    fontWeight: '600',
  },
  barLocation: {
    color: colors.amber[400],
    marginTop: 2,
  },
  pendingChip: {
    backgroundColor: colors.status.warning,
  },
  pendingChipText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    color: colors.amber[200],
    marginLeft: 8,
    flex: 1,
  },
  description: {
    color: colors.amber[300],
    marginBottom: 12,
    lineHeight: 18,
  },
  ownerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  ownerText: {
    color: colors.amber[400],
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  approveButton: {
    backgroundColor: colors.status.success,
  },
  approveButtonLabel: {
    color: '#fff',
  },
  rejectButton: {
    borderColor: colors.status.error,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    color: colors.amber[300],
    marginTop: 16,
  },
  emptyText: {
    color: colors.amber[400],
    marginTop: 8,
    textAlign: 'center',
  },
  accessDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  accessDeniedTitle: {
    color: colors.amber[300],
    marginTop: 16,
  },
  accessDeniedText: {
    color: colors.amber[400],
    marginTop: 8,
    textAlign: 'center',
  },
  modal: {
    backgroundColor: colors.dark.surface,
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalSubtitle: {
    color: colors.amber[200],
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: colors.dark.background,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  modalRejectButton: {
    backgroundColor: colors.status.error,
  },
  modalRejectButtonLabel: {
    color: '#fff',
  },
});

export default AdminScreen;
