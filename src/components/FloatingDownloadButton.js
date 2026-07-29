import { Animated, Pressable, StyleSheet, Text } from 'react-native';

export default function FloatingDownloadButton({ visible, transform, panHandlers, onPress }) {
  if (!visible) return null;

  return (
    <Animated.View
      style={[styles.floatingButtonWrap, { transform }]}
      pointerEvents="box-none"
      {...panHandlers}
    >
      <Pressable style={styles.floatingButton} onPress={onPress}>
        <Text style={styles.floatingIcon}>⬇</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatingButtonWrap: {
    position: 'absolute',
    right: 20,
    bottom: 78,
    zIndex: 40,
    elevation: 40,
  },
  floatingButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2f6bff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  floatingIcon: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '600',
  },
});
