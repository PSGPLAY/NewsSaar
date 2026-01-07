import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface NewsCardProps {
    title: string;
    date: string;
    category: string;
    summary: string;
    description: string;
    link: string;
    language: 'en' | 'ne';
    isPlaying: boolean;
    onTogglePlay: () => void;
}

export default function NewsCard({ title, date, category, summary, description, link, language, isPlaying, onTogglePlay }: NewsCardProps) {


    const handleOpenLink = () => {
        Linking.openURL(link);
    };

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.title} numberOfLines={2}>{title}</Text>
                <View style={styles.actions}>
                    <TouchableOpacity onPress={handleOpenLink} style={styles.iconButton}>
                        <Ionicons name="link" size={30} color="black" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={onTogglePlay} style={styles.iconButton}>
                        <Ionicons name={isPlaying ? "stop-circle" : "volume-high"} size={30} color="black" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={16} color="#444" />
                    <Text style={styles.metaText}>{date}</Text>
                </View>
                <View style={styles.metaItem}>
                    <Ionicons name="pricetag-outline" size={16} color="#E53935" />
                    {/* Color matches the red tag in the image */}
                    <Text style={styles.metaText}>{category}</Text>
                </View>
            </View>

            <Text style={styles.summary} numberOfLines={4}>
                {summary}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#E0E0E0',
        borderRadius: 12,
        padding: 15,
        marginBottom: 15,
        marginHorizontal: 15,
        // Shadow for elevation
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 3,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000080', // Navy blue-ish title
        flex: 1,
        marginRight: 10,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    iconButton: {
        padding: 2,
    },
    metaRow: {
        flexDirection: 'row',
        gap: 20,
        marginBottom: 10,
        alignItems: 'center',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    metaText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
    },
    summary: {
        fontSize: 14,
        color: '#333',
        lineHeight: 20,
        textAlign: 'justify',
    },
});
