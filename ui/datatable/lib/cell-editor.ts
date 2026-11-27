import type {
  CellEditorConfig,
  CellEditorType,
  Option,
} from "../types/data-table";
import type { ColumnMeta, RowData } from "@tanstack/react-table";

const NON_EDITABLE_COLUMN_IDS = new Set(["select", "actions"]);

export function isColumnEditable(
  columnId: string,
  meta?: ColumnMeta<RowData, unknown>,
): boolean {
  if (NON_EDITABLE_COLUMN_IDS.has(columnId)) return false;
  return Boolean(meta?.editable);
}

function inferEditorTypeFromVariant(
  variant: string | undefined,
): CellEditorType | undefined {
  if (variant === "select") return "select";
  if (variant === "multiSelect") return "multiSelect";
  if (variant === "boolean") return "checkbox";
  if (variant === "number" || variant === "range") return "number";
  return undefined;
}

/**
 * Resolve editor config from column meta.
 * - `editable: true` → text, or infer select/multiSelect/checkbox from variant+options
 * - `editable: { ... }` → explicit config (fills options from meta.options when missing)
 */
export function resolveCellEditorConfig(
  meta?: ColumnMeta<RowData, unknown>,
): CellEditorConfig | null {
  if (!meta?.editable) return null;

  const metaOptions = meta.options as Option[] | undefined;

  if (meta.editable === true) {
    const inferred = inferEditorTypeFromVariant(meta.variant);
    if (inferred === "select" || inferred === "multiSelect") {
      return {
        type: inferred,
        options: metaOptions,
        placeholder: meta.placeholder,
      };
    }
    if (inferred === "checkbox") {
      return { type: "checkbox" };
    }
    if (inferred === "number") {
      return { type: "number", placeholder: meta.placeholder };
    }
    return { type: "text", placeholder: meta.placeholder };
  }

  const config = meta.editable;
  return {
    ...config,
    options: config.options?.length ? config.options : metaOptions,
    placeholder: config.placeholder ?? meta.placeholder,
  };
}

export function cellValuesEqual(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    const left = normalizeStringArray(a);
    const right = normalizeStringArray(b);
    if (left.length !== right.length) return false;
    return left.every((value, index) => value === right[index]);
  }
  return a === b;
}

export function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean).sort();
  }
  if (typeof value === "string" && value.trim()) {
    return value
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .sort();
  }
  return [];
}
