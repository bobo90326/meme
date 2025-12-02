const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MemeToken", function () {
  let MemeToken;
  let token;
  let owner;
  let addr1;
  let addr2;
  let addrs;
  // 模拟的 Router 地址
  let mockRouterAddress = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

  beforeEach(async function () {
    // 获取测试账户
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();
    console.log(`    Owner: ${owner.address}`);
    console.log(`    Addr1: ${addr1.address}`);
    console.log(`    Addr2: ${addr2.address}`); 
    console.log(`    Addrs: ${addrs[0].address}`);

    // 获取合约工厂
    MemeToken = await ethers.getContractFactory("MemeToken");
    console.log(`    MemeToken Contract Factory: ${MemeToken}`);

    // 部署合约，传入 mock router 地址
    console.log("\n    Deploying MemeToken...");
    token = await MemeToken.deploy(mockRouterAddress);
    console.log(`    MemeToken Contract: ${token}`);
    await token.waitForDeployment();// 等待合约部署完成
    console.log(`    MemeToken deployed to: ${await token.getAddress()}`);// 打印合约地址
  });

  // 测试合约初始供应量是否为 10亿
  it("Should have correct initial supply", async function () {
    const totalSupply = await token.totalSupply();
    console.log(`    Initial Supply: ${ethers.formatUnits(totalSupply, 18)} MEME`);
    // 10亿 * 10^18
    // 使用 BigInt 进行比较
    const expectedSupply = ethers.parseUnits("1000000000", 18);
    expect(totalSupply).to.equal(expectedSupply);
    // 检查合约地址是否与部署地址匹配
    //是否符合最大交易限制
    const maxTxAmount = await token.maxTxAmount();
    console.log(`    Max Tx Amount: ${ethers.formatUnits(maxTxAmount, 18)} MEME`);
  });

  // 测试转账时是否符合最大交易限制
  it("Should enforce max transaction limit", async function () {
    const maxTxAmount = await token.maxTxAmount();
    console.log(`    Max Tx Amount: ${ethers.formatUnits(maxTxAmount, 18)} MEME`);
    
    // 1. Owner 转给 addr1 一笔资金 (Owner 是白名单，不受限制)
    // 转账 2% 的总供应量给 addr1 (超过 1% 的限制，但因为是 owner 所以可以通过)
    const amountToSend = ethers.parseUnits("20000000", 18); 
    console.log(`    Owner transferring ${ethers.formatUnits(amountToSend, 18)} MEME to addr1 (Whitelisted)`);
    await token.transfer(addr1.address, amountToSend);

    // 2. addr1 尝试转账超过 maxTxAmount 给 addr2 (应该失败)
    // addr1 不是白名单
    const amountToFail = maxTxAmount + 1n;
    console.log(`    Addr1 trying to transfer ${ethers.formatUnits(amountToFail, 18)} MEME to addr2 (Should fail)`);
    await expect(
        token.connect(addr1).transfer(addr2.address, amountToFail)
    ).to.be.revertedWith("Exceed max tx amount");
  });

  // 测试卖出时是否应用了正确的卖出税
  it("Should apply sell tax", async function () {
      // 模拟 addr2 为流动性池
      console.log(`    Setting liquidity pool to: ${addr2.address}`);
      await token.setLiquidityPool(addr2.address);

      // Owner 转给 addr1 1000 代币
      console.log(`    Owner transferring 1000 MEME to addr1`);
      await token.transfer(addr1.address, ethers.parseUnits("1000", 18));

      // addr1 卖给池子 (addr2) 100 代币
      const sellAmount = ethers.parseUnits("100", 18);
      // 卖出税 5%
      const taxAmount = (sellAmount * 5n) / 100n;
      const receiveAmount = sellAmount - taxAmount;
      
      console.log(`    Addr1 selling ${ethers.formatUnits(sellAmount, 18)} MEME to Pool`);
      console.log(`    Expected Tax (5%): ${ethers.formatUnits(taxAmount, 18)} MEME`);
      console.log(`    Expected Receive: ${ethers.formatUnits(receiveAmount, 18)} MEME`);

      // 检查余额变化
      // 注意：addr1 需要先 approve 吗？不需要，因为直接调用 transfer
      await token.connect(addr1).transfer(addr2.address, sellAmount);

      // 验证池子收到的金额 (扣除税后)
      const poolBalance = await token.balanceOf(addr2.address);
      console.log(`    Pool Balance: ${ethers.formatUnits(poolBalance, 18)} MEME`);
      expect(poolBalance).to.equal(receiveAmount);
      
      // 验证 TaxWallet (owner) 收到了税
      // Owner 初始余额 - 转出的1000 + 收到的税
      // 实际上我们只要看 owner 余额是否增加了 taxAmount (相对于转账后)
      // 但因为 owner 余额一直在变，比较麻烦。
      // 我们可以直接检查 TaxWallet (owner) 的余额增长是不太容易的，除非我们记录状态。
      // 这里简单检查 owner 余额是否正确即可
      // Owner 初始: 1,000,000,000
      // Owner 转出: 1,000
      // Owner 收到税: 5
      // 预期: 1,000,000,000 - 1000 + 5
      const initialSupply = ethers.parseUnits("1000000000", 18);
      const sentToAddr1 = ethers.parseUnits("1000", 18);
      const expectedOwnerBalance = initialSupply - sentToAddr1 + taxAmount;
      
      const actualOwnerBalance = await token.balanceOf(owner.address);
      console.log(`    Owner Balance (Tax Wallet): ${ethers.formatUnits(actualOwnerBalance, 18)} MEME`);
      expect(actualOwnerBalance).to.equal(expectedOwnerBalance);
  });
});
