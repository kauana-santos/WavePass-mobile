import React, { useState, useRef } from "react";
import { View, Text, Pressable, StyleSheet, Animated, Modal } from "react-native";
import { fonts } from "@/styles/globalStyles";

interface Horario {
  id: number;
  horario: string;
  disponivel: boolean;
}

interface Props {
  dataSelecionada: string;
  horariosDoDia: Horario[];
  horariosPorData: Record<string, Horario[]>;
  horarioSelecionado: number | null;
  onSelecionarHorario: (id: number) => void;
}

export default function HorariosEvento({
  dataSelecionada,
  horariosDoDia,
  horariosPorData,
  horarioSelecionado,
  onSelecionarHorario,
}: Props) {
  const [toastVisivel, setToastVisivel] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dataFormatada = dataSelecionada
    ? dataSelecionada.split("-").reverse().join("/")
    : "";

  const todasAsDatas = Object.entries(horariosPorData);

  function handlePressHorario(item: Horario) {
    onSelecionarHorario(item.id);

    if (timerRef.current) clearTimeout(timerRef.current);

    setToastVisivel(true);
    fadeAnim.setValue(0);
    progressAnim.setValue(1);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: 3000,
        useNativeDriver: false,
      }),
    ]).start();

    timerRef.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setToastVisivel(false));
    }, 3000);
  }

  const larguraBarra = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const renderizarHorario = (item: Horario) => (
    <Pressable
      key={item.id}
      disabled={!item.disponivel}
      onPress={() => handlePressHorario(item)}
      style={[
        styles.botaoHorario,
        !item.disponivel && styles.horarioIndisponivel,
        horarioSelecionado === item.id && styles.horarioSelecionado,
      ]}
    >
      <Text
        style={[
          styles.textoHorario,
          !item.disponivel && styles.textoIndisponivel,
          horarioSelecionado === item.id && styles.textoSelecionado,
        ]}
      >
        {item.horario}
      </Text>

      {!item.disponivel && (
        <Text style={styles.textoIndisponivel}>Esgotado</Text>
      )}
    </Pressable>
  );

  return (
    <View style={styles.containerData}>
      <Modal
        transparent
        visible={toastVisivel}
        animationType="none"
        statusBarTranslucent
      >
        <View style={styles.toastOverlay} pointerEvents="none">
          <Animated.View style={[styles.toastCard, { opacity: fadeAnim }]}>
            <View style={styles.toastContent}>
              <Text style={styles.toastText}>Reservado com Sucesso!</Text>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[styles.progressBar, { width: larguraBarra }]}
              />
            </View>
          </Animated.View>
        </View>
      </Modal>

      <View style={styles.cabecalhoData}>
        <Text style={styles.subtitulo}>
          {dataSelecionada
            ? "Horários disponíveis"
            : "Datas e horários disponíveis"}
        </Text>

        {dataSelecionada ? (
          <Text style={styles.data}>{dataFormatada}</Text>
        ) : null}
      </View>

      {!dataSelecionada ? (
        todasAsDatas.length === 0 ? (
          <Text style={styles.textoInfo}>
            Não existem datas disponíveis para esse evento.
          </Text>
        ) : (
          todasAsDatas.map(([data, horarios]) => (
            <View key={data} style={styles.grupoData}>
              <Text style={styles.data}>
                {data.split("-").reverse().join("/")}
              </Text>

              <View style={styles.listaHorarios}>
                {horarios.map((item) => renderizarHorario(item))}
              </View>
            </View>
          ))
        )
      ) : horariosDoDia.length === 0 ? (
        <Text style={styles.textoInfo}>
          Não existem horários disponíveis para essa data.
        </Text>
      ) : (
        <View style={styles.listaHorarios}>
          {horariosDoDia.map((item) => renderizarHorario(item))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  containerData: {
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  toastOverlay: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  toastCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#EAEAEA",
  },
  toastContent: {
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  toastText: {
    fontSize: 16,
    fontFamily: fonts.dmSansMedium,
    fontWeight: "700",
    color: "#111111",
    textAlign: "center",
  },
  progressTrack: {
    width: "100%",
    height: 5,
    backgroundColor: "#E8F5E9",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4CAF50",
  },
  cabecalhoData: {
    marginBottom: 10,
  },
  subtitulo: {
    fontSize: 18,
    fontFamily: fonts.dmSansMedium,
    marginBottom: 12,
  },
  data: {
    fontSize: 15,
    color: "#722F37",
    fontFamily: fonts.dmSansMedium,
    marginBottom: 10,
  },
  grupoData: {
    marginBottom: 18,
  },
  textoInfo: {
    fontSize: 14,
    color: "#888888",
    marginVertical: 10,
    lineHeight: 21,
  },
  listaHorarios: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  botaoHorario: {
    minWidth: 85,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#722F37",
    alignItems: "center",
  },
  horarioSelecionado: {
    backgroundColor: "#722F37",
  },
  horarioIndisponivel: {
    backgroundColor: "#EEEEEE",
    borderColor: "#DDDDDD",
  },
  textoHorario: {
    fontSize: 15,
    color: "#722F37",
    fontFamily: fonts.dmSansMedium,
  },
  textoSelecionado: {
    color: "#FFFFFF",
  },
  textoIndisponivel: {
    fontSize: 11,
    color: "#999999",
  },
})