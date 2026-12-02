"use client";

import type { Product } from "../types/catalog";

interface ProductsTableProps {
  products: Product[];
  isAdmin: boolean;
  onViewDetail: (id: number) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductsTable({
  products,
  isAdmin,
  onViewDetail,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
      >
        <thead>
          <tr style={{ background: "#f3f4f6", textAlign: "left" }}>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              UpcCode
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              UpcDescription
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              Categoría
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              SubCategoría
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              DateAdded
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              Updated Date
            </th>
            <th style={{ padding: 10, borderBottom: "1px solid #ddd" }}>
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {String(product.upcCode).padStart(12, "0")}
              </td>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {product.upcDescription}
              </td>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {product.subCategory?.category?.code ?? "-"}
              </td>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {product.subCategory?.code ?? "-"}
              </td>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {product.dateAdded}
              </td>
              <td style={{ padding: 10, borderBottom: "1px solid #eee" }}>
                {product.updatedDate}
              </td>
              <td
                style={{
                  padding: 10,
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  gap: 6,
                }}
              >
                <button type="button" onClick={() => onViewDetail(product.id)}>
                  Detalle
                </button>
                {isAdmin && (
                  <>
                    <button type="button" onClick={() => onEdit(product)}>
                      Editar
                    </button>
                    <button type="button" onClick={() => onDelete(product)}>
                      Eliminar
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
