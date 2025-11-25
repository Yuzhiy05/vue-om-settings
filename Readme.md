

## 说明

这是一个运维masteel 前端的常用框架模板包含了一些我使用的运维工具和vscode设置下载即用

该模板依赖
vscode 

powershell (推荐powershell7 pwsh)

node.js   Masteel前端项目本身依赖node.js 推荐22-24

yarn   我使用的yarn 1.22

常用功能
```powershell
yarn update-token  输入验证码 为所有模块和当前根目录写入.env文件

yarn cp-env-[module_name]  复制根目录的.env文件到其他模块 通常不应该把.env加入到git追踪中
```

## 代办 
1.前端项目需要统一的格式化插件
2.后端项目需要自己配编译器 Masteel项目远程编译器为gcc所以推荐windows下使用mingw64 做智能感知
3.优化一些更新token的脚本

