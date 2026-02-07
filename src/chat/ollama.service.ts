import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: OllamaToolCall[];
  tool_call_id?: string;
}

export interface OllamaToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string | Record<string, unknown>;
  };
}

export interface OllamaTool {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
}

export interface OllamaResponse {
  message: OllamaMessage;
  done: boolean;
}

@Injectable()
export class OllamaService {
  private baseUrl: string;
  private model: string;

  constructor(private configService: ConfigService) {
    this.baseUrl = this.configService.get<string>('ollama.baseUrl')!;
    this.model = this.configService.get<string>('ollama.model')!;
  }

  async chat(
    messages: OllamaMessage[],
    tools?: OllamaTool[],
  ): Promise<OllamaMessage> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        tools,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Ollama API error: ${error}`);
    }

    const data: OllamaResponse = await response.json();
    return data.message;
  }

  async chatWithToolLoop(
    messages: OllamaMessage[],
    tools: OllamaTool[],
    executeToolCall: (
      name: string,
      args: Record<string, unknown>,
    ) => Promise<string>,
    maxIterations: number = 10,
  ): Promise<string> {
    let currentMessages = [...messages];
    let iterations = 0;

    while (iterations < maxIterations) {
      const response = await this.chat(currentMessages, tools);
      currentMessages.push(response);

      if (!response.tool_calls || response.tool_calls.length === 0) {
        return response.content;
      }

      for (const toolCall of response.tool_calls) {
        const args =
          typeof toolCall.function.arguments === 'string'
            ? JSON.parse(toolCall.function.arguments)
            : toolCall.function.arguments;
        const result = await executeToolCall(toolCall.function.name, args);
        currentMessages.push({
          role: 'tool',
          content: result,
          tool_call_id: toolCall.id,
        });
      }

      iterations++;
    }

    return 'Maximum iterations reached. Please try a simpler request.';
  }
}
