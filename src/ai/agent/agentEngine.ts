import { createProvider } from '../providers/providerFactory';
import { ragEngine } from '../rag/ragEngine';
import type { AIProviderConfig, Message } from '@shared/types';

interface AgentTask {
  id: string;
  description: string;
  steps: AgentStep[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
}

interface AgentStep {
  action: 'read_file' | 'write_file' | 'create_file' | 'delete_file' | 'list_dir' | 'run_command' | 'analyze' | 'search';
  params: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  result?: string;
  requiresPermission: boolean;
  permissionGranted?: boolean;
}

type PermissionCallback = (step: AgentStep) => Promise<boolean>;

export class AgentEngine {
  private provider: AIProviderConfig;
  private permissionHandler: PermissionCallback | null = null;
  private abortController: AbortController | null = null;

  constructor(provider: AIProviderConfig) {
    this.provider = provider;
  }

  setPermissionHandler(handler: PermissionCallback): void {
    this.permissionHandler = handler;
  }

  async executeTask(description: string, onLog: (log: string) => void, onPlan: (steps: AgentStep[]) => void): Promise<AgentTask> {
    const provider = createProvider(this.provider);
    if (!provider) {
      throw new Error('No valid AI provider configured');
    }

    const planningPrompt: Message = {
      role: 'system',
      content: `You are an autonomous coding agent. Given a task, you must plan and execute steps.
You can:
- Read files from the workspace
- Write/modify files
- Create new files
- Delete files
- List directories
- Search code
- Run terminal commands (requires permission)
- Analyze code and suggest fixes

Respond with a JSON plan:
{
  "steps": [
    {
      "action": "read_file|write_file|create_file|delete_file|list_dir|run_command|analyze|search",
      "params": { ... },
      "requiresPermission": true/false
    }
  ]
}`,
    };

    const taskId = `task-${Date.now()}`;
    const task: AgentTask = {
      id: taskId,
      description,
      steps: [],
      status: 'running',
    };

    onLog(`Planning task: ${description}`);

    try {
      const planMessages: Message[] = [planningPrompt, { role: 'user', content: description }];
      let planResult = '';

      await provider.chat(planMessages, (chunk) => {
        planResult += chunk.content;
      });

      const planMatch = planResult.match(/\{[\s\S]*\}/);
      if (planMatch) {
        const plan = JSON.parse(planMatch[0]);
        task.steps = plan.steps || [];
        onPlan(task.steps);
      }

      for (const step of task.steps) {
        step.status = 'running';
        onLog(`Executing: ${step.action}`);

        if (step.requiresPermission && this.permissionHandler) {
          step.permissionGranted = await this.permissionHandler(step);
          if (!step.permissionGranted) {
            step.status = 'failed';
            step.result = 'Permission denied';
            task.status = 'failed';
            return task;
          }
        }

        try {
          const result = await this.executeStep(step);
          step.result = result;
          step.status = 'completed';
          onLog(`Completed: ${step.action}`);
        } catch (err: any) {
          step.status = 'failed';
          step.result = err.message;
          task.status = 'failed';
          return task;
        }
      }

      task.status = 'completed';
      task.result = 'All steps completed successfully';
    } catch (err: any) {
      task.status = 'failed';
      task.result = err.message;
    }

    return task;
  }

  private async executeStep(step: AgentStep): Promise<string> {
    const api = (window as any).electronAPI;

    switch (step.action) {
      case 'read_file': {
        const content = await api?.file?.readFile(step.params.path);
        if (content) {
          await ragEngine.indexFile(step.params.path, content);
        }
        return content || 'File not found';
      }

      case 'write_file': {
        await api?.file?.writeFile(step.params.path, step.params.content);
        return 'File written successfully';
      }

      case 'create_file': {
        await api?.file?.writeFile(step.params.path, step.params.content || '');
        return 'File created successfully';
      }

      case 'delete_file': {
        await api?.file?.deleteFile(step.params.path);
        return 'File deleted';
      }

      case 'list_dir': {
        const entries = await api?.file?.readDirectory(step.params.path);
        return (entries || []).map((e: any) => `${e.isDirectory ? '📁' : '📄'} ${e.name}`).join('\n');
      }

      case 'run_command': {
        return `[Command execution requires terminal integration: ${step.params.command}]`;
      }

      case 'search': {
        const results = await ragEngine.search(step.params.query);
        return results.map((r) => `${r.file}: ${r.chunk.text.slice(0, 200)}`).join('\n\n');
      }

      case 'analyze': {
        return 'Analysis complete';
      }

      default:
        return 'Unknown action';
    }
  }

  cancel(): void {
    this.abortController?.abort();
  }
}
