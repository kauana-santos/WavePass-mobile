import Header from "@/components/Header/Header";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { fonts } from "@/styles/globalStyles";

import { useQuery } from "@tanstack/react-query";
import { buscaEvento } from "@/services/eventoService";

import { useLocalSearchParams } from "expo-router";
import CalendarioEvento from "@/components/CalendarioEvento/CalendarioEvento";

interface EventoDados {
  id: number;
  nome: string;
  artistas: string;
  genero: string;
  faixaEtaria: string;
  local: string;
  cidade: string;
  estado: string;
  precoMinimo: number;
  imagemBanner: string;
  imagemCard: string;
  descricaoCompleta: string;
  sessoes: {
    id: number;
    dataHora: string;
  }[];
  setores: {
    id: number;
    tipo: string;
    preco: number;
  }[];
}

const horariosTeste = {
  "2026-11-30": [
    { id: 1, horario: "14:00", disponivel: true },
    { id: 2, horario: "16:00", disponivel: true },
    { id: 3, horario: "19:00", disponivel: true },
  ],
  "2026-12-01": [
    { id: 4, horario: "15:00", disponivel: true },
    { id: 5, horario: "20:00", disponivel: false },
  ],
  "2026-12-03": [
    { id: 6, horario: "18:00", disponivel: true },
  ],
};

export default function Evento() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horarioSelecionado, setHorarioSelecionado] = useState<number | null>(null);

  const { data, isLoading, isError } = useQuery<EventoDados>({
    queryKey: ["evento", id],
    queryFn: () => buscaEvento(id),
    enabled: !!id,
  });

  const horariosDoDia = horariosTeste[dataSelecionada as keyof typeof horariosTeste] || [];

  const dataFormatada = dataSelecionada
    ? dataSelecionada.split("-").reverse().join("/")
    : "";

  if (isLoading) {
    return <ActivityIndicator size="large" color="#722F37" />;
  }

  if (isError || !data) {
    return <Text>Não foi possível carregar o evento.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Header />

      <Image
        source={{ uri: data.imagemBanner || data.imagemCard }}
        style={styles.imagem}
        resizeMode="cover"
      />

      <View style={styles.containerDescricao}>
        <Text style={styles.titulo}>
          {data.nome || "Nome do evento"}
        </Text>

        <Text style={styles.local}>
          {data.local || "Local do evento"}
        </Text>

        <Text style={styles.subtitulo}>Sobre o evento</Text>

        <Text style={styles.descricao}>
          {data.descricaoCompleta || "Descrição do evento"}
        </Text>
      </View>

      <View style={styles.containerCalendario}>
        <Text style={styles.subtitulo}>Escolha uma data</Text>

        <CalendarioEvento
          horariosPorData={horariosTeste}
          onDataSelecionada={(data) => {
            setDataSelecionada(data);
            setHorarioSelecionado(null);
          }}
        />
      </View>

      <View style={styles.containerData}>
        <View style={styles.cabecalhoData}>
          <Text style={styles.subtitulo}>
            {dataSelecionada ? "Horários disponíveis" : "Selecione uma data"}
          </Text>

          {dataSelecionada ? (
            <Text style={styles.data}>{dataFormatada}</Text>
          ) : null}
        </View>

        {!dataSelecionada ? (
          <Text style={styles.textoInfo}>
            Escolha uma data no calendário para visualizar os horários do evento.
          </Text>
        ) : horariosDoDia.length === 0 ? (
          <Text style={styles.textoInfo}>
            Não existem horários disponíveis para essa data.
          </Text>
        ) : (
          <View style={styles.listaHorarios}>
            {horariosDoDia.map((item) => (
              <Pressable
                key={item.id}
                disabled={!item.disponivel}
                onPress={() => setHorarioSelecionado(item.id)}
                style={[
                  styles.botaoHorario,
                  !item.disponivel && styles.horarioIndisponivel,
                  horarioSelecionado === item.id && styles.horarioSelecionado,
                ]}>
                <Text
                  style={[
                    styles.textoHorario,
                    !item.disponivel && styles.textoIndisponivel,
                    horarioSelecionado === item.id && styles.textoSelecionado,
                  ]}>
                  {item.horario}
                </Text>

                {!item.disponivel && (
                  <Text style={styles.textoIndisponivel}>
                    Esgotado
                  </Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imagem: {
    width: "100%",
    height: 290,
    marginVertical: 20,
  },
  containerDescricao: {
    marginHorizontal: 15,
  },
  titulo: {
    fontSize: 23,
    fontFamily: fonts.dmSansMedium,
    marginBottom: 8,
  },
  local: {
    fontSize: 15,
    marginBottom: 20,
  },
  subtitulo: {
    fontSize: 18,
    fontFamily: fonts.dmSansMedium,
    marginBottom: 12,
  },
  descricao: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 20,
  },
  containerCalendario: {
    width: "90%",
    alignSelf: "center",
    marginTop: 15,
    marginBottom: 30,
  },
  containerData: {
    marginHorizontal: 20,
    marginBottom: 30,
    padding: 15,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },
  cabecalhoData: {
    marginBottom: 10,
  },
  data: {
    fontSize: 15,
    color: "#722F37",
    fontFamily: fonts.dmSansMedium,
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
});