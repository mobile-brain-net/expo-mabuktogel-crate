import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SideStackView, useCrateDeck } from '../crate';
import { crateColors } from '../theme/crateColors';

export function CrateSideScreen() {
  const insets = useSafeAreaInsets();
  const { stackCrates, loadLimit, stackWeight, lineMarkedOver, roomLeft } = useCrateDeck();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
    >
      <SideStackView
        stackCrates={stackCrates}
        loadLimit={loadLimit}
        stackWeight={stackWeight}
        lineMarkedOver={lineMarkedOver}
      />
      <View style={styles.copy}>
        <Text style={styles.lead}>
          {stackCrates.length === 0
            ? 'Nothing stacked yet'
            : `${stackCrates.length} crate${stackCrates.length === 1 ? '' : 's'} from the side`}
        </Text>
        <Text style={styles.sub}>
          {lineMarkedOver
            ? `The load line is marked over. ${roomLeft} still fits under ${loadLimit} if a lift stays short.`
            : `Room left under the line: ${roomLeft}.`}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: crateColors.field,
  },
  copy: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  lead: {
    color: crateColors.mark,
    fontSize: 22,
    fontWeight: '700',
  },
  sub: {
    color: crateColors.warm,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
});
