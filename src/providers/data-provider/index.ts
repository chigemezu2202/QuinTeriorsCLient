"use client";

import dataProviderSimpleRest, { axiosInstance } from "@refinedev/simple-rest";
import Cookies from "js-cookie";
import type {
    BaseRecord,
    CreateParams,
    DeleteOneParams,
    UpdateParams,
    GetListParams,
    GetOneParams,
    GetListResponse,
    GetOneResponse,
} from "@refinedev/core";

// 1. Get the base domain and provide a safe fallback for local development
const BASE_DOMAIN = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// 2. Safely combine them using a clean URL formatting check
const API_URL = `${BASE_DOMAIN.replace(/\/$/, "")}/api/v1`;

const authHttpClient = axiosInstance;

// ✅ AUTH INTERCEPTOR
authHttpClient.interceptors.request.use((config) => {
    const auth = Cookies.get("auth");

    if (auth) {
        try {
            const parsed = JSON.parse(auth) as { token?: string };
            if (parsed?.token) {
                if (!config.headers) {
                    config.headers = {} as any;
                }

                if (typeof (config.headers as any).set === "function") {
                    (config.headers as any).set("Authorization", `Bearer ${parsed.token}`);
                } else {
                    (config.headers as Record<string, string>)["Authorization"] =
                        `Bearer ${parsed.token}`;
                }
            }
        } catch {
            // ignore invalid auth cookie
        }
    }

    return config;
});

// ✅ BASE PROVIDER
const baseProvider = dataProviderSimpleRest(API_URL, authHttpClient);

// Settings is a single record. Only updates take an ID.
async function getSettings() {
    const { data } = await authHttpClient.get(`${API_URL}/settings`);
    return data.data;
}

async function getServices(page: number, limit: number, category?: string) {
    const { data } = await authHttpClient.get<{ data: { items: BaseRecord[]; total: number } }>(`${API_URL}/services`, {
        params: { page, limit, category },
    });
    return { data: data.data.items, total: data.data.total };
}

// The API only supports collection reads. Stop as soon as the service is found.
async function getService(id: GetOneParams["id"]) {
    const limit = 100;
    if (/^[1-9]\d*$/.test(String(id))) {
        for (let page = 1; ; page++) {
            const result = await getServices(page, limit);
            const service = result.data.find((item) => String(item.id) === String(id));
            if (service) return { data: service };
            if (!result.data.length || page * limit >= result.total) break;
        }
    }
    throw Object.assign(new Error("Service not found"), { statusCode: 404 });
}
const putResources = new Set(["services", "service-items", "testimonials", "portfolio", "gallery", "uploads", "pages", "admins"]);

// The admin route is plural, while the API mounts the upload router at /upload.
const resourcePath = (resource: string) => resource === "uploads" ? "upload" : resource;

