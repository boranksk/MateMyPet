import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { Pet } from '../../types/database';
import { SwipeCard } from './SwipeCard';
import { wp } from '../../hooks/useResponsive';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = Math.min(wp(85), 520);
const CARD_HEIGHT = CARD_WIDTH * 1.35;
const STACK_VISIBLE = 3;
const SCALE_STEP = 0.04;
const OFFSET_STEP = 10;

interface SwipeCardStackProps {
  pets: Pet[];
  onSwipeLeft: (pet: Pet) => void;
  onSwipeRight: (pet: Pet) => void;
  onSuperlike: (pet: Pet) => void;
  onTap: (pet: Pet) => void;
}

export const SwipeCardStack: React.FC<SwipeCardStackProps> = ({
  pets,
  onSwipeLeft,
  onSwipeRight,
  onSuperlike,
  onTap,
}) => {
  const visible = pets.slice(0, STACK_VISIBLE);

  return (
    <View style={[styles.container, { width: CARD_WIDTH, height: CARD_HEIGHT }]}>
      {visible
        .slice()
        .reverse()
        .map((pet, reversedIdx) => {
          const idx = visible.length - 1 - reversedIdx;
          const isTop = idx === 0;
          const scale = 1 - idx * SCALE_STEP;
          const translateY = idx * OFFSET_STEP;

          return (
            <View
              key={pet.id}
              style={[
                styles.cardWrapper,
                { transform: [{ scale }, { translateY }], zIndex: STACK_VISIBLE - idx },
              ]}
              pointerEvents={isTop ? 'auto' : 'none'}
            >
              <SwipeCard
                pet={pet}
                isTop={isTop}
                distanceKm={pet.distance_km}
                onSwipeLeft={() => onSwipeLeft(pet)}
                onSwipeRight={() => onSwipeRight(pet)}
                onSuperlike={() => onSuperlike(pet)}
                onTap={() => onTap(pet)}
              />
            </View>
          );
        })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { alignSelf: 'center', position: 'relative' },
  cardWrapper: { position: 'absolute', top: 0, left: 0 },
});
