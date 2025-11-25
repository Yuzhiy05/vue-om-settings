const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = {
    //你想使用的浏览器路径
    win32: '...\\AppData\\Local\\Thorium\\Application\\thorium.exe',
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    linux: '/usr/bin/google-chrome'
}[process.platform];
// 需要获取token的网址替换为实际网址
const TARGET_URL = 'http://10.73.65.6:10000/#/home';
//const ENV_PATH = path.resolve(__dirname, '../.env.development');

console.log('当前平台:', process.platform);
console.log('浏览器路径:', CHROME_PATH);
console.log('环境文件路径:', __dirname);
//需要写入的模块名称
//写入到模块名/.env.development中
const model_names = ['xr-pssmlg', 'xr-mmsmlg', 'xr-ymsmlg', 'xr-smsmlg'];

// 登录账号密码
const usr_name = 'your_username';
const pwd = 'your_password';

const modelEnvPaths = model_names.map(name => {
    return path.resolve(__dirname, '../Client', name, '.env.development');
});
// 添加一个默认的 .env.development 路径（上一级目录）
const defaultEnvPath = path.resolve(__dirname, '..', '.env.development');

// 合并两者
const modelpath = [...modelEnvPaths, defaultEnvPath];
(async () => {

    const browser = await puppeteer.launch({
        headless: true,
        executablePath: CHROME_PATH, // 关键修复：指定浏览器路径
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--window-size=1200,800',
            '--disable-infobars',
            '--disable-web-security'
        ]
    });
    try {
        const page = await browser.newPage();
        await page.goto(TARGET_URL, { waitUntil: 'networkidle2' });

        // 等待页面加载并登录（如有必要，可自动输入账号密码）
        await page.waitForSelector('input.xl-input__inner[type="text"][placeholder^="用户名"]');
        await page.type('input.xl-input__inner[type="text"][placeholder^="用户名"]', usr_name);

        // 等待密码输入框出现（你需要用类似方法找到密码框的选择器，通常 placeholder 里会有“密码”字样）
        await page.waitForSelector('input.xl-input__inner[type="password"][placeholder^="密码"]');
        await page.type('input.xl-input__inner[type="password"][placeholder^="密码"]', pwd);
        await page.waitForSelector('.login-button');
        await page.waitForSelector('input.xl-input__inner[type="text"][placeholder="验证码"]');

        // 截图验证码图片，方便你查看
        const captchaPath = path.resolve(__dirname, 'captcha.png');
        const captchaElement = await page.$('canvas.cursor-pointer');
        if (captchaElement) {
            await captchaElement.screenshot({ path: captchaPath });
            console.log(`验证码图片已保存到: ${captchaPath}`);
        } else {
            console.log('未找到验证码图片');
        }

        // 提示用户输入验证码
        const readline = require('readline');
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        const captcha = await new Promise(resolve => {
            rl.question('请输入验证码（查看 captcha.png 图片）: ', answer => {
                rl.close();
                resolve(answer.trim());
            });
        });

        // 输入验证码
        await page.type('input.xl-input__inner[type="text"][placeholder="验证码"]', captcha);
        await page.click('.login-button');
        await page.waitForNavigation({ waitUntil: 'networkidle2' });
        // 获取 localStorage 的 SIGNATURE_TOKEN
        const token = await page.evaluate(() => localStorage.getItem('signature_token'));
        const page_timestamp = await page.evaluate(() => localStorage.getItem('ACTIVE_TIMESTAMP'));
        if (token) {
            modelpath.forEach((envPath, index) => {
                if (fs.existsSync(envPath)) {
                    console.log(`[${index}] 使用环境文件:`, envPath);
                    let env = fs.readFileSync(envPath, 'utf-8');
                    env = env.replace(/VITE_APP_SIGNATURE_TOKEN\s*=\s*'.*?'/, `VITE_APP_SIGNATURE_TOKEN = '${token}'`);
                    fs.writeFileSync(envPath, env, 'utf-8');
                    console.log(`SIGNATURE_TOKEN_${index}已更新`);
                } else {
                    console.warn(`⚠️ [${index}] 文件不存在: ${envPath}`);
                }
            });
            // 读取 .env.development 并替换 VITE_APP_SIGNATURE_TOKEN
            // let env = fs.readFileSync(ENV_PATH, 'utf-8');
            // env = env.replace(/VITE_APP_SIGNATURE_TOKEN\s*=\s*'.*?'/, `VITE_APP_SIGNATURE_TOKEN = '${token}'`);
            // fs.writeFileSync(ENV_PATH, env, 'utf-8');
            // console.log('SIGNATURE_TOKEN 已更新');
        } else {
            console.error('未获取到 SIGNATURE_TOKEN');
        }
        if (page_timestamp) {
            // 读取 .env.development 并替换 VITE_APP_ACTIVE_TIMESTAMP
            console.log('ACTIVE_TIMESTAMP' + page_timestamp);
        } else {
            console.error('未获取到 ACTIVE_TIMESTAMP');
        }

        await browser.close();
    } catch (error) {
        if (error.message.includes('timeout')) {
            console.error('可能需要VPN或访问ip设置了防火墙,访问超时了:', error.message);
        } else if (error.message && error.message.includes('验证码')) {
            console.error('验证码相关错误:', error.message);
        } else {
            console.error('脚本执行出错:', error.message);
        }
    }
    finally {
        browser.close();
    }
})();
