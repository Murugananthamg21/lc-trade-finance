import { Injectable, inject } from '@angular/core';
import {
  ActiveToast,
  IndividualConfig,
  ToastrService,
} from 'ngx-toastr';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastPayload {
  message: string;
  title?: string;
  type?: ToastType;
  config?: Partial<IndividualConfig>;
}

@Injectable({
  providedIn: 'root',
})
export class ToasterServiceService {
  private readonly toastr = inject(ToastrService);

  private readonly defaultConfig: Partial<IndividualConfig> = {
    closeButton: true,
    progressBar: true,
    positionClass: 'toast-top-right',
    timeOut: 3500,
    extendedTimeOut: 1200,
    tapToDismiss: true,
  };

  show({
    message,
    title,
    type = 'success',
    config,
  }: ToastPayload): ActiveToast<unknown> {
    const finalConfig = this.buildConfig(type, config);

    switch (type) {
      case 'error':
        return this.toastr.error(message, title, finalConfig);
      case 'info':
        return this.toastr.info(message, title, finalConfig);
      case 'warning':
        return this.toastr.warning(message, title, finalConfig);
      case 'success':
      default:
        return this.toastr.success(message, title, finalConfig);
    }
  }

  success(
    message: string,
    title = 'Success',
    config?: Partial<IndividualConfig>,
  ): ActiveToast<unknown> {
    return this.show({ message, title, type: 'success', config });
  }

  error(
    message: string,
    title = 'Something went wrong',
    config?: Partial<IndividualConfig>,
  ): ActiveToast<unknown> {
    return this.show({ message, title, type: 'error', config });
  }

  info(
    message: string,
    title = 'Info',
    config?: Partial<IndividualConfig>,
  ): ActiveToast<unknown> {
    return this.show({ message, title, type: 'info', config });
  }

  warning(
    message: string,
    title = 'Warning',
    config?: Partial<IndividualConfig>,
  ): ActiveToast<unknown> {
    return this.show({ message, title, type: 'warning', config });
  }

  clear(toastId?: number): void {
    if (toastId !== undefined) {
      this.toastr.remove(toastId);
      return;
    }

    this.toastr.clear();
  }

  private buildConfig(
    type: ToastType,
    config?: Partial<IndividualConfig>,
  ): Partial<IndividualConfig> {
    return {
      ...this.defaultConfig,
      ...this.variantConfig[type],
      ...config,
      toastClass: `${this.baseToastClass} ${this.variantConfig[type].toastClass ?? ''}`.trim(),
    };
  }

  private readonly baseToastClass = 'app-toast';

  private readonly variantConfig: Record<ToastType, Partial<IndividualConfig>> = {
    success: {
      toastClass: 'app-toast-success',
    },
    error: {
      toastClass: 'app-toast-error',
      timeOut: 5000,
    },
    info: {
      toastClass: 'app-toast-info',
    },
    warning: {
      toastClass: 'app-toast-warning',
      timeOut: 4500,
    },
  };
}
