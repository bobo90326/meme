# MemeToken Project

This project implements a SHIB-style Meme token on Ethereum/EVM compatible chains using Solidity and Hardhat. It includes advanced features like automatic liquidity generation, transaction taxes, and anti-whale mechanisms.

## Features

*   **Tokenomics**:
    *   **Total Supply**: 1,000,000,000 MEME
    *   **Buy Tax**: 5% (Configurable, max 10%)
    *   **Sell Tax**: 5% (Configurable, max 10%)
    *   **Tax Distribution**: Taxes are collected and can be used for marketing or auto-liquidity.
*   **Liquidity Management**:
    *   Integrated with Uniswap V2 Router.
    *   **Auto Liquidity**: Functionality to add liquidity directly from the contract.
*   **Anti-Whale & Protection**:
    *   **Max Transaction Limit**: Restricts the maximum amount per transaction (default 1% of total supply).
    *   **Cooldown Timer**: Prevents bots from spamming transactions (default 30 seconds).
    *   **Max Wallet**: (Can be extended)
*   **Security**:
    *   Based on OpenZeppelin's `ERC20` and `Ownable` standards.
    *   Whitelist mechanism (`isExcludedFromFee`) for owner and contract addresses.

## Tech Stack

*   **Solidity**: ^0.8.0
*   **Hardhat**: Development environment.
*   **Ethers.js**: Blockchain interaction.
*   **Chai**: Testing framework.
*   **OpenZeppelin Contracts**: Standard secure contract implementations.

## Getting Started

### Prerequisites

*   Node.js (v14+ recommended)
*   npm or yarn

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/bobo90326/meme.git
    cd meme
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

### Compilation

Compile the smart contracts:

```bash
npx hardhat compile
```

### Testing

Run the automated test suite to verify contract logic:

```bash
npx hardhat test
```

The tests cover:
*   Initial supply verification.
*   Transaction limits (Anti-Whale).
*   Sell tax application.

### Deployment

1.  **Configure Network**:
    Update `hardhat.config.js` with your target network settings (Infura/Alchemy URL and Private Key).

2.  **Deploy**:
    Run the deployment script. Note that you might need to update the `routerAddress` in `scripts/deploy.js` depending on the network (Ethereum Mainnet vs BSC vs Testnets).

    ```bash
    npx hardhat run scripts/deploy.js --network <network-name>
    ```

    *   **Local Test**: `npx hardhat run scripts/deploy.js` (Deploys to local Hardhat network).

## Contract Details

### Key Functions

*   `constructor(address _router)`: Initializes the token with total supply and Uniswap Router.
*   `addLiquidity(uint256 tokenAmount)`: Adds liquidity to Uniswap V2 pool.
*   `setTaxes(uint256 _buyTax, uint256 _sellTax)`: Adjusts tax rates (Owner only).
*   `setLiquidityPool(address _liquidityPool)`: Sets the address of the liquidity pool pair.
*   `excludeFromFee(address _account, bool _excluded)`: Manages whitelist addresses.

### Router Addresses (Reference)

*   **Ethereum Mainnet (Uniswap V2)**: `0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D`
*   **BSC Mainnet (PancakeSwap V2)**: `0x10ED43C718714eb63d5aA57B78B54704E256024E`

## License

This project is licensed under the MIT License.
