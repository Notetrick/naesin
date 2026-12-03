# 통합과학2 내신 마스터 — Android APK 빌드 가이드

이 프로젝트는 **React + Vite** 기반 웹 앱으로, `capacitor.config.json`이 이미 설정되어 있어 로컬 PC에서 **Capacitor**를 이용해 바로 Android `.apk` 파일로 빌드할 수 있습니다.

## 사전 준비물
1. **Node.js** (v18 이상)
2. **Android Studio** (Android SDK 및 JDK 포함)

## APK 빌드 순서

프로젝트 폴더에서 터미널을 열고 아래 명령어를 순서대로 실행하세요.

```bash
# 1. 의존성 설치 및 웹 앱 빌드 (dist 폴더 생성)
npm install
npm run build

# 2. Capacitor 및 Android 플랫폼 설치
npm install @capacitor/core @capacitor/cli @capacitor/android

# 3. Android 네이티브 프로젝트 생성 및 동기화
npx cap add android
npx cap sync android
```

### 방법 A: Android Studio에서 APK 생성 (가장 쉬움)
```bash
npx cap open android
```
Android Studio가 열리면 상단 메뉴에서 **Build > Build Bundle(s) / APK(s) > Build APK(s)** 를 클릭합니다.

### 방법 B: 터미널(Gradle)에서 바로 디버그 APK 빌드
- Mac / Linux:
  ```bash
  cd android && ./gradlew assembleDebug
  ```
- Windows (PowerShell / CMD):
  ```powershell
  cd android
  .\gradlew.bat assembleDebug
  ```

빌드가 완료되면 아래 경로에 `.apk` 파일이 생성됩니다:
`android/app/build/outputs/apk/debug/app-debug.apk`
