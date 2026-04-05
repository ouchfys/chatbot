#!/usr/bin/env node
/**
 * Windows 打包后修补脚本
 * 解决 electron-builder 在某些环境下解压 Electron 不完整的问题
 */
import { cpSync, existsSync, renameSync, readdirSync, mkdirSync, copyFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const projectDir = resolve(import.meta.dirname, '..')
const unpackedDir = join(projectDir, 'dist', 'win-unpacked')
const electronDist = join(projectDir, 'node_modules', 'electron', 'dist')
const productName = 'AI Study Assistant MVP'

if (!existsSync(unpackedDir)) {
  console.error('dist/win-unpacked not found. Run npm run build && electron-builder --win --dir first.')
  process.exit(1)
}

// 1. 补齐缺失的 Electron 文件
const requiredFiles = readdirSync(electronDist).filter(f => !['resources', 'locales'].includes(f))
let patched = 0
for (const file of requiredFiles) {
  const src = join(electronDist, file)
  const dst = join(unpackedDir, file)
  if (!existsSync(dst)) {
    cpSync(src, dst, { recursive: true })
    console.log(`  patched: ${file}`)
    patched++
  }
}

// 2. 重命名 electron.exe -> 产品名.exe
const electronExe = join(unpackedDir, 'electron.exe')
const productExe = join(unpackedDir, `${productName}.exe`)
if (existsSync(electronExe) && !existsSync(productExe)) {
  renameSync(electronExe, productExe)
  console.log(`  renamed: electron.exe -> ${productName}.exe`)
  patched++
}

// 3. 确保 skills 目录存在（逐文件复制，避免 cpSync 权限问题）
const skillsSrc = join(projectDir, 'resources', 'skills')
const skillsDst = join(unpackedDir, 'resources', 'resources', 'skills')
if (!existsSync(skillsDst) && existsSync(skillsSrc)) {
  copyDirRecursive(skillsSrc, skillsDst)
  console.log('  patched: resources/resources/skills/')
  patched++
}

if (patched === 0) {
  console.log('No patches needed.')
} else {
  console.log(`Done. ${patched} patches applied.`)
}

function copyDirRecursive(src, dst) {
  mkdirSync(dst, { recursive: true })
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry)
    const dstPath = join(dst, entry)
    if (statSync(srcPath).isDirectory()) {
      copyDirRecursive(srcPath, dstPath)
    } else {
      copyFileSync(srcPath, dstPath)
    }
  }
}
