import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { CrateDeckScreen } from '../screens/CrateDeckScreen';
import { CrateListScreen } from '../screens/CrateListScreen';
import { CrateRecordScreen } from '../screens/CrateRecordScreen';
import { CrateSideScreen } from '../screens/CrateSideScreen';
import { crateColors } from '../theme/crateColors';

export type CrateStackParamList = {
  CrateDeck: undefined;
  CrateList: undefined;
  CrateSide: undefined;
  CrateRecord: undefined;
};

const Stack = createNativeStackNavigator<CrateStackParamList>();

const crateTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: crateColors.field,
    card: crateColors.field,
    primary: crateColors.warm,
    text: crateColors.mark,
    border: crateColors.accent,
    notification: crateColors.accent,
  },
};

export function CrateNavigator() {
  return (
    <NavigationContainer theme={crateTheme}>
      <Stack.Navigator
        initialRouteName="CrateDeck"
        screenOptions={{
          headerStyle: { backgroundColor: crateColors.field },
          headerTintColor: crateColors.mark,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: crateColors.field },
        }}
      >
        <Stack.Screen
          name="CrateDeck"
          component={CrateDeckScreen}
          options={{ title: 'Mabuktogel crate board' }}
        />
        <Stack.Screen name="CrateList" component={CrateListScreen} options={{ title: 'Crates' }} />
        <Stack.Screen name="CrateSide" component={CrateSideScreen} options={{ title: 'Side stack' }} />
        <Stack.Screen name="CrateRecord" component={CrateRecordScreen} options={{ title: 'Crate record' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
