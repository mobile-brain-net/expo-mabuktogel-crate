import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { hydrateCrateDeck } from './src/crate/crateStore';
import { CrateNavigator } from './src/navigation/CrateNavigator';
import { crateColors } from './src/theme/crateColors';

export default function App() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    hydrateCrateDeck().finally(() => {
      if (live) {
        setOpen(true);
      }
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {open ? (
          <CrateNavigator />
        ) : (
          <View style={styles.boot}>
            <ActivityIndicator color={crateColors.warm} />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: crateColors.field,
  },
  boot: {
    flex: 1,
    backgroundColor: crateColors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
