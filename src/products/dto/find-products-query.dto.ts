import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Trim } from '../../common/transformers/query-params';

/**
 * Paramètres de la liste des produits d'un restaurant.
 */
export class FindProductsQueryDto {
  /**
   * Texte cherché dans le nom du produit, sans tenir compte des accents ni de la casse.
   * À partir de 4 caractères, tolère les fautes de frappe (« tiramissu » → Tiramisu).
   */
  @IsOptional()
  @Trim()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  search?: string;
}
