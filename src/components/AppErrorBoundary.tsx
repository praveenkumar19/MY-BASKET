
import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  showDetails: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);

    this.state = {
      hasError: false,
      errorMessage: '',
      showDetails: false,
    };
  }

  static getDerivedStateFromError(
    error: Error
  ): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,
      errorMessage:
        error.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(
    error: Error,
    errorInfo: React.ErrorInfo
  ): void {
    console.error('My Basket runtime error:', error);

    console.error(
      'Component stack:',
      errorInfo.componentStack
    );
  }

  // Retry rendering without reloading the page
  private handleRetry = (): void => {
    this.setState({
      hasError: false,
      errorMessage: '',
      showDetails: false,
    });
  };

  // Reload only when requested by the user
  private handleReload = (): void => {
    window.location.reload();
  };

  // Show or hide technical error details
  private toggleDetails = (): void => {
    this.setState((previous) => ({
      showDetails: !previous.showDetails,
    }));
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen min-h-svh bg-[#171717] text-white flex items-center justify-center p-6"
          role="alert"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#242424] border border-[#3A3A3A] p-6 text-center space-y-4">

            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#FFF21A]/10 flex items-center justify-center">
              <span className="text-[#FFF21A] text-3xl font-bold">
                !
              </span>
            </div>

            <h1 className="font-display font-bold text-xl text-white">
              My Basket hit a snag
            </h1>

            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              Something unexpected happened while opening
              My Basket. Try reopening the application
              using the options below.
            </p>

            <p className="text-xs text-[#A3A3A3]">
              These recovery options do not intentionally
              delete your shopping lists or history.
            </p>

            <button
              type="button"
              onClick={this.handleRetry}
              className="w-full h-11 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={this.handleReload}
              className="w-full h-11 rounded-xl bg-[#303030] border border-[#3A3A3A] text-white text-sm font-bold active:scale-[0.98] transition-transform cursor-pointer"
            >
              Reload App
            </button>

            <button
              type="button"
              onClick={this.toggleDetails}
              aria-expanded={this.state.showDetails}
              className="text-xs text-[#A66BFF] font-medium cursor-pointer"
            >
              {this.state.showDetails
                ? 'Hide Error Details'
                : 'Show Error Details'}
            </button>

            {this.state.showDetails && (
              <div className="rounded-xl bg-[#171717] border border-[#3A3A3A] p-3 text-left">
                <p className="text-xs text-[#A3A3A3] break-words whitespace-pre-wrap">
                  {this.state.errorMessage}
                </p>
              </div>
            )}

          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
