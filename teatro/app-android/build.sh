#!/bin/bash
# Gera o APK do tocador (sem Gradle): aapt2 + javac + d8 + zipalign + apksigner.
# Uso: SDK=<pasta com bt/android-14 e pl/android-35> ./build.sh
set -e
cd "$(dirname "$0")"
BT=$SDK/bt/android-14; JAR=$SDK/pl/android-35/android.jar
W=build; rm -rf $W; mkdir -p $W/res $W/gen $W/classes $W/assets/www
cp ../tocador-ao-vivo/ABRIR-TOCADOR.html $W/assets/www/index.html
cp -r ../tocador-ao-vivo/audio $W/assets/www/audio
$BT/aapt2 compile --dir res -o $W/res/res.zip
$BT/aapt2 link -I $JAR --manifest AndroidManifest.xml -o $W/base.apk -A $W/assets \
  --java $W/gen $W/res/res.zip --min-sdk-version 24 --target-sdk-version 35 -0 mp3
javac -source 11 -target 11 -classpath $JAR -d $W/classes $(find src $W/gen -name '*.java') 2>&1 | grep -v "^Picked up\|warning" || true
$BT/d8 --lib $JAR --min-api 24 --output $W $(find $W/classes -name '*.class') 2>&1 | grep -v "^Picked up" || true
(cd $W && zip -q -0 base.apk classes.dex)
$BT/zipalign -f -p 4 $W/base.apk $W/aligned.apk
[ -f chave.jks ] || keytool -genkeypair -keystore chave.jks -alias cantata -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass cantata2026 -keypass cantata2026 -dname "CN=Tocador Cantata" 2>&1 | grep -v "^Picked up" || true
$BT/apksigner sign --ks chave.jks --ks-pass pass:cantata2026 --key-pass pass:cantata2026 --out Tocador-Cantata.apk $W/aligned.apk 2>&1 | grep -v "^Picked up" || true
$BT/apksigner verify Tocador-Cantata.apk 2>&1 | grep -v "^Picked up" && echo "APK pronto: $(pwd)/Tocador-Cantata.apk"
