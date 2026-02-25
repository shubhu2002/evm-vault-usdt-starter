## EVM Vault & USDT Deployment

This repo contains a minimal EVM‑side setup for deploying a simple owner‑controlled vault and a USDT‑like ERC‑20 token:

- **`OwnerWithdrawVault`** – a simple owner-controlled vault that can hold ETH and arbitrary ERC‑20 tokens, with owner-only withdrawals.
- **`MockUSDT`** – a lightweight USDT‑like ERC‑20 used for testing and sandbox deployments.
- **TypeScript Hardhat scripts** to compile and deploy the token and vault, and to persist deployed addresses in `deployments/addresses.json`.

The project is built with **Hardhat**, **TypeScript**, and **Foundry** (optional) for Solidity tooling and testing.

---

## Prerequisites

- **Node.js** (LTS recommended)
- **pnpm** (matching the version in `package.json`, e.g. `pnpm@10.x`)
- **Git**

Install dependencies:

```bash
pnpm install
```

---

## Project Structure

- **`contracts/MockUSDT.sol`** – Simple USDT‑like token (6 decimals, 1B initial supply to a treasury).
- **`contracts/OwnerWithdrawVault.sol`** – Vault that:
  - Accepts ETH via `receive()` and `depositETH()`
  - Allows the owner to withdraw ETH and ERC‑20 tokens
- **`scripts/deployToken.ts`** – Deploys `MockUSDT` and mints test USDT to a configured test user.
- **`scripts/deployVault.ts`** – Deploys `OwnerWithdrawVault` with a configured owner address.
- **`scripts/deployAll.ts`** – Orchestrator that compiles and runs both deployment scripts.
- **`scripts/utils.ts`** – Utility helpers to read/write `deployments/addresses.json`.
- **`deployments/addresses.json`** – Stores deployed contract addresses (vault, USDT, owner).
- **`test/testETH.ts`, `test/testERC_20.ts`** – Hardhat scripts to exercise ETH / ERC‑20 flows.
- **`hardhat.config.ts`** – Hardhat configuration (network, compiler, etherscan).
- **`foundry.toml`** – Foundry configuration (optional alternative toolchain).

---

## Environment Configuration

Copy `.env.example` to `.env` and fill in the required values:

```bash
cp .env.example .env
```

**Required variables (Hardhat / deployment):**

- **`HTTP_RPC_URL`** – HTTP RPC endpoint for the `ethereum` network used in `hardhat.config.ts`.
- **`CHAIN_ID`** – Chain ID for the target network.
- **`TREASURY_OWNER_ADDRESS`** – EOA that will be set as the owner of `OwnerWithdrawVault`.
- **`TREASURY_OWNER_PK`** – Private key for the treasury owner (used by Hardhat to sign txs).
- **`TEST_USER_ADDRESS`** – Address that will receive test USDT.
- **`TEST_USER_PK`** – Optional: private key for the test user (if needed for tests).

> Make sure not to commit `.env` with real keys.

---

## Hardhat Usage

All commands assume you are in the project root (`ascend-bridge-evm`).

### Compile contracts

```bash
pnpm hardhat compile
```

### Run deployments

The relevant scripts are already wired in `package.json`:

- **Deploy USDT only**

```bash
pnpm run deploy:usdt
```

- **Deploy Vault only**

```bash
pnpm run deploy:vault
```

- **Full flow: compile + deploy token + deploy vault**

```bash
pnpm run deploy
```

On successful runs, **`deployments/addresses.json`** is updated with the latest addresses:

```json
{
  "vaultAddress": "0x...",
  "usdtToken": "0x...",
  "ownerAddress": "0x..."
}
```

---

## Testing

There are helper scripts to exercise ETH and ERC‑20 behavior using Hardhat:

- **ETH flow test**

```bash
pnpm run test:eth
```

- **USDT / ERC‑20 flow test**

```bash
pnpm run test:usdt
```

These commands run the corresponding TypeScript scripts in `test/` against the configured `ethereum` network.

> You can also integrate with Foundry (`forge`) if you prefer, using the settings in `foundry.toml`.

---

## Contracts Overview

- **`OwnerWithdrawVault`**
  - Owner is set in the constructor and cannot be zero.
  - Accepts ETH deposits via `receive()` and `depositETH()`.
  - Owner can withdraw ETH via `withdrawETH(address payable to, uint256 amount)`.
  - Owner can withdraw ERC‑20 via `withdrawERC20(address token, address to, uint256 amount)` using OpenZeppelin `SafeERC20`.

- **`MockUSDT`**
  - USDT‑like token with 6 decimals.
  - Mints a fixed initial supply (1B) to a given `treasury` address on deployment.
  - Supports standard `transfer`, `approve`, and `transferFrom`, plus a `mint` function for additional test minting.

---

## Network Notes

- The **`ethereum`** network in `hardhat.config.ts` is controlled via env vars:
  - `HTTP_RPC_URL` for the RPC endpoint.
  - `CHAIN_ID` for the chain ID.
  - `TREASURY_OWNER_PK` for the deployer account.
- `foundry.toml` includes a sample `ascend` RPC endpoint (`RPC_ENDPOINT`) and `chain_id = 8454` for Foundry users.

- On public testnets or forked networks, if your `TREASURY_OWNER_ADDRESS` does not yet have funds, use a faucet to send it enough native tokens (e.g. test ETH) so it can pay gas for deployments and transactions.

You can point both Hardhat and Foundry at:

- A local node
- A testnet
- A BuildBear / other forked network

as long as the RPC URL and chain ID match.

---

## Safety & Production Considerations

This repository is primarily intended for **testing, development, and PoC** environments:

- `MockUSDT` is not a production‑grade token.
- `OwnerWithdrawVault` centralizes control in a single owner account.

Before using in production:

- Add robust access control and operational procedures.
- Review and extend tests.
- Perform an independent security review / audit.

---

## Author

- **Developed by**: Shubhanshu Saxena  
- **GitHub**: [`shubhu2002`](https://github.com/shubhu2002)

