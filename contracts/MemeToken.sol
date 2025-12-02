// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
interface IUniswapV2Router02 {
    // 添加流动性并提供 ETH
    function addLiquidityETH(
        address token,
        uint amountTokenDesired,
        uint amountTokenMin,
        uint amountETHMin,
        address to,
        uint deadline
    ) external payable returns (uint amountToken, uint amountETH, uint liquidity);
    
    // 从 Uniswap V2 移除流动性
    function removeLiquidityETH(
        address token,
        uint liquidity,
        uint amountTokenMin,
        uint amountETHMin,
        address to,
        uint deadline
    ) external returns (uint amountToken, uint amountETH);
}
contract MemeToken is ERC20, Ownable {
    uint256 public buyTax = 5; // 买入税5%
    uint256 public sellTax = 5; // 卖出税5%
    uint256 public maxTxAmount; // 最大交易金额

    address public taxWallet; //税收接收地址
    address public liquidityPool; //流动性池(Uniswap)

    mapping(address => bool) public isExcludedFromFee; // 从手续费中排除的地址(白名单)
    mapping(address => uint256) public lastTxTime; // 上次交易时间

    uint256 public cooldownTime = 30 seconds; // 冷却时间30秒

    IUniswapV2Router02 public uniswapRouter;

    // 构造函数 初始化合约 
    // _router: Uniswap V2 路由地址
    constructor(address _router) ERC20("MemeToken", "MEME") Ownable(msg.sender) {
        // 先设置白名单，确保 mint 不会被 maxTxAmount 限制
        isExcludedFromFee[address(this)] = true; // 合约地址
        isExcludedFromFee[msg.sender] = true; // 部署者地址
        taxWallet = msg.sender;

        uint256 totalSupply = 1_000_000_000 * 10 ** 18; // 10亿代币
        maxTxAmount = totalSupply / 100; // 1% 最大交易额

        _mint(msg.sender, totalSupply);// 铸造10亿代币给部署者

        uniswapRouter = IUniswapV2Router02(_router); // Uniswap V2 路由合约地址
    }

    // 重写 _update 函数 处理交易手续费
    function _update(address from , address to ,uint256 amount ) internal override{
        // 检查交易金额是否超过最大交易金额
        // 排除 owner 和合约自身，避免加池受限
        if (!isExcludedFromFee[from] && !isExcludedFromFee[to]) {
            require(amount <= maxTxAmount, "Exceed max tx amount");
        }

        // 冷却时间检查
        // 仅当发送方不是池子（即防止买入时锁死池子）且不在白名单时检查
        if (!isExcludedFromFee[from] && from != liquidityPool) {
            // 检查是否超过冷却时间
            require(block.timestamp >= lastTxTime[from] + cooldownTime, "Cooldown time not expired");
            lastTxTime[from] = block.timestamp; // 更新上次交易时间
        }

        // 计算税
        uint256 taxAmount = 0;
        if (!isExcludedFromFee[from] && !isExcludedFromFee[to]) {
            //判断是买入还是卖出
            if (to == liquidityPool) {
                //卖出到池子
                taxAmount = (amount * sellTax) / 100;
            } else if (from == liquidityPool) {
                //买入从池子
                taxAmount = (amount * buyTax) / 100;
            }
            // 普通转账不扣税 (或者你可以添加 transferTax)
        }
        //执行转账
        if (taxAmount > 0) {
            super._update(from, taxWallet, taxAmount); // 转账税到税收接收地址
            super._update(from, to, amount - taxAmount); // 转账到接收者地址
        } else {
            // 直接转账到接收者地址
            super._update(from, to, amount);
        }
    }

    // 设置流动性池地址
    function setLiquidityPool(address _liquidityPool) external onlyOwner {
        liquidityPool = _liquidityPool;// 设置流动性池地址
    }

    // 设置手续费率
    function setTaxes(uint256 _buyTax, uint256 _sellTax) external onlyOwner {
        // 检查税是否超过10%
        require(_buyTax <= 10 && _sellTax <= 10, "Tax exceeds 10%");
        buyTax = _buyTax; // 设置买入税
        sellTax = _sellTax; // 设置卖出税
    }

    // 设置最大交易金额
    function setMaxTxAmount(uint256 _maxTxAmount) external onlyOwner {
        maxTxAmount = _maxTxAmount; // 设置最大交易金额
    }

    // 从手续费中排除地址
    function excludeFromFee(address _account, bool _excluded) external onlyOwner {
        isExcludedFromFee[_account] = _excluded; // 设置地址是否从手续费中排除
    }

    // 添加流动性到 Uniswap V2 池
    // tokenAmount: 添加到池子的代币数量
    // msg.value: 同时添加的 ETH 数量
    function addLiquidity(uint256 tokenAmount) external payable onlyOwner{
        // 先把代币从 owner 转到合约
        _transfer(msg.sender, address(this), tokenAmount);
        // 授权 Uniswap V2 合约使用代币
        _approve(address(this), address(uniswapRouter), tokenAmount);
        // 添加流动性到 Uniswap V2 池
        uniswapRouter.addLiquidityETH{value: msg.value}(
            address(this),
            tokenAmount,
            0,
            0,
            owner(),
            block.timestamp +300
        );
    }
}