export const dataProvider = {
    ...baseProvider,

    getList: async (params: GetListParams): Promise<GetListResponse<any>> => {

        const { resource, pagination, filters, sorters } = params;
        const page = pagination?.currentPage || 1;
        const limit = pagination?.pageSize || 10;

        // 🌟 1. Extract Sorting values
        const sortField = sorters?.[0]?.field;
        const sortOrder = sorters?.[0]?.order;

        // 🌟 2. Map Refine filters to backend string inputs
        // Refine UI search inputs typically use 'contains'. Status uses 'eq'.
        // const searchFilter = filters?.find((f) => 'operator' in f && f.operator === "contains");
        // const statusFilter = filters?.find((f) => 'operator' in f && f.operator === "eq" && f.field === "status");
        // inside dataProvider.getList logic:
        const searchFilter = filters?.find(
            (f) => "field" in f && f.field === "search" && f.operator === "contains"
        );
        const statusFilter = filters?.find(
            (f) => "field" in f && f.field === "status" && f.operator === "eq"
        );


        const search = searchFilter && 'value' in searchFilter ? String(searchFilter.value) : undefined;
        const status = statusFilter && 'value' in statusFilter ? String(statusFilter.value) : undefined;

        if (resource === "settings") {
            return { data: [await getSettings()], total: 1 };
        }

        if (resource === "admins") {
            const role = filters?.find((f) => "field" in f && f.field === "role" && f.operator === "eq");
            const res = await authHttpClient.get(`${API_URL}/admins`, {
                params: { page, limit, search, role: role?.value, sortField, sortOrder },
            });
            return { data: res.data.data.items, total: res.data.data.total };
        }

        if (resource === "pages") {
            const published = filters?.find((f) => "field" in f && f.field === "is_published" && f.operator === "eq");
            const res = await authHttpClient.get(`${API_URL}/pages`, {
                params: { page, limit, search, is_published: published?.value, sortField, sortOrder },
            });
            return { data: res.data.data.items, total: res.data.data.total };
        }

        if (resource === "uploads") {
            const type = filters?.find((f) => "field" in f && f.field === "file_type" && f.operator === "eq");
            const res = await authHttpClient.get(`${API_URL}/upload`, {
                params: { page, limit, search, file_type: type?.value, includeTypes: 1, sortField, sortOrder },
            });
            const { items, total, types } = res.data.data;
            return { data: items, total, types };
        }

        if (resource === "services") {
            return getServices(page, limit, search);
        }

        if (resource === "testimonials" || resource === "portfolio" || resource === "gallery") {
            const eq = (field: string) => filters?.find((f) =>
                "field" in f && f.field === field && f.operator === "eq"
            )?.value;
            const extra = resource !== "testimonials"
                ? { category: eq("category"), includeCategories: params.meta?.includeCategories ? 1 : undefined }
                : { rating: eq("rating") };
            const res = await authHttpClient.get(`${API_URL}/${resource}`, {
                params: { page, limit, search, ...extra, is_featured: resource === "gallery" ? undefined : eq("is_featured"), sortField, sortOrder },
            });
            const { items, total, categories } = res.data.data;
            return { data: items, total, categories };
        }

        if (resource === "service-items") {
            const parent = filters?.find((f) => "field" in f && f.field === "service_id" && f.operator === "eq");
            const res = await authHttpClient.get(`${API_URL}/service-items`, {
                params: { page, limit, search, service_id: parent?.value, sortField, sortOrder },
            });
            return { data: res.data.data.items, total: res.data.data.total };
        }

        // Common query arguments for both routes
        const queryParams = { page, limit, sortField, sortOrder, search, status };

        
        // alert(`GET LIST RESOURCE = ${resource}`);
        if (resource === "leads-trash") {
            const res = await authHttpClient.get(
                `${API_URL}/leads/trash`, {
                params: queryParams, // 👈 Now applies sorting, searching, and filtering here too!
            });

            return {
                data: res.data.data.items,  // 👈 FIX HERE
                total: res.data.data.total,  // 👈 FIX HERE
            };
        }

        // Default fallback route
        const res = await authHttpClient.get(`${API_URL}/${resource}`, {
            params: queryParams, // 👈 Now applies sorting, searching, and filtering here too!,
        });
        return {
            data: res.data.data.items,   // 👈 FIX HERE
            total: res.data.data.total,  // 👈 FIX HERE
        };
    },

    getOne: async (params: GetOneParams): Promise<GetOneResponse<any>> => {
        const { resource, id } = params;
        if (resource === "settings") return { data: await getSettings() };
        if (resource === "services") return getService(id);
        const res = await authHttpClient.get(`${API_URL}/${resourcePath(resource)}/${id}`);

        return {
            data: res.data.data || res.data, // 👈 depending on your successResponse
        };
    },

    create: async <TData extends BaseRecord, TVariables>(params: CreateParams<TVariables>) => {
        if (!putResources.has(params.resource)) return baseProvider.create<TData, TVariables>(params);
        const path = params.resource === "uploads" ? "upload/image" : params.resource;
        const res = await authHttpClient.post(`${API_URL}/${path}`, params.variables);
        return { data: res.data.data as TData };
    },

    update: async <TData extends BaseRecord, TVariables>(params: UpdateParams<TVariables>) => {
        if (params.resource !== "settings" && !putResources.has(params.resource)) return baseProvider.update<TData, TVariables>(params);
        const res = await authHttpClient.put(`${API_URL}/${resourcePath(params.resource)}/${params.id}`, params.variables);
        return { data: res.data.data as TData };
    },

    deleteOne: async <TData extends BaseRecord, TVariables>(params: DeleteOneParams<TVariables>) => {
        if (!putResources.has(params.resource)) return baseProvider.deleteOne<TData, TVariables>(params);
        const res = await authHttpClient.delete(`${API_URL}/${resourcePath(params.resource)}/${params.id}`);
        return { data: res.data.data as TData };
    },

    restoreLead: async (id: number) => {
        const res = await authHttpClient.patch(
            `${API_URL}/leads/${id}/restore`
        );

        return {
            data: res.data.data,
        };
    },

};
