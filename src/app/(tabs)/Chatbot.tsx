import { useCallback, useRef } from "react";
import { FlatList, Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@react-native-vector-icons/feather";
import Markdown from "@ronradtke/react-native-markdown-display";
import * as WebBrowser from "expo-web-browser";
import { useChat } from "@/contexts/ChatContext";
import { fonts } from "@/styles/globalStyles";
import { Mensagem } from "@/utils/chatState";

function abrirLink(url: string) {
  if (/^https?:\/\//i.test(url)) {
    void WebBrowser.openBrowserAsync(url).catch(() => undefined);
  }
  return false;
}

export default function Chatbot() {
  const { mensagens, texto, enviando, setTexto, enviar } = useChat();
  const lista = useRef<FlatList<Mensagem>>(null);
  const desabilitado = !texto.trim() || enviando;
  const rolar = useCallback(() => lista.current?.scrollToEnd({ animated: true }), []);

  useFocusEffect(useCallback(() => {
    const frame = requestAnimationFrame(rolar);
    const teclado = Keyboard.addListener("keyboardDidShow", rolar);
    return () => {
      cancelAnimationFrame(frame);
      teclado.remove();
      Keyboard.dismiss();
    };
  }, [rolar]));

  function fechar() {
    Keyboard.dismiss();
    router.navigate("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={styles.header}>
          <Image source={require("@/assets/images/mascotes/wave.png")} style={styles.mascote} accessibilityLabel="Wave" />
          <Pressable onPress={fechar} style={styles.fechar} accessibilityRole="button" accessibilityLabel="Fechar chat" hitSlop={8}>
            <Feather name="x" size={24} color="#171717" />
          </Pressable>
        </View>
        <FlatList
          ref={lista}
          data={mensagens}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chat}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onContentSizeChange={rolar}
          onLayout={rolar}
          renderItem={({ item }) => (
            <View style={[styles.balao, item.autor === "usuario" && styles.usuario]}>
              <Text style={styles.nome}>{item.autor === "agente" ? "Wave" : "Você"}</Text>
              {item.autor === "agente" ? (
                <Markdown style={markdownStyles} onLinkPress={abrirLink}>{item.texto}</Markdown>
              ) : (
                <Text style={styles.texto} selectable>{item.texto}</Text>
              )}
            </View>
          )}
          ListFooterComponent={enviando ? (
            <View style={styles.balao} accessibilityLiveRegion="polite" accessibilityState={{ busy: true }}>
              <Text style={styles.nome}>Wave</Text>
              <Text style={styles.digitando}>Digitando...</Text>
            </View>
          ) : undefined}
        />
        <View style={styles.compositor}>
          <TextInput
            style={styles.campo}
            placeholder="Escreva aqui..."
            placeholderTextColor="#666666"
            accessibilityLabel="Mensagem para Wave"
            value={texto}
            onChangeText={setTexto}
            maxLength={1000}
            returnKeyType="send"
            onSubmitEditing={() => void enviar()}
            submitBehavior="submit"
          />
          <Pressable
            style={[styles.enviar, desabilitado && styles.desabilitado]}
            onPress={() => void enviar()}
            disabled={desabilitado}
            accessibilityRole="button"
            accessibilityLabel="Enviar mensagem"
            accessibilityState={{ disabled: desabilitado, busy: enviando }}
          >
            <Feather name="send" size={22} color="#ffffff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8" },
  header: { backgroundColor: "#F5E6C8", alignItems: "center", justifyContent: "center", height: 76 },
  mascote: { width: 64, height: 64, resizeMode: "contain" },
  fechar: { position: "absolute", right: 12, padding: 12 },
  chat: { padding: 16, gap: 20, flexGrow: 1 },
  balao: { alignSelf: "flex-start", maxWidth: "78%", minWidth: 80, backgroundColor: "#ffffff", borderRadius: 12, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10 },
  usuario: { alignSelf: "flex-end" },
  nome: { fontSize: 12, color: "#666666", fontFamily: fonts.dmSans, marginBottom: 4 },
  texto: { fontSize: 15, lineHeight: 22, color: "#171717", fontFamily: fonts.dmSans, flexShrink: 1 },
  digitando: { color: "#888888", fontFamily: fonts.dmSans, fontSize: 15 },
  compositor: { backgroundColor: "#F5E6C8", flexDirection: "row", alignItems: "center", padding: 12, gap: 12 },
  campo: { flex: 1, minWidth: 0, backgroundColor: "#ffffff", borderRadius: 8, paddingHorizontal: 12, height: 46, fontFamily: fonts.dmSans, fontSize: 14, color: "#171717" },
  enviar: { backgroundColor: "#722F37", width: 46, height: 46, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  desabilitado: { opacity: 0.5 },
});

const markdownStyles = StyleSheet.create({
  body: { color: "#171717", fontSize: 15, lineHeight: 22, fontFamily: fonts.dmSans, flexShrink: 1 },
  paragraph: { marginTop: 4, marginBottom: 6, flexShrink: 1 },
  heading1: { fontSize: 16, lineHeight: 22, fontFamily: fonts.dmSansMedium },
  heading2: { fontSize: 16, lineHeight: 22, fontFamily: fonts.dmSansMedium },
  heading3: { fontSize: 16, lineHeight: 22, fontFamily: fonts.dmSansMedium },
  heading4: { fontSize: 16, lineHeight: 22 },
  heading5: { fontSize: 16, lineHeight: 22 },
  heading6: { fontSize: 16, lineHeight: 22 },
  link: { color: "#722F37", textDecorationLine: "underline" },
  code_inline: { backgroundColor: "#f0f0f0", color: "#171717", fontSize: 13 },
  code_block: { backgroundColor: "#f0f0f0", borderRadius: 6, borderWidth: 0, padding: 8, fontSize: 13, flexShrink: 1, maxWidth: "100%" },
  fence: { backgroundColor: "#f0f0f0", borderRadius: 6, borderWidth: 0, padding: 8, fontSize: 13, flexShrink: 1, maxWidth: "100%" },
  blockquote: { backgroundColor: "#f8f8f8", borderLeftColor: "#cccccc", borderLeftWidth: 3, paddingHorizontal: 8 },
});
