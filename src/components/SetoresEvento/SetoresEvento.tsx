import { View, Text, StyleSheet } from "react-native";
import { fonts } from "@/styles/globalStyles";

interface Setor {
  id: number;
  tipo: string;
  preco: number;
}

interface Props {
  setores: Setor[];
}

export default function SetoresEvento({ setores }: Props) {

  if (!setores || setores.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Ingressos disponíveis</Text>

      {setores.map((setor) => (
        <View key={setor.id} style={styles.cardSetor}>
          <Text style={styles.tipo}>{setor.tipo.replace("_", " ")}</Text>

          <Text style={styles.preco}>
            {setor.preco.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "90%",
    alignSelf: "center",
    marginBottom: 30,
  },
  titulo: {
    fontSize: 18,
    fontFamily: fonts.dmSansMedium,
    marginBottom: 12,
  },
  cardSetor: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f5e6c8",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  tipo: {
    fontSize: 15,
    fontFamily: fonts.dmSansMedium,
  },
  preco: {
    fontSize: 15,
    fontFamily: fonts.dmSansMedium,
    color: "#722F37",
  },
});