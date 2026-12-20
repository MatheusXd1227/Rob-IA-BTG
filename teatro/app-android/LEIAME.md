# App Android do tocador (narração ao vivo)

`Tocador-Cantata.apk` é o tocador ao vivo em forma de aplicativo. Os áudios ficam dentro do app e ele funciona **sem internet**.

- **Instalar:** copie o APK para o celular (WhatsApp, cabo ou Google Drive), abra o arquivo e permita "instalar de fontes desconhecidas" quando o Android pedir.
- **Usar:** é igual à página. Toque em TOCAR em cada deixa. A tela não apaga enquanto o app está aberto.
- **Controles:** passador de slides ou teclado Bluetooth, botão de mídia de fone Bluetooth (play/próxima) e a tecla de pausa do fone com fio avançam para a próxima deixa. "Anterior" volta uma deixa e "parar" (ou Esc) para tudo.
- **Sair:** aperte VOLTAR duas vezes. Assim o app não fecha sem querer no meio da peça.

Para gerar de novo: `SDK=<pasta das ferramentas Android> ./build.sh`. O script usa aapt2, d8 e apksigner e não precisa de Gradle. A chave de assinatura (`chave.jks`) é criada na hora e não vai para o repositório.
