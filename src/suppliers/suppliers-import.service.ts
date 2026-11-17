import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { isUniqueViolation } from '../common/sql/postgres-errors';
import { ImportSuppliersResponseDto } from './dto/import-suppliers-response.dto';
import { Supplier } from './entities/supplier.entity';
import {
  CsvLineError,
  InvalidSuppliersCsvError,
  parseSuppliersCsv,
  SuppliersCsvResult,
} from './suppliers-csv.parser';

@Injectable()
export class SuppliersImportService {
  constructor(
    @InjectRepository(Supplier)
    private readonly suppliers: Repository<Supplier>,
  ) {}

  async importCsv(
    restaurantId: string,
    content: Buffer,
  ): Promise<ImportSuppliersResponseDto> {
    const { rows, errors } = this.parse(content);

    const existingNames = await this.findExistingNames(
      restaurantId,
      rows.map((row) => row.supplier.name),
    );
    const allErrors: CsvLineError[] = [
      ...errors,
      ...rows
        .filter((row) => existingNames.has(row.supplier.name))
        .map((row) => ({
          line: row.line,
          errors: [
            `name « ${row.supplier.name} » existe déjà dans ce restaurant`,
          ],
        })),
    ].sort((a, b) => a.line - b.line);

    if (allErrors.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: "Import refusé : aucun fournisseur n'a été créé",
        errors: allErrors,
      });
    }

    const suppliers = rows.map(({ supplier }) =>
      this.suppliers.create({
        restaurantId,
        name: supplier.name,
        contactName: supplier.contactName ?? null,
        email: supplier.email ?? null,
        phone: supplier.phone ?? null,
        notes: supplier.notes ?? null,
      }),
    );
    try {
      await this.suppliers.manager.transaction((manager) =>
        manager.save(suppliers),
      );
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException(
          'Un fournisseur du fichier a été créé entre-temps dans ce restaurant',
        );
      }
      throw error;
    }

    return { created: suppliers.length };
  }

  private parse(content: Buffer): SuppliersCsvResult {
    try {
      return parseSuppliersCsv(content);
    } catch (error) {
      if (error instanceof InvalidSuppliersCsvError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  private async findExistingNames(
    restaurantId: string,
    names: string[],
  ): Promise<Set<string>> {
    if (names.length === 0) {
      return new Set();
    }
    const existing = await this.suppliers.find({
      select: { name: true },
      where: { restaurantId, name: In(names) },
    });
    return new Set(existing.map((supplier) => supplier.name));
  }
}
