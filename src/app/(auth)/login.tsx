import { fonts } from '@/styles/globalStyles';
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAuth } from "../../contexts/AuthContext";

export default function login() {
    const { onLogin } = useAuth();
    const router = useRouter();

    const [email, setEmail] = useState('')
    const [senha, setsenha] = useState('')
    const [loading, setLoading] = useState(false)

    const handleLogin = async () => {
        if(!email || !senha){
            Alert.alert("O preenchimento é obrigatório")
            return
        }

        try {
            setLoading(true)
            const result = await onLogin?.(email,senha)

            if (result?.error) {
                Alert.alert("Erro", result.msg)
                return
            }

            router.replace("/(tabs)");
        } catch(error){
            Alert.alert("Erro", "Não foi possível realizar o login.");
        } finally{
            setLoading(false)
        }
    }

  return (
    <KeyboardAvoidingView style={styles.container}>
        <View style={styles.containerImage}>
            <Image source={require('@/assets/logo.png')}/>
        </View>

        <View style={styles.form}>
            <View style={styles.input}>
                <Text style={styles.label}>E-mail</Text>
                <TextInput 
                value={email}
                onChangeText={setEmail}
                style={styles.formInput} 
                placeholder="Digite seu e-mail"/>
            </View>
            <View style={styles.input}>
                <Text style={styles.label}>Senha</Text>
                <TextInput
                value={senha} 
                onChangeText={setsenha}
                style={styles.formInput} 
                placeholder="Senha"
                secureTextEntry/>
            </View>

            <View style={styles.input}>
                <Pressable 
                onPress={handleLogin}
                disabled={loading}
                style={styles.btnEntrar}>
                    {loading ? (
                    <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.btnTexto}>Entrar</Text>
                    )}
                </Pressable>
                <Text style={styles.textConta}>Não tem conta? <Link href="/(auth)/singup">Cadastre-se</Link></Text>
                
            </View>
        </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5e6c8",
        alignItems:"center",
        justifyContent:"center"
    },
    containerImage: {
        height: 130,
    },
    form: {
        marginHorizontal: 10,
        marginVertical: 20,
        padding: 5
    },
    input: {
       marginVertical: 10,
       flexDirection: "column"
    },  
    label: {
        fontSize: 16,
        fontWeight: "600"
    },
    formInput: {
        width: 312,
        backgroundColor: "#FFFAFA",
        borderColor: "#3f3f3f",
        paddingHorizontal: 9,
        paddingVertical: 10,
        marginTop: 5,
        borderRadius: 2,
        borderWidth: 1
    },
    senha: {
        padding: 2,
        marginLeft: 194
    },
    btnEntrar: {
        width: 290,
        backgroundColor: "#722f37",
        paddingVertical: 9,
        alignItems: "center",
        borderRadius: 2,
        marginLeft: 13,
        borderColor: "#3f3f3f",
    },
    btnTexto: {
        fontFamily: fonts.caprasimo,
        fontSize: 18,
        color: "#fff",
        fontWeight: "500",
    },
    textConta: {
        marginTop: 10,
        fontSize:17,
        textAlign: "center"
    }

})
