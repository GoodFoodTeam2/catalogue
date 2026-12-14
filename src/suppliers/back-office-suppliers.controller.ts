import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BackOfficeRestaurant } from '../auth/decorators/back-office.decorator';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { ImportSuppliersResponseDto } from './dto/import-suppliers-response.dto';
import { SupplierProductResponseDto } from './dto/supplier-product-response.dto';
import { SupplierResponseDto } from './dto/supplier-response.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { SuppliersImportService } from './suppliers-import.service';
import { SuppliersService } from './suppliers.service';

const MAX_CSV_BYTES = 1024 * 1024;

@ApiTags('Back-office')
@ApiUnauthorizedResponse({ description: 'Jeton absent ou invalide' })
@ApiForbiddenResponse({
  description: "Rôle non autorisé ou restaurant d'un autre franchisé",
})
@BackOfficeRestaurant()
@Controller({
  path: 'back-office/restaurants/:restaurantId/suppliers',
  version: '1',
})
export class BackOfficeSuppliersController {
  constructor(
    private readonly suppliersService: SuppliersService,
    private readonly suppliersImport: SuppliersImportService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Fournisseurs d'un restaurant, triés par nom" })
  findAll(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
  ): Promise<SupplierResponseDto[]> {
    return this.suppliersService.findAllForRestaurant(restaurantId);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un fournisseur' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  create(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Body() dto: CreateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.create(restaurantId, dto);
  }

  @Post('import')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_CSV_BYTES, files: 1 } }),
  )
  @ApiOperation({
    summary: 'Importer des fournisseurs depuis un fichier CSV',
    description:
      'Création uniquement. Fichier UTF-8, séparateur « ; », en-tête name;contactName;email;phone;notes (seul name est obligatoire). À la moindre erreur, aucun fournisseur n’est créé et la réponse liste les erreurs par numéro de ligne.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiBadRequestResponse({
    description:
      'Fichier absent, illisible, ou lignes invalides (nom déjà existant ou en double, format incorrect)',
    schema: {
      example: {
        statusCode: 400,
        error: 'Bad Request',
        message: "Import refusé : aucun fournisseur n'a été créé",
        errors: [
          {
            line: 3,
            errors: [
              'name « Boulangerie Martin » existe déjà dans ce restaurant',
            ],
          },
          { line: 4, errors: ['email must be an email'] },
        ],
      },
    },
  })
  @ApiPayloadTooLargeResponse({ description: 'Fichier de plus de 1 Mo' })
  importCsv(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<ImportSuppliersResponseDto> {
    if (!file) {
      throw new BadRequestException('Fichier CSV manquant (champ « file »)');
    }
    if (!/\.csv$/i.test(file.originalname)) {
      throw new BadRequestException('Le fichier doit avoir l’extension .csv');
    }
    return this.suppliersImport.importCsv(restaurantId, file.buffer);
  }

  @Get(':supplierId/products')
  @ApiOperation({
    summary: 'Plats approvisionnés par un fournisseur, triés par nom',
    description:
      'Plats qui utilisent au moins un ingrédient de ce fournisseur.',
  })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  findProducts(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
  ): Promise<SupplierProductResponseDto[]> {
    return this.suppliersService.findProducts(restaurantId, supplierId);
  }

  @Patch(':supplierId')
  @ApiOperation({ summary: 'Modifier un fournisseur' })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  @ApiConflictResponse({ description: 'Nom déjà utilisé dans ce restaurant' })
  update(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
    @Body() dto: UpdateSupplierDto,
  ): Promise<SupplierResponseDto> {
    return this.suppliersService.update(restaurantId, supplierId, dto);
  }

  @Delete(':supplierId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Supprimer un fournisseur sans ingrédient',
  })
  @ApiNotFoundResponse({ description: 'Fournisseur absent de ce restaurant' })
  @ApiConflictResponse({
    description: 'Le fournisseur a encore des ingrédients',
  })
  remove(
    @Param('restaurantId', ParseUUIDPipe) restaurantId: string,
    @Param('supplierId', ParseUUIDPipe) supplierId: string,
  ): Promise<void> {
    return this.suppliersService.remove(restaurantId, supplierId);
  }
}
