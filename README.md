# Somagen Frontend

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)

The web app for **Somagen**, which generates assessment items and solutions for Uganda's Competency-Based Curriculum.

**Live app:** [somagen.vercel.app](https://somagen.vercel.app)

**Backend code:** [somagen-backend](https://github.com/Acram123-arch/somagen-backend)

## Features

- Chat-based AI tutor for generating items and solutions.
- Topic picker so requests use valid curriculum topics.
- Maths and formatted answers rendered with Markdown and KaTeX.
- Word and PDF downloads of responses.
- Saved chat sessions.
- Built-in library and book reader.
- Phone-based sign-in with Firebase.
- Subscription plans and payments.
- User profile and account deletion.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS, Zustand, React Router, Axios, Firebase, React Markdown and KaTeX.

## Project Structure

```text
src/
├── components/   # Reusable UI and state
├── layout/       # App layout and drawer
├── screens/      # Chat, library, profile and payment screens
├── services/     # API client
├── utils/        # Firebase setup and text parsing
├── App.tsx       # Routes
└── main.tsx      # Entry point
```

## License

Copyright © 2026 Kagimu Acram. All rights reserved. Shared for portfolio review only.
