import React, { useState, useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated } from "react-native";
import { fonts } from "@/styles/globalStyles";

interface TooltipHorarioProps {
  horario: string;
  mensagem?: string;
  onSelect?: (horario: string) => void;
}

export default function TooltipHorario({
  horario,
  mensagem = "Ingresso está reservado!",
  onSelect,
}: TooltipHorarioProps) {
  const [visivel, setVisivel] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  function handlePress() {
    if (onSelect) onSelect(horario);

    if (timerRef.current) clearTimeout(timerRef.current);

    setVisivel(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setVisivel(false));
    }, 3000);
  }

  return (
    <View style={styles.wrapper}>
      {visivel && (
        <Animated.View style={[styles.tooltipContainer, { opacity: fadeAnim }]}>
          <View style={styles.tooltipBox}>
            <Text style={styles.tooltipText}>{mensagem}</Text>
          </View>
          <View style={styles.tooltipArrow} />
        </Animated.View>
      )}

      <Pressable
        style={({ pressed }) => [
          styles.botaoHorario,
          pressed && { opacity: 0.8 },
        ]}
        onPress={handlePress}
      >
        <Text style={styles.textoHorario}>{horario}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    alignItems: "center",
    alignSelf: "flex-start",
    zIndex: 10,
  },
  tooltipContainer: {
    position: "absolute",
    bottom: "100%", 
    marginBottom: 8,
    alignItems: "center",
    minWidth: 180,
    zIndex: 20,
  },
  tooltipBox: {
    backgroundColor: "#222",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  tooltipText: {
    color: "#FFF",
    fontFamily: fonts.dmSansMedium,
    fontSize: 13,
    textAlign: "center",
  },
  tooltipArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 7,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#222",
  },
  botaoHorario: {
    backgroundColor: "#6B2D34",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#000",
  },
  textoHorario: {
    color: "#FFF",
    fontFamily: fonts.dmSansMedium,
    fontSize: 16,
  },
})