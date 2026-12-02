"use client";

import { useState } from "react";
import { runInitialLoad } from "../lib/api";

interface InitialLoadButtonProps {
  onLoaded?: () => Promise<void> | void;
  compact?: boolean;
}

export function InitialLoadButton({
  onLoaded,
  compact = false,
}: InitialLoadButtonProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    setStatusMessage(null);
    setErrorMessage(null);

    try {
      const res = await runInitialLoad();
      setStatusMessage(
        `${res.message}: ${res.summary.categoriesCreated} categorías, ${res.summary.subCategoriesCreated} subcategorías, ${res.summary.productsCreated} productos.`,
      );
      if (onLoaded) {
        await onLoaded();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Error en carga inicial",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={compact ? undefined : { textAlign: "center", marginTop: 8 }}>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        style={{ padding: "8px 14px", cursor: "pointer" }}
      >
        {loading ? "Cargando..." : "Ejecutar carga inicial (POST /load)"}
      </button>

      {statusMessage && (
        <p style={{ color: "#14532d", fontSize: 13, marginTop: 8 }}>
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <pre
          style={{
            maxWidth: 460,
            margin: compact ? "8px 0 0" : "10px auto 0",
            background: "#fee",
            color: "#900",
            padding: 10,
            fontSize: 12,
            whiteSpace: "pre-wrap",
            textAlign: "left",
          }}
        >
          {errorMessage}
        </pre>
      )}
    </div>
  );
}
