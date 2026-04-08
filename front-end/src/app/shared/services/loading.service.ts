import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private readonly httpRequests = signal(0);
  private readonly routeTransitions = signal(0);
  readonly isLoading = signal(false);

  private displayTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly displayDelayMs = 150;

  startHttpRequest(): void {
    this.httpRequests.update((count) => count + 1);
    this.syncVisibility();
  }

  endHttpRequest(): void {
    this.httpRequests.update((count) => Math.max(0, count - 1));
    this.syncVisibility();
  }

  startRouteTransition(): void {
    this.routeTransitions.update((count) => count + 1);
    this.syncVisibility();
  }

  endRouteTransition(): void {
    this.routeTransitions.update((count) => Math.max(0, count - 1));
    this.syncVisibility();
  }

  private syncVisibility(): void {
    if (this.hasPendingWork()) {
      if (this.displayTimer || this.isLoading()) {
        return;
      }

      this.displayTimer = setTimeout(() => {
        this.displayTimer = null;

        if (this.hasPendingWork()) {
          this.isLoading.set(true);
        }
      }, this.displayDelayMs);

      return;
    }

    if (this.displayTimer) {
      clearTimeout(this.displayTimer);
      this.displayTimer = null;
    }

    this.isLoading.set(false);
  }

  private hasPendingWork(): boolean {
    return this.httpRequests() > 0 || this.routeTransitions() > 0;
  }
}
