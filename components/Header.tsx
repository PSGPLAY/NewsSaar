import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface HeaderProps {
    language: 'en' | 'ne';
    onToggleLanguage: () => void;
}

export default function Header({ language, onToggleLanguage }: HeaderProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.headerContent}>
                <Text style={styles.title}>
                    News{'\n'}
                    <Text style={styles.subtitle}>      Saar</Text>
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <TouchableOpacity onPress={onToggleLanguage} style={styles.langButton}>
                        <Text style={styles.langText}>{language === 'ne' ? 'NEP' : 'ENG'}</Text>
                    </TouchableOpacity>
                    {/* <TouchableOpacity>
                        <Ionicons name="search" size={28} color="white" />
                    </TouchableOpacity> */}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#000', // Black background as in the image
        paddingHorizontal: 20,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#858585',
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        lineHeight: 28,
    },
    subtitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    langButton: {
        borderWidth: 1,
        borderColor: 'white',
        borderRadius: 4,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    langText: {
        color: 'white',
        fontWeight: 'bold',
    },
});
