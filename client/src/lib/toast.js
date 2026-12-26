import { Toast } from "@base-ui/react/toast";

// Shared manager, so any code can show a toast. <Toaster /> renders them.
export const toast = Toast.createToastManager();
