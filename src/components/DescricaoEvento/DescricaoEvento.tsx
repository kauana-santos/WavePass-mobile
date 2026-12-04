
import { View, Text, StyleSheet } from "react-native";
import { fonts } from "@/styles/globalStyles";

interface Props {
  nome: string;
  local: string;
  descricao: string;
  cidade: string;
  estado: string;
  faixaEtaria: string;
}

export default function DescricaoEvento({ nome, local, descricao, cidade, estado, faixaEtaria }: Props) {
  return (
    <View style={styles.containerDescricao}>
      <Text style={styles.titulo}>{nome || "Nome do evento"}</Text>

      <Text style={styles.local}>{local || "Local do evento"}, {cidade}-{estado}</Text>

      <Text style={styles.idade}>Faixa etária: {faixaEtaria}</Text>

      <Text style={styles.subtitulo}>Sobre o evento</Text>

      <Text style={styles.descricao}>
        {descricao || "Descrição do evento"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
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
  idade:{
    fontFamily: fonts.dmSansMedium,
    fontSize:14,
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
});
