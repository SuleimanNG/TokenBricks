# TokenBricks Project Structure

## Root Level Organization
```
/
├── contracts/           # Clarity smart contracts
├── backend/            # NestJS API server
├── frontend/           # Next.js web application
├── docs/              # Documentation
├── tests/             # Integration tests
└── scripts/           # Deployment and utility scripts
```

## Smart Contracts (`/contracts/`)
```
contracts/
├── TokenFactory.clar      # Create RWA tokens with custom parameters
├── Compliance.clar        # Transfer validation, whitelisting, jurisdiction checks
├── Distribution.clar      # Automate periodic revenue distributions
├── Governance.clar        # Voting logic, proposal submission, execution
├── CapTable.clar         # Track and update ownership
└── tests/                # Clarinet test files
```

## Backend Structure (`/backend/`)
```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/         # Authentication & authorization
│   │   ├── assets/       # Asset tokenization module
│   │   ├── investors/    # Investor management
│   │   ├── issuers/      # Issuer portal functionality
│   │   ├── compliance/   # Compliance engine
│   │   ├── automation/   # Smart contract automation
│   │   └── integration/  # API & webhook handlers
│   ├── common/           # Shared utilities, guards, decorators
│   ├── database/         # Prisma schema and migrations
│   └── config/           # Configuration files
├── prisma/               # Database schema and migrations
└── test/                 # Unit and integration tests
```

## Frontend Structure (`/frontend/`)
```
frontend/
├── src/
│   ├── app/              # Next.js app router pages
│   ├── components/       # Reusable UI components
│   │   ├── ui/           # Base UI components (Radix UI)
│   │   ├── forms/        # Form components
│   │   └── charts/       # Data visualization components
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utilities and configurations
│   ├── stores/           # Zustand state management
│   └── types/            # TypeScript type definitions
├── public/               # Static assets
└── styles/               # Global styles and Tailwind config
```

## Key Conventions
- Use TypeScript throughout the project
- Follow NestJS module-based architecture for backend
- Implement proper error handling and logging
- Maintain separation between business logic and presentation
- Use Prisma for database operations
- Follow Clarity best practices for smart contracts
- Implement comprehensive testing at all levels