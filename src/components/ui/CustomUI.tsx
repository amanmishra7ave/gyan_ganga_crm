import React, { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  children, variant = 'primary', size = 'md', className = '', ...props
}) => {
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-slate-950 focus:ring-brand-500 disabled:opacity-50 disabled:pointer-events-none';

  const variants = {
    primary:   'bg-brand-500 hover:bg-brand-600 text-white font-semibold shadow-md shadow-brand-500/20 hover:shadow-brand-500/30 active:scale-[0.98]',
    secondary: 'bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700/50',
    outline:   'border border-stone-300 dark:border-slate-700 bg-transparent hover:bg-stone-100 dark:hover:bg-slate-900 text-stone-700 dark:text-slate-100 hover:text-brand-700 dark:hover:text-brand-300 hover:border-brand-400 dark:hover:border-brand-500/40',
    danger:    'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/10',
    ghost:     'hover:bg-stone-100 dark:hover:bg-slate-900 text-stone-500 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-100',
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- CARD ---
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`glass-premium rounded-xl overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 pb-4 border-b border-stone-200/70 dark:border-slate-800/40 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className = '', ...props }) => (
  <h3 className={`text-lg font-semibold text-stone-900 dark:text-slate-100 tracking-tight ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ children, className = '', ...props }) => (
  <p className={`text-xs text-stone-500 dark:text-slate-400 mt-1 ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ children, className = '', ...props }) => (
  <div className={`p-6 pt-4 border-t border-stone-200/70 dark:border-slate-800/40 flex items-center justify-end ${className}`} {...props}>
    {children}
  </div>
);

// --- BADGE ---
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className = '', ...props }) => {
  const base = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold tracking-wider uppercase border';

  const variants = {
    success: 'bg-emerald-50   text-emerald-700 border-emerald-200   dark:bg-emerald-950/60  dark:text-emerald-400  dark:border-emerald-800/50',
    warning: 'bg-amber-50     text-amber-700   border-amber-200     dark:bg-amber-950/60    dark:text-amber-400    dark:border-amber-800/50',
    danger:  'bg-red-50       text-red-700     border-red-200       dark:bg-red-950/60      dark:text-red-400      dark:border-red-800/50',
    info:    'bg-blue-50      text-blue-700    border-blue-200      dark:bg-blue-950/60     dark:text-blue-400     dark:border-blue-800/50',
    neutral: 'bg-stone-100    text-stone-600   border-stone-200     dark:bg-slate-800/60    dark:text-slate-300    dark:border-slate-700/50',
    brand:   'bg-brand-50     text-brand-700   border-brand-200     dark:bg-brand-950/60    dark:text-brand-300    dark:border-brand-800/50',
  };

  return <span className={`${base} ${variants[variant]} ${className}`} {...props}>{children}</span>;
};

// --- DIALOG / MODAL ---
interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export const Dialog: React.FC<DialogProps> = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
  if (!isOpen) return null;
  const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 dark:bg-slate-950/80 backdrop-blur-sm">
      <div className="absolute inset-0 cursor-default" onClick={onClose} />
      <div className={`relative w-full ${sizes[size]} glass-premium rounded-xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden gold-glow border border-brand-400/20 dark:border-brand-500/20`}>
        {/* Header */}
        <div className="p-5 border-b border-stone-200/80 dark:border-slate-800/50 flex justify-between items-center bg-stone-50/60 dark:bg-slate-900/30">
          <h3 className="text-lg font-bold text-stone-900 dark:text-slate-100 tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="text-stone-400 dark:text-slate-400 hover:text-stone-800 dark:hover:text-slate-100 transition-colors p-1 hover:bg-stone-200 dark:hover:bg-slate-800/50 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        {/* Body */}
        <div className="p-6 overflow-y-auto no-scrollbar flex-1 text-sm text-stone-700 dark:text-slate-300">
          {children}
        </div>
        {/* Footer */}
        {footer && (
          <div className="p-4 border-t border-stone-200/80 dark:border-slate-800/50 flex justify-end gap-3 bg-stone-50/40 dark:bg-slate-900/20">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// --- FORM CONTROLS ---
export const Input = React.forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`w-full bg-white dark:bg-slate-900/60 border border-stone-300 dark:border-slate-800 focus:border-brand-500 dark:focus:border-brand-500/60 rounded-lg px-3 py-2 text-sm text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500/40 dark:focus:ring-brand-500/60 transition-all shadow-sm dark:shadow-none ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ children, className = '', ...props }, ref) => (
    <select
      ref={ref}
      className={`w-full bg-white dark:bg-slate-900/60 border border-stone-300 dark:border-slate-800 focus:border-brand-500 dark:focus:border-brand-500/60 rounded-lg px-3 py-2 text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-brand-500/40 dark:focus:ring-brand-500/60 transition-all shadow-sm dark:shadow-none ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className = '', ...props }, ref) => (
    <textarea
      ref={ref}
      className={`w-full bg-white dark:bg-slate-900/60 border border-stone-300 dark:border-slate-800 focus:border-brand-500 dark:focus:border-brand-500/60 rounded-lg px-3 py-2 text-sm text-stone-900 dark:text-slate-100 placeholder-stone-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-brand-500/40 dark:focus:ring-brand-500/60 transition-all min-h-[80px] shadow-sm dark:shadow-none ${className}`}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ children, className = '', ...props }) => (
  <label className={`block text-xs font-semibold text-stone-500 dark:text-slate-400 mb-1.5 ${className}`} {...props}>
    {children}
  </label>
);
