import { Tabs } from 'expo-router';
import { Image } from 'react-native';
import { Foundation } from "@react-native-vector-icons/foundation";
import { Feather } from "@react-native-vector-icons/feather";
import {useSafeAreaInsets} from "react-native-safe-area-context"

export default function Tabslayout() {
    const inserts = useSafeAreaInsets();
  return (
    <Tabs backBehavior="firstRoute"
        screenOptions={{
        
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: '#722F37',
        tabBarInactiveTintColor: '#999999',
        tabBarHideOnKeyboard: true,

        tabBarStyle: {
          backgroundColor: "#f5e6c8",
          height: 65 + inserts.bottom,
          paddingBottom: 8 + inserts.bottom,
          paddingTop: 8,
        },
      }}
    >
        <Tabs.Screen
            name='index'
            options={{
                title: 'Home',
                tabBarIcon: () =>(
                    <Foundation 
                        name="home"
                        size={30}
                        color={"#181818"}
                    />
                )
            }}
        />

        <Tabs.Screen
            name="Chatbot"
            options={{
                title: 'Wave',
                tabBarAccessibilityLabel: 'Abrir chat',

                tabBarIcon: () => (
                <Image
                    source={require('@/assets/images/mascotes/wave.png')}
                    style={{
                    width: 50,
                    height: 50,
                    resizeMode: 'contain',
                    }}
                />
                ),
            }}
        />

        <Tabs.Screen
            name='Usuario'
            options={{
                title: 'Usuario',
                tabBarIcon: () =>(
                    <Feather
                    name="user"
                    size={30}
                    color="#181818"
                    />
                )
            }}
        />
    </Tabs>
  )
}
