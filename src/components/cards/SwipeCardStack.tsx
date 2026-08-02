import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Pet } from '../../types/database';
import { SwipeCard } from './SwipeCard';

const STACK_VISIBLE = 3;
const SCALE_STEP = 0.04;
const OFFSET_STEP = 10;

interface SwipeCardStackProps {
  pets: Pet[];
  width: number;
  height: number;
  onSwipeLeft: (pet: Pet) => void;
  onSwipeRight: (pet: Pet) => void;
  onSuperlike: (pet: Pet) => void;
  onTap: (pet: Pet) => void;
}

export const SwipeCardStack: React.FC<SwipeCardStackProps> = ({
  pets,
  width,
  height,
  onSwipeLeft,
  onSwipeRight,
  onSuperlike,
  onTap,
}) => {
  const visible = pets.slice(0, STACK_VISIBLE);

  return (
    <View style={[styles.container, { width, height }]}>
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
                width={width}
                height={height}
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
