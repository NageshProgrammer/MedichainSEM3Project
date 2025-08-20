# MediChain Frontend

A modern React frontend application for blockchain-based healthcare record management.

## Features

- **Patient Portal**: Secure access to personal health records
- **Hospital System**: Healthcare provider dashboard for patient management
- **Insurance Portal**: Claims verification and policy management
- **Blockchain Integration**: Built for blockchain-based patient data security
- **Modern UI**: Built with React, Tailwind CSS, and Radix UI components

## Tech Stack

- **React 18** with functional components and hooks
- **React Router 6** for single-page application routing
- **Tailwind CSS** for styling and responsive design
- **Radix UI** for accessible UI components
- **Lucide React** for modern icons
- **Vite** for fast development and building

## Project Structure

```
client/
├── pages/              # Route components (.jsx files)
│   ├── Index.jsx       # Homepage
│   ├── PatientLogin.jsx
│   ├── PatientDashboard.jsx
│   ├── HospitalLogin.jsx
│   ├── HospitalDashboard.jsx
│   ├── InsuranceLogin.jsx
│   ├── InsuranceDashboard.jsx
│   └── NotFound.jsx
├── components/ui/      # Reusable UI components
├── App.jsx            # Main app component with routing
└── global.css         # Global styles and theme

public/                # Static assets
dist/                  # Build output
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm dev
   ```

4. Open [http://localhost:8080](http://localhost:8080) in your browser

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm test` - Run tests
- `pnpm typecheck` - Run TypeScript type checking

## Features Overview

### Patient Portal
- Secure login with email/password and Google Sign-In option
- View personal information and medical history
- Access insurance details and coverage
- Unique blockchain patient ID display

### Hospital System  
- Healthcare provider login
- Search patients by blockchain ID or name
- Access and manage patient records
- View recent activity and statistics

### Insurance Portal
- Insurance staff login
- Search patients by blockchain ID, name, or policy number
- Claims verification and management
- Track approval status and amounts

## Design System

The application uses a purple-based design system with:
- **Primary Purple**: #7022ec for main branding
- **Green Accents**: For health/success indicators  
- **Blue Accents**: For insurance and informational elements
- **Clean Typography**: Inter font family
- **Responsive Design**: Mobile-first approach

## Deployment

Build the project for production:

```bash
pnpm build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service like Netlify, Vercel, or AWS S3.

## License

This project is private and proprietary.
