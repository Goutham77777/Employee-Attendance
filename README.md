# AttendSync Pro 🚀

AttendSync Pro is a professional Employee Attendance Management System built with **Next.js 15**, **Tailwind CSS**, and **Firebase Firestore**. It is designed for HR administrators to manage diverse staff records and track daily attendance across multiple professional departments.

## ✨ Features

- **Dynamic Dashboard**: Real-time stats on attendance rates and average working hours using Recharts.
- **Professional Directory**: Manage employees with specific roles (e.g., Lead Engineer, SEO Specialist) across 10+ departments.
- **Smart Attendance**: Mark staff as Present or Absent with a single click. Includes "Undo" functionality.
- **Persistent Storage**: Powered by Firebase Firestore for reliable, cloud-based data persistence.
- **Responsive Reports**: Detailed monthly history and department-wise performance analysis.
- **Modern UI**: Built with ShadCN UI components and a mobile-first design approach.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Database**: [Firebase Firestore](https://firebase.google.com/docs/firestore)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone <your-repository-url>
   cd attendsync-pro
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Firebase Configuration**:
   - Create a project in the [Firebase Console](https://console.firebase.google.com/).
   - Enable **Firestore Database**.
   - Copy your configuration into `src/firebase/config.ts`.

4. **Run Development Server**:
   ```bash
   npm run dev
   ```

## 📈 Database Schema

The app uses two main collections:
- `employees`: Stores staff profiles (ID, Name, Role, Department, Email).
- `attendance`: Stores daily logs (EmployeeID, Date, Status, Check-in Time).

## 📝 License

This project is open-source and available under the MIT License.
