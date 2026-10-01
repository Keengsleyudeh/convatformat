import type { DataType, Dataset } from "../dataset/types";
import { isMissing } from "../cleaning/types";

export type AnomalyKind = "missing" | "outlier" | "duplicate" | "mixed_type" | "constant";
export type AnomalySeverity = "info" | "warning" | "high";

export interface Anomaly {
  id: string;
  kind: AnomalyKind;
  severity: AnomalySeverity;
  rowNumber?: number;
  columnName?: string;
  value?: unknown;
  message: string;
  explanation: string;
  suggestedOperation?: "drop_missing" | "remove_duplicates" | "change_type" | "text_transform";
}

export interface ColumnQualitySummary {
  columnName: string;
  missingCount: number;
  uniqueCount: number;
  dataTypes: DataType[];
  outlierCount: number;
}

export interface QualityReport {
  score: number;
  anomalies: Anomaly[];
  columns: ColumnQualitySummary[];
  totalMissing: number;
  duplicateRows: number;
  outlierCells: number;
  issueCount: number;
}

function numericValues(dataset: Dataset, columnName: string): number[] {
  return dataset.rows.flatMap((row) => typeof row[columnName] === "number" && Number.isFinite(row[columnName]) ? [row[columnName] as number] : []);
}

function quartiles(values: number[]): { lower: number; upper: number } | null {
  if (values.length < 4) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const midpoint = Math.floor(sorted.length / 2);
  const lowerHalf = sorted.slice(0, midpoint);
  const upperHalf = sorted.slice(sorted.length % 2 ? midpoint + 1 : midpoint);
  const median = (items: number[]) => {
    const center = Math.floor(items.length / 2);
    return items.length % 2 ? items[center] : (items[center - 1] + items[center]) / 2;
  };
  const firstQuartile = median(lowerHalf);
  const thirdQuartile = median(upperHalf);
  const spread = thirdQuartile - firstQuartile;
  return { lower: firstQuartile - 1.5 * spread, upper: thirdQuartile + 1.5 * spread };
}

function valueType(value: unknown): DataType {
  if (isMissing(value)) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "float";
  if (typeof value === "object") return "object";
  return "string";
}

export function analyzeDataset(dataset: Dataset): QualityReport {
  const anomalies: Anomaly[] = [];
  const columns: ColumnQualitySummary[] = [];
  let totalMissing = 0;
  let outlierCells = 0;

  for (const column of dataset.columns) {
    const values = dataset.rows.map((row) => row[column.name]);
    const missingCount = values.filter((value) => isMissing(value)).length;
    totalMissing += missingCount;
    const dataTypes = [...new Set(values.filter((value) => !isMissing(value)).map(valueType))];
    const outlierBounds = quartiles(numericValues(dataset, column.name));
    let outlierCount = 0;

    if (missingCount > 0) {
      const severity = missingCount / Math.max(dataset.rows.length, 1) > 0.2 ? "high" : "warning";
      values.forEach((value, rowIndex) => {
        if (isMissing(value)) {
          anomalies.push({ id: `missing-${column.name}-${rowIndex}`, kind: "missing", severity, rowNumber: rowIndex + 1, columnName: column.name, value, message: `Missing value in ${column.name} at row ${rowIndex + 1}`, explanation: "Empty values can affect summaries and model inputs. Review this cell before exporting.", suggestedOperation: "drop_missing" });
        }
      });
    }
    if (dataTypes.length > 1) {
      anomalies.push({ id: `mixed-${column.name}`, kind: "mixed_type", severity: "warning", columnName: column.name, message: `${column.name} contains mixed data types`, explanation: `Observed types: ${dataTypes.join(", ")}. This may make filtering or analysis inconsistent.`, suggestedOperation: "change_type" });
    }
    if (dataTypes.length === 1 && values.length > 0 && new Set(values.filter((value) => !isMissing(value)).map((value) => JSON.stringify(value))).size === 1) {
      anomalies.push({ id: `constant-${column.name}`, kind: "constant", severity: "info", columnName: column.name, message: `${column.name} has one distinct value`, explanation: "A constant column usually adds little analytical signal and may be removable.", });
    }
    if (outlierBounds) {
      dataset.rows.forEach((row, rowIndex) => {
        const value = row[column.name];
        if (typeof value === "number" && (value < outlierBounds.lower || value > outlierBounds.upper)) {
          outlierCount += 1;
          outlierCells += 1;
          anomalies.push({ id: `outlier-${column.name}-${rowIndex}`, kind: "outlier", severity: "warning", rowNumber: rowIndex + 1, columnName: column.name, value, message: `Possible outlier in ${column.name} at row ${rowIndex + 1}`, explanation: `The value is outside the IQR range (${outlierBounds.lower.toLocaleString()} to ${outlierBounds.upper.toLocaleString()}). This is a screening signal, not proof of an error.` });
        }
      });
    }
    columns.push({ columnName: column.name, missingCount, uniqueCount: new Set(values.map((value) => JSON.stringify(value))).size, dataTypes, outlierCount });
  }

  const seenRows = new Map<string, number>();
  dataset.rows.forEach((row, rowIndex) => {
    const key = JSON.stringify(row);
    const firstRow = seenRows.get(key);
    if (firstRow !== undefined) {
      anomalies.push({ id: `duplicate-${rowIndex}`, kind: "duplicate", severity: "warning", rowNumber: rowIndex + 1, message: `Duplicate row at position ${rowIndex + 1}`, explanation: `This row matches row ${firstRow}. Review duplicates before modeling or aggregation.`, suggestedOperation: "remove_duplicates" });
    } else {
      seenRows.set(key, rowIndex + 1);
    }
  });

  const duplicateRows = anomalies.filter((anomaly) => anomaly.kind === "duplicate").length;
  const issueCount = anomalies.filter((anomaly) => anomaly.severity !== "info").length;
  const penalty = Math.min(100, (totalMissing / Math.max(dataset.rows.length * Math.max(dataset.columns.length, 1), 1)) * 45 + (duplicateRows / Math.max(dataset.rows.length, 1)) * 30 + Math.min(outlierCells / Math.max(dataset.rows.length, 1), 1) * 25);
  const score = issueCount > 0 ? Math.min(99, Math.max(0, Math.round(100 - penalty))) : 100;
  return { score, anomalies, columns, totalMissing, duplicateRows, outlierCells, issueCount };
}
