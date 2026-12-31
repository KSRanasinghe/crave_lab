# 🍽️ Crave Lab

**A full-stack restaurant ordering system: a website where customers order food, and a live dashboard where the staff run the restaurant.**

![Java](https://img.shields.io/badge/Java-25-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

![Crave Lab home page](docs/screenshots/home.jpg)

## About

Crave Lab is built around one idea: **an order should move from the customer to the kitchen to the counter without anyone refreshing a page or shouting across the room.**

It has three parts in one repository:

| Part | Who uses it | What it does |
|---|---|---|
| **Customer site** | Customers | Browse the menu, order for delivery or pickup, pay online, follow the order live |
| **Back office** | Super Admin, Cashier, Kitchen | One dashboard that shows each role only what they need |
| **Backend** | Both apps | One REST API with live updates, security and all business rules |

> 🚧 The back office is complete. The customer ordering flow is being built now. See [Project status](#project-status).

## Screenshots

![Customer menu, revenue reports, cashier and kitchen screens](docs/screenshots/screens.jpg)

*The orders, customers and sales in this picture are demo data.*

## Features

This is the full system. [Project status](#project-status) shows which parts are ready today.

### 🛒 Customer
- Browse the menu and combo offers without an account
- Log in with a mobile number and a 6-digit code, with no password to remember
- Keep a profile and a delivery address
- Add dishes (Normal or Large) and combo offers to a cart
- Choose delivery or pickup, and pay online with Stripe
- Follow the order live, and get emails for the receipt and order updates

### 👑 Super Admin
- Revenue reports (daily, monthly, annual) with best sellers and payment types
- Manage categories, dishes, prices, photos and combo offers
- Manage staff accounts, and reset their passwords
- Set the opening hours, delivery fee and minimum delivery order
- See who changed what in the activity log

### 💵 Cashier
- Place orders for walk-in customers, and find returning ones by phone number
- Take cash or card payments
- See which orders are ready and which still need payment

### 👨‍🍳 Kitchen
- A live queue in the order the orders arrived
- Start and finish each order with one click

## Architecture

```mermaid
flowchart LR
    C["Customer site<br/>React"] -->|REST| API
    B["Back office<br/>React"] -->|REST| API
    API["Spring Boot API"] -->|"live updates (WebSocket)"| B
    API --> DB[("PostgreSQL")]
    API --> IMG["Cloudinary<br/>photos"]
    API --> SMS["SMS service<br/>login codes"]
    API -.->|planned| PAY["Stripe<br/>payments"]
    API -.->|planned| MAIL["Email"]
```

The customer site and the back office are two separate React apps, because they have different users, designs and ways to log in. One backend serves both, with separate paths and access rules.

## Tech stack

| Layer | Technology |
|---|---|
| **Backend** | Java 25, Spring Boot 4, Spring Security, Spring Data JPA, WebSocket (STOMP), Maven, Lombok |
| **Database** | PostgreSQL |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, React Router, Axios, Recharts |
| **Login** | JWT access tokens and rotating refresh tokens, one-time codes for customers |
| **Services** | Cloudinary (photos), Stripe test mode (payments, planned) |

## Engineering highlights

- **Live screens without sending order data.** The WebSocket only says "orders changed", and only after the change is saved. Each screen then loads its data through the normal API, so the same access rules always apply.
- **One customer, online or in person.** A walk-in customer is saved by phone number. If they later sign up online with that number, the same record becomes their account.
- **Login codes that are hard to abuse.** Codes are hashed, end after 5 minutes and allow 3 tries. Waiting times grow with each new code, and database locks stop many requests at once from getting around the limits.
- **Staff access can be ended right away.** Resetting a password or deactivating an account stops that person's login immediately, not when their token runs out.
- **Prices stay correct.** Each order line keeps the price at the time of the order, so a later price change never touches old orders or reports.
- **Combos stay simple for the kitchen.** A combo is sold at one price, but the kitchen sees it as normal dishes to cook.
- **SMS can be swapped.** Development prints the code in the console. A real SMS provider can be added without touching the login logic.

## Data model

The main tables (login, phone, address, cart and settings tables are left out here):

```mermaid
%%{init: {"er": {"nodeSpacing": 60, "rankSpacing": 80}}}%%
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|| PAYMENT : "is paid by"
    ORDER ||--o{ ORDER_COMBO_OFFER : has
    ORDER ||--o{ ORDER_ITEM : has
    CATEGORY ||--o{ MENU_ITEM : groups
    MENU_ITEM ||--|{ MENU_ITEM_VARIANT : "comes in sizes"
    MENU_ITEM_VARIANT ||--o{ ORDER_ITEM : "ordered as"
    ORDER_COMBO_OFFER }o--|| COMBO_OFFER : "is for"
    COMBO_OFFER ||--|{ COMBO_OFFER_ITEM : contains
    MENU_ITEM_VARIANT ||--o{ COMBO_OFFER_ITEM : "part of"
```

## Project status

| Area | Status |
|---|---|
| Back office: Super Admin, Cashier and Kitchen | ✅ Done |
| Live order updates for staff | ✅ Done |
| Customer pages: home, menu, offers, about, contact | ✅ Done |
| Customer login with a phone code | ✅ Done |
| Customer profile and address | 🚧 In progress |
| Cart and checkout with Stripe (test mode) | 📅 Planned |
| Live order tracking for customers | 📅 Planned |
| Email receipts and updates | 📅 Planned |

## Project structure

```
crave_lab/
├── backend/                Spring Boot API
│   └── src/main/java/.../
│       ├── config/         Security, WebSocket, first-start data
│       ├── controller/     REST endpoints
│       ├── dto/            Request and response shapes
│       ├── exception/      Errors and how they are answered
│       ├── model/          Database tables
│       ├── repo/           Database queries
│       ├── security/       JWT and WebSocket login checks
│       ├── service/        Business rules
│       └── util/           Small helpers
├── frontend-customer/      Customer site (React)
├── frontend-backoffice/    Staff dashboard (React)
└── docs/screenshots/       Pictures for this file
```

## Author

**Keshara Ranasinghe** · [GitHub](https://github.com/KSRanasinghe)
