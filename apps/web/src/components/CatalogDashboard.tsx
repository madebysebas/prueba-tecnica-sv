"use client";

import { useEffect, useState, useCallback } from "react";
import type { Category, Product, ProductFormPayload } from "../types/catalog";
import {
  clearStoredToken,
  getStoredToken,
  parseJwtPayload,
  type SessionPayload,
} from "../lib/auth";
import {
  createProductRequest,
  deleteProductRequest,
  fetchCategories,
  fetchProductById,
  fetchProducts,
  updateProductRequest,
} from "../lib/api";
import { LoginForm } from "./LoginForm";
import { ProductForm } from "./ProductForm";
import { ProductDetailModal } from "./ProductDetailModal";
import { ProductsTable } from "./ProductsTable";
import { InitialLoadButton } from "./InitialLoadButton";

export function CatalogDashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [ready, setReady] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const loadCatalog = useCallback(async () => {
    setLoadingData(true);
    setErrorMessage(null);
    try {
      const [prods, cats] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Error al cargar catálogo",
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredToken();
    if (stored) {
      setToken(stored);
      setSession(parseJwtPayload(stored));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (token) {
      loadCatalog();
    }
  }, [token, loadCatalog]);

  function handleLoginSuccess(newToken: string) {
    setToken(newToken);
    setSession(parseJwtPayload(newToken));
  }

  function handleLogout() {
    clearStoredToken();
    setToken(null);
    setSession(null);
    setProducts([]);
    setCategories([]);
    setEditingProduct(null);
    setShowCreateForm(false);
    setSelectedProduct(null);
    setStatusMessage(null);
    setErrorMessage(null);
  }

  async function handleViewDetail(id: number) {
    setErrorMessage(null);
    try {
      const detail = await fetchProductById(id);
      setSelectedProduct(detail);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Error al obtener detalle",
      );
    }
  }

  async function handleCreate(payload: ProductFormPayload) {
    await createProductRequest(payload);
    setShowCreateForm(false);
    setStatusMessage("Producto creado correctamente.");
    await loadCatalog();
  }

  async function handleUpdate(payload: ProductFormPayload) {
    if (!editingProduct) return;
    await updateProductRequest(editingProduct.id, payload);
    setEditingProduct(null);
    setStatusMessage("Producto actualizado correctamente.");
    await loadCatalog();
  }

  async function handleDelete(product: Product) {
    const confirmed = window.confirm(
      `¿Seguro que deseas eliminar el producto "${product.upcDescription}" (${product.upcCode})?`,
    );
    if (!confirmed) return;

    setErrorMessage(null);
    try {
      await deleteProductRequest(product.id);
      setStatusMessage(`Producto #${product.id} eliminado.`);
      await loadCatalog();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Error al eliminar producto",
      );
    }
  }

  if (!ready) {
    return <div style={{ padding: 24 }}>Cargando sesión...</div>;
  }

  if (!token) {
    return (
      <div>
        <LoginForm onSuccess={handleLoginSuccess} />
        <InitialLoadButton />
      </div>
    );
  }

  const isAdmin = session?.role === "admin";

  return (
    <main style={{ maxWidth: 1100, margin: "24px auto", padding: "0 16px" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #ddd",
          paddingBottom: 12,
          marginBottom: 20,
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>Catálogo de Productos UPC</h1>
          <small style={{ color: "#555" }}>
            Usuario: <strong>{session?.username}</strong> | Rol:{" "}
            <strong>{session?.role}</strong>
          </small>
        </div>

        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <InitialLoadButton onLoaded={loadCatalog} compact />
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setShowCreateForm((prev) => !prev);
              }}
              style={{ padding: "8px 14px", cursor: "pointer" }}
            >
              {showCreateForm ? "Cerrar formulario" : "+ Nuevo producto"}
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            style={{ padding: "8px 14px", cursor: "pointer" }}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {statusMessage && (
        <div
          style={{
            background: "#e8f7ee",
            color: "#14532d",
            padding: 12,
            borderRadius: 6,
            marginBottom: 16,
          }}
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <pre
          style={{
            background: "#fee",
            color: "#900",
            padding: 12,
            borderRadius: 6,
            marginBottom: 16,
            whiteSpace: "pre-wrap",
            fontSize: 12,
          }}
        >
          {errorMessage}
        </pre>
      )}

      {isAdmin && (showCreateForm || editingProduct) && (
        <ProductForm
          categories={categories}
          existingProducts={products}
          initialProduct={editingProduct}
          currentUsername={session?.username || "admin"}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowCreateForm(false);
            setEditingProduct(null);
          }}
        />
      )}

      {loadingData ? (
        <p>Cargando productos...</p>
      ) : (
        <ProductsTable
          products={products}
          isAdmin={isAdmin}
          onViewDetail={handleViewDetail}
          onEdit={(product) => {
            setShowCreateForm(false);
            setEditingProduct(product);
          }}
          onDelete={handleDelete}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </main>
  );
}
