"use client";

import { Textarea } from "@/components/ui/textarea";
import { useList, useOne } from "@refinedev/core";
import { useForm } from "@refinedev/react-hook-form";
import { useRouter } from "next/navigation";

import { EditView, EditViewHeader } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Service = {
  id: string | number;
  name: string;
};

export default function LeadsEdit() {
  const router = useRouter();

  const {
    refineCore: { onFinish, query, formLoading },
    ...form
  } = useForm({
    refineCoreProps: {},
  });

  const lead = query?.data?.data;
  const savedServiceId = String(lead?.service_id ?? lead?.service?.id ?? "");
  const {
    result: { data: services },
    query: servicesQuery,
  } = useList<Service>({
    resource: "services",
    pagination: { pageSize: 100 },
  });

  // A lead can reference a service outside the first page of options.
  const needsSavedService = savedServiceId !== "" && !servicesQuery.isLoading &&
    !services.some((service) => String(service.id) === savedServiceId);
  const { result: savedService, query: savedServiceQuery } = useOne<Service>({
    resource: "services",
    id: savedServiceId,
    queryOptions: { enabled: needsSavedService, retry: false },
    errorNotification: false,
  });

  const serviceOptions = needsSavedService && savedService
    ? [savedService, ...services]
    : services;
  const selectedId = String(form.watch("service_id") ?? savedServiceId);
  const selectedService = serviceOptions.find((service) => String(service.id) === selectedId);
  const loadingServices = query?.isLoading || servicesQuery.isLoading || savedServiceQuery.isLoading;
  const canUpdate = lead && selectedService && !loadingServices && !formLoading && !form.formState.isSubmitting;

  function onSubmit(values: Record<string, unknown>) {
    if (!canUpdate) return;
    return onFinish({ ...values, service_id: Number(selectedId) }).catch(() => {
      // Refine displays the API error and sets any field errors.
    });
  }

  return (
    <EditView>
      <EditViewHeader />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ""}
                    placeholder="Enter name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ""}
                    placeholder="Enter phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    value={field.value || ""}
                    placeholder="Enter email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    value={field.value || ""}
                    placeholder="Enter message"
                    rows={6}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="service_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service</FormLabel>
                <Select
                  disabled={loadingServices}
                  value={selectedService ? selectedId : ""}
                  onValueChange={(value) => {
                    // Ignore empty changes while Radix mounts the async options.
                    if (value) field.onChange(Number(value));
                  }}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue
                        placeholder={loadingServices ? "Loading services..." : "Select a service"}
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {serviceOptions.map((service) => (
                      <SelectItem key={service.id} value={String(service.id)}>
                        {service.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage>
                  {!loadingServices && !selectedService && "Select a service before updating this lead."}
                </FormMessage>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || "new"}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={!canUpdate}
            >
              {form.formState.isSubmitting ? "Updating..." : "Update"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </EditView>
  );
}
