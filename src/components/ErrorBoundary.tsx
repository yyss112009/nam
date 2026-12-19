import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#160f2d] text-[#fcf6ec]">
          <div className="max-w-md w-full rounded-3xl p-8 border border-[#e2b86a]/25 bg-[#21153e]/90 text-center space-y-4">
            <h1 className="font-display text-3xl font-semibold">Something went quietly wrong</h1>
            <p className="text-sm text-[#dfd0e8] leading-relaxed">
              Your local chanting counts remain safe on this device. Please refresh to continue your practice.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-2 inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-[#eb8c3f] text-[#160f2d] text-sm font-semibold hover:opacity-95 transition-opacity"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
