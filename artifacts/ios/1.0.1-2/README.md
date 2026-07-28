# 咩咩的英语书 — iOS Simulator 1.0.1 (2)

> 本目录记录一次本地模拟器构建。编译后的 `.app` 和 `.zip` 属于可再生成制品，
> 已由仓库根目录的 `.gitignore` 排除；需要分发时请将压缩包上传为 GitHub Release
> 附件或 CI artifact。

- Bundle ID: `com.englishlittleworld.app`
- Build type: Release, iOS Simulator
- Architectures: `arm64`, `x86_64`
- Minimum iOS version: 15.0
- Audio: 3,271 MP3 files; English uses the single U.S. English set

## Install

Unzip the package, then drag `EnglishLittleWorld.app` into an open iOS
Simulator, or run:

```sh
xcrun simctl install booted EnglishLittleWorld.app
```

This package is compiled for iOS Simulator and is not signed for installation
on a physical iPhone or for App Store distribution. A signed device `.ipa`
requires a valid Apple Developer signing identity and provisioning profile.
