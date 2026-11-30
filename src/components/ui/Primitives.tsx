import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <section
      className={`animate-screen-in rounded-2xl border border-border bg-surface p-4 shadow-sm transition-shadow duration-200 sm:p-7 sm:hover:shadow-md ${className}`}
    >
      {children}
    </section>
  );
}

type ButtonVariant = "primary" | "accent" | "secondary" | "danger" | "ghost";

interface ActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-navy text-white hover:bg-navy-hover shadow-sm border border-transparent",
  accent:
    "bg-primary text-white hover:bg-primary-hover shadow-sm border border-transparent",
  secondary:
    "bg-surface text-foreground border-2 border-border hover:border-primary hover:bg-primary-soft/50",
  danger:
    "bg-[#b42318] text-white hover:bg-[#912018] shadow-sm border border-transparent",
  ghost:
    "bg-transparent text-navy hover:bg-primary-soft/60 border border-transparent",
};

export function ActionButton({
  variant = "primary",
  fullWidth = false,
  className = "",
  type = "button",
  disabled,
  children,
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-base font-semibold transition-all duration-150 active:scale-[0.99] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

type AlertTone = "info" | "warning" | "error" | "success";

interface StatusBannerProps {
  tone: AlertTone;
  title?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<AlertTone, string> = {
  info: "border-primary/25 bg-primary-soft/75 text-foreground",
  warning: "border-[#d7a75b] bg-[#fdf8ee] text-[#7a5418]",
  error: "border-[#b42318]/40 bg-terracotta-soft text-[#7a271a]",
  success: "border-primary/35 bg-primary-soft text-[#0f4f4a]",
};

export function StatusBanner({
  tone,
  title,
  children,
  icon,
  className = "",
}: StatusBannerProps) {
  const role = tone === "error" || tone === "warning" ? "alert" : "status";
  return (
    <div
      role={role}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm sm:text-base ${TONE_CLASSES[tone]} ${className}`}
    >
      {icon ? <span className="mt-0.5 shrink-0">{icon}</span> : null}
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-semibold text-navy">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
