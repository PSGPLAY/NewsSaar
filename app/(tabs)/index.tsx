import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, AppState, AppStateStatus, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import CategoryFilter from '../../components/CategoryFilter';
import Header from '../../components/Header';
import NewsCard from '../../components/NewsCard';
import { fetchNews, NewsItem } from '../../services/newsService';

export default function HomeScreen() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isSpeakingAll, setIsSpeakingAll] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ne'>('en');
  const [isLanguageLoaded, setIsLanguageLoaded] = useState(false);
  // Track which individual card is playing
  const [playingId, setPlayingId] = useState<string | null>(null);
  const flatListRef = React.useRef<FlatList>(null);

  useFocusEffect(
    useCallback(() => {
      return () => {
        // App has gone to the background (or inactive) or tab switch
        Speech.stop();
        setPlayingId(null);
        setIsSpeakingAll(false);
      };
    }, [])
  );

  useEffect(() => {
    // Stop any playing audio when language changes
    Speech.stop();
    setPlayingId(null);
    setIsSpeakingAll(false);
    if (isLanguageLoaded) {
      loadNews();
    }
  }, [language, isLanguageLoaded]); // Reload when language changes

  // Handle App State changes (background/foreground)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // App has come to the foreground
      } else {
        // App has gone to the background (or inactive)
        Speech.stop();
        setPlayingId(null);
        setIsSpeakingAll(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const loadNews = async () => {
    setLoading(true);
    const data = await fetchNews(language);
    setNews(data);
    setLoading(false);
  };

  const filteredNews = useMemo(() => {
    if (selectedCategory === 'All') return news;
    return news.filter(item => item.category === selectedCategory);
  }, [news, selectedCategory]);

  // Handle single card playback
  const handleCardPlay = (item: NewsItem) => {
    // If clicking the same card that is already playing
    if (playingId === item.id) {
      Speech.stop();
      setPlayingId(null);
      return;
    }

    // Stop fundamental "Read All" if active
    if (isSpeakingAll) {
      setIsSpeakingAll(false);
      Speech.stop();
    }

    // Stop any other current speech
    Speech.stop();
    setPlayingId(item.id);

    Speech.speak(item.description, {
      language: language === 'en' ? 'en-US' : 'ne-NP',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setPlayingId(null),
      onStopped: () => setPlayingId(null),
      onError: () => setPlayingId(null),
    });
  };

  const handleReadAll = () => {
    // Stop single card playback if active
    if (playingId) {
      setPlayingId(null);
      Speech.stop();
    }

    if (isSpeakingAll) {
      Speech.stop();
      setIsSpeakingAll(false);
      return;
    }

    if (filteredNews.length === 0) return;

    setIsSpeakingAll(true);
    let queue = [...filteredNews];

    const speakNext = () => {
      if (queue.length === 0) {
        setIsSpeakingAll(false);
        return;
      }
      const item = queue.shift();
      if (item) {
        // scroll to item? optional for 'Read All'
        const textToSpeak = `Next News. ${item.title}. ${item.description}`;
        Speech.speak(textToSpeak, {
          language: language === 'en' ? 'en-US' : 'ne-NP',
          onDone: speakNext,
          onStopped: () => setIsSpeakingAll(false),
          onError: () => setIsSpeakingAll(false),
        });
      }
    };

    speakNext();
  };

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      const savedLang = await AsyncStorage.getItem('user-language');
      if (savedLang === 'en' || savedLang === 'ne') {
        setLanguage(savedLang);
      }
    } catch (e) {
      console.error('Failed to load language', e);
    } finally {
      setIsLanguageLoaded(true);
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

  const scrollToPlaying = () => {
    if (!playingId) return;
    const index = filteredNews.findIndex(n => n.id === playingId);
    if (index !== -1 && flatListRef.current) {
      flatListRef.current.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    }
  };

  const headerComponent = (
    <View>
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's News</Text>
        {/* Read All Speaker Button */}
        <TouchableOpacity onPress={handleReadAll} style={styles.readAllButton}>
          <Ionicons name={isSpeakingAll ? "stop-circle" : "play-circle"} size={30} color="#000" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Header language={language} onToggleLanguage={handleToggleLanguage} />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#000080" />
        </View>
      ) : (
        <>
          <FlatList
            ref={flatListRef}
            data={filteredNews}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <NewsCard
                title={item.title}
                date={item.date}
                category={item.category}
                summary={item.summary}
                description={item.description}
                link={item.link}
                language={language}
                isPlaying={playingId === item.id}
                onTogglePlay={() => handleCardPlay(item)}
              />
            )}
            ListHeaderComponent={headerComponent}
            ListEmptyComponent={() => (
              <View style={styles.center}>
                <Text style={{ marginTop: 20, fontSize: 16, color: '#666' }}>No news available.</Text>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 80, flexGrow: 1 }}
            refreshing={loading}
            onRefresh={loadNews}
          />
          {/* Floating Button for scrolling to playing news */}
          {playingId && (
            <TouchableOpacity style={styles.floatingButton} onPress={scrollToPlaying}>
              <Ionicons name="musical-notes" size={24} color="white" />
              <Text style={{ color: 'white', fontWeight: 'bold', marginLeft: 5 }}>Now Playing</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // ... existing styles
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the title as in image
    alignItems: 'center',
    paddingVertical: 15,
    position: 'relative',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  readAllButton: {
    position: 'absolute',
    right: 20,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: '#000080',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  }
});
