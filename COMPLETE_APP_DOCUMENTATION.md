# Cinema Booking Application - Complete Documentation

## Table of Contents
1. [Overview](#overview)
2. [Technical Architecture](#technical-architecture)
3. [Database Schema](#database-schema)
4. [Admin Panel](#admin-panel)
5. [User Features](#user-features)
6. [API Integration](#api-integration)
7. [Authentication & Authorization](#authentication--authorization)
8. [Internationalization](#internationalization)
9. [Payment Integration](#payment-integration)
10. [Deployment & Configuration](#deployment--configuration)
11. [Development Guide](#development-guide)

## Overview

This is a comprehensive cinema booking application built with Next.js 15, featuring a modern admin panel, user booking system, and integration with Vista Cinema Management System. The application supports multiple languages, multiple payment gateways, and provides a complete cinema management solution.

### Key Features
- **Multi-language Support**: English, Arabic, German, French
- **Admin Panel**: Complete cinema management system
- **User Booking**: Seat selection, concessions, payment processing
- **Vista Integration**: Real-time movie and showtime synchronization
- **Payment Gateways**: Stripe, PayPal, PayTabs, LemonSqueezy
- **QR Code Scanning**: Ticket validation system
- **CMS**: Content management for pages and settings
- **Responsive Design**: Mobile-first approach

## Technical Architecture

### Technology Stack
- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI components
- **Database**: SQLite with Drizzle ORM
- **Authentication**: NextAuth.js with JWT
- **State Management**: Zustand
- **Payment**: Multiple gateway integrations
- **Internationalization**: Custom i18n solution
- **CMS**: Puck editor for content management

### Project Structure
```
src/
├── app/                    # Next.js app router
│   ├── [lang]/            # Language-specific routes
│   │   ├── admin/         # Admin panel routes
│   │   ├── book/          # Booking flow
│   │   ├── checkout/      # Payment process
│   │   └── movies/        # Movie listings
│   └── api/               # API routes
├── components/            # Reusable UI components
├── lib/                   # Utilities and configurations
├── hooks/                 # Custom React hooks
└── dictionaries/          # Translation files
```

## Database Schema

### Core Tables

#### Users (`userTable`)
- **id**: Primary key
- **email**: Unique email address
- **name**: User's full name
- **hashedPassword**: Bcrypt hashed password
- **role**: 'admin', 'user', or 'scanner'
- **phone**: Contact number
- **birthDate**: Date of birth
- **emailVerified**: Email verification timestamp
- **lastLogin**: Last login timestamp

#### Movies (`movieTable`)
- **id**: Vista ScheduledFilmId
- **cinemaId**: Associated cinema
- **title**: Multi-language title object
- **posterUrl**: Movie poster image
- **rating**: Age rating (PG12, R18, etc.)
- **duration**: Movie length
- **description**: Multi-language description
- **genre**: Multi-language genre
- **actors**: Multi-language cast information
- **trailerUrl**: YouTube trailer link
- **status**: 'active', 'archived', 'coming_soon'

#### Showtimes (`showtimeTable`)
- **id**: Vista SessionId
- **movieId**: Associated movie
- **cinemaId**: Associated cinema
- **date**: Show date
- **time**: Show time
- **availableSeats**: Available seat count
- **totalSeats**: Total seat count

#### Bookings (`bookingTable`)
- **id**: Unique booking identifier
- **userId**: Associated user (optional for guest bookings)
- **guestName/Email/Phone**: Guest information
- **showtimeId**: Associated showtime
- **movieId**: Associated movie
- **cinemaId**: Associated cinema
- **seats**: JSON array of selected seats
- **concessions**: JSON array of concessions
- **totalPrice**: Total booking amount
- **status**: 'pending', 'confirmed', 'cancelled'
- **qrCodeUrl**: QR code for ticket validation

#### Payment Transactions (`paymentTransactionTable`)
- **id**: Unique transaction ID
- **bookingId**: Associated booking
- **gateway**: Payment gateway used
- **transactionId**: Gateway transaction ID
- **amount**: Transaction amount
- **currency**: Transaction currency
- **status**: 'completed', 'pending', 'failed'
- **cardLast4**: Last 4 digits of card
- **cardBrand**: Card brand (Visa, Mastercard, etc.)

#### Settings (`settingsTable`)
- **key**: Setting key
- **value**: Setting value (JSON or string)

#### Pages (`pageTable`)
- **id**: Unique page ID
- **slug**: URL slug
- **language**: Page language
- **title**: Page title
- **content**: Puck CMS content
- **isPublished**: Publication status
- **linkPlacement**: 'header', 'footer', 'none'

## Admin Panel

### Dashboard (`/admin`)
The admin dashboard provides comprehensive analytics and overview:

#### Key Metrics
- **Total Revenue**: All-time revenue from confirmed bookings
- **Total Bookings**: All-time confirmed bookings count
- **Total Users**: Registered user count
- **Today's Bookings**: Daily booking count with change percentage

#### Recent Activity
- Latest bookings with user and movie information
- Revenue trends
- Top-performing movies

### User Management (`/admin/users`)
Complete user administration system:

#### Features
- **User Listing**: Paginated user list with search and filtering
- **Role Management**: Assign admin, user, or scanner roles
- **User Creation**: Add new users with email verification
- **User Editing**: Modify user details and permissions
- **Password Management**: Secure password hashing with bcrypt

#### User Roles
- **Admin**: Full access to all admin features
- **User**: Standard user with booking capabilities
- **Scanner**: Limited access to QR code scanning only

### Cinema Management (`/admin/cinemas`)
Manage cinema locations and settings:

#### Features
- **Cinema Listing**: View all cinema locations
- **Enable/Disable**: Toggle cinema availability
- **Vista Integration**: Sync cinema data from Vista API
- **Location Details**: City and alternative names

### Movie Management (`/admin/movies`)
Comprehensive movie administration:

#### Active Movies (`/admin/movies`)
- **Movie Listing**: All active movies with details
- **Cinema Filtering**: Filter by cinema location
- **Search Functionality**: Search by movie title
- **Edit Movies**: Modify movie details and metadata
- **Vista Sync**: Synchronize movies from Vista API

#### Coming Soon (`/admin/movies/coming-soon`)
- **Future Releases**: Manage upcoming movies
- **Release Dates**: Set opening dates
- **Pre-booking**: Enable advance ticket sales

### Booking Management (`/admin/bookings`)
Complete booking administration:

#### Features
- **Booking Listing**: All bookings with filtering
- **Status Management**: Update booking status
- **User Information**: Guest and registered user details
- **Payment Status**: Track payment completion
- **Seat Information**: View selected seats
- **Concessions**: Track food and beverage orders

### Transaction Management (`/admin/transactions`)
Payment transaction monitoring:

#### Features
- **Transaction History**: All payment transactions
- **Gateway Filtering**: Filter by payment method
- **Status Tracking**: Monitor payment status
- **Financial Reports**: Revenue and transaction analytics

### CMS (Content Management System)

#### Pages (`/admin/cms/pages`)
- **Page Creation**: Create new content pages
- **Puck Editor**: Visual page builder
- **Multi-language**: Support for multiple languages
- **Publication Control**: Draft and publish workflow
- **Link Placement**: Header, footer, or standalone pages

#### Site Settings (`/admin/cms/settings`)
Comprehensive site configuration:

##### General Settings
- **Site Name**: Multi-language site branding
- **Contact Information**: Email, phone, address
- **Currency**: Transaction currency
- **Timezone**: Application timezone
- **Concessions**: Enable/disable food sales

##### Theme Settings
- **Color Scheme**: Primary, secondary, accent colors
- **Background Colors**: Card and background customization
- **Branding**: Logo and visual identity

##### Social Media
- **Social Links**: Facebook, Twitter, Instagram
- **Social Login**: Google OAuth integration

##### Payment Settings
- **Stripe**: API keys and webhook configuration
- **PayPal**: Client ID and secret
- **PayTabs**: Merchant credentials
- **LemonSqueezy**: Store configuration

##### Email Settings
- **SMTP Configuration**: Email server settings
- **Email Templates**: Customizable email content
- **Notification Settings**: Booking confirmations

##### SMS Settings
- **Twilio Integration**: SMS notifications
- **Message Templates**: Custom SMS content

##### Language Settings
- **Supported Languages**: Enable/disable languages
- **Default Language**: Primary application language
- **Translation Management**: Language-specific content

### Template Management

#### Slider (`/admin/templates/slider`)
- **Hero Slider**: Homepage banner management
- **Image Upload**: Poster and promotional images
- **Movie Linking**: Connect slides to movies
- **Order Management**: Control slide sequence

#### PG Ratings (`/admin/templates/ratings`)
- **Rating Management**: Age classification system
- **Multi-language**: Rating descriptions
- **Visual Assets**: Rating icons and images
- **Compliance**: Age restriction enforcement

### QR Code Scanner (`/admin/scan`)
Ticket validation system for staff:

#### Features
- **Camera Access**: Real-time QR code scanning
- **Ticket Validation**: Verify booking authenticity
- **Seat Information**: Display selected seats
- **User Details**: Show booking information
- **Status Updates**: Mark tickets as used

## User Features

### Homepage (`/`)
- **Hero Slider**: Promotional content and movie highlights
- **Movie Listings**: Current and upcoming movies
- **Cinema Selection**: Choose preferred location
- **Language Switching**: Multi-language support
- **User Authentication**: Login/signup access

### Movie Details (`/movies/[movieId]`)
- **Movie Information**: Title, description, cast, trailer
- **Showtimes**: Available screening times
- **Age Ratings**: Content classification
- **Booking Flow**: Direct ticket purchase

### Booking Process (`/book/[showtimeId]`)
- **Seat Selection**: Interactive seating layout
- **Real-time Availability**: Live seat status
- **Seat Types**: Standard, premium, wheelchair accessible
- **Group Selection**: Multiple seat booking
- **Price Display**: Real-time pricing

### Checkout (`/checkout/[showtimeId]`)
- **User Information**: Guest or registered user
- **Concessions**: Food and beverage selection
- **Payment Methods**: Multiple gateway options
- **Order Summary**: Complete booking details
- **Age Verification**: Age-restricted content checks

### Payment Processing
- **Stripe**: Credit card processing
- **PayPal**: PayPal account payments
- **PayTabs**: Middle Eastern payment gateway
- **LemonSqueezy**: Digital product payments
- **Guest Checkout**: No account required

### User Profile (`/profile`)
- **Account Management**: Personal information
- **Booking History**: Past and upcoming bookings
- **Password Changes**: Secure password updates
- **Preferences**: Language and notification settings

### Authentication
- **Registration**: Email-based signup
- **Login**: Email/password authentication
- **Social Login**: Google OAuth integration
- **Password Recovery**: Email-based reset
- **Email Verification**: Account confirmation

## API Integration

### Vista Cinema Management System
The application integrates with Vista's cinema management system for real-time data:

#### Cinema Data
- **Cinema Locations**: Sync cinema information
- **Availability Status**: Real-time availability
- **Location Details**: Address and contact information

#### Movie Data
- **Film Information**: Titles, descriptions, cast
- **Showtimes**: Real-time screening schedules
- **Pricing**: Dynamic ticket pricing
- **Availability**: Live seat availability

#### Booking Integration
- **Order Creation**: Create Vista orders
- **Seat Reservation**: Real-time seat booking
- **Payment Processing**: Vista payment integration
- **Order Cancellation**: Cancel bookings

#### API Endpoints
- `GET /OData.svc/GetNowShowingScheduledFilms`: Current movies
- `GET /OData.svc/GetComingSoonScheduledFilms`: Upcoming movies
- `GET /OData.svc/GetCinemas`: Cinema locations
- `POST /CreateOrder`: Create booking orders
- `POST /SetTicketsForOrder`: Reserve seats
- `POST /CancelOrder`: Cancel bookings

### Internal APIs

#### Authentication (`/api/auth`)
- **NextAuth Integration**: JWT-based authentication
- **Session Management**: Secure session handling
- **Role-based Access**: Admin and user permissions

#### Media Management (`/api/media`)
- **File Upload**: Image and document uploads
- **Storage**: Local file system storage
- **URL Generation**: Public file access

#### Payment Callbacks
- **Stripe Webhooks**: Payment confirmation
- **PayPal IPN**: Payment notifications
- **PayTabs Callbacks**: Transaction updates

## Authentication & Authorization

### User Roles and Permissions

#### Admin Role
- **Full Access**: All admin panel features
- **User Management**: Create, edit, delete users
- **Content Management**: Pages, settings, templates
- **Financial Access**: Transaction and revenue data
- **System Configuration**: Site-wide settings

#### Scanner Role
- **Limited Access**: QR code scanning only
- **Ticket Validation**: Verify booking authenticity
- **Read-only**: Cannot modify data

#### User Role
- **Booking Access**: Create and manage bookings
- **Profile Management**: Personal information
- **Payment Processing**: Complete transactions

### Security Features
- **Password Hashing**: Bcrypt with salt rounds
- **JWT Tokens**: Secure session management
- **CSRF Protection**: Cross-site request forgery prevention
- **Input Validation**: Zod schema validation
- **SQL Injection Prevention**: Parameterized queries

## Internationalization

### Supported Languages
- **English (en)**: Default language
- **Arabic (ar)**: Right-to-left support
- **German (de)**: European market
- **French (fr)**: French-speaking regions

### Implementation
- **Route-based**: Language-specific URLs
- **Dictionary Files**: JSON-based translations
- **Dynamic Content**: Database-stored translations
- **RTL Support**: Arabic language layout
- **Date/Time**: Locale-specific formatting
- **Currency**: Regional currency display

### Content Management
- **Multi-language Fields**: JSON objects for translations
- **Language Switching**: Seamless language changes
- **Fallback System**: Default to English
- **SEO Support**: Language-specific meta tags

## Payment Integration

### Supported Gateways

#### Stripe
- **Credit Cards**: Visa, Mastercard, American Express
- **Digital Wallets**: Apple Pay, Google Pay
- **Webhook Integration**: Real-time payment updates
- **Security**: PCI DSS compliance

#### PayPal
- **PayPal Accounts**: Direct PayPal payments
- **Credit Cards**: PayPal guest checkout
- **IPN Notifications**: Payment confirmation
- **Sandbox Support**: Testing environment

#### PayTabs
- **Middle Eastern Focus**: Regional payment methods
- **Multiple Currencies**: SAR, AED, KWD, etc.
- **Local Cards**: Regional card networks
- **Callback System**: Transaction updates

#### LemonSqueezy
- **Digital Products**: Digital ticket delivery
- **Subscription Support**: Recurring payments
- **Webhook Integration**: Payment notifications
- **Analytics**: Sales and revenue tracking

### Payment Flow
1. **Order Creation**: Initialize payment session
2. **Gateway Selection**: User chooses payment method
3. **Payment Processing**: Secure transaction handling
4. **Confirmation**: Payment success/failure handling
5. **Booking Update**: Update booking status
6. **Notification**: Email/SMS confirmation

## Deployment & Configuration

### Environment Variables
```env
# Database
DATABASE_URL=file:./dev.db

# Authentication
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Vista API
VISTA_API_URL=https://api.vista.com
VISTA_API_KEY=your-api-key

# Payment Gateways
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-secret
PAYTABS_PROFILE_ID=your-paytabs-profile
PAYTABS_SERVER_KEY=your-paytabs-server-key
LEMONSQUEEZY_API_KEY=your-lemonsqueezy-key

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# SMS (Twilio)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-number

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Database Setup
```bash
# Generate migrations
npm run db:generate

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Reset database
npm run db:reset
```

### Production Deployment
1. **Environment Configuration**: Set production environment variables
2. **Database Migration**: Run database migrations
3. **Build Application**: `npm run build`
4. **Start Server**: `npm start`
5. **SSL Configuration**: HTTPS setup for production
6. **Monitoring**: Error tracking and performance monitoring

## Development Guide

### Getting Started
```bash
# Clone repository
git clone <repository-url>
cd visatci-livefinaly1

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Generate database
npm run db:generate

# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Start development server
npm run dev
```

### Development Scripts
- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint
- `npm run typecheck`: TypeScript type checking
- `npm run db:studio`: Open Drizzle Studio

### Code Structure
- **Server Components**: Data fetching and rendering
- **Client Components**: Interactive UI elements
- **Server Actions**: Form handling and data mutations
- **API Routes**: External integrations
- **Middleware**: Authentication and routing

### Best Practices
- **Type Safety**: Full TypeScript implementation
- **Error Handling**: Comprehensive error boundaries
- **Performance**: Server-side rendering and optimization
- **Security**: Input validation and sanitization
- **Accessibility**: WCAG compliance
- **Testing**: Unit and integration tests

### Contributing
1. **Feature Branches**: Create feature-specific branches
2. **Code Review**: Submit pull requests for review
3. **Testing**: Ensure all tests pass
4. **Documentation**: Update documentation as needed
5. **Standards**: Follow established coding standards

---

This documentation provides a comprehensive overview of the cinema booking application. For specific implementation details, refer to the source code and individual component documentation. 