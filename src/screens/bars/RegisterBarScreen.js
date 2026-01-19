import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  FlatList,
  Keyboard,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  HelperText,
  Card,
  Menu,
  Portal,
  Modal,
  Searchbar,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { api } from '../../api/client';
import { colors } from '../../theme';

// US States list
const US_STATES = [
  { code: 'AL', name: 'Alabama' },
  { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' },
  { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' },
  { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' },
  { code: 'DE', name: 'Delaware' },
  { code: 'FL', name: 'Florida' },
  { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' },
  { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' },
  { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' },
  { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' },
  { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' },
  { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' },
  { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' },
  { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' },
  { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' },
  { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' },
  { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' },
  { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' },
  { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' },
  { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' },
  { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' },
  { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' },
  { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' },
  { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' },
  { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' },
  { code: 'WY', name: 'Wyoming' },
  { code: 'DC', name: 'District of Columbia' },
];

// Format phone number as (XXX) XXX-XXXX
const formatPhoneNumber = (value) => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, '');

  // Limit to 10 digits
  const limited = digits.slice(0, 10);

  // Format based on length
  if (limited.length === 0) return '';
  if (limited.length <= 3) return `(${limited}`;
  if (limited.length <= 6) return `(${limited.slice(0, 3)}) ${limited.slice(3)}`;
  return `(${limited.slice(0, 3)}) ${limited.slice(3, 6)}-${limited.slice(6)}`;
};

// Normalize phone for storage (just digits)
const normalizePhone = (value) => {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return value;
};

const RegisterBarScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    description: '',
    phone: '',
    website: '',
    latitude: null,
    longitude: null,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stateModalVisible, setStateModalVisible] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [addressSuggestions, setAddressSuggestions] = useState([]);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const addressSearchTimeout = useRef(null);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handlePhoneChange = (text) => {
    const formatted = formatPhoneNumber(text);
    updateField('phone', formatted);
  };

  const handleAddressChange = async (text) => {
    updateField('address', text);

    // Clear previous timeout
    if (addressSearchTimeout.current) {
      clearTimeout(addressSearchTimeout.current);
    }

    // Don't search for short queries
    if (text.length < 5) {
      setAddressSuggestions([]);
      setShowAddressSuggestions(false);
      return;
    }

    // Debounce the search
    addressSearchTimeout.current = setTimeout(async () => {
      try {
        // Use Nominatim (OpenStreetMap) for free geocoding
        const query = encodeURIComponent(text + ', USA');
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${query}&countrycodes=us&limit=5&addressdetails=1`,
          {
            headers: {
              'User-Agent': 'BarMadness/1.0',
            },
          }
        );
        const data = await response.json();

        if (data && data.length > 0) {
          const suggestions = data.map((item) => ({
            display: item.display_name,
            address: item.address?.road
              ? `${item.address.house_number || ''} ${item.address.road}`.trim()
              : item.display_name.split(',')[0],
            city: item.address?.city || item.address?.town || item.address?.village || '',
            state: item.address?.state || '',
            zipCode: item.address?.postcode || '',
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
          }));
          setAddressSuggestions(suggestions);
          setShowAddressSuggestions(true);
        }
      } catch (err) {
        console.log('[Address Search] Error:', err);
      }
    }, 500);
  };

  const selectAddressSuggestion = (suggestion) => {
    // Find state code from state name
    const stateObj = US_STATES.find(
      (s) => s.name.toLowerCase() === suggestion.state.toLowerCase()
    );

    setFormData((prev) => ({
      ...prev,
      address: suggestion.address,
      city: suggestion.city,
      state: stateObj?.code || '',
      zipCode: suggestion.zipCode,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    }));
    setShowAddressSuggestions(false);
    setAddressSuggestions([]);
    Keyboard.dismiss();
  };

  const geocodeAddress = async () => {
    if (!formData.address || !formData.city || !formData.state) {
      return;
    }

    setIsGeocoding(true);
    try {
      const query = encodeURIComponent(
        `${formData.address}, ${formData.city}, ${formData.state}, USA`
      );
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`,
        {
          headers: {
            'User-Agent': 'BarMadness/1.0',
          },
        }
      );
      const data = await response.json();

      if (data && data.length > 0) {
        setFormData((prev) => ({
          ...prev,
          latitude: parseFloat(data[0].lat),
          longitude: parseFloat(data[0].lon),
        }));
      }
    } catch (err) {
      console.log('[Geocode] Error:', err);
    } finally {
      setIsGeocoding(false);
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

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (formData.phone && phoneDigits.length !== 10) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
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

    // Geocode if we don't have coordinates
    if (!formData.latitude || !formData.longitude) {
      await geocodeAddress();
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
        phone: normalizePhone(formData.phone) || null,
        website: formData.website.trim() || null,
        latitude: formData.latitude,
        longitude: formData.longitude,
      };

      await api.bars.create(barData);

      Alert.alert(
        'Bar Submitted',
        'Your bar has been submitted for approval. You will be notified once it is reviewed.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      console.log('[RegisterBar] Error:', err);
      Alert.alert(
        'Error',
        err.message || 'Failed to register bar. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStates = stateSearch
    ? US_STATES.filter(
        (s) =>
          s.name.toLowerCase().includes(stateSearch.toLowerCase()) ||
          s.code.toLowerCase().includes(stateSearch.toLowerCase())
      )
    : US_STATES;

  const selectedStateName = US_STATES.find((s) => s.code === formData.state)?.name;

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
          <Card style={styles.infoCard}>
            <Card.Content style={styles.infoContent}>
              <MaterialCommunityIcons
                name="information-outline"
                size={24}
                color={colors.amber[400]}
              />
              <Text variant="bodySmall" style={styles.infoText}>
                Your bar will be reviewed by our team before it appears in
                tournaments. This usually takes 1-2 business days.
              </Text>
            </Card.Content>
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
          />
          <HelperText type="error" visible={!!errors.description}>
            {errors.description}
          </HelperText>

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Location
          </Text>

          <View style={styles.addressContainer}>
            <TextInput
              label="Street Address *"
              value={formData.address}
              onChangeText={handleAddressChange}
              onBlur={() => {
                // Delay hiding to allow tap on suggestion
                setTimeout(() => setShowAddressSuggestions(false), 200);
              }}
              style={styles.input}
              mode="outlined"
              outlineColor={colors.dark.border}
              activeOutlineColor={colors.amber[500]}
              textColor={colors.amber[100]}
              outlineStyle={styles.inputOutline}
              error={!!errors.address}
              dense
              right={
                formData.latitude && formData.longitude ? (
                  <TextInput.Icon
                    icon="map-marker-check"
                    color={colors.status.success}
                  />
                ) : null
              }
            />
            {showAddressSuggestions && addressSuggestions.length > 0 && (
              <View style={styles.suggestionsContainer}>
                {addressSuggestions.map((suggestion, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestionItem}
                    onPress={() => selectAddressSuggestion(suggestion)}
                  >
                    <MaterialCommunityIcons
                      name="map-marker"
                      size={16}
                      color={colors.amber[400]}
                    />
                    <Text
                      variant="bodySmall"
                      style={styles.suggestionText}
                      numberOfLines={2}
                    >
                      {suggestion.display}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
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
                dense
              />
              <HelperText type="error" visible={!!errors.city}>
                {errors.city}
              </HelperText>
            </View>
            <View style={styles.stateField}>
              <TouchableOpacity
                onPress={() => setStateModalVisible(true)}
                style={[
                  styles.stateSelector,
                  errors.state && styles.stateSelectorError,
                ]}
              >
                <Text
                  style={[
                    styles.stateSelectorText,
                    !formData.state && styles.stateSelectorPlaceholder,
                  ]}
                >
                  {formData.state || 'State *'}
                </Text>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={20}
                  color={colors.amber[400]}
                />
              </TouchableOpacity>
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
            dense
          />

          <Text variant="titleMedium" style={[styles.sectionTitle, styles.optionalSection]}>
            Contact Information (Optional)
          </Text>

          <TextInput
            label="Phone Number"
            value={formData.phone}
            onChangeText={handlePhoneChange}
            style={styles.input}
            mode="outlined"
            outlineColor={colors.dark.border}
            activeOutlineColor={colors.amber[500]}
            textColor={colors.amber[100]}
            outlineStyle={styles.inputOutline}
            keyboardType="phone-pad"
            placeholder="(615) 555-1234"
            placeholderTextColor={colors.amber[600]}
            error={!!errors.phone}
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
            dense
          />
          <HelperText type="error" visible={!!errors.website}>
            {errors.website}
          </HelperText>

          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
            style={styles.submitButton}
            contentStyle={styles.submitButtonContent}
            labelStyle={styles.submitButtonLabel}
            icon="check"
          >
            Submit for Approval
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* State Selection Modal */}
      <Portal>
        <Modal
          visible={stateModalVisible}
          onDismiss={() => {
            setStateModalVisible(false);
            setStateSearch('');
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Select State
          </Text>
          <Searchbar
            placeholder="Search states..."
            value={stateSearch}
            onChangeText={setStateSearch}
            style={styles.stateSearchbar}
            inputStyle={styles.stateSearchInput}
            iconColor={colors.amber[400]}
            placeholderTextColor={colors.amber[500]}
          />
          <FlatList
            data={filteredStates}
            keyExtractor={(item) => item.code}
            style={styles.stateList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.stateItem,
                  formData.state === item.code && styles.stateItemSelected,
                ]}
                onPress={() => {
                  updateField('state', item.code);
                  setStateModalVisible(false);
                  setStateSearch('');
                }}
              >
                <Text
                  style={[
                    styles.stateItemText,
                    formData.state === item.code && styles.stateItemTextSelected,
                  ]}
                >
                  {item.name} ({item.code})
                </Text>
                {formData.state === item.code && (
                  <MaterialCommunityIcons
                    name="check"
                    size={20}
                    color={colors.amber[500]}
                  />
                )}
              </TouchableOpacity>
            )}
          />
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  infoCard: {
    backgroundColor: colors.dark.surface,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.amber[600],
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    color: colors.amber[200],
    marginLeft: 12,
    flex: 1,
    lineHeight: 18,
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
  addressContainer: {
    position: 'relative',
    zIndex: 10,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    backgroundColor: colors.dark.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.dark.border,
    maxHeight: 200,
    zIndex: 100,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  suggestionText: {
    color: colors.amber[200],
    marginLeft: 8,
    flex: 1,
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
  stateSelector: {
    backgroundColor: colors.dark.surface,
    borderWidth: 1,
    borderColor: colors.dark.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stateSelectorError: {
    borderColor: colors.status.error,
  },
  stateSelectorText: {
    color: colors.amber[100],
    fontSize: 14,
  },
  stateSelectorPlaceholder: {
    color: colors.amber[500],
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
  modal: {
    backgroundColor: colors.dark.surface,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalTitle: {
    color: colors.amber[500],
    fontWeight: 'bold',
    marginBottom: 16,
  },
  stateSearchbar: {
    backgroundColor: colors.dark.background,
    marginBottom: 12,
  },
  stateSearchInput: {
    color: colors.amber[100],
  },
  stateList: {
    maxHeight: 400,
  },
  stateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.dark.border,
  },
  stateItemSelected: {
    backgroundColor: colors.dark.surfaceVariant,
  },
  stateItemText: {
    color: colors.amber[200],
    fontSize: 15,
  },
  stateItemTextSelected: {
    color: colors.amber[500],
    fontWeight: '600',
  },
});

export default RegisterBarScreen;
