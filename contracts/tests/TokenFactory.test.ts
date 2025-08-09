import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const issuer1 = accounts.get("wallet_1")!;
const issuer2 = accounts.get("wallet_2")!;
const unauthorized = accounts.get("wallet_3")!;

describe("TokenFactory Contract", () => {
  beforeEach(() => {
    // Reset simnet state before each test
    simnet.setEpoch("3.0");
  });

  describe("Contract Initialization", () => {
    it("should initialize with correct default values", () => {
      const status = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-contract-status",
        [],
        deployer
      );
      
      expect(status.result).toBeOk(
        Cl.tuple({
          paused: Cl.bool(false),
          "next-token-id": Cl.uint(1),
          "contract-owner": Cl.principal(deployer)
        })
      );
    });

    it("should return correct contract owner", () => {
      const owner = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-contract-owner",
        [],
        deployer
      );
      
      expect(owner.result).toBePrincipal(deployer);
    });
  });

  describe("Issuer Authorization", () => {
    it("should allow contract owner to authorize issuer", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify issuer is authorized
      const isAuthorized = simnet.callReadOnlyFn(
        "TokenFactory",
        "is-issuer-authorized",
        [Cl.principal(issuer1)],
        deployer
      );
      
      expect(isAuthorized.result).toBeBool(true);
    });

    it("should not allow non-owner to authorize issuer", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        unauthorized
      );
      
      expect(result.result).toBeErr(Cl.uint(100)); // ERR_UNAUTHORIZED
    });

    it("should allow contract owner to revoke issuer", () => {
      // First authorize
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      // Then revoke
      const result = simnet.callPublicFn(
        "TokenFactory",
        "revoke-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify issuer is no longer authorized
      const isAuthorized = simnet.callReadOnlyFn(
        "TokenFactory",
        "is-issuer-authorized",
        [Cl.principal(issuer1)],
        deployer
      );
      
      expect(isAuthorized.result).toBeBool(false);
    });

    it("should return correct issuer info", () => {
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      const issuerInfo = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-issuer-info",
        [Cl.principal(issuer1)],
        deployer
      );
      
      expect(issuerInfo.result).toBeSome(
        Cl.tuple({
          authorized: Cl.bool(true),
          "authorized-at": Cl.uint(simnet.blockHeight),
          "authorized-by": Cl.principal(deployer)
        })
      );
    });
  });

  describe("Token Creation", () => {
    beforeEach(() => {
      // Authorize issuer1 for token creation tests
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
    });

    it("should create RWA token with valid parameters", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Real Estate Token"),
          Cl.stringAscii("RET"),
          Cl.uint(1000000),
          Cl.stringAscii("real-estate"),
          Cl.some(Cl.stringAscii("https://metadata.example.com/ret"))
        ],
        issuer1
      );
      
      expect(result.result).toBeOk(Cl.uint(1));
      
      // Verify token was created correctly
      const tokenInfo = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-token-info",
        [Cl.uint(1)],
        deployer
      );
      
      expect(tokenInfo.result).toBeSome(
        Cl.tuple({
          name: Cl.stringAscii("Real Estate Token"),
          symbol: Cl.stringAscii("RET"),
          "total-supply": Cl.uint(1000000),
          "asset-type": Cl.stringAscii("real-estate"),
          issuer: Cl.principal(issuer1),
          "created-at": Cl.uint(simnet.blockHeight),
          "metadata-uri": Cl.some(Cl.stringAscii("https://metadata.example.com/ret")),
          "is-active": Cl.bool(true)
        })
      );
    });

    it("should not allow unauthorized issuer to create token", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Unauthorized Token"),
          Cl.stringAscii("UNT"),
          Cl.uint(1000),
          Cl.stringAscii("debt"),
          Cl.none()
        ],
        unauthorized
      );
      
      expect(result.result).toBeErr(Cl.uint(104)); // ERR_ISSUER_NOT_AUTHORIZED
    });

    it("should not allow duplicate token symbols", () => {
      // Create first token
      simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("First Token"),
          Cl.stringAscii("FT"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
      
      // Try to create second token with same symbol
      const result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Second Token"),
          Cl.stringAscii("FT"),
          Cl.uint(2000),
          Cl.stringAscii("debt"),
          Cl.none()
        ],
        issuer1
      );
      
      expect(result.result).toBeErr(Cl.uint(102)); // ERR_TOKEN_EXISTS
    });

    it("should validate token parameters", () => {
      // Test empty name
      let result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii(""),
          Cl.stringAscii("TEST"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
      expect(result.result).toBeErr(Cl.uint(101)); // ERR_INVALID_PARAMS
      
      // Test zero supply
      result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Test Token"),
          Cl.stringAscii("TEST"),
          Cl.uint(0),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
      expect(result.result).toBeErr(Cl.uint(101)); // ERR_INVALID_PARAMS
    });

    it("should increment token ID correctly", () => {
      // Create first token
      const result1 = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Token One"),
          Cl.stringAscii("T1"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
      expect(result1.result).toBeOk(Cl.uint(1));
      
      // Create second token
      const result2 = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Token Two"),
          Cl.stringAscii("T2"),
          Cl.uint(2000),
          Cl.stringAscii("debt"),
          Cl.none()
        ],
        issuer1
      );
      expect(result2.result).toBeOk(Cl.uint(2));
      
      // Check next token ID
      const nextId = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-next-token-id",
        [],
        deployer
      );
      expect(nextId.result).toBeUint(3);
    });
  });

  describe("Token Management", () => {
    beforeEach(() => {
      // Setup: authorize issuer and create a token
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Test Token"),
          Cl.stringAscii("TEST"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.some(Cl.stringAscii("https://example.com/metadata"))
        ],
        issuer1
      );
    });

    it("should allow issuer to update token metadata", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "update-token-metadata",
        [
          Cl.uint(1),
          Cl.some(Cl.stringAscii("https://updated.example.com/metadata"))
        ],
        issuer1
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify metadata was updated
      const tokenInfo = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-token-info",
        [Cl.uint(1)],
        deployer
      );
      
      const token = tokenInfo.result.expectSome();
      expect(token.expectTuple()["metadata-uri"]).toBeSome(
        Cl.stringAscii("https://updated.example.com/metadata")
      );
    });

    it("should not allow non-issuer to update token metadata", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "update-token-metadata",
        [
          Cl.uint(1),
          Cl.some(Cl.stringAscii("https://malicious.example.com/metadata"))
        ],
        unauthorized
      );
      
      expect(result.result).toBeErr(Cl.uint(100)); // ERR_UNAUTHORIZED
    });

    it("should allow issuer to deactivate token", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "deactivate-token",
        [Cl.uint(1)],
        issuer1
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify token is deactivated
      const tokenInfo = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-token-info",
        [Cl.uint(1)],
        deployer
      );
      
      const token = tokenInfo.result.expectSome();
      expect(token.expectTuple()["is-active"]).toBeBool(false);
    });

    it("should allow contract owner to deactivate token", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "deactivate-token",
        [Cl.uint(1)],
        deployer
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
    });
  });

  describe("Read-only Functions", () => {
    beforeEach(() => {
      // Setup test data
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Test Token"),
          Cl.stringAscii("TEST"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
    });

    it("should get token by symbol", () => {
      const result = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-token-by-symbol",
        [Cl.stringAscii("TEST")],
        deployer
      );
      
      expect(result.result).toBeSome(
        Cl.tuple({
          name: Cl.stringAscii("Test Token"),
          symbol: Cl.stringAscii("TEST"),
          "total-supply": Cl.uint(1000),
          "asset-type": Cl.stringAscii("equity"),
          issuer: Cl.principal(issuer1),
          "created-at": Cl.uint(simnet.blockHeight),
          "metadata-uri": Cl.none(),
          "is-active": Cl.bool(true)
        })
      );
    });

    it("should check if issuer has token", () => {
      const result = simnet.callReadOnlyFn(
        "TokenFactory",
        "has-issuer-token",
        [Cl.principal(issuer1), Cl.uint(1)],
        deployer
      );
      
      expect(result.result).toBeBool(true);
      
      // Check non-existent token
      const result2 = simnet.callReadOnlyFn(
        "TokenFactory",
        "has-issuer-token",
        [Cl.principal(issuer1), Cl.uint(999)],
        deployer
      );
      
      expect(result2.result).toBeBool(false);
    });
  });

  describe("Contract Pause Functionality", () => {
    it("should allow contract owner to pause contract", () => {
      const result = simnet.callPublicFn(
        "TokenFactory",
        "pause-contract",
        [],
        deployer
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify contract is paused
      const status = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-contract-status",
        [],
        deployer
      );
      
      const statusTuple = status.result.expectOk();
      expect(statusTuple.expectTuple().paused).toBeBool(true);
    });

    it("should prevent token creation when paused", () => {
      // Authorize issuer first
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      // Pause contract
      simnet.callPublicFn(
        "TokenFactory",
        "pause-contract",
        [],
        deployer
      );
      
      // Try to create token
      const result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Paused Token"),
          Cl.stringAscii("PAUSE"),
          Cl.uint(1000),
          Cl.stringAscii("equity"),
          Cl.none()
        ],
        issuer1
      );
      
      expect(result.result).toBeErr(Cl.uint(100)); // ERR_UNAUTHORIZED
    });

    it("should allow contract owner to unpause contract", () => {
      // Pause first
      simnet.callPublicFn(
        "TokenFactory",
        "pause-contract",
        [],
        deployer
      );
      
      // Then unpause
      const result = simnet.callPublicFn(
        "TokenFactory",
        "unpause-contract",
        [],
        deployer
      );
      
      expect(result.result).toBeOk(Cl.bool(true));
      
      // Verify contract is unpaused
      const status = simnet.callReadOnlyFn(
        "TokenFactory",
        "get-contract-status",
        [],
        deployer
      );
      
      const statusTuple = status.result.expectOk();
      expect(statusTuple.expectTuple().paused).toBeBool(false);
    });
  });

  describe("Event Logging", () => {
    it("should emit token creation event", () => {
      // Authorize issuer
      simnet.callPublicFn(
        "TokenFactory",
        "authorize-issuer",
        [Cl.principal(issuer1)],
        deployer
      );
      
      // Create token and capture events
      const result = simnet.callPublicFn(
        "TokenFactory",
        "create-rwa-token",
        [
          Cl.stringAscii("Event Token"),
          Cl.stringAscii("EVENT"),
          Cl.uint(5000),
          Cl.stringAscii("revenue"),
          Cl.none()
        ],
        issuer1
      );
      
      expect(result.result).toBeOk(Cl.uint(1));
      
      // Check that print event was emitted
      expect(result.events).toHaveLength(1);
      expect(result.events[0].event).toBe("print_event");
    });
  });
});