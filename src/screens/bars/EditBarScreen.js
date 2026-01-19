import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  HelperText,
  Card,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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

const EditBarScreen = ({ route, navigation }) => {
  const { barId, bar: initialBar } = route.params;
  const [bar, setBar] = useState(initialBar || null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    description: '',
    phone: '',
    website: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(!initialBar);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!initialBar) {
      loadBar();
    } else {
      populateForm(initialBar);
    }
  }, [barId, initialBar]);

  const loadBar = async () => {
    setIsLoading(true);
    try {
      const data = await api.bars.get(barId);
      setBar(data.bar || data);
      populateForm(data.bar || data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load bar details');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  };

  const populateForm = (barData) => {
    setFormData({
      name: barData.name || '',
      address: barData.address || '',
      city: barData.city || '',
      state: barData.state || '',
      zipCode: barData.zip_code || barData.zipCode || '',
      description: barData.description || '',
      phone: barData.phone || '',
      website: barData.website || '',
    });
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Bar name is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    if (formData.phone && !/^\+?[\d\s\-()]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = 'Please enter a valid URL (e.g., https://example.com)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const barData = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        zip_code: formData.zipCode.trim(),
        description: formData.description.trim(),
        phone: formData.phone.trim() || null,
        website: formData.website.trim() || null,
      };

      await api.bars.update(barId, barData);

      Alert.alert(
        'Bar Updated',
        bar.verification_status === 'approved'
          ? 'Your changes have been saved.'
          : 'Your bar has been updated and will be reviewed again.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      console.log('[EditBar] Error:', err);
      Alert.alert(
        'Error',
        err.message || 'Failed to update bar. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Bar',
      'Are you sure you want to delete this bar? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setIsDeleting(true);
            try {
              await api.bars.delete(barId);
              Alert.alert('Deleted', 'Your bar has been deleted.');
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete bar. Please try again.');
              setIsDeleting(false);
            }
          },
        },
      ]
    );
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

  const canEdit = bar?.verification_status !== 'approved';
  const canDelete = bar?.verification_status === 'pending' || bar?.verification_status === 'rejected';

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Card style={styles.statusCard}>
            <Card.Content style={styles.statusContent}>
              <Text variant="bodyMedium" style={styles.statusLabel}>
                Status:
              </Text>
              <Chip
                style={[styles.statusChip, { backgroundColor: getStatusColor(bar?.verification_status) }]}
                textStyle={styles.statusChipText}
              >
                {bar?.verification_status || 'pending'}
              </Chip>
            </Card.Content>
            {bar?.verification_status === 'rejected' && bar?.verification_notes && (
              <Card.Content style={styles.rejectionContent}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={20}
                  color={colors.status.error}
                />
                <Text variant="bodySmall" style={styles.rejectionText}>
                  {bar.rejection_notes}
                </Text>
              </Card.Content>
            )}
            {bar?.verification_status === 'approved' && (
              <Card.Content style={styles.approvedNote}>
                <MaterialCommunityIcons
                  name="information-outline"
                  size={20}
                  color={colors.amber[400]}
                />
                <Text variant="bodySmall" style={styles.approvedText}>
                  Approved bars cannot be edited. Contact support for changes.
                </Text>
              </Card.Content>
            )}
          </Card>

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Basic Information
          </Text>

          <TextInput
            label="Bar Name *"
            value={formData.name}
            onChangeText={(text) => updateField('name', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            error={!!errors.name}
            disabled={!canEdit}
            dense
          />
          <HelperText type="error" visible={!!errors.name}>
            {errors.name}
          </HelperText>

          <TextInput
            label="Description *"
            value={formData.description}
            onChangeText={(text) => updateField('description', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            multiline
            numberOfLines={3}
            error={!!errors.description}
            disabled={!canEdit}
          />
          <HelperText type="error" visible={!!errors.description}>
            {errors.description}
          </HelperText>

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Location
          </Text>

          <TextInput
            label="Street Address *"
            value={formData.address}
            onChangeText={(text) => updateField('address', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            error={!!errors.address}
            disabled={!canEdit}
            dense
          />
          <HelperText type="error" visible={!!errors.address}>
            {errors.address}
          </HelperText>

          <View style={styles.row}>
            <View style={styles.cityField}>
              <TextInput
                label="City *"
                value={formData.city}
                onChangeText={(text) => updateField('city', text)}
                style={styles.input}
                mode="outlined"
                outlineColor={colors.dark.border}
                activeOutlineColor={colors.amber[500]}
                textColor={colors.amber[100]}
                outlineStyle={styles.inputOutline}
                error={!!errors.city}
                disabled={!canEdit}
                dense
              />
              <HelperText type="error" visible={!!errors.city}>
                {errors.city}
              </HelperText>
            </View>
            <View style={styles.stateField}>
              <TextInput
                label="State *"
                value={formData.state}
                onChangeText={(text) => updateField('state', text)}
                style={styles.input}
                mode="outlined"
                outlineColor={colors.dark.border}
                activeOutlineColor={colors.amber[500]}
                textColor={colors.amber[100]}
                outlineStyle={styles.inputOutline}
                maxLength={2}
                autoCapitalize="characters"
                error={!!errors.state}
                disabled={!canEdit}
                dense
              />
              <HelperText type="error" visible={!!errors.state}>
                {errors.state}
              </HelperText>
            </View>
          </View>

          <TextInput
            label="ZIP Code"
            value={formData.zipCode}
            onChangeText={(text) => updateField('zipCode', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            keyboardType="numeric"
            maxLength={5}
            disabled={!canEdit}
            dense
          />

          <Text variant="titleMedium" style={[styles.sectionTitle, styles.optionalSection]}>
            Contact Information (Optional)
          </Text>

          <TextInput
            label="Phone Number"
            value={formData.phone}
            onChangeText={(text) => updateField('phone', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            keyboardType="phone-pad"
            error={!!errors.phone}
            disabled={!canEdit}
            dense
          />
          <HelperText type="error" visible={!!errors.phone}>
            {errors.phone}
          </HelperText>

          <TextInput
            label="Website"
            value={formData.website}
            onChangeText={(text) => updateField('website', text)}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            keyboardType="url"
            autoCapitalize="none"
            placeholder="https://www.yourbar.com"
            placeholderTextColor={colors.amber[600]}
            error={!!errors.website}
            disabled={!canEdit}
            dense
          />
          <HelperText type="error" visible={!!errors.website}>
            {errors.website}
          </HelperText>

          {canEdit && (
            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting || isDeleting}
              style={styles.submitButton}
              contentStyle={styles.submitButtonContent}
              labelStyle={styles.submitButtonLabel}
              icon="check"
            >
              Save Changes
            </Button>
          )}

          {canDelete && (
            <Button
              mode="outlined"
              onPress={handleDelete}
              loading={isDeleting}
              disabled={isSubmitting || isDeleting}
              style={styles.deleteButton}
              textColor={colors.status.error}
              icon="delete"
            >
              Delete Bar
            </Button>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.dark.background,
  },
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  statusCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.dark.border,
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    color: colors.amber[200],
    marginRight: 12,
  },
  statusChip: {
    textTransform: 'capitalize',
  },
  statusChipText: {
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  rejectionContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  rejectionText: {
    color: colors.status.error,
    marginLeft: 8,
    flex: 1,
  },
  approvedNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.dark.border,
  },
  approvedText: {
    color: colors.amber[300],
    marginLeft: 8,
    flex: 1,
  },
  sectionTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 12,
  },
  optionalSection: {
    marginTop: 8,
  },
  input: {
    backgroundColor: colors.dark.surface,
    marginBottom: 0,
  },
  inputOutline: {
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  cityField: {
    flex: 2,
  },
  stateField: {
    flex: 1,
  },
  submitButton: {
    backgroundColor: colors.amber[500],
    borderRadius: 12,
    marginTop: 24,
  },
  submitButtonContent: {
    paddingVertical: 8,
  },
  submitButtonLabel: {
    color: colors.dark.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
  deleteButton: {
    borderColor: colors.status.error,
    borderRadius: 12,
    marginTop: 12,
  },
});

export default EditBarScreen;
