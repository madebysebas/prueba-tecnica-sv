"use client";

import { useEffect, useState, FormEvent } from "react";
import type {
  Category,
  Product,
  ProductFormPayload,
  SubCategory,
} from "../types/catalog";
import { fetchSubCategoriesByCategory } from "../lib/api";
import { formatUtcIsoNow } from "../lib/auth";

interface ProductFormProps {
  categories: Category[];
  existingProducts: Product[];
  initialProduct?: Product | null;
  currentUsername: string;
  onSubmit: (payload: ProductFormPayload) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({
  categories,
  existingProducts,
  initialProduct,
  currentUsername,
  onSubmit,
  onCancel,
}: ProductFormProps) {
  const initialCategoryCode =
    initialProduct?.subCategory?.category?.code || categories[0]?.code || "";
  const initialSubCategoryCode = initialProduct?.subCategory?.code || "";

  const [upcCode, setUpcCode] = useState(
    initialProduct ? String(initialProduct.upcCode).padStart(12, "0") : "",
  );
  const [upcDescription, setUpcDescription] = useState(
    initialProduct?.upcDescription || "",
  );
  const [categoryCode, setCategoryCode] = useState(initialCategoryCode);
  const [subCategoryCode, setSubCategoryCode] = useState(
    initialSubCategoryCode,
  );
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);

  const now = formatUtcIsoNow();
  const [dateAdded, setDateAdded] = useState(initialProduct?.dateAdded || now);
  const [updatedDate, setUpdatedDate] = useState(now);
  const [addedBy, setAddedBy] = useState(
    initialProduct?.addedBy || currentUsername,
  );
  const [modifiedBy, setModifiedBy] = useState(currentUsername);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    if (!categoryCode) {
      setSubCategories([]);
      return;
    }

    fetchSubCategoriesByCategory(categoryCode)
      .then((subs) => {
        if (!active) return;
        setSubCategories(subs);
        if (!subs.some((s) => s.code === subCategoryCode)) {
          setSubCategoryCode(subs[0]?.code || "");
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Error al cargar subcategorías",
        );
      });

    return () => {
      active = false;
    };
  }, [categoryCode]);

  function handleCategoryChange(nextCategoryCode: string) {
    setCategoryCode(nextCategoryCode);
    setSubCategoryCode("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanUpc = upcCode.trim();
    if (!/^\d{12}$/.test(cleanUpc)) {
      setError(
        "El campo upcCode es obligatorio y debe tener exactamente 12 dígitos.",
      );
      return;
    }
    if (!categoryCode.trim()) {
      setError("El campo categoryCode es obligatorio.");
      return;
    }
    if (!subCategoryCode.trim()) {
      setError("El campo subCategoryCode es obligatorio.");
      return;
    }
    if (!upcDescription.trim()) {
      setError("El campo upcDescription es obligatorio.");
      return;
    }

    const duplicated = existingProducts.find(
      (p) =>
        String(p.upcCode).padStart(12, "0") === cleanUpc &&
        p.id !== initialProduct?.id,
    );
    if (duplicated) {
      setError(`El código UPC ${cleanUpc} ya existe en el catálogo.`);
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        upcCode: cleanUpc,
        upcDescription: upcDescription.trim(),
        categoryCode: categoryCode.trim(),
        subCategoryCode: subCategoryCode.trim(),
        dateAdded: dateAdded.trim() || formatUtcIsoNow(),
        updatedDate: updatedDate.trim() || formatUtcIsoNow(),
        addedBy: addedBy.trim() || currentUsername,
        modifiedBy: modifiedBy.trim() || currentUsername,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar producto",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: 20,
        borderRadius: 8,
        marginBottom: 24,
        background: "#fafafa",
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        {initialProduct
          ? `Editar Producto #${initialProduct.id}`
          : "Nuevo Producto"}
      </h2>

      <form
        onSubmit={handleSubmit}
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>UpcCode (12 dígitos)*</span>
          <input
            type="text"
            value={upcCode}
            onChange={(e) => setUpcCode(e.target.value)}
            maxLength={12}
            required
            style={{ padding: 8 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>UpcDescription*</span>
          <input
            type="text"
            value={upcDescription}
            onChange={(e) => setUpcDescription(e.target.value)}
            required
            style={{ padding: 8 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>Categoría (CategoryCode)*</span>
          <select
            value={categoryCode}
            onChange={(e) => handleCategoryChange(e.target.value)}
            required
            style={{ padding: 8 }}
          >
            <option value="">Selecciona categoría</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.code}>
                {cat.code}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>SubCategoría (SubCategoryCode)*</span>
          <select
            value={subCategoryCode}
            onChange={(e) => setSubCategoryCode(e.target.value)}
            required
            disabled={!categoryCode}
            style={{ padding: 8 }}
          >
            <option value="">Selecciona subcategoría</option>
            {subCategories.map((sub) => (
              <option key={sub.id} value={sub.code}>
                {sub.code}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>DateAdded (UTC ISO 8601)</span>
          <input
            type="text"
            value={dateAdded}
            onChange={(e) => setDateAdded(e.target.value)}
            style={{ padding: 8 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>Updated Date (UTC ISO 8601)</span>
          <input
            type="text"
            value={updatedDate}
            onChange={(e) => setUpdatedDate(e.target.value)}
            style={{ padding: 8 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>AddedBy</span>
          <input
            type="text"
            value={addedBy}
            onChange={(e) => setAddedBy(e.target.value)}
            style={{ padding: 8 }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span>ModifiedBy</span>
          <input
            type="text"
            value={modifiedBy}
            onChange={(e) => setModifiedBy(e.target.value)}
            style={{ padding: 8 }}
          />
        </label>

        {error && (
          <pre
            style={{
              gridColumn: "1 / -1",
              background: "#fee",
              color: "#900",
              padding: 10,
              fontSize: 12,
              whiteSpace: "pre-wrap",
            }}
          >
            {error}
          </pre>
        )}

        <div
          style={{
            gridColumn: "1 / -1",
            display: "flex",
            gap: 10,
            justifyContent: "flex-end",
          }}
        >
          <button
            type="button"
            onClick={onCancel}
            style={{ padding: "8px 14px" }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{ padding: "8px 14px" }}
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}
