# Guia de Configuração: FinControl Mobile (Android & iOS)

Este guia contém as instruções necessárias para você transformar este projeto web em um aplicativo nativo para celular utilizando o **Capacitor**.

## 🚀 Pré-requisitos (No seu computador)

Para converter o projeto, você precisará instalar:
1. **Node.js** (v18 ou superior)
2. **Android Studio** (para criar o app Android)
3. **Xcode** (apenas se estiver usando um Mac, para criar o app iOS)
4. **Capacitor CLI** (já incluído no projeto)

## 📦 Passo a Passo para Gerar o Aplicativo

Siga estes comandos no terminal da pasta do seu projeto:

### 1. Instalar as dependências
```bash
npm install
```

### 2. Gerar a versão de produção (Web)
```bash
npm run build
```

### 3. Sincronizar com as plataformas nativas
Este comando copia os arquivos de `dist/` para as pastas do Android e iOS.
```bash
npx cap sync
```

### 4. Abrir o projeto no ambiente de desenvolvimento nativo

#### Para Android:
```bash
npx cap open android
```
Isso abrirá o **Android Studio**. No Android Studio, aguarde o "Gradle Sync" terminar e clique no botão **"Run"** (o triângulo verde) para instalar no seu celular ou simulador.

#### Para iOS (Apenas Mac):
```bash
npx cap open ios
```
Isso abrirá o **Xcode**. No Xcode, selecione o seu dispositivo de destino e clique no botão **"Play"** para rodar o app.

---

## 🛠️ Dicas Importantes

- **Ícones e Splash Screen:** Para gerar os ícones automáticos do sistema, você pode usar o comando `npx @capacitor/assets generate`. Eles serão aplicados em todas as resoluções necessárias.
- **Configuração do App:** Você pode alterar o nome do app ou o ID do pacote (ex: `com.seu.nome.fincontrol`) no arquivo `capacitor.config.ts`.
- **Firebase:** O projeto já está configurado para usar o Firebase pela Web. Para funcionalidades nativas avançadas (como notificações push nativas), você precisará adicionar os arquivos `google-services.json` (Android) e `GoogleService-Info.plist` (iOS) nas respectivas pastas nativas geradas.

## ✅Scripts Úteis Incluídos no package.json

- `npm run cap:sync`: Atualiza o app nativo com as mudanças mais recentes do código.
- `npm run build:android`: Tenta gerar um APK de debug diretamente (requer SDK do Android configurada no terminal).

Divirta-se com o seu novo **FinControl**! 📱✨
