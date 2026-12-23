set -e
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf obj bin; mkdir -p obj bin out
javac -nowarn -source 8 -target 8 -bootclasspath $J -d obj src/M.java
dalvik-exchange --dex --min-sdk-version=24 --output=bin/classes.dex obj
aapt package -f -M AndroidManifest.xml -A assets -I $J -F bin/u.apk
(cd bin; aapt add u.apk classes.dex >/dev/null; zipalign -f -p 4 u.apk a.apk)
[ -f k.jks ] || keytool -genkeypair -keystore k.jks -storepass android -keypass android -alias d -dname CN=BGS -keyalg RSA -validity 10000 2>/dev/null
apksigner sign --ks k.jks --ks-pass pass:android --out out/BGS-Odyssea.apk bin/a.apk
apksigner verify out/BGS-Odyssea.apk && echo APK OK
