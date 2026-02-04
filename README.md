# LabTest Koshi Province 🧪

**Digital Platform for Koshi Province Public Health Laboratory**

A modern, user-friendly digital platform that provides seamless access to [Koshi Province Public Health Laboratory](https://pphl.koshi.gov.np/) services. This system eliminates the need for repeated paperwork, phone calls, and manual processes by offering a comprehensive online solution for laboratory test management.

---

## 🎯 Purpose

This platform serves as a digital bridge between patients and the Koshi Province Public Health Laboratory, streamlining the entire testing process from browsing available tests to receiving results. Users can:

- **Browse Available Tests** - View all laboratory tests and packages before visiting the lab
- **Check Pricing & Discounts** - See current rates and available discounts (student, senior citizen, staff)
- **Save Patient Profiles** - Store patient information and ID cards for future use
- **Generate Digital Receipts** - Download professional invoices with patient details
- **Track Orders** - Monitor test status and history
- **Guest Access** - Order tests without creating an account

## ✨ Key Features

### 🔍 **Test Discovery & Browsing**
- Complete catalog of available laboratory tests
- Health packages with bundled tests and savings
- Advanced filtering (category, price range, free tests)
- Search functionality across test names and categories
- Real-time availability and pricing information

### 👤 **Patient Management**
- **Patient Profiles** - Save and reuse patient information
- **ID Card Storage** - Upload and store ID card images for discounts
- **Address System** - Complete Nepal address structure (Province → District → Ward)
- **Guest Checkout** - Order without account registration
- **Multiple Profiles** - Manage family members and dependents

### 💰 **Pricing & Discounts**
- **Transparent Pricing** - Clear cost breakdown for all tests
- **Discount System** - Automatic discounts for eligible categories:
  - Students: 50% off
  - Senior Citizens: 30% off  
  - Staff: 40% off
  - Custom discounts available
- **Package Savings** - Bundled tests at reduced rates
- **Free Tests** - Easy filtering for zero-cost tests

### 📄 **Digital Documentation**
- **Professional Invoices** - Downloadable PDF receipts
- **Patient Information** - Complete details including ID verification
- **Order History** - Track all past and current orders
- **Print-Ready Format** - Optimized for single-page printing

### 🛡️ **Security & Privacy**
- Secure patient data handling
- Role-based access control
- Guest data stored locally for privacy
- Admin controls for user management

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn package manager
- Supabase account (for database)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd labtest-koshi-province
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**
   - Set up Supabase project
   - Run the provided migrations in `/supabase/migrations/`
   - Configure Row Level Security (RLS) policies

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Open `http://localhost:5173` in your browser
   - Default admin credentials will be provided during setup

## 🏗️ Technology Stack

### Frontend
- **React 18** - Modern UI library with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality component library

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Robust relational database
- **Row Level Security** - Database-level security
- **Real-time subscriptions** - Live data updates

### Key Libraries
- **React Router** - Client-side routing
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **React Query** - Server state management
- **Lucide React** - Beautiful icons
- **date-fns** - Date manipulation
- **jsPDF** - PDF generation

## 📱 User Roles & Access

### 🏥 **Admin Users**
- **Dashboard** - Overview of orders, revenue, and statistics
- **Test Management** - Add, edit, and manage laboratory tests
- **Package Management** - Create and manage test packages
- **User Management** - View and manage user accounts
- **Analytics** - Detailed reports and insights
- **Settings** - System configuration and preferences

### 👨‍⚕️ **Regular Users**
- **Browse Tests** - View available tests and packages
- **Place Orders** - Create orders with patient information
- **Manage Profiles** - Save patient details for future use
- **Order History** - Track past and current orders
- **Download Receipts** - Get digital invoices

### 🌐 **Guest Users**
- **Browse Catalog** - View all available tests
- **Place Orders** - Order without registration
- **Local Storage** - Patient profiles saved locally
- **Download Receipts** - Access order confirmations

## 🔧 Configuration

### Admin Setup
1. Create admin account through Supabase Auth
2. Update user role to 'admin' in profiles table
3. Access admin panel at `/admin`

### Test Data Import
- Use CSV import feature in admin panel
- Bulk upload test information
- Automatic category organization

### Discount Configuration
- Configure discount percentages in admin settings
- Set up ID verification requirements
- Customize discount categories

## 📊 Features in Detail

### Patient Profile System
- **Reusable Profiles** - Save patient information for quick reordering
- **ID Card Integration** - Upload and store ID images for discount verification
- **Family Management** - Multiple profiles per account
- **Guest Profiles** - Local storage for non-registered users

### Order Management
- **Two-Step Checkout** - Patient details → Discount & Payment
- **Real-time Pricing** - Dynamic cost calculation with discounts
- **PDF Generation** - Professional invoices with lab branding
- **Order Tracking** - Status updates and history

### Advanced Filtering
- **Category Filters** - Browse by test type
- **Price Ranges** - Filter by cost brackets
- **Free Tests** - Dedicated filter for zero-cost tests
- **Search** - Full-text search across test names

## 🤝 Contributing

We welcome contributions to improve the platform! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For technical support or questions about the platform:

- **Laboratory Contact**: [Koshi Province Public Health Laboratory](https://pphl.koshi.gov.np/)
- **Technical Issues**: Create an issue in this repository
- **Feature Requests**: Submit through GitHub issues

## 📄 License

This project is developed for Koshi Province Public Health Laboratory. All rights reserved.

---

**Made with ❤️ for Koshi Province Public Health Laboratory**

*Simplifying healthcare access through digital innovation*
