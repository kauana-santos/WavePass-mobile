import React, { useState, useEffect } from "react";
import { Text, View, StyleSheet, TouchableOpacity, Alert, ActivityIndicator} from "react-native";
import Header from "@/components/Header/Header";
import { fonts } from "@/styles/globalStyles";
import { Feather } from "@react-native-vector-icons/feather";
import { router } from "expo-router";
import { useAuth } from "../context/AuthContext";
import { buscaUsuario, Usuario as UsuarioType } from "@/services/usuarioService";

export default function Usuario() {
  const { authState, onLogout } = useAuth();
  const [usuario, setUsuario] = useState<UsuarioType | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [saindo, setSaindo] = useState(false);

  useEffect(() => {
    async function carregarPerfil() {
      if (!authState?.userId) {
        setCarregando(false);
        return;
      }

      try {
        setCarregando(true);
        const dados = await buscaUsuario(authState.userId);
        setUsuario(dados);
      } catch (error) {
        console.log("Erro ao buscar usuário:", error);
        Alert.alert("Erro", "Não foi possível carregar os dados do usuário.");
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, [authState?.userId]);

  async function executarLogout() {
    try {
      setSaindo(true);
      if (onLogout) {
        await onLogout();
      }
      router.replace("/(auth)/login");
    } catch (error) {
      Alert.alert("Erro", "Não foi possível sair da conta.");
    } finally {
      setSaindo(false);
    }
  }

  function handleSair() {
    Alert.alert(
      "Sair da conta",
      "Tem certeza que deseja encerrar sua sessão?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Sair", style: "destructive", onPress: executarLogout },
      ]
    );
  }

  return (
    <View style={styles.screen}>
      <Header />

      <View style={styles.container}>
        {carregando ? (
          <ActivityIndicator size="large" color="#000" />
        ) : (
          <>
            <Feather name="user" size={90} color="#000" />

            <Text style={styles.nome}>
              {usuario?.nome || "Nome do usuário"}
            </Text>
            <Text style={styles.email}>
              {usuario?.email || "usuario@email.com"}
            </Text>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleSair}
              disabled={saindo}
              activeOpacity={0.6}
            >
              {saindo ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <>
                  <Feather name="log-out" size={30} color="#000" />
                  <Text style={styles.logoutText}>Sair</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  nome: {
    fontFamily: fonts.caprasimo,
    fontSize: 24,
    marginTop: 12,
  },
  email: {
    fontSize: 16,
    marginTop: 4,
  },
  logoutButton: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    padding: 12,
  },
  logoutText: {
    fontSize: 16,
    marginTop: 4,
    color: "#000",
  },
});