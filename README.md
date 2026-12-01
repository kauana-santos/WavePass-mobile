# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Wave no mobile

Abra o Wave pelo mascote na aba central. O botão X volta para o início; o botão Voltar do Android segue a navegação das abas. A conversa e o rascunho ficam em memória entre telas e são descartados ao encerrar o app, sair da conta ou trocar de usuário.

O chat usa o Axios compartilhado e o Bearer token configurado pelo AuthProvider, com a sessão existente em SecureStore no mobile. Não há armazenamento adicional de tokens ou conversas.

A API padrão é https://wavepass-api.onrender.com. Para usar o backend local, crie `.env.local` com `EXPO_PUBLIC_API_URL=http://localhost:8080` e reinicie o Expo. Essa configuração vale também para login, usuários e eventos.

No emulador Android, use `http://10.0.2.2:8080` para alcançar o localhost do computador. No simulador iOS ou navegador no computador, use `http://localhost:8080`. Em aparelho físico, use o Render ou `adb reverse tcp:8080 tcp:8080` com Android conectado por USB e a URL localhost. Sem esse redirecionamento, localhost aponta para o próprio aparelho.

O endpoint é `POST /api/wavepass/chat/mensagens`. Para verificar as regras e o contrato com HTTP simulado, execute `node --test tests/chat.test.cjs`.
