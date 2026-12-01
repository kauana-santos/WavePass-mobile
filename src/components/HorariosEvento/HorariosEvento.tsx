
import { View, Text, Pressable, StyleSheet } from "react-native";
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

  const dataFormatada = dataSelecionada
    ? dataSelecionada.split("-").reverse().join("/")
    : "";

  const todasAsDatas = Object.entries(horariosPorData);

  const renderizarHorario = (item: Horario) => (
    <Pressable
      key={item.id}
      disabled={!item.disponivel}
      onPress={() => onSelecionarHorario(item.id)}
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
        <Text style={styles.textoIndisponivel}>
          Esgotado
        </Text>
      )}
    </Pressable>
  );

  return (
    <View style={styles.containerData}>
      <View style={styles.cabecalhoData}>
        <Text style={styles.subtitulo}>
          {dataSelecionada ? "Horários disponíveis" : "Datas e horários disponíveis"}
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
});
