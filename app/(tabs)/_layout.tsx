import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#000080',
                tabBarInactiveTintColor: 'gray',
            }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'News',
                    tabBarIcon: ({ color }) => <Ionicons name="newspaper-outline" size={24} color={color} />,
                }}
            />
            <Tabs.Screen
                name="radio"
                options={{
                    title: 'Radio',
                    tabBarIcon: ({ color }) => <Ionicons name="radio-outline" size={24} color={color} />,
                }}
            />
        </Tabs>
    );
}
