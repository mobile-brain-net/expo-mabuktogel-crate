import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  DeckBoard,
  liftCrate,
  lowerCrate,
  redrawLoadLine,
  resetCrateDeck,
  useCrateDeck,
} from '../crate';
import type { CrateStackParamList } from '../navigation/CrateNavigator';
import { crateColors } from '../theme/crateColors';

type Props = NativeStackScreenProps<CrateStackParamList, 'CrateDeck'>;

export function CrateDeckScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const {
    floorCrates,
    stackCrates,
    loadLimit,
    stackWeight,
    roomLeft,
    lineMarkedOver,
  } = useCrateDeck();
  const [selectedId, setSelectedId] = useState<string | null>(floorCrates[0]?.id ?? null);
  const [notice, setNotice] = useState<string | null>(null);

  const selected = floorCrates.find((crate) => crate.id === selectedId) ?? null;
  const stackLine =
    stackWeight === 0
      ? 'Stack is empty'
      : `${stackWeight} on the stack · ${roomLeft} under the line`;

  function onLift() {
    if (!selected) {
      setNotice('Choose a crate on the floor first.');
      return;
    }
    const result = liftCrate(selected.id);
    if (!result) {
      setNotice('That crate is not on the floor.');
      return;
    }
    if (result.seated) {
      setNotice(`Weight ${result.weight} seated on the stack.`);
      const stillFloor = floorCrates.filter((crate) => crate.id !== selected.id);
      setSelectedId(stillFloor[0]?.id ?? null);
      return;
    }
    setNotice(`Weight ${result.weight} crossed the line. It stays on the floor. The line is marked over.`);
  }

  function onLower() {
    const lowered = lowerCrate();
    if (!lowered) {
      setNotice('The stack has no crate to lower.');
      return;
    }
    setSelectedId(lowered.id);
    setNotice(`Weight ${lowered.weight} returned to the floor.`);
  }

  function onRedraw() {
    const ok = redrawLoadLine();
    if (!ok) {
      setNotice('Empty the stack before redrawing the load line.');
      return;
    }
    setNotice('Load line redrawn.');
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
    >
      <DeckBoard
        floorCrates={floorCrates}
        stackCrates={stackCrates}
        loadLimit={loadLimit}
        stackWeight={stackWeight}
        lineMarkedOver={lineMarkedOver}
        selectedId={selectedId}
      />
      <View style={styles.content}>
        <Text style={styles.count}>{stackLine}</Text>
        <Text style={styles.notice}>
          {notice ??
            (lineMarkedOver
              ? 'The load line carries an over mark from a lift that stayed on the floor.'
              : 'Lift a floor crate onto the stack. Stay under the load line.')}
        </Text>

        <Text style={styles.choiceLabel}>Floor crate to lift</Text>
        <View style={styles.choices}>
          {floorCrates.length === 0 ? (
            <Text style={styles.emptyFloor}>Every crate is on the stack.</Text>
          ) : (
            floorCrates.map((crate) => {
              const on = crate.id === selectedId;
              return (
                <Pressable
                  key={crate.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => setSelectedId(crate.id)}
                  style={[styles.choice, on ? styles.choiceOn : styles.choiceOff]}
                >
                  <Text style={[styles.choiceText, on ? styles.choiceTextOn : styles.choiceTextOff]}>
                    {crate.weight}
                  </Text>
                </Pressable>
              );
            })
          )}
        </View>

        <Pressable accessibilityRole="button" onPress={onLift} style={styles.primary}>
          <Text style={styles.primaryLabel}>Lift onto stack</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onLower}
          style={[styles.secondary, stackCrates.length === 0 && styles.quiet]}
        >
          <Text style={styles.secondaryLabel}>Lower top crate</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onRedraw}
          style={[styles.secondary, (!lineMarkedOver || stackWeight > 0) && styles.quiet]}
        >
          <Text style={styles.secondaryLabel}>Redraw load line</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            resetCrateDeck();
            setSelectedId('crate-1');
            setNotice('Deck reset. All crates on the floor.');
          }}
          style={styles.ghost}
        >
          <Text style={styles.ghostLabel}>Reset deck</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('CrateList')}
          style={styles.link}
        >
          <Text style={styles.linkLabel}>Open crates list</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('CrateSide')}
          style={styles.link}
        >
          <Text style={styles.linkLabel}>Open side stack</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('CrateRecord')}
          style={styles.record}
        >
          <Text style={styles.recordLabel}>Open crate record</Text>
        </Pressable>
      </View>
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
  },
  count: {
    color: crateColors.mark,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  notice: {
    color: crateColors.warm,
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  choiceLabel: {
    color: crateColors.mark,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  emptyFloor: {
    color: crateColors.warm,
    fontSize: 14,
  },
  choice: {
    borderRadius: 12,
    minWidth: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  choiceOn: {
    backgroundColor: crateColors.warm,
    borderColor: crateColors.warm,
  },
  choiceOff: {
    backgroundColor: 'transparent',
    borderColor: crateColors.accent,
  },
  choiceText: {
    fontSize: 16,
    fontWeight: '700',
  },
  choiceTextOn: {
    color: crateColors.field,
  },
  choiceTextOff: {
    color: crateColors.mark,
  },
  primary: {
    backgroundColor: crateColors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryLabel: {
    color: crateColors.mark,
    fontSize: 17,
    fontWeight: '700',
  },
  secondary: {
    backgroundColor: crateColors.warm,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  quiet: {
    opacity: 0.55,
  },
  secondaryLabel: {
    color: crateColors.field,
    fontSize: 17,
    fontWeight: '700',
  },
  ghost: {
    borderColor: crateColors.mark,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  ghostLabel: {
    color: crateColors.mark,
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  linkLabel: {
    color: crateColors.mark,
    fontSize: 16,
    fontWeight: '700',
  },
  record: {
    borderColor: crateColors.accent,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  recordLabel: {
    color: crateColors.mark,
    fontSize: 16,
    fontWeight: '700',
  },
});
