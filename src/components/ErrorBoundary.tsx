import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('campus_care_state_v1');
    } catch {
      // Ignore storage access errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-6 space-y-4 shadow-sm">
            <h1 className="text-lg font-bold text-slate-900">
              Campus Care encountered a display error
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Something went wrong while rendering the workspace. You can reset local cached data and reload the page cleanly.
            </p>
            {this.state.errorMessage && (
              <div className="text-xs font-mono text-red-700 bg-red-50 border border-red-200 rounded-md p-3 break-words">
                {this.state.errorMessage}
              </div>
            )}
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors"
            >
              Reset Local Data & Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
