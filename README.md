# Anti-Gravity App (ARP-06)

This is a Next.js application built with TypeScript, Tailwind CSS, Shadcn UI, and MongoDB.

## Prerequisites

-   Node.js (v18.17 or later recommended)
-   npm

## Installation

1.  Clone the repository (if applicable) or navigate to the project directory.
2.  Install dependencies:
    ```bash
    npm install
    ```

## Running Locally (Development)

To start the development server with hot-reload:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Building for Production

To create an optimized production build:

```bash
npm run build
```

To run the production server after building:

```bash
npm start
```

## Environment Variables

The application uses MongoDB. By default, it includes a fallback connection string for development in `lib/mongodb.ts`.

For production or to use your own database, create a `.env.local` file in the root directory:

```env
MONGODB_URI=your_mongodb_connection_string
```
