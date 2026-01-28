import { ViewStyle } from 'react-native';

/**
 * Utility para crear estilos de sombra para móvil
 * Usa shadow* properties nativas de React Native
 */
export const createShadow = (
  elevation: number = 2,
  shadowColor: string = '#000',
  shadowOpacity: number = 0.1
): ViewStyle => {
  return {
    shadowColor,
    shadowOffset: { width: 0, height: elevation * 0.5 },
    shadowOpacity,
    shadowRadius: elevation,
    elevation, // Para Android
  };
};
