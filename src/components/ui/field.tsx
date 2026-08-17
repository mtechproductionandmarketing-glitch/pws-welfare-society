import { type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, forwardRef, useId } from 'react';
import { cn } from '@/lib/utils/cn';

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function FieldWrapper({ label, htmlFor, error, hint, required, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-pws-charcoal">
        {label}
        {required && <span className="text-red-600 ml-0.5" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-pws-charcoal/60">{hint}</p>}
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputBase =
  'w-full rounded-sm border border-pws-charcoal/20 bg-white px-3 py-2 text-sm text-pws-charcoal ' +
  'placeholder:text-pws-charcoal/40 focus-visible:outline-2 focus-visible:outline-offset-1 ' +
  'focus-visible:outline-pws-tertiary disabled:bg-pws-offwhite disabled:cursor-not-allowed';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, error, hint, required, id, className, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id || autoId;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <input
          ref={ref}
          id={fieldId}
          className={cn(inputBase, error && 'border-red-500', className)}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          {...props}
        />
      </FieldWrapper>
    );
  }
);
TextField.displayName = 'TextField';

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ label, error, hint, required, id, className, rows = 5, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id || autoId;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <textarea
          ref={ref}
          id={fieldId}
          rows={rows}
          className={cn(inputBase, 'resize-y', error && 'border-red-500', className)}
          aria-invalid={!!error}
          {...props}
        />
      </FieldWrapper>
    );
  }
);
TextAreaField.displayName = 'TextAreaField';

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, error, hint, required, id, className, children, ...props }, ref) => {
    const autoId = useId();
    const fieldId = id || autoId;
    return (
      <FieldWrapper label={label} htmlFor={fieldId} error={error} hint={hint} required={required}>
        <select
          ref={ref}
          id={fieldId}
          className={cn(inputBase, 'bg-white', error && 'border-red-500', className)}
          aria-invalid={!!error}
          {...props}
        >
          {children}
        </select>
      </FieldWrapper>
    );
  }
);
SelectField.displayName = 'SelectField';
