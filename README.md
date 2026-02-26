# 🎓 Micro-LMS Embeddable Widget

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![React](https://img.shields.io/badge/React-19-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC.svg)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748.svg)](https://www.prisma.io/)

A state-of-the-art, **full-stack embeddable Learning Management System (LMS) widget** designed for seamless integration into any third-party website. Engineered with **Shadow DOM** for perfect style encapsulation and a premium "Deep Slate & Gold" aesthetic.

---

## ✨ Key Features

- **🛡️ Shadow DOM Isolation**: Complete style encapsulation using Shadow Root and `all: initial`. Guaranteed to remain visually consistent even in "hostile" CSS environments (WordPress, legacy portals, etc.).
- **🚀 One-Script Embedding**: Built as a self-contained IIFE library. Integrate with just a `<div>` and a `<script>` tag.
- **📚 Rich Course Modules**:
  - **Video Lessons**: Integrated support for YouTube, Vimeo, and Wistia.
  - **Reading Materials**: High-performance Markdown rendering with customized Tailwind typography.
  - **Interactive Assessments**: Built-in quiz engine with multiple-choice and true/false questions.
- **🥇 Automated Certification**: Dynamic PDF certificate generation upon course completion (verified via backend).
- ** Gated Learning**: Integrated progress tracking. Users must pass quizzes to move forward and earn certificates.
- **🔐 SSO Ready**: JWT-based authentication allows for secure Single Sign-On from host platforms.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite (Library Mode), Tailwind CSS 4 |
| **Backend** | Node.js, Express, JWT |
| **Database** | Prisma ORM, SQLite (Dev) / PostgreSQL (Prod) |
| **Styling** | Shadow DOM, CSS-in-JS (Inlined Tailwind) |
| **PDF** | PDFKit |

---

## 🚀 Getting Started

### 1. Installation
Clone the repository and install the workspace-wide dependencies:
```bash
git clone https://github.com/tariqstudy4-stack/micro-lms-widget.git
cd micro-lms-widget
npm install
```

### 2. Database Initialization
Setup the database schema and seed the test environment:
```bash
cd server
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 3. Local Development
Start the ecosystem using the root scripts:
```bash
# Start Backend (Port 3001)
npm run dev:server

# Start Frontend Dev Server
npm run dev:client
```

### 4. Building for Production
Create the minimized IIFE bundle for embedding:
```bash
npm run build:client
# Output: client/dist/lms-widget.iife.js
```

---

## 🔌 Integration Guide

To embed the widget on any page, include the following:

```html
<!-- 1. The Container with JWT -->
<div 
    id="lms-widget-root" 
    data-jwt="YOUR_SIGNED_JWT_TOKEN">
</div>

<!-- 2. The Widget Script -->
<script src="https://your-domain.com/lms-widget.iife.js"></script>
```

---

## 🧪 CSS Isolation Testing
The project includes a `test-site.html` designed to test Shadow DOM boundaries. It uses **"Hostile CSS"** (Red text, giant green buttons, Comic Sans) to prove the widget's theme remains untouched.

To test:
1. Run `npx serve .` in the root.
2. Visit `http://localhost:3000/test-site.html`.

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.

---

## 🙌 Contributing
Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---
*Developed with ❤️ for Advanced Agentic Coding.*
