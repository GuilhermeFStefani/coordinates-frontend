// Ícone Material Symbols Outlined. Uso: <Icon name="explore" size={20} />
import type { CSSProperties } from "react";

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
}

export function Icon({ name, size = 20, color, className, style }: IconProps) {
  return (
    <span
      className={`ms${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      style={{ fontSize: size, color, ...style }}
    >
      {name}
    </span>
  );
}
