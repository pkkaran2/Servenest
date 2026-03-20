import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';

// This is a basic structure for the React Native app as requested.
// In a real environment, this would be in a separate React Native project.

const MobileApp = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>ServeNest</Text>
      </View>
      
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Popular Dishes</Text>
        
        <View style={styles.card}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c' }} 
            style={styles.image} 
          />
          <View style={styles.cardContent}>
            <Text style={styles.foodName}>Vibrant Salad</Text>
            <Text style={styles.price}>₹299</Text>
            <TouchableOpacity style={styles.button}>
              <Text style={styles.buttonText}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View style={styles.tabBar}>
        <Text>Home</Text>
        <Text>Search</Text>
        <Text>Cart</Text>
        <Text>Profile</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  header: { height: 60, backgroundColor: '#fff', justifyContent: 'center', paddingHorizontal: 20, elevation: 2 },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#ea580c' },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  card: { backgroundColor: '#fff', borderRadius: 15, overflow: 'hidden', marginBottom: 20, elevation: 3 },
  image: { width: '100%', height: 200 },
  cardContent: { padding: 15 },
  foodName: { fontSize: 18, fontWeight: 'bold' },
  price: { fontSize: 16, color: '#ea580c', marginVertical: 5 },
  button: { backgroundColor: '#ea580c', padding: 10, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  tabBar: { height: 60, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee' }
});

export default MobileApp;
