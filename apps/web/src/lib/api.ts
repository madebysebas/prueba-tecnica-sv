import type {
  Product,
  Category,
  ProductFormPayload,
  SubCategory,
} from "../types/catalog";
import { getStoredToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const JWT_SECRET = process.env.NEXT_PUBLIC_JWT_SECRET || "secret-de-prueba";

function getSecretHeader(): Record<string, string> {
  return { "X-Jwt-Secret": JWT_SECRET };
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const baseMessage = data?.message
      ? Array.isArray(data.message)
        ? data.message.join(" | ")
        : String(data.message)
      : `Error HTTP ${res.status}`;
    const detail = data?.detail ? `\nDetalle: ${data.detail}` : "";
    throw new Error(`${baseMessage}${detail}`);
  }

  return data as T;
}

export async function loginRequest(
  username: string,
  password: string,
): Promise<{ accessToken: string }> {
  const params = new URLSearchParams({ username, password });
  const res = await fetch(`${API_URL}/auth/login?${params.toString()}`, {
    method: "GET",
    headers: { ...getSecretHeader() },
    cache: "no-store",
  });

  return handleResponse<{ accessToken: string }>(res);
}

export async function runInitialLoad(): Promise<{
  message: string;
  summary: {
    totalRowsInCsv: number;
    categoriesCreated: number;
    subCategoriesCreated: number;
    productsCreated: number;
  };
}> {
  const res = await fetch(`${API_URL}/load`, {
    method: "POST",
    cache: "no-store",
  });

  return handleResponse(res);
}

export async function fetchProducts(): Promise<Product[]> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/products`, {
    method: "GET",
    headers: {
      ...getSecretHeader(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  return handleResponse<Product[]>(res);
}

export async function fetchProductById(id: number): Promise<Product> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: "GET",
    headers: {
      ...getSecretHeader(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  return handleResponse<Product>(res);
}

export async function fetchCategories(): Promise<Category[]> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/categories`, {
    method: "GET",
    headers: {
      ...getSecretHeader(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  return handleResponse<Category[]>(res);
}

export async function fetchSubCategoriesByCategory(
  categoryCode: string,
): Promise<SubCategory[]> {
  const token = getStoredToken();
  const res = await fetch(
    `${API_URL}/categories/${encodeURIComponent(categoryCode)}/subcategories`,
    {
      method: "GET",
      headers: {
        ...getSecretHeader(),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      cache: "no-store",
    },
  );
  return handleResponse<SubCategory[]>(res);
}

export async function createProductRequest(
  payload: ProductFormPayload,
): Promise<Product> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getSecretHeader(),
    },
    body: JSON.stringify({
      ...payload,
      token,
    }),
  });
  return handleResponse<Product>(res);
}

export async function updateProductRequest(
  id: number,
  payload: ProductFormPayload,
): Promise<Product> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/products/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getSecretHeader(),
    },
    body: JSON.stringify({
      ...payload,
      token,
    }),
  });
  return handleResponse<Product>(res);
}

export async function deleteProductRequest(
  id: number,
): Promise<{ deleted: boolean; id: number }> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}/products/${id}/delete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getSecretHeader(),
    },
    body: JSON.stringify({
      token,
    }),
  });
  return handleResponse<{ deleted: boolean; id: number }>(res);
}
