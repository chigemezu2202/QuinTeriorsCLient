"use client";

import dataProviderSimpleRest, { axiosInstance } from "@refinedev/simple-rest";
import Cookies from "js-cookie";
import type {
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

// ✅ OVERRIDE ONLY WHAT IS BROKEN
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
        const res = await authHttpClient.get(`${API_URL}/${resource}/${id}`);

        return {
            data: res.data.data || res.data, // 👈 depending on your successResponse
        };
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
