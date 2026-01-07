import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import Header from '../../components/Header';

// Station List
const STATIONS = [
    { name: 'Ujyaalo 90 Network', frequency: '90.0 MHz', url: 'https://stream.zeno.fm/h527zwd11uquv' },
    { name: 'Radio Nepal', frequency: '100.0 MHz', url: 'http://stream.zeno.fm/8y4045432a5tv' },
    { name: 'Radio Kantipur', frequency: '96.1 MHz', url: 'http://broadcast.radiokantipur.com:7248/stream' },
    { name: 'Image FM', frequency: '97.9 MHz', url: 'http://streaming.softnep.net:8091/;' },
    { name: 'Hits FM', frequency: '91.2 MHz', url: 'https://usa15.fastcast4u.com/proxy/hitsfm912?mp=/1' },
    { name: 'Kalika FM', frequency: '95.2 MHz', url: 'http://kalika-stream.softnep.com:80/;' },
    { name: 'Radio Annapurna', frequency: '94.0 MHz', url: 'http://stream.zeno.fm/w46481755a5tv' },
    { name: 'Capital FM', frequency: '92.4 MHz', url: 'http://streaming.softnep.net:8037/;' },
    { name: 'Classic FM', frequency: '101.2 MHz', url: 'http://streaming.softnep.net:8003/;' },
    { name: 'Radio Sagarmatha', frequency: '102.4 MHz', url: 'http://radiosagarmatha.org:8000/stream' }
];

export default function RadioScreen() {
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [currentStationIndex, setCurrentStationIndex] = useState(0);

    const [language, setLanguage] = useState<'en' | 'ne'>('en');

    const currentStation = STATIONS[currentStationIndex];

    useEffect(() => {
        loadSavedLanguage();
    }, []);

    useEffect(() => {
        // Cleanup on unmount or station change
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    useFocusEffect(
        useCallback(() => {
            return () => {
                // Determine if we should stop.
                // If the user navigates away, we stop the radio.
                if (sound) {
                    sound.pauseAsync();
                    setIsPlaying(false);
                }
            };
        }, [sound])
    );

    const loadSavedLanguage = async () => {
        try {
            const savedLang = await AsyncStorage.getItem('user-language');
            if (savedLang === 'en' || savedLang === 'ne') {
                setLanguage(savedLang);
            }
        } catch (e) {
            console.error('Failed to load language', e);
        }
    };

    const handleToggleLanguage = async () => {
        const newLang = language === 'en' ? 'ne' : 'en';
        setLanguage(newLang);
        try {
            await AsyncStorage.setItem('user-language', newLang);
        } catch (e) {
            console.error('Failed to save language', e);
        }
    };

    const loadAndPlayStation = async (stationUrl: string) => {
        setIsLoading(true);
        // Unload existing sound if any
        if (sound) {
            await sound.unloadAsync();
            setSound(null);
        }

        try {
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: stationUrl },
                { shouldPlay: true }
            );
            setSound(newSound);
            setIsPlaying(true);
            setIsLoading(false);

            newSound.setOnPlaybackStatusUpdate((status) => {
                if (!status.isLoaded && status.error) {
                    console.error(`Player Error: ${status.error}`);
                    setIsLoading(false);
                    Alert.alert(
                        'Playback Error',
                        `Unable to play ${STATIONS[currentStationIndex].name}. Please try changing the station.`
                    );
                }
            });
        } catch (error) {
            console.error('Error loading station', error);
            setIsLoading(false);
            setIsPlaying(false);
            Alert.alert(
                'Connection Error',
                `Failed to connect to ${STATIONS[currentStationIndex].name}. Please try changing the station.`
            );
        }
    };

    const handlePlayPause = async () => {
        if (isLoading) return;

        try {
            if (sound) {
                if (isPlaying) {
                    await sound.pauseAsync();
                    setIsPlaying(false);
                } else {
                    await sound.playAsync();
                    setIsPlaying(true);
                }
            } else {
                // First load
                loadAndPlayStation(currentStation.url);
            }
        } catch (error) {
            console.error('Error playing audio', error);
            setIsLoading(false);
        }
    };

    const handleNext = () => {
        const nextIndex = (currentStationIndex + 1) % STATIONS.length;
        changeStation(nextIndex);
    };

    const handlePrevious = () => {
        const prevIndex = (currentStationIndex - 1 + STATIONS.length) % STATIONS.length;
        changeStation(prevIndex);
    };

    const changeStation = (index: number) => {
        setCurrentStationIndex(index);
        // If we were playing (or even if stopped, user likely wants to hear the new station), play it
        // But common UX: if switching, auto-play the new one
        loadAndPlayStation(STATIONS[index].url);
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <Header language={language} onToggleLanguage={handleToggleLanguage} />
            <Text style={styles.title}>Live Radio</Text>
            <View style={styles.content}>
                <View style={styles.radioCard}>
                    <Ionicons name="radio" size={120} color="#000080" />
                    <Text style={styles.stationName}>{currentStation.name}</Text>
                    <Text style={styles.frequency}>{currentStation.frequency}</Text>

                    <View style={styles.statusContainer}>
                        <View style={[styles.statusDot, { backgroundColor: isPlaying ? 'green' : 'red' }]} />
                        <Text style={styles.statusText}>{isPlaying ? 'Live' : 'Offline'}</Text>
                    </View>
                </View>

                {/* Controls Row */}
                <View style={styles.controlsRow}>
                    <TouchableOpacity onPress={handlePrevious} style={styles.controlButton}>
                        <Ionicons name="play-skip-back" size={30} color="#000080" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.playButton}
                        onPress={handlePlayPause}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator size="large" color="#fff" />
                        ) : (
                            <Ionicons name={isPlaying ? "pause" : "play"} size={40} color="#fff" />
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleNext} style={styles.controlButton}>
                        <Ionicons name="play-skip-forward" size={30} color="#000080" />
                    </TouchableOpacity>
                </View>

                <Text style={styles.hintText}>
                    {isPlaying ? 'Tap to pause' : 'Tap to play'}
                </Text>
                <Text style={styles.stationCountText}>
                    Station {currentStationIndex + 1} of {STATIONS.length}
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 20,
        textAlign: 'center',
    },

    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    radioCard: {
        alignItems: 'center',
        marginBottom: 40,
    },
    stationName: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 20,
        textAlign: 'center',
    },
    frequency: {
        fontSize: 18,
        color: '#666',
        marginTop: 5,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 15,
        backgroundColor: '#E0E0E0',
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 20,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#555',
    },
    controlsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 30,
        marginBottom: 20,
    },
    controlButton: {
        padding: 15,
        backgroundColor: '#fff',
        borderRadius: 30,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
    },
    playButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#000080', // Navy
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    hintText: {
        marginTop: 10,
        color: '#888',
        fontSize: 14,
    },
    stationCountText: {
        marginTop: 5,
        color: '#aaa',
        fontSize: 12,
    }
});
