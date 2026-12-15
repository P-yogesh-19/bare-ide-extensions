export interface BareExtensionMetadata {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly publisher: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly icon?: string;
  readonly iconSvg?: string;
  readonly entry: string;
  readonly styles?: string;
  readonly features: string[];
  readonly supportedBoards: string[];
  readonly permissions: string[];
  readonly defaultInstalled?: boolean;
  readonly openCommandId?: string;
}

export interface BareBoardInfo {
  readonly fqbn: string;
  readonly name: string;
  readonly architecture: string;
}

export interface BareCompileResult {
  readonly success: boolean;
  readonly fqbn: string;
  readonly flashUsedBytes?: number;
  readonly flashMaxBytes?: number;
  readonly ramUsedBytes?: number;
  readonly ramMaxBytes?: number;
  readonly durationMs?: number;
}

export interface BareExtensionContext {
  readonly extensionId: string;
  readonly extensionPath: string;
  getSelectedBoard(): BareBoardInfo | undefined;
  copyToClipboard(text: string): Promise<void>;
  showNotification(message: string, level?: 'info' | 'warn' | 'error'): void;
  onBoardChanged(listener: (board: BareBoardInfo) => void): () => void;
  onCompileDone(listener: (result: BareCompileResult) => void): () => void;
}

export interface BareExtensionModule {
  activate?(ctx: BareExtensionContext): void | Promise<void>;
  renderPanel?(container: HTMLElement, ctx: BareExtensionContext): void | (() => void);
  deactivate?(): void | Promise<void>;
}
