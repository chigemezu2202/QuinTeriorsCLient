"use client";

import { Refine } from "@refinedev/core";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import React from "react";

import routerProvider from "@refinedev/nextjs-router";

import { Toaster } from "@/components/refine-ui/notification/toaster";
import { useNotificationProvider } from "@/components/refine-ui/notification/use-notification-provider";
import { authProviderClient } from "@providers/auth-provider/auth-provider.client";
import { dataProvider } from "@providers/data-provider";
import {
  FileText,
  GalleryHorizontal,
  Images,
  Inbox,
  Layers,
  LayoutGrid,
  ListTree,
  MessageSquareQuote,
  Settings,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

type RefineContextProps = {
  children: React.ReactNode;
};

export const RefineContext = ({ children }: RefineContextProps) => {
  const notificationProvider = useNotificationProvider();

  return (
    <RefineKbarProvider>
      <Refine
        dataProvider={dataProvider}
        notificationProvider={notificationProvider}
        authProvider={authProviderClient}
        routerProvider={routerProvider}
        resources={[
          {
            name: "dashboard",
            list: "/dashboard",
            meta: {
              canDelete: false,
              canEdit: false,
              canShow: false,
              canCreate: false,
              label: "Dashboard",
              navGroup: "Workspace",
              navLabel: "Overview",
              icon: <LayoutGrid />,
            },
          },
          {
            name: "leads",
            list: "/leads",
            create: "/leads/create",
            edit: "/leads/edit/:id",
            show: "/leads/show/:id",
            meta: {
              label: "Leads",
              navGroup: "Workspace",
              icon: <Inbox />,
            },
          },
          {
            name: "leads-trash",
            list: "/leads/trash",
            meta: {
              label: "Lead Trash",
              navGroup: "Workspace",
              navLabel: "Lead trash",
              icon: <Trash2 />,
            },
          },
          {
            name: "portfolio",
            list: "/portfolio",
            create: "/portfolio/create",
            edit: "/portfolio/edit/:id",
            show: "/portfolio/show/:id",
            meta: {
              label: "Portfolio",
              navGroup: "Website",
              icon: <GalleryHorizontal />,
            },
          },
          {
            name: "gallery",
            list: "/gallery",
            create: "/gallery/create",
            edit: "/gallery/edit/:id",
            show: "/gallery/show/:id",
            meta: {
              label: "Gallery",
              navGroup: "Website",
              icon: <Images />,
            },
          },
          {
            name: "services",
            list: "/services",
            create: "/services/create",
            edit: "/services/edit/:id",
            show: "/services/show/:id",
            meta: {
              label: "Services",
              navGroup: "Website",
              icon: <Layers />,
            },
          },
          {
            name: "service-items",
            list: "/service-items",
            create: "/service-items/create",
            edit: "/service-items/edit/:id",
            show: "/service-items/show/:id",
            meta: {
              label: "Service Items",
              navGroup: "Website",
              navLabel: "Service items",
              icon: <ListTree />,
            },
          },
          {
            name: "testimonials",
            list: "/testimonials",
            create: "/testimonials/create",
            edit: "/testimonials/edit/:id",
            show: "/testimonials/show/:id",
            meta: {
              label: "Testimonials",
              navGroup: "Website",
              icon: <MessageSquareQuote />,
            },
          },
          {
            name: "pages",
            list: "/pages",
            create: "/pages/create",
            edit: "/pages/edit/:id",
            show: "/pages/show/:id",
            meta: {
              label: "Pages",
              navGroup: "Website",
              icon: <FileText />,
            },
          },
          {
            name: "uploads",
            list: "/uploads",
            create: "/uploads/create",
            edit: "/uploads/edit/:id",
            show: "/uploads/show/:id",
            meta: {
              label: "Uploads",
              navGroup: "Website",
              navLabel: "Media library",
              icon: <Upload />,
            },
          },
          {
            name: "admins",
            list: "/admins",
            create: "/admins/create",
            edit: "/admins/edit/:id",
            show: "/admins/show/:id",
            meta: {
              label: "Admins",
              navGroup: "Administration",
              navLabel: "Administrators",
              icon: <Users />,
            },
          },
          {
            name: "settings",
            list: "/settings",
            create: "/settings/create",
            edit: "/settings/edit/:id",
            show: "/settings/show/:id",
            meta: {
              canDelete: false,
              label: "Settings",
              navGroup: "Administration",
              icon: <Settings />,
            },
          },
        ]}
        options={{
          title: { text: "QuinTeriors", icon: <span className="brand-name">Q</span> },
          syncWithLocation: true,
          warnWhenUnsavedChanges: true,
        }}
      >
        {children}
        <Toaster />
        <RefineKbar />
      </Refine>
    </RefineKbarProvider>
  );
};
