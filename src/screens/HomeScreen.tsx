import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/theme';
import { Pokemon, getPage, getTotal, search as searchLocal } from '../data/dataService';
import { USE_LIVE_API, PAGE_SIZE_DEFAULT } from '../data/config';
import { loadPage as loadPageLive, getCount as getCountLive, searchOne as searchLive } from '../data/apiService';
import PokemonCard from '../components/PokemonCard';

const PAGE_SIZE = PAGE_SIZE_DEFAULT;

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Pokemon[]>([]);
  const [total, setTotal] = useState<number>(USE_LIVE_API ? 0 : getTotal());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setError(null);
      setLoading(true);
      try {
        if (USE_LIVE_API) {
          if (query.trim().length > 0) {
            const one = await searchLive(query);
            const arr = one ? [one] : [];
            if (!cancelled) {
              setItems(arr);
            }
          } else {
            const [count, pageData] = await Promise.all([
              total === 0 ? getCountLive() : Promise.resolve(total),
              loadPageLive(page, PAGE_SIZE),
            ]);
            if (!cancelled) {
              setTotal(count === 0 ? pageData.count : count);
              setItems(pageData.items);
            }
          }
        } else {
          if (query.trim().length > 0) {
            setItems(searchLocal(query));
          } else {
            setItems(getPage(page, PAGE_SIZE));
          }
        }
      } catch (e: any) {
        if (!cancelled) setError('Erreur de chargement');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, [page, query]);

  const onPrev = () => {
    if (page > 1) setPage(p => p - 1);
  };
  const onNext = () => {
    const max = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (page < max) setPage(p => p + 1);
  };

  return (
    <LinearGradient colors={[colors.backgroundGradientStart, colors.backgroundGradientEnd]} style={styles.container}>
      <Text style={styles.title}>Pokémon Explorer</Text>
      <TextInput
        style={styles.search}
        placeholder="Rechercher un Pokémon..."
        placeholderTextColor="#e60012"
        value={query}
        onChangeText={setQuery}
      />
      {query.trim().length === 0 && !loading && (
        <View style={styles.pagination}>
          <Text onPress={onPrev} style={[styles.pageBtn, page <= 1 && styles.btnDisabled]}>Précédent</Text>
          <Text style={styles.pageInfo}>Page {page} / {Math.max(1, Math.ceil(total / PAGE_SIZE))}</Text>
          <Text onPress={onNext} style={[styles.pageBtn, page >= Math.ceil(total / PAGE_SIZE) && styles.btnDisabled]}>Suivant</Text>
        </View>
      )}
      {loading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loaderText}>Attrapez-les tous…</Text>
        </View>
      )}
      {error && !loading && (
        <Text style={styles.error}>{error}</Text>
      )}
      {!loading && (
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        renderItem={({ item }) => (
          <PokemonCard pokemon={item} />
        )}
      />)}
    </LinearGradient>
  );
}

const { width } = Dimensions.get('window');
const cardWidth = Math.min(320, (width - 48) / 2);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 8,
    paddingHorizontal: 10,
  },
  title: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 30,
  },
  search: {
    width: '100%',
    alignSelf: 'center',
    maxWidth: 500,
    paddingVertical: 12,
    paddingHorizontal: 18,
    fontSize: 16,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.95)',
    color: colors.brand,
    marginBottom: 16,
  },
  list: {
    paddingBottom: 24,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
  },
  pageBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#fff',
    color: '#e60012',
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  pageInfo: {
    color: '#fff',
    fontWeight: '600',
  }
  ,
  loader: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginVertical: 12,
  },
  loaderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  loaderText: {
    marginTop: 12,
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  error: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginVertical: 8,
  }
});
