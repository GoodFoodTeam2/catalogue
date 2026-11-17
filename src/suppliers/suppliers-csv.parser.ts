import { plainToInstance } from 'class-transformer';
import { validateSync, ValidationError } from 'class-validator';
import { parse } from 'csv-parse/sync';
import { CreateSupplierDto } from './dto/create-supplier.dto';

export const SUPPLIER_CSV_COLUMNS = [
  'name',
  'contactName',
  'email',
  'phone',
  'notes',
] as const;

export interface CsvLineError {
  line: number;
  errors: string[];
}

export interface ParsedSupplierRow {
  line: number;
  supplier: CreateSupplierDto;
}

export interface SuppliersCsvResult {
  rows: ParsedSupplierRow[];
  errors: CsvLineError[];
}

export class InvalidSuppliersCsvError extends Error {}

interface CsvRecord {
  record: Record<string, string>;
  info: { lines: number };
}

export function parseSuppliersCsv(
  content: Buffer | string,
): SuppliersCsvResult {
  const records = readRecords(content);
  const rows: ParsedSupplierRow[] = [];
  const errors: CsvLineError[] = [];
  const lineByName = new Map<string, number>();

  for (const { record, info } of records) {
    const line = info.lines;
    const supplier = plainToInstance(
      CreateSupplierDto,
      withoutEmptyCells(record),
    );
    const lineErrors = validateSync(supplier, {
      whitelist: true,
      forbidNonWhitelisted: true,
    }).flatMap(formatValidationError);

    const firstLine = lineByName.get(supplier.name);
    if (lineErrors.length === 0 && firstLine !== undefined) {
      lineErrors.push(
        `name « ${supplier.name} » déjà présent ligne ${firstLine}`,
      );
    }

    if (lineErrors.length > 0) {
      errors.push({ line, errors: lineErrors });
    } else {
      lineByName.set(supplier.name, line);
      rows.push({ line, supplier });
    }
  }

  return { rows, errors };
}

function readRecords(content: Buffer | string): CsvRecord[] {
  let records: CsvRecord[];
  try {
    records = parse(content, {
      bom: true,
      columns: (header: string[]) => header.map((column) => column.trim()),
      delimiter: ';',
      info: true,
      skip_empty_lines: true,
    }) as CsvRecord[];
  } catch (error) {
    throw new InvalidSuppliersCsvError(
      `Fichier CSV illisible : ${(error as Error).message}`,
    );
  }

  const header = records[0] ? Object.keys(records[0].record) : [];
  if (records.length > 0 && !header.includes('name')) {
    throw new InvalidSuppliersCsvError(
      `Colonne « name » absente de l'en-tête (colonnes attendues : ${SUPPLIER_CSV_COLUMNS.join(';')})`,
    );
  }
  if (records.length === 0) {
    throw new InvalidSuppliersCsvError(
      'Le fichier ne contient aucun fournisseur',
    );
  }
  return records;
}

function withoutEmptyCells(record: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(record).filter(([, value]) => value.trim() !== ''),
  );
}

function formatValidationError(error: ValidationError): string[] {
  return Object.values(error.constraints ?? {});
}
