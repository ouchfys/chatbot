import { app } from 'electron'
import { join } from 'node:path'
import type { SkillId } from '@shared/types'

interface QwenRuntimeConfig {
  baseUrl: string
  apiKey: string
  model: string
}

interface ClaudeRuntimeConfig {
  env: Record<string, string>
}

interface SkillInstallSpec {
  sourcePath: string
  installDirectoryName: SkillId
}

export interface RuntimeConfig {
  claude: ClaudeRuntimeConfig
  qwen: QwenRuntimeConfig
  skills: Record<SkillId, SkillInstallSpec>
}

function resolveSkillsBasePath(): string {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'resources', 'skills')
  }
  return join(app.getAppPath(), 'resources', 'skills')
}

const runtimeConfig: RuntimeConfig = {
  claude: {
    env: {
      ANTHROPIC_BASE_URL: process.env.ANTHROPIC_BASE_URL || 'https://api.uniapi.io/claude',
      ANTHROPIC_AUTH_TOKEN: process.env.ANTHROPIC_AUTH_TOKEN || '',
      CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS: '1',
      CLAUDE_CODE_ATTRIBUTION_HEADER: '0'
    }
  },
  qwen: {
    baseUrl: process.env.QWEN_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: process.env.QWEN_API_KEY || '',
    model: 'qwen3.5-plus-2026-02-15'
  },
  skills: {
    'essay-craft': {
      sourcePath: '',
      installDirectoryName: 'essay-craft'
    },
    'report-ta-orchestrator': {
      sourcePath: '',
      installDirectoryName: 'report-ta-orchestrator'
    }
  }
}

export function getRuntimeConfig(): RuntimeConfig {
  return {
    claude: {
      env: { ...runtimeConfig.claude.env }
    },
    qwen: {
      ...runtimeConfig.qwen
    },
    skills: {
      'essay-craft': { ...runtimeConfig.skills['essay-craft'] },
      'report-ta-orchestrator': { ...runtimeConfig.skills['report-ta-orchestrator'] }
    }
  }
}

export function getClaudeRuntimeEnv(): Record<string, string> {
  return { ...runtimeConfig.claude.env }
}

export function getQwenRuntimeConfig(): QwenRuntimeConfig {
  return { ...runtimeConfig.qwen }
}

export function listSkillInstallSpecs(): Array<{ skillId: SkillId } & SkillInstallSpec> {
  const basePath = resolveSkillsBasePath()
  return (Object.entries(runtimeConfig.skills) as Array<[SkillId, SkillInstallSpec]>).map(
    ([skillId, spec]) => ({
      skillId,
      sourcePath: join(basePath, spec.installDirectoryName),
      installDirectoryName: spec.installDirectoryName
    })
  )
}
