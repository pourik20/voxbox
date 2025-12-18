"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { cs } from "date-fns/locale";
import { CalendarIcon, Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { updateEvent } from "@/app/events/actions";
import { Box, Event } from "@/types/database";

const formSchema = z
  .object({
    title: z.string().min(2, {
      message: "Název musí mít alespoň 2 znaky.",
    }),
    boxId: z.string().min(1, {
      message: "Prosím vyberte box.",
    }),
    dateStart: z.date(),
    dateEnd: z.date(),
    labelA: z.string().optional(),
    labelB: z.string().optional(),
    labelC: z.string().optional(),
    labelD: z.string().optional(),
  })
  .refine((data) => data.dateEnd > data.dateStart, {
    message: "Datum konce musí být později než datum začátku",
    path: ["dateEnd"],
  });

interface EditEventDialogProps {
  event: Event;
  boxes: Box[]; // We need boxes to allow changing the box
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditEventDialog({ event, boxes, open, onOpenChange }: EditEventDialogProps) {
  const [openCombobox, setOpenCombobox] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema as any),
    defaultValues: {
      title: event.title || "",
      boxId: event.box_id || "",
      dateStart: event.date_start ? new Date(event.date_start) : new Date(),
      dateEnd: event.date_end ? new Date(event.date_end) : new Date(),
      labelA: event.label_a || "",
      labelB: event.label_b || "",
      labelC: event.label_c || "",
      labelD: event.label_d || "",
    },
  });

  // Reset form when event changes
  useEffect(() => {
    if (open) {
      form.reset({
        title: event.title || "",
        boxId: event.box_id || "",
        dateStart: event.date_start ? new Date(event.date_start) : new Date(),
        dateEnd: event.date_end ? new Date(event.date_end) : new Date(),
        labelA: event.label_a || "",
        labelB: event.label_b || "",
        labelC: event.label_c || "",
        labelD: event.label_d || "",
      });
    }
  }, [event, open, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    // Helper to format date as YYYY-MM-DDTHH:mm:ss.sss (Local Time)
    const toLocalISO = (date: Date) => {
      const pad = (n: number) => n.toString().padStart(2, "0");
      const yyyy = date.getFullYear();
      const MM = pad(date.getMonth() + 1);
      const dd = pad(date.getDate());
      const hh = pad(date.getHours());
      const mm = pad(date.getMinutes());
      const ss = pad(date.getSeconds());
      const ms = date.getMilliseconds().toString().padStart(3, "0");
      return `${yyyy}-${MM}-${dd}T${hh}:${mm}:${ss}.${ms}`;
    };

    const result = await updateEvent(event.id, {
      title: values.title,
      box_id: values.boxId,
      date_start: toLocalISO(values.dateStart),
      date_end: toLocalISO(values.dateEnd),
      label_a: values.labelA || null,
      label_b: values.labelB || null,
      label_c: values.labelC || null,
      label_d: values.labelD || null,
    });

    if (result.error) {
      console.error(result.error);
    } else {
      onOpenChange(false);
    }
  }

  // Helper to update time on a date object
  const setTime = (date: Date | undefined, timeString: string): Date | undefined => {
    if (!date) return undefined;
    if (!timeString) return date;
    const [hours, minutes] = timeString.split(":").map(Number);
    const newDate = new Date(date);
    newDate.setHours(hours);
    newDate.setMinutes(minutes);
    return newDate;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Upravit event</DialogTitle>
          <DialogDescription>Upravte podrobnosti eventu.</DialogDescription>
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
                            ? boxes.find((box) => box.id === field.value)?.title ||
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
                                    box.id === field.value ? "opacity-100" : "opacity-0"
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
              name="dateStart"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Datum a čas začátku</FormLabel>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal flex-1",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "P", { locale: cs })
                            ) : (
                              <span>Vyberte datum</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                            if (date) {
                              if (field.value) {
                                date.setHours(field.value.getHours());
                                date.setMinutes(field.value.getMinutes());
                              }
                              field.onChange(date);
                            }
                          }}
                          disabled={(date) => date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Input
                      type="time"
                      className="w-[110px]"
                      value={field.value ? format(field.value, "HH:mm") : ""}
                      onChange={(e) => {
                        const newDate = setTime(field.value || new Date(), e.target.value);
                        if (newDate) field.onChange(newDate);
                      }}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateEnd"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Datum a čas konce</FormLabel>
                  <div className="flex gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal flex-1",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "P", { locale: cs })
                            ) : (
                              <span>Vyberte datum</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                            if (date) {
                              if (field.value) {
                                date.setHours(field.value.getHours());
                                date.setMinutes(field.value.getMinutes());
                              }
                              field.onChange(date);
                            }
                          }}
                          disabled={(date) => date < new Date("1900-01-01")}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <Input
                      type="time"
                      className="w-[110px]"
                      value={field.value ? format(field.value, "HH:mm") : ""}
                      onChange={(e) => {
                        const newDate = setTime(field.value || new Date(), e.target.value);
                        if (newDate) field.onChange(newDate);
                      }}
                    />
                  </div>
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
              <Button type="submit" className="cursor-pointer">
                Uložit změny
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
