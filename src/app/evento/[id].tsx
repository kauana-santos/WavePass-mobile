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
import SetoresEvento from "@/components/SetoresEvento/SetoresEvento";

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

export default function Evento() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horarioSelecionado, setHorarioSelecionado] = useState<number | null>(null);

  const { data, isLoading, isError } = useQuery<EventoDados>({
    queryKey: ["evento", id],
    queryFn: () => buscaEvento(id),
    enabled: !!id,
  });

  const horariosPorData: Record<string, { id: number; horario: string; disponivel: boolean }[]> = {};

  data?.sessoes?.forEach((sessao) => {
    const data = sessao.dataHora.split("T")[0];
    const horario = sessao.dataHora.split("T")[1].substring(0, 5);

    if (!horariosPorData[data]) {
      horariosPorData[data] = [];
    }

    horariosPorData[data].push({
      id: sessao.id,
      horario,
      disponivel: true,
    });
  });

  const horariosDoDia = horariosPorData[dataSelecionada] || [];

  if (isLoading) {
    return <ActivityIndicator size="large" color="#722F37" style={styles.alinharCentro}/>;
  }

  if (isError || !data) {
    return <Text style={styles.alinharCentro}>Não foi possível carregar o evento.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Header />

      <Image
        source={{ uri: data.imagemBanner  }}
        style={styles.imagem}
        resizeMode="contain"
      />

      <View>
        <DescricaoEvento
        nome={data.nome}
        local={data.local}
        descricao={data.descricaoCompleta}
        cidade={data.cidade}
        estado={data.estado}
        faixaEtaria={data.faixaEtaria}
        />
      </View>

      <View style={styles.containerCalendario}>
        <Text style={styles.subtitulo}>Escolha uma data</Text>

        <CalendarioEvento
          horariosPorData={horariosPorData}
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
          horariosPorData={horariosPorData}
          horarioSelecionado={horarioSelecionado}
          onSelecionarHorario={(id: number) => setHorarioSelecionado(id)}
        />
        
        <SetoresEvento setores={data.setores} />
        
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
  },
  alinharCentro: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
},
});