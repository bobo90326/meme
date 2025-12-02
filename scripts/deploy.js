async function main() {
    const Token = await ethers.getContractFactory("MemeToken");
    console.log("Deploying MemeToken...");

    // Uniswap V2 Router (Ethereum Mainnet / Goerli)
    // 如果是 BSC Mainnet 使用 0x10ED43C718714eb63d5aA57B78B54704E256024E
    const routerAddress = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D"; 

    const token = await Token.deploy(routerAddress);
    await token.waitForDeployment();
    console.log("MemeToken deployed to:", await token.getAddress());
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error.message);
        process.exit(1);
    });