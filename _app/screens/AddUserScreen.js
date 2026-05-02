import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

const API_URL = 'http://192.168.100.7:5000/api';
export default function AddUserScreen({ navigation }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const addUser = async () => {
    if (!name || !phone) {
      Alert.alert('Please fill both fields');
      return;
    }
    try {
      await axios.post(`${API_URL}/users`, { name, phone });
      Alert.alert('User added successfully');
      navigation.goBack(); // return to user list
    } catch (error) {
      Alert.alert('Error', error.response?.data?.error || error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Full Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Ali Khan" />

      <Text style={styles.label}>Phone Number</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="03XX XXXXXXX" keyboardType="phone-pad" />

      <Button title="Add User" onPress={addUser} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  label: { marginTop: 15, fontSize: 16, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12, marginTop: 5, fontSize: 16 },
});