import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("English Little World could not render.", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="fatal-screen" role="alert">
          <section className="fatal-card">
            <span aria-hidden="true">☁</span>
            <h1>这本小书暂时没有打开</h1>
            <p lang="en">The book needs a fresh start. Your local reading history is still here.</p>
            <button type="button" className="primary-action" onClick={() => window.location.reload()}>
              重新打开
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
