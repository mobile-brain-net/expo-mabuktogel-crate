import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

import { renderCrateRecordPage, useCrateDeck } from '../crate';
import { crateColors } from '../theme/crateColors';

export function CrateRecordScreen() {
  const { crates, stackCrates, loadLimit, stackWeight, lineMarkedOver, attempts } = useCrateDeck();
  const html = renderCrateRecordPage({
    crates,
    stackCrates,
    loadLimit,
    stackWeight,
    lineMarkedOver,
    attempts,
  });

  return (
    <WebView
      source={{ html }}
      originWhitelist={['about:blank']}
      javaScriptEnabled={false}
      domStorageEnabled={false}
      setSupportMultipleWindows={false}
      allowFileAccess={false}
      onShouldStartLoadWithRequest={(request) => request.url === 'about:blank'}
      style={styles.page}
    />
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: crateColors.field,
  },
});
