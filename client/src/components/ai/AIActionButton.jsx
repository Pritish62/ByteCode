import { LoaderCircle } from "lucide-react";

import { Button } from "../ui/button.jsx";

// A dialog button that starts an AI request. While busy it shows a spinner and
// `busyLabel`. It keeps the focus then, so it is not natively disabled, and
// Button's disabled: styles are repeated here for data-disabled.
function AIActionButton({
  ref,
  className,
  Icon,
  isBusy,
  busyLabel,
  disabled,
  children,
  ...props
}) {
  return (
    <Button
      ref={ref}
      className={`${className} data-disabled:pointer-events-none data-disabled:opacity-50`}
      disabled={isBusy || disabled}
      focusableWhenDisabled
      {...props}
    >
      {isBusy ? (
        <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
      ) : (
        <Icon data-icon="inline-start" aria-hidden="true" />
      )}
      {isBusy ? busyLabel : children}
    </Button>
  );
}

export default AIActionButton;
