# LexiLab

LexiLab — приложение для изучения английской лексики A1–C2. Пользовательские профили, наборы, собственные термины и результаты тренировок хранятся в Firebase; готовая библиотека загружается отдельным безопасным seed-скриптом.

## Локальный запуск

```bash
npm install
npm run dev
```

Без Firebase-переменных приложение запускается в изолированном demo mode. Production mode при наличии всех переменных использует только Firebase Authentication и Cloud Firestore для пользовательских данных.

## 1. Создание Firebase project

1. Откройте Firebase Console и создайте проект.
2. В Project settings → General добавьте Web App.
3. Скопируйте значения объекта `firebaseConfig`.
4. Скопируйте `.env.example` в `.env` и заполните:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Это публичная конфигурация Web App, а не Admin secret. Ограничение доступа обеспечивают Authentication и Firestore Security Rules.

## 2. Email/Password Authentication

В Firebase Console откройте Authentication → Sign-in method → Email/Password и включите первый переключатель Email/Password. Password не сохраняется кодом LexiLab: им управляет только Firebase Authentication.

## 3. Cloud Firestore

1. Откройте Firestore Database → Create database.
2. Выберите регион рядом с вашими пользователями.
3. Создайте базу и сразу опубликуйте содержимое `firestore.rules` через вкладку Rules.

Используются коллекции:

- `users/{uid}` — профиль и настройки;
- `sets` — пользовательские наборы;
- `terms` — пользовательские термины;
- `sessions` — реальные результаты тренировок;
- `libraryTerms` — общий read-only seed;
- `libraryTexts` — общий read-only seed.

Каждый документ в `sets`, `terms` и `sessions` содержит `userId`. Rules разрешают пользователю читать и менять только собственные документы и запрещают менять `userId` при update. Общий seed доступен авторизованным пользователям только для чтения.

Если используется Firebase CLI, правила можно применить командой `firebase deploy --only firestore:rules` после привязки проекта. Иначе вставьте файл вручную в Console.

## 4. Одноразовая загрузка библиотеки

Seed выполняется Firebase Admin SDK и обходит клиентские rules, поэтому запускайте его только в доверенной локальной среде. Не кладите service-account JSON в `src`, `public` или репозиторий.

1. Создайте service account key в Google Cloud/Firebase project settings.
2. Укажите путь и ID проекта в текущем PowerShell-сеансе:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS="C:\secure\lexilab-service-account.json"
$env:GOOGLE_CLOUD_PROJECT="your-project-id"
npm run seed:firebase
```

Скрипт проверяет, что все `targetTerms` 24 текстов существуют в библиотеке, и только затем записывает `libraryTerms` и `libraryTexts`. У документов стабильные ID: повторный запуск обновляет те же документы и не создаёт дубликаты.

Проверить seed локально без Firebase credentials можно командой `npm run seed:validate`.

## 5. Проверка и сборка

```bash
npm install
npm run build
npm run preview
```

Перед deployment проверьте регистрацию, повторный вход, создание набора, добавление собственных и библиотечных терминов, все режимы тренировки, Context Lab, Progress и очистку интерфейса после logout.

## Возможности

- регистрация и вход через Firebase Authentication;
- восстановление авторизации через `onAuthStateChanged`;
- 240 библиотечных записей: по 40 для A1, A2, B1, B2, C1 и C2;
- 24 оригинальных текста с проверенной целевой лексикой;
- собственные наборы, одиночное и массовое добавление;
- Flashcards, Choose Meaning, Complete Sentence и Context Practice;
- интерактивное чтение, gaps, context choice, meaning check и comprehension;
- Firestore sessions и Progress на основе реальной активности.

## Deployment

Для Vercel укажите Build Command `npm run build`, Output Directory `dist`, добавьте шесть `VITE_FIREBASE_*` переменных и настройте rewrite клиентских маршрутов на `/index.html`. Service-account key и Admin credentials в hosting environment приложения не нужны и добавляться туда не должны.
