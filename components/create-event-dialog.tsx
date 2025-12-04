"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { CalendarIcon, Check, ChevronsUpDown, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { createEvent } from "@/app/events/actions";
import { Box } from "@/types/database";

const formSchema = z.object({
  title: z.string().min(2, {
    message: "Název musí mít alespoň 2 znaky.",
  }),
  boxId: z.string().min(1, {
    message: "Prosím vyberte box.",
  }),
  dateRange: z.object({
    from: z.date(),
    to: z.date(),
  }),
  labelA: z.string().optional(),
  labelB: z.string().optional(),
  labelC: z.string().optional(),
  labelD: z.string().optional(),
});

interface CreateEventDialogProps {
  boxes: Box[];
}

export function CreateEventDialog({ boxes }: CreateEventDialogProps) {
  const [open, setOpen] = useState(false);
  const [openCombobox, setOpenCombobox] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema as any),
    defaultValues: {
      title: "",
      labelA: "",
      labelB: "",
      labelC: "",
      labelD: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const result = await createEvent({
      title: values.title,
      boxId: values.boxId,
      dateStart: values.dateRange.from,
      dateEnd: values.dateRange.to,
      labelA: values.labelA,
      labelB: values.labelB,
      labelC: values.labelC,
      labelD: values.labelD,
    });

    if (result.error) {
      // Handle error (could add a toast here)
      console.error(result.error);
    } else {
      setOpen(false);
      form.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="cursor-pointer">
          <Plus className="mr-2 h-4 w-4" />
          Přidat event
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Vytvořit nový event</DialogTitle>
          <DialogDescription>
            Vyplňte podrobnosti pro nový event.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Název eventu</FormLabel>
                  <FormControl>
                    <Input placeholder="např. Letní kampaň" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="boxId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Box</FormLabel>
                  <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? boxes.find((box) => box.id === field.value)
                                ?.title ||
                              boxes.find((box) => box.id === field.value)?.id
                            : "Vyberte box"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[200px] p-0">
                      <Command>
                        <CommandInput placeholder="Hledat box..." />
                        <CommandList>
                          <CommandEmpty>Žádný box nenalezen.</CommandEmpty>
                          <CommandGroup>
                            {boxes.map((box) => (
                              <CommandItem
                                value={box.title || box.id}
                                key={box.id}
                                onSelect={() => {
                                  form.setValue("boxId", box.id);
                                  setOpenCombobox(false);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    box.id === field.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {box.title || box.id}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateRange"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Datum trvání</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {format(field.value.from, "PPP", {
                                  locale: cs,
                                })}{" "}
                                {" - "}
                                {format(field.value.to, "PPP", { locale: cs })}
                              </>
                            ) : (
                              format(field.value.from, "PPP", { locale: cs })
                            )
                          ) : (
                            <span>Vyberte datum</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={
                          field.value
                            ? { from: field.value.from, to: field.value.to }
                            : undefined
                        }
                        onSelect={(range) => {
                          if (range?.from) {
                            field.onChange({
                              from: range.from,
                              to: range.to || range.from,
                            });
                          }
                        }}
                        disabled={(date) => date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="labelA"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tlačítko A</FormLabel>
                    <FormControl>
                      <Input placeholder="např. Espresso" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="labelB"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tlačítko B</FormLabel>
                    <FormControl>
                      <Input placeholder="např. Cappuccino" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="labelC"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tlačítko C</FormLabel>
                    <FormControl>
                      <Input placeholder="např. Latte" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="labelD"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tlačítko D</FormLabel>
                    <FormControl>
                      <Input placeholder="např. Americano" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit">Vytvořit event</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
