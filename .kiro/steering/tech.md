# TokenBricks Tech Stack

## Blockchain Layer
- **Blockchain**: Stacks Blockchain
- **Smart Contracts**: Clarity language
- **Identity & Storage**: Gaia Storage + Stacks Auth
- **Wallet Integration**: Hiro Wallet / Xverse

## Backend
- **Language**: Node.js with TypeScript
- **Framework**: NestJS (modular, scalable architecture)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Magic.Link or Stacks Auth + JWT
- **Cloud**: AWS or Vercel for serverless functions

## Frontend
- **Framework**: Next.js (React) with SSR
- **State Management**: Zustand or React Query
- **UI Library**: Tailwind CSS + Radix UI
- **Charts**: Recharts or Chart.js

## Security
- End-to-End encryption for sensitive data
- Formal verification of smart contracts via Clarinet
- Audit logs for all smart contract interactions

## Common Commands

### Smart Contract Development
```bash
# Install Clarinet (Clarity development tool)
clarinet new my-project
clarinet check
clarinet test
clarinet console
```

### Backend Development
```bash
# Install dependencies
npm install
# Development server
npm run dev
# Build
npm run build
# Database migrations
npx prisma migrate dev
npx prisma generate
```

### Frontend Development
```bash
# Development server
npm run dev
# Build for production
npm run build
# Start production server
npm start
```

### Testing
```bash
# Smart contract tests
clarinet test
# Frontend E2E tests
npm run test:e2e
# API integration tests
npm run test:api
```