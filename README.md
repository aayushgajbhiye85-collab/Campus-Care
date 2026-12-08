# 🏫 Campus Care – Smart Campus Management Platform

**Campus Care** is a smart campus management platform designed to improve communication, simplify campus operations, and provide students and administrators with a centralized digital workspace.

Our goal is to make campus life more organized, connected, and efficient through one easy-to-use platform.

---

## 🚀 Project Overview

Campus Care brings essential campus services together in one place. Students can report campus issues, access lost-and-found information, explore placement opportunities, and stay updated with campus notices.

The platform also provides an Admin Console for managing campus activities.

## ✨ Key Features

### 1. 📊 Overview Dashboard
- Centralized campus dashboard.
- Quick access to important campus activities.
- Campus notices and announcements.
- Summary of issues, lost-and-found items, and placement opportunities.

### 2. 🛠️ Issue Tracker
- Report campus-related problems.
- Categorize issues and assign priorities.
- Automatic department routing based on issue category.
- Track ticket status and progress.
- Upvote and comment on reported issues.
- Admin controls for managing tickets.

### 3. 🔍 Lost & Found
- Report lost or found items.
- Add item descriptions and images.
- View item details and contact information.
- Manage item status.
- Help students reconnect with their belongings.

### 4. 💼 Placement Hub
- Explore placement opportunities.
- View company and job-role information.
- Check eligibility requirements.
- Track placement applications.
- Access placement preparation modules.
- Track preparation progress.

### 5. 👨‍💻 Admin Console
- Dedicated administrator view.
- Manage campus issue reports.
- Publish and manage campus notices.
- Manage lost-and-found records.
- Add and manage placement opportunities.

### 6. 💾 Data Persistence
- Uses browser Local Storage.
- Saves application data locally.
- Preserves data when the page is refreshed in the same browser.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React 19 | Frontend development |
| TypeScript | Type safety |
| Vite | Development and build tool |
| Tailwind CSS 4 | Styling |
| Lucide React | Icons |
| Motion | Animations |
| Local Storage | Browser-based data persistence |

---

## 📂 Project Structure

```text
Campus-Care/
│
├── public/
│
├── src/
│   ├── assets/
│   │   └── images/
│   │
│   ├── components/
│   │   ├── OverviewView.tsx
│   │   ├── IssueTrackerView.tsx
│   │   ├── LostFoundView.tsx
│   │   ├── PlacementHubView.tsx
│   │   ├── TicketModal.tsx
│   │   └── StatusIndicator.tsx
│   │
│   ├── data/
│   │   └── initialData.ts
│   │
│   ├── hooks/
│   │   └── useCampusStore.ts
│   │
│   ├── types/
│   │   └── campus.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run Campus Care on your local machine.

### Prerequisites

- Node.js (Version 22 recommended)
- npm
- Git
- VS Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/aayushgajbhiye85-collab/Campus-Care.git
```

### Step 2: Navigate to the Project

```bash
cd Campus-Care
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

### Step 5: Open the Website

Open the local URL displayed in your terminal, usually:

```text
http://localhost:3000
```

---

## 🏗️ Build for Production

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 🌐 Deployment

The project includes a GitHub Actions workflow for deployment to GitHub Pages.

The workflow automatically builds and deploys the application when changes are pushed to the `main` or `master` branch.

---

## 🎯 Problem We Are Solving

Campus environments often face challenges such as:

- Difficulty reporting and tracking campus problems.
- Lack of centralized lost-and-found information.
- Limited access to placement-related updates.
- Scattered campus announcements.
- Inefficient communication between students and administrators.

**Campus Care aims to bring these essential services together through one centralized digital platform.**

---

## 🔮 Future Improvements

- Secure student and administrator authentication.
- Cloud database integration.
- Real-time notifications.
- Live synchronization across multiple devices.
- AI-powered campus assistance.
- Mobile application support.
- Advanced analytics and reporting.

---

## 👨‍💻 Developer

**Developed by:** Aayush Gajbhiye

**Project:** Campus Care

**Purpose:** College Hackathon Project

**GitHub:** [aayushgajbhiye85-collab](https://github.com/aayushgajbhiye85-collab)

---

## ❤️ Acknowledgement

This project was developed with the vision of making campus life smarter, simpler, and more connected.

**Campus Care – One Campus. One Platform. Better Experiences.**

⭐ If you like this project, consider giving the repository a star!
