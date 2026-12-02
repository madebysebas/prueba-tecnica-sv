"use client";

import type { Product } from "../types/catalog";

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
}: ProductDetailModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 8,
          maxWidth: 520,
          width: "100%",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Detalle del Producto #{product.id}</h2>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "160px 1fr",
            rowGap: 8,
          }}
        >
          <dt>
            <strong>UpcCode:</strong>
          </dt>
          <dd>{String(product.upcCode).padStart(12, "0")}</dd>

          <dt>
            <strong>UpcDescription:</strong>
          </dt>
          <dd>{product.upcDescription}</dd>

          <dt>
            <strong>Categoría:</strong>
          </dt>
          <dd>{product.subCategory?.category?.code ?? "-"}</dd>

          <dt>
            <strong>SubCategoría:</strong>
          </dt>
          <dd>{product.subCategory?.code ?? "-"}</dd>

          <dt>
            <strong>DateAdded:</strong>
          </dt>
          <dd>{product.dateAdded}</dd>

          <dt>
            <strong>Updated Date:</strong>
          </dt>
          <dd>{product.updatedDate}</dd>

          <dt>
            <strong>AddedBy:</strong>
          </dt>
          <dd>{product.addedBy}</dd>

          <dt>
            <strong>ModifiedBy:</strong>
          </dt>
          <dd>{product.modifiedBy}</dd>
        </dl>

        <div style={{ marginTop: 18, textAlign: "right" }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: "8px 16px" }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
