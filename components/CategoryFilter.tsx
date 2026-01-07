import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const CATEGORIES = ['All', 'Politics', 'Business', 'Society', 'International', 'Health', 'Sports', 'Entertainment', 'Tech', 'Opinion', 'Migration', 'Gaming'];

interface CategoryFilterProps {
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
}

export default function CategoryFilter({ selectedCategory, onSelectCategory }: CategoryFilterProps) {
    return (
        <View style={styles.container}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {CATEGORIES.map((category) => (
                    <TouchableOpacity
                        key={category}
                        style={[
                            styles.categoryChip,
                            selectedCategory === category && styles.selectedChip,
                        ]}
                        onPress={() => onSelectCategory(category)}
                    >
                        <Text
                            style={[
                                styles.categoryText,
                                selectedCategory === category && styles.selectedCategoryText,
                            ]}
                        >
                            {category}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <View style={styles.filterIconContainer}>
                {/* Placeholder for filter icon if needed, based on image right side */}
                {/* The image shows a filter/list icon on the right of the category bar */}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#333', // Dark background for the filter bar
        paddingVertical: 10,
    },
    scrollContent: {
        paddingHorizontal: 15,
        gap: 10,
    },
    categoryChip: {
        backgroundColor: '#555',
        paddingHorizontal: 15,
        paddingVertical: 6,
        borderRadius: 20,
    },
    selectedChip: {
        backgroundColor: '#ccc', // Lighter color for selected
    },
    categoryText: {
        color: '#ccc',
        fontWeight: '600',
        fontSize: 14,
    },
    selectedCategoryText: {
        color: '#000',
    },
    filterIconContainer: {
        // If we implement the icon on the right
    }
});
