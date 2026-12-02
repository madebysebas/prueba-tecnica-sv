export type UserRoleType = "admin" | "manager";

export interface SubCategory {
  id: number;
  code: string;
  categoryId: number;
  category?: Category;
}

export interface Category {
  id: number;
  code: string;
  subCategories?: SubCategory[];
}

export interface Product {
  id: number;
  upcCode: number | string;
  upcDescription: string;
  subCategoryId: number;
  subCategory?: SubCategory;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}

export interface ProductFormPayload {
  upcCode: string;
  upcDescription: string;
  categoryCode: string;
  subCategoryCode: string;
  dateAdded: string;
  updatedDate: string;
  addedBy: string;
  modifiedBy: string;
}
