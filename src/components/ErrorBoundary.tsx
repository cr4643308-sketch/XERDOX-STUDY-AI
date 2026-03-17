import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "AN UNEXPECTED ERROR OCCURRED IN THE CORE.";
      try {
        const parsedError = JSON.parse(this.state.error?.message || "");
        if (parsedError.error) {
          errorMessage = `ACCESS DENIED: ${parsedError.error.toUpperCase()}`;
        }
      } catch (e) {
        // Not a JSON error
      }

      return (
        <div className="h-screen flex flex-col items-center justify-center bg-[#0a0a0f] text-white p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-600 flex items-center justify-center shadow-lg border border-white/20 mb-6">
            <span className="text-white text-2xl font-bold">!</span>
          </div>
          <h1 className="font-minecraft text-xl mb-4 text-red-500">SYSTEM CRITICAL ERROR</h1>
          <p className="font-minecraft text-[10px] text-white/60 max-w-md leading-relaxed">
            {errorMessage}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-8 px-6 py-3 bg-white/5 border-2 border-white/10 rounded-xl font-minecraft text-[10px] hover:bg-white/10 transition-all"
          >
            REBOOT SYSTEM
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
