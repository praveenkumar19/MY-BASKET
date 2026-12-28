import React from 'react';

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('My Basket runtime error:', error);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-svh bg-[#171717] text-white flex items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-3xl bg-[#242424] border border-[#3A3A3A] p-6 text-center space-y-4">
            <h1 className="font-display font-bold text-xl text-white">
              My Basket hit a snag
            </h1>
            <p className="text-sm text-[#A3A3A3] leading-relaxed">
              Your saved shopping lists and history are safe on this device. Tap below to reload the app.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full h-11 rounded-xl bg-[#FFF21A] text-[#171717] text-sm font-bold hover:brightness-95 active:scale-[0.98] transition-transform cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
