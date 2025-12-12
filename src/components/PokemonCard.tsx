import React, { useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView, Animated } from 'react-native';
import { TapGestureHandler } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { typeColors } from '../theme/theme';
import { Pokemon } from '../data/dataService';
import { useAudioPlayer } from 'expo-audio';
import { normalize } from '../utils/strings';

type Props = { pokemon: Pokemon };

export default function PokemonCard({ pokemon }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalText, setModalText] = useState('');
  const imageScale = useRef(new Animated.Value(1)).current;
  const flipAnim = useRef(new Animated.Value(0)).current;
  const audioTapRef = useRef<any>(null);
  const doubleTapRef = useRef<any>(null);

  const type1 = useMemo(() => normalize(pokemon.frTypes?.[0] || 'normal'), [pokemon]);
  const type2 = useMemo(() => {
    const t = pokemon.frTypes?.[1];
    return t ? normalize(t) : null;
  }, [pokemon]);

  const startColor = typeColors[type1] || '#fff';
  const endColor = type2 && typeColors[type2] ? typeColors[type2] : startColor;

  const player = useAudioPlayer(pokemon.cryUrl, { downloadFirst: false });
  const playCry = () => {
    if (!pokemon.cryUrl) return;
    try {
      player.seekTo(0);
      player.play();
    } catch {}
  };

  const openMove = (name: string, desc?: string) => {
    setModalText(`${name}\n\n${desc || ''}`);
    setModalVisible(true);
  };

  const frontStyle = {
    transform: [
      { perspective: 1000 },
      {
        rotateY: flipAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '180deg'],
        }),
      },
    ],
    backfaceVisibility: 'hidden' as const,
  };

  const backStyle = {
    transform: [
      { perspective: 1000 },
      {
        rotateY: flipAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['180deg', '360deg'],
        }),
      },
    ],
    backfaceVisibility: 'hidden' as const,
  };

  const onFlip = () => {
    const to = flipped ? 0 : 1;
    setFlipped(!flipped);
    Animated.spring(flipAnim, { toValue: to, useNativeDriver: true, friction: 7, tension: 40 }).start();
  };

  return (
    <TapGestureHandler ref={doubleTapRef} numberOfTaps={2} waitFor={audioTapRef} onActivated={onFlip}>
      <View style={styles.card}>
      <LinearGradient colors={[startColor, endColor]} style={styles.inner}>
        <Animated.View style={[styles.face, styles.front, frontStyle]}>
            <TapGestureHandler ref={audioTapRef} hitSlop={12} shouldCancelWhenOutside onActivated={() => { playCry(); }}>
              <View style={styles.soundBtn}>
                <Text style={styles.soundBtnText}>🔊</Text>
              </View>
            </TapGestureHandler>
          {pokemon.imageUrl && (
            <Pressable
              onPressIn={() => Animated.spring(imageScale, { toValue: 1.08, useNativeDriver: true }).start()}
              onPressOut={() => Animated.spring(imageScale, { toValue: 1, useNativeDriver: true }).start()}
            >
              <Animated.Image source={{ uri: pokemon.imageUrl }} style={[styles.image, { transform: [{ scale: imageScale }] }]} />
            </Pressable>
          )}
          <View style={styles.nameRow}>
            <Text style={styles.id}>#{pokemon.id}</Text>
            <Text style={styles.name}>{pokemon.frName}</Text>
          </View>
          <View style={styles.typesRow}>
            {pokemon.frTypes?.map((t) => (
              <View key={t} style={[styles.typeChip, { backgroundColor: typeColors[normalize(t)] || '#333' }]}> 
                <Text style={styles.typeText}>{t}</Text>
              </View>
            ))}
          </View>
            
        </Animated.View>
        <Animated.View style={[styles.face, styles.back, backStyle]}>
          <View style={styles.backContent}>
            {pokemon.imageUrl && (
              <Animated.Image source={{ uri: pokemon.imageUrl }} style={styles.backImage} />
            )}
            <View style={styles.metaLine}>
              {pokemon.height != null && (
                <Text style={styles.metaText}>📏 {pokemon.height} m</Text>
              )}
              {pokemon.weight != null && (
                <Text style={styles.metaText}>⚖️ {pokemon.weight} kg</Text>
              )}
              {pokemon.base_experience != null && (
                <Text style={styles.metaText}>⭐ {pokemon.base_experience}</Text>
              )}
            </View>
            <Text style={styles.sectionTitle}>Statistiques</Text>
            <View style={styles.statsBox}>
              {pokemon.stats?.map((s) => (
                <View key={s.name} style={styles.statRow}>
                  <Text style={styles.statName}>{s.name}</Text>
                  <View style={styles.statBarBg}>
                    <View style={[styles.statBarFill, { width: `${Math.min(100, s.value)}%` }]} />
                  </View>
                  <Text style={styles.statValue}>{s.value}</Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>
      </LinearGradient>
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalText}>{modalText}</Text>
            </ScrollView>
            <Pressable style={styles.modalClose} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseText}>Fermer</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
      </View>
    </TapGestureHandler>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#111',
    overflow: 'hidden',
    width: '48%',
    height: 220,
  },
  inner: {
    flex: 1,
    padding: 16,
  },
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  front: {
    justifyContent: 'flex-start',
    gap: 8,
  },
  back: {
    justifyContent: 'flex-start',
    gap: 8,
  },
  image: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  backImage: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    marginBottom: 2,
  },
  backContent: {
    width: '100%',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  id: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000',
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: '#333',
    textTransform: 'capitalize',
  },
  typesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
  },
  typeChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 14,
  },
  typeText: {
    color: '#fff',
    fontWeight: '600',
    textTransform: 'capitalize',
    fontSize: 12,
  },
  movesBox: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderTopWidth: 1,
    borderWidth: 1,
    borderColor: '#222',
    padding: 8,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    minHeight: 160,
  },
  movesTitle: {
    fontSize: 12,
    color: '#000',
    fontWeight: '600',
    textAlign: 'center',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  movesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  moveItemGradient: {
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#222',
    width: '48%',
    marginBottom: 6,
  },
  moveItem: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  moveName: {
    color: '#222',
    fontWeight: '600',
    fontSize: 13,
  },
  movesNone: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    width: '100%',
  },
  movesMore: {
    textAlign: 'center',
    marginTop: 4,
    fontSize: 11,
    color: '#555',
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    gap: 8,
    marginVertical: 2,
    paddingHorizontal: 4,
  },
  metaText: {
    color: '#333',
    fontWeight: '700',
    fontSize: 10,
  },
  statsBox: {
    width: '100%',
    gap: 4,
    paddingHorizontal: 8,
  },
  sectionTitle: {
    fontSize: 11,
    color: '#000',
    fontWeight: '700',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statName: {
    minWidth: 60,
    fontWeight: '700',
    color: '#333',
    textTransform: 'capitalize',
    fontSize: 11,
  },
  statBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#eee',
    overflow: 'hidden',
  },
  statBarFill: {
    height: '100%',
    backgroundColor: '#e60012',
  },
  statValue: {
    minWidth: 24,
    textAlign: 'right',
    fontWeight: '700',
    color: '#333',
    fontSize: 11,
  },
  soundBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#222',
    zIndex: 10,
  },
  soundBtnText: {
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    maxHeight: '70%',
    width: '100%',
  },
  modalText: {
    color: '#222',
    fontSize: 14,
    lineHeight: 20,
  },
  modalClose: {
    marginTop: 12,
    alignSelf: 'center',
    backgroundColor: '#e60012',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  modalCloseText: {
    color: '#fff',
    fontWeight: '700',
  }
});
