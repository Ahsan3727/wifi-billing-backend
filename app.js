import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddUserScreen from './_app/screens/AddUserScreen';
import UserListScreen from './_app/screens/UserListScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="UserList">
        <Stack.Screen name="UserList" component={UserListScreen} options={{ title: 'All Users' }} />
        <Stack.Screen name="AddUser" component={AddUserScreen} options={{ title: 'Add New User' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}