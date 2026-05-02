import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Button, StyleSheet, Alert, Modal, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const API_URL = 'http://192.168.100.7:5000/api';
export default function UserListScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [billAmount, setBillAmount] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      setUsers(res.data);
    } catch (err) {
      console.warn(err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [])
  );

  const assignBill = async () => {
    if (!billAmount || !selectedUser) return;
    const month = new Date().toISOString().slice(0, 7); // YYYY-MM format
    try {
      await axios.post(`${API_URL}/bills`, {
        userId: selectedUser._id,
        amount: parseFloat(billAmount),
        month,
      });
      Alert.alert(`Bill of Rs.${billAmount} assigned to ${selectedUser.name}`);
      setModalVisible(false);
      setBillAmount('');
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const renderUser = ({ item }) => (
    <TouchableOpacity
      style={styles.userCard}
      onPress={() => {
        setSelectedUser(item);
        setModalVisible(true);
      }}
    >
      <Text style={styles.userName}>{item.name}</Text>
      <Text style={styles.userPhone}>{item.phone}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        renderItem={renderUser}
        ListEmptyComponent={<Text>No users yet. Tap + to add.</Text>}
      />
      <Button title="+ Add User" onPress={() => navigation.navigate('AddUser')} />

      {/* Bill Assignment Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Assign Bill to {selectedUser?.name}</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount in PKR"
              keyboardType="decimal-pad"
              value={billAmount}
              onChangeText={setBillAmount}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 15 }}>
              <Button title="Cancel" onPress={() => setModalVisible(false)} />
              <Button title="Assign" onPress={assignBill} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  userCard: { backgroundColor: '#f0f0f0', padding: 15, marginVertical: 5, borderRadius: 8 },
  userName: { fontSize: 18, fontWeight: '600' },
  userPhone: { color: '#555' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12, marginTop: 10, fontSize: 16 },
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContent: { backgroundColor: '#fff', padding: 20, width: '80%', borderRadius: 10 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
});