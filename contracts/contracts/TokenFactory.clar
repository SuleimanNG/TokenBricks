;; TokenFactory Smart Contract
;; Core contract for creating and managing Real-World Asset (RWA) tokens on TokenBricks platform

;; Constants
(define-constant CONTRACT_OWNER tx-sender)
(define-constant ERR_UNAUTHORIZED (err u100))
(define-constant ERR_INVALID_PARAMS (err u101))
(define-constant ERR_TOKEN_EXISTS (err u102))
(define-constant ERR_TOKEN_NOT_FOUND (err u103))
(define-constant ERR_ISSUER_NOT_AUTHORIZED (err u104))

;; Data Variables
(define-data-var next-token-id uint u1)
(define-data-var contract-paused bool false)

;; Data Maps
(define-map tokens
  { token-id: uint }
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
)

(define-map authorized-issuers
  { issuer: principal }
  {
    authorized: bool,
    authorized-at: uint,
    authorized-by: principal
  }
)

(define-map issuer-tokens
  { issuer: principal, token-id: uint }
  { exists: bool }
)

(define-map token-symbols
  { symbol: (string-ascii 10) }
  { token-id: uint }
)

;; Private Functions
(define-private (is-contract-owner (caller principal))
  (is-eq caller CONTRACT_OWNER)
)

(define-private (is-authorized-issuer (issuer principal))
  (match (map-get? authorized-issuers { issuer: issuer })
    auth-info (get authorized auth-info)
    false
  )
)

(define-private (is-valid-token-params (name (string-ascii 50)) (symbol (string-ascii 10)) (total-supply uint) (asset-type (string-ascii 20)))
  (and
    (> (len name) u0)
    (> (len symbol) u0)
    (> total-supply u0)
    (> (len asset-type) u0)
    (<= (len name) u50)
    (<= (len symbol) u10)
    (<= (len asset-type) u20)
  )
)

;; Public Functions

;; Authorize an issuer to create tokens
(define-public (authorize-issuer (issuer principal))
  (begin
    (asserts! (is-contract-owner tx-sender) ERR_UNAUTHORIZED)
    (asserts! (not (var-get contract-paused)) ERR_UNAUTHORIZED)
    (ok (map-set authorized-issuers
      { issuer: issuer }
      {
        authorized: true,
        authorized-at: block-height,
        authorized-by: tx-sender
      }
    ))
  )
)

;; Revoke issuer authorization
(define-public (revoke-issuer (issuer principal))
  (begin
    (asserts! (is-contract-owner tx-sender) ERR_UNAUTHORIZED)
    (ok (map-set authorized-issuers
      { issuer: issuer }
      {
        authorized: false,
        authorized-at: block-height,
        authorized-by: tx-sender
      }
    ))
  )
)

;; Create a new RWA token
(define-public (create-rwa-token 
  (name (string-ascii 50))
  (symbol (string-ascii 10))
  (total-supply uint)
  (asset-type (string-ascii 20))
  (metadata-uri (optional (string-ascii 200)))
)
  (let
    (
      (token-id (var-get next-token-id))
      (issuer tx-sender)
    )
    (begin
      ;; Validation checks
      (asserts! (not (var-get contract-paused)) ERR_UNAUTHORIZED)
      (asserts! (is-authorized-issuer issuer) ERR_ISSUER_NOT_AUTHORIZED)
      (asserts! (is-valid-token-params name symbol total-supply asset-type) ERR_INVALID_PARAMS)
      (asserts! (is-none (map-get? token-symbols { symbol: symbol })) ERR_TOKEN_EXISTS)
      
      ;; Create token record
      (map-set tokens
        { token-id: token-id }
        {
          name: name,
          symbol: symbol,
          total-supply: total-supply,
          asset-type: asset-type,
          issuer: issuer,
          created-at: block-height,
          metadata-uri: metadata-uri,
          is-active: true
        }
      )
      
      ;; Update mappings
      (map-set issuer-tokens
        { issuer: issuer, token-id: token-id }
        { exists: true }
      )
      
      (map-set token-symbols
        { symbol: symbol }
        { token-id: token-id }
      )
      
      ;; Increment token ID counter
      (var-set next-token-id (+ token-id u1))
      
      ;; Emit event and return token ID
      (print {
        event: "token-created",
        token-id: token-id,
        name: name,
        symbol: symbol,
        total-supply: total-supply,
        asset-type: asset-type,
        issuer: issuer,
        created-at: block-height
      })
      
      (ok token-id)
    )
  )
)

;; Update token metadata (only by issuer)
(define-public (update-token-metadata 
  (token-id uint)
  (metadata-uri (optional (string-ascii 200)))
)
  (match (map-get? tokens { token-id: token-id })
    token-info
    (begin
      (asserts! (is-eq tx-sender (get issuer token-info)) ERR_UNAUTHORIZED)
      (asserts! (get is-active token-info) ERR_TOKEN_NOT_FOUND)
      (ok (map-set tokens
        { token-id: token-id }
        (merge token-info { metadata-uri: metadata-uri })
      ))
    )
    ERR_TOKEN_NOT_FOUND
  )
)

;; Deactivate token (only by issuer or contract owner)
(define-public (deactivate-token (token-id uint))
  (match (map-get? tokens { token-id: token-id })
    token-info
    (begin
      (asserts! 
        (or 
          (is-eq tx-sender (get issuer token-info))
          (is-contract-owner tx-sender)
        ) 
        ERR_UNAUTHORIZED
      )
      (ok (map-set tokens
        { token-id: token-id }
        (merge token-info { is-active: false })
      ))
    )
    ERR_TOKEN_NOT_FOUND
  )
)

;; Emergency pause contract (only contract owner)
(define-public (pause-contract)
  (begin
    (asserts! (is-contract-owner tx-sender) ERR_UNAUTHORIZED)
    (ok (var-set contract-paused true))
  )
)

;; Unpause contract (only contract owner)
(define-public (unpause-contract)
  (begin
    (asserts! (is-contract-owner tx-sender) ERR_UNAUTHORIZED)
    (ok (var-set contract-paused false))
  )
)

;; Read-only Functions

;; Get token information
(define-read-only (get-token-info (token-id uint))
  (map-get? tokens { token-id: token-id })
)

;; Get token by symbol
(define-read-only (get-token-by-symbol (symbol (string-ascii 10)))
  (match (map-get? token-symbols { symbol: symbol })
    symbol-info (get-token-info (get token-id symbol-info))
    none
  )
)

;; Check if issuer is authorized
(define-read-only (is-issuer-authorized (issuer principal))
  (is-authorized-issuer issuer)
)

;; Get issuer authorization info
(define-read-only (get-issuer-info (issuer principal))
  (map-get? authorized-issuers { issuer: issuer })
)

;; Check if token exists for issuer
(define-read-only (has-issuer-token (issuer principal) (token-id uint))
  (is-some (map-get? issuer-tokens { issuer: issuer, token-id: token-id }))
)

;; Get next token ID
(define-read-only (get-next-token-id)
  (var-get next-token-id)
)

;; Get contract status
(define-read-only (get-contract-status)
  {
    paused: (var-get contract-paused),
    next-token-id: (var-get next-token-id),
    contract-owner: CONTRACT_OWNER
  }
)

;; Get contract owner
(define-read-only (get-contract-owner)
  CONTRACT_OWNER
)