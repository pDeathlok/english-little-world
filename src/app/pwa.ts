export type PwaRegistrationStatus =
  | "disabled"
  | "unsupported"
  | "registering"
  | "registered"
  | "update-available"
  | "error";

export interface PwaRegistrationState {
  status: PwaRegistrationStatus;
  registration?: ServiceWorkerRegistration;
  error?: unknown;
}

export interface PwaRegistrationOptions {
  onStateChange?: (state: PwaRegistrationState) => void;
}

export async function registerPwa(
  options: PwaRegistrationOptions = {}
): Promise<PwaRegistrationState> {
  const emit = (state: PwaRegistrationState) => {
    try {
      options.onStateChange?.(state);
    } catch {
      // A UI status callback must not break service-worker registration.
    }
    return state;
  };

  if (!import.meta.env.PROD) {
    return emit({ status: "disabled" });
  }
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return emit({ status: "unsupported" });
  }

  emit({ status: "registering" });
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none"
    });

    const notifyWhenInstalled = (worker: ServiceWorker | null) => {
      if (!worker) return;
      worker.addEventListener("statechange", () => {
        if (worker.state !== "installed") return;
        emit({
          status: navigator.serviceWorker.controller ? "update-available" : "registered",
          registration
        });
      });
    };

    registration.addEventListener("updatefound", () => {
      notifyWhenInstalled(registration.installing);
    });
    notifyWhenInstalled(registration.installing);

    return emit({
      status: registration.waiting ? "update-available" : "registered",
      registration
    });
  } catch (error) {
    return emit({ status: "error", error });
  }
}
