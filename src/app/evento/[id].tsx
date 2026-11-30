import Header from "@/components/Header/Header";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View, ActivityIndicator } from "react-native";
import { fonts } from "@/styles/globalStyles";

import { useQuery } from "@tanstack/react-query";
import { buscaEvento } from "@/services/eventoService";

import { useLocalSearchParams } from "expo-router";
import CalendarioEvento from "@/components/CalendarioEvento/CalendarioEvento";
import HorariosEvento from "@/components/HorariosEvento/HorariosEvento";
import DescricaoEvento from "@/components/DescricaoEvento/DescricaoEvento";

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

      <View>
        <DescricaoEvento
        nome={data.nome}
        local={data.local}
        descricao={data.descricaoCompleta}
        />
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

      <View>
        <HorariosEvento 
          dataSelecionada={dataSelecionada}
          horariosDoDia={horariosDoDia}
          horarioSelecionado={horarioSelecionado}
          onSelecionarHorario={(id:any) => setHorarioSelecionado(id)}
        />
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
  subtitulo: {
    fontSize: 18,
    fontFamily: fonts.dmSansMedium,
    marginBottom: 12,
  },
  containerCalendario: {
    width: "90%",
    alignSelf: "center",
    marginTop: 15,
    marginBottom: 30,
  }
});