# MemeToken 项目

这是一个基于 Solidity 和 Hardhat 开发的 SHIB 风格 Meme 代币项目，适用于以太坊及兼容 EVM 的区块链（如 BSC, Base 等）。项目集成了代币税收、防巨鲸交易限制、以及 Uniswap V2 流动性池管理功能。

## 核心功能

### 🪙 代币经济学 (Tokenomics)
*   **初始总量**: 1,000,000,000 (10亿) MEME
*   **交易税费**:
    *   **买入税**: 5% (可调整，最大 10%)
    *   **卖出税**: 5% (可调整，最大 10%)
    *   **税收分配**: 自动发送至营销/税收钱包 (`taxWallet`)。

### 🛡️ 安全与防操纵机制
*   **防巨鲸 (Anti-Whale)**: 限制单笔最大交易金额（默认为总量的 1%），防止大户一次性抛售造成价格剧烈波动。
*   **防机器人 (Cooldown)**: 交易冷却时间限制（默认 30秒），防止机器人进行高频套利交易。
*   **白名单机制**: 合约拥有者、合约本身及特定地址可被豁免税收和交易限制，便于管理和做市。

### 💧 流动性管理
*   **Uniswap V2 集成**: 内置与 Uniswap V2 Router 的交互逻辑。
*   **便捷加池**: 提供 `addLiquidity` 函数，支持合约拥有者方便地添加流动性 (ETH + 代币)。

## 技术栈

*   **开发语言**: Solidity ^0.8.20
*   **开发框架**: Hardhat
*   **测试框架**: Ethers.js & Chai
*   **合约标准**: OpenZeppelin (ERC20, Ownable)

## 快速开始

### 1. 环境准备
确保你安装了 [Node.js](https://nodejs.org/) (推荐 v16+)。

### 2. 安装依赖

```bash
git clone https://github.com/bobo90326/meme.git
cd meme
npm install
```

### 3. 编译合约

```bash
npx hardhat compile
```

### 4. 运行测试

项目包含完整的自动化测试用例，覆盖了代币发行、交易限制、税收计算等核心逻辑。

```bash
npx hardhat test
```

**测试覆盖点**:
*   初始供应量验证
*   最大交易额限制 (Max Tx Amount)
*   卖出税收扣除 (Sell Tax)

### 5. 部署合约

修改 `hardhat.config.js` 配置你的目标网络（如 Sepolia, Goerli, BSC Testnet），然后运行部署脚本：

```bash
# 部署到本地 Hardhat 网络
npx hardhat run scripts/deploy.js

# 部署到指定网络 (需在 hardhat.config.js 中配置)
npx hardhat run scripts/deploy.js --network <network-name>
```

⚠️ **重要提示**: 在部署前，请务必检查 `scripts/deploy.js` 中的 `routerAddress`。不同链的 Uniswap/PancakeSwap 路由地址不同：
*   **Ethereum Mainnet**: `0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D`
*   **BSC Mainnet**: `0x10ED43C718714eb63d5aA57B78B54704E256024E`
*   **Base**: 请查询对应的 Swap 路由地址。

## 合约管理接口

合约部署后，拥有者 (Owner) 可调用以下函数进行管理：

*   `setTaxes(uint256 _buyTax, uint256 _sellTax)`: 修改买卖税率。
*   `setMaxTxAmount(uint256 _maxTxAmount)`: 修改最大交易限额。
*   `excludeFromFee(address _account, bool _excluded)`: 设置免税白名单。
*   `setLiquidityPool(address _liquidityPool)`: 设置流动性池地址（用于识别买卖行为）。
*   `addLiquidity(uint256 tokenAmount)`: 向去中心化交易所添加流动性。

## 许可证

本项目采用 MIT 许可证。
