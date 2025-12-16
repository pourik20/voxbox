"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { updateBox } from "@/app/admin/boxes/actions";
import { Box } from "@/types/database";

const formSchema = z.object({
  title: z.string().min(2, {
    message: "Název musí mít alespoň 2 znaky.",
  }),
});

interface EditBoxDialogProps {
  box: Box;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditBoxDialog({ box, open, onOpenChange }: EditBoxDialogProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema as any),
    defaultValues: {
      title: box.title || "",
    },
  });

  // Reset form when box changes
  useEffect(() => {
    if (open) {
      form.reset({
        title: box.title || "",
      });
    }
  }, [box, open, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await updateBox(box.id, {
      title: values.title,
    });

    if (result.error) {
      console.error(result.error);
    } else {
      onOpenChange(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Upravit box</DialogTitle>
          <DialogDescription>Upravte název boxu.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Název boxu</FormLabel>
                  <FormControl>
                    <Input placeholder="např. Kuchyňka" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit">Uložit změny</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
