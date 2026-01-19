import React, { useState } from 'react';
import { StyleSheet, Animated } from 'react-native';
import { Button } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme';

const VoteButton = ({
  bar,
  onVote,
  disabled = false,
  hasVoted = false,
  isVotedBar = false,
  loading = false,
}) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePress = async () => {
    if (disabled || hasVoted || loading) return;

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onVote?.(bar.id);
  };

  const getButtonStyle = () => {
    if (isVotedBar) {
      return styles.votedButton;
    }
    if (hasVoted) {
      return styles.disabledButton;
    }
    return styles.defaultButton;
  };

  const getButtonContent = () => {
    if (isVotedBar) {
      return (
        <>
          <MaterialCommunityIcons
            name="check-circle"
            size={20}
            color={colors.dark.background}
            style={styles.icon}
          />
          Voted
        </>
      );
    }
    return `Vote for ${bar.name}`;
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      <Button
        mode="contained"
        onPress={handlePress}
        disabled={disabled || hasVoted}
        loading={loading}
        style={[styles.button, getButtonStyle()]}
        contentStyle={styles.buttonContent}
        labelStyle={[
          styles.buttonLabel,
          (hasVoted && !isVotedBar) && styles.disabledLabel,
        ]}
      >
        {getButtonContent()}
      </Button>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  button: {
    borderRadius: 12,
  },
  defaultButton: {
    backgroundColor: colors.amber[500],
  },
  votedButton: {
    backgroundColor: colors.status.success,
  },
  disabledButton: {
    backgroundColor: colors.dark.surfaceVariant,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  buttonLabel: {
    color: colors.dark.background,
    fontWeight: 'bold',
    fontSize: 16,
  },
  disabledLabel: {
    color: colors.amber[300],
  },
  icon: {
    marginRight: 8,
  },
});

export default VoteButton;
