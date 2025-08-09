# TokenFactory Smart Contract Documentation

## Overview

The TokenFactory smart contract is the core component of the TokenBricks platform, enabling the creation and management of Real-World Asset (RWA) tokens on the Stacks blockchain. This contract provides a secure, auditable foundation for tokenizing various types of real-world assets.

## Features

### Core Functionality
- **Token Creation**: Create RWA tokens with custom parameters
- **Issuer Authorization**: Role-based access control for token creation
- **Token Management**: Update metadata and deactivate tokens
- **Contract Administration**: Pause/unpause functionality for emergency situations

### Security Features
- Input validation for all parameters
- Authorization checks before state changes
- Event logging for transparency and audit trails
- Emergency pause functionality
- Protection against duplicate token symbols

## Smart Contract API

### Public Functions

#### `authorize-issuer (issuer principal)`
Authorizes a principal to create RWA tokens.
- **Access**: Contract owner only
- **Parameters**: `issuer` - Principal to authorize
- **Returns**: `(ok true)` on success
- **Errors**: `ERR_UNAUTHORIZED` if caller is not contract owner

#### `revoke-issuer (issuer principal)`
Revokes issuer authorization.
- **Access**: Contract owner only
- **Parameters**: `issuer` - Principal to revoke
- **Returns**: `(ok true)` on success

#### `create-rwa-token (name symbol total-supply asset-type metadata-uri)`
Creates a new RWA token.
- **Access**: Authorized issuers only
- **Parameters**:
  - `name` - Token name (max 50 characters)
  - `symbol` - Token symbol (max 10 characters, unique)
  - `total-supply` - Total token supply (must be > 0)
  - `asset-type` - Type of asset (max 20 characters)
  - `metadata-uri` - Optional metadata URI (max 200 characters)
- **Returns**: `(ok token-id)` with the new token ID
- **Errors**: 
  - `ERR_ISSUER_NOT_AUTHORIZED` if caller is not authorized
  - `ERR_INVALID_PARAMS` if parameters are invalid
  - `ERR_TOKEN_EXISTS` if symbol already exists

#### `update-token-metadata (token-id metadata-uri)`
Updates token metadata URI.
- **Access**: Token issuer only
- **Parameters**:
  - `token-id` - ID of token to update
  - `metadata-uri` - New metadata URI
- **Returns**: `(ok true)` on success

#### `deactivate-token (token-id)`
Deactivates a token.
- **Access**: Token issuer or contract owner
- **Parameters**: `token-id` - ID of token to deactivate
- **Returns**: `(ok true)` on success

### Read-Only Functions

#### `get-token-info (token-id)`
Retrieves complete token information.
- **Parameters**: `token-id` - Token ID to query
- **Returns**: Token info tuple or `none`

#### `get-token-by-symbol (symbol)`
Finds token by symbol.
- **Parameters**: `symbol` - Token symbol to search
- **Returns**: Token info tuple or `none`

#### `is-issuer-authorized (issuer)`
Checks if a principal is authorized to create tokens.
- **Parameters**: `issuer` - Principal to check
- **Returns**: `true` if authorized, `false` otherwise

#### `get-contract-status ()`
Returns contract status information.
- **Returns**: Tuple with contract state information

## Data Structures

### Token Information
```clarity
{
  name: (string-ascii 50),
  symbol: (string-ascii 10),
  total-supply: uint,
  asset-type: (string-ascii 20),
  issuer: principal,
  created-at: uint,
  metadata-uri: (optional (string-ascii 200)),
  is-active: bool
}
```

### Issuer Authorization
```clarity
{
  authorized: bool,
  authorized-at: uint,
  authorized-by: principal
}
```

## Asset Types

The contract supports various asset types:
- `real-estate` - Real estate properties
- `equity` - Equity shares and ownership stakes
- `debt` - Debt instruments and bonds
- `revenue` - Revenue streams and cash flows
- `commodity` - Physical commodities
- `other` - Other asset types

## Events

The contract emits events for important actions:

### Token Creation Event
```clarity
{
  event: "token-created",
  token-id: uint,
  name: (string-ascii 50),
  symbol: (string-ascii 10),
  total-supply: uint,
  asset-type: (string-ascii 20),
  issuer: principal,
  created-at: uint
}
```

## Error Codes

- `ERR_UNAUTHORIZED (100)` - Caller lacks required permissions
- `ERR_INVALID_PARAMS (101)` - Invalid function parameters
- `ERR_TOKEN_EXISTS (102)` - Token symbol already exists
- `ERR_TOKEN_NOT_FOUND (103)` - Token does not exist
- `ERR_ISSUER_NOT_AUTHORIZED (104)` - Issuer not authorized

## Usage Examples

### Authorizing an Issuer
```clarity
(contract-call? .TokenFactory authorize-issuer 'SP2J6ZY48GV1EZ5V2V5RB9MP66SW86PYKKNRV9EJ7)
```

### Creating a Token
```clarity
(contract-call? .TokenFactory create-rwa-token 
  "Manhattan Real Estate" 
  "MRET" 
  u1000000 
  "real-estate" 
  (some "https://example.com/metadata.json"))
```

### Querying Token Information
```clarity
(contract-call? .TokenFactory get-token-info u1)
```

## Security Considerations

1. **Access Control**: Only authorized issuers can create tokens
2. **Input Validation**: All parameters are validated before processing
3. **Unique Symbols**: Token symbols must be unique across the platform
4. **Emergency Controls**: Contract can be paused in emergency situations
5. **Audit Trail**: All actions are logged via events

## Integration with Frontend

The TokenFactory contract integrates with the Next.js frontend through:
- Stacks.js for blockchain interactions
- Wallet connection for user authentication
- Real-time transaction status updates
- Form validation matching contract requirements

## Testing

The contract includes comprehensive tests covering:
- Authorization workflows
- Token creation scenarios
- Error conditions
- Edge cases
- Security validations

Run tests with:
```bash
cd contracts
npm test
```

## Deployment

The contract is deployed using Clarinet:
```bash
clarinet deploy --testnet
```

## Future Enhancements

Planned improvements include:
- Integration with compliance contracts
- Automated distribution mechanisms
- Governance token features
- Cross-chain compatibility
- Enhanced metadata standards