import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cratePlaceLabel, useCrateDeck } from '../crate';
import { crateColors } from '../theme/crateColors';

export function CrateListScreen() {
  const insets = useSafeAreaInsets();
  const { crates, stackCrates, stackWeight, loadLimit, lineMarkedOver } = useCrateDeck();
  const ordered = crates.slice().sort((a, b) => {
    if (a.place !== b.place) {
      return a.place === 'stack' ? -1 : 1;
    }
    if (a.place === 'stack') {
      return (a.stackOrder ?? 0) - (b.stackOrder ?? 0);
    }
    return a.weight - b.weight;
  });

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]}
    >
      <Text style={styles.lead}>
        {stackWeight} on the stack · line {loadLimit}
        {lineMarkedOver ? ' · marked over' : ''}
      </Text>
      <Text style={styles.sub}>
        Each crate already carries its weight. The list shows that weight and where the crate sits.
      </Text>
      {ordered.map((crate) => {
        const place = cratePlaceLabel(crate, stackCrates);
        const onStack = crate.place === 'stack';
        return (
          <View key={crate.id} style={styles.card}>
            <View style={[styles.dot, onStack ? styles.dotStack : styles.dotFloor]} />
            <View style={styles.copy}>
              <Text style={styles.weight}>Weight {crate.weight}</Text>
              <Text style={styles.place}>{place}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: crateColors.field,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  lead: {
    color: crateColors.mark,
    fontSize: 24,
    fontWeight: '700',
  },
  sub: {
    color: crateColors.warm,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 18,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(224,112,32,0.4)',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 3,
  },
  dotStack: {
    backgroundColor: crateColors.accent,
  },
  dotFloor: {
    backgroundColor: crateColors.warm,
  },
  copy: {
    flex: 1,
  },
  weight: {
    color: crateColors.mark,
    fontSize: 18,
    fontWeight: '700',
  },
  place: {
    color: crateColors.warm,
    fontSize: 14,
    marginTop: 2,
  },
});
