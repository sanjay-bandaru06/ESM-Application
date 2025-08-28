import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MotivationalQuote = ({ quote }) => (
  <View style={styles.quoteContainer}>
    <Ionicons name="star-outline" size={20} color="#fbbf24" />
    <Text style={styles.quoteText}>{quote}</Text>
  </View>
);

const styles = StyleSheet.create({
  quoteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#ffffff22',
    padding: 10,
    borderRadius: 10,
  },
  quoteText: {
    color: '#fff',
    marginLeft: 10,
    flex: 1,
  },
});

export default MotivationalQuote;
