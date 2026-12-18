import { useDelete, useInvalidate } from "@refinedev/core";

import { WorkspaceActions } from "@/components/refine-ui/layout/workspace-actions";
import { serviceErrorNotification } from "./service";

export function ServiceActions({ resource, id, name }: {
  resource: "services" | "service-items";
  id: string | number;
  name: string;
}) {
  const isItem = resource === "service-items";
  const label = isItem ? "service item" : "service";
  const invalidate = useInvalidate();
  const { mutate, mutation } = useDelete({ mutationOptions: { retry: false, networkMode: "always" } });

  function remove() {
    mutate({
      resource,
      id,
      invalidates: ["all"],
      successNotification: { type: "success", message: isItem ? "Service item deleted" : "Service deleted" },
      errorNotification: serviceErrorNotification,
    }, {
      onSuccess: () => {
        if (isItem) return;
        for (const resource of ["leads", "leads-trash", "service-items"]) {
          void invalidate({ resource, invalidates: ["all"] });
        }
      },
      onError: (error) => {
        if (error.response?.status === 404) void invalidate({ resource, invalidates: ["all"] });
      },
    });
  }

  return (
    <WorkspaceActions
      resource={resource}
      id={id}
      label={label}
      name={name}
      deleting={mutation.isPending}
      onDelete={remove}
      deleteDescription={isItem
        ? "This removes the item from its service. The service and its other items will be kept."
        : "This permanently deletes the service and all its service items. Related leads will be kept without a linked service. This cannot be undone."}
    />
  );
}
