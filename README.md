# ✂️ Cris Barber | Professional Grooming & Admin Dashboard

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-v12-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/Status-Production_Ready-success)](#)

**Cris Barber** es una solución digital integral para barberías de alta gama. Combina una interfaz de usuario minimalista y elegante para los clientes con un **Panel de Administración protegido** para la gestión del negocio en tiempo real.

---

## 🚀 Impacto del Proyecto

| Desafío | Solución Técnica |
| :--- | :--- |
| **Gestión de Turnos:** Desorden en las citas por métodos manuales. | **Firebase Firestore:** Sincronización en tiempo real para evitar solapamientos. |
| **Seguridad de Datos:** Acceso no autorizado a la administración. | **Firebase Auth + Protected Routes:** Sistema de login seguro con persistencia de sesión. |
| **Velocidad de Carga:** Imágenes pesadas ralentizan la reserva. | **Image Processing Pipeline:** Script de optimización de activos y renderizado eficiente. |

---

## ✨ Características Principales

* **📅 Sistema de Reservas Inmediato**: Conexión directa con la base de datos de Firestore.
* **🔐 Panel Administrativo (Admin Dashboard)**: Vista protegida para el dueño de la barbería para gestionar servicios y citas.
* **🛡️ Rutas Protegidas**: Implementación de lógica de autenticación para prevenir accesos no autorizados a la URL `/admin`.
* **📱 Diseño Ultra-Responsive**: Interfaz táctil optimizada para que los clientes reserven desde su celular mientras esperan.
* **⚡ Modern Tech Stack**: Desarrollado con **Vite** para una experiencia de usuario sin fricciones.

---

## 🛠️ Stack Tecnológico

* **Frontend**: React 19 + TypeScript (Tipado fuerte para evitar errores).
* **Base de Datos & Auth**: Firebase (Auth, Firestore, Cloud Storage).
* **Estilos**: Tailwind CSS v4 (Utilizando el nuevo motor de alto rendimiento).
* **Animaciones**: Motion (Microinteracciones en botones y cards).
* **Utilidades**: Lucide React para iconografía moderna.

---

## 🏗️ Arquitectura y Seguridad

```text
src/
├── components/   # Componentes atómicos y Proteccion de Rutas (Auth).
├── firebase.ts   # Configuración modular de servicios de Firebase.
├── pages/        # Landing Page, Login y Dashboard de Control.
├── scripts/      # Automatización de procesamiento de imágenes.
└── styles/       # Tokens de diseño y configuración de Tailwind.