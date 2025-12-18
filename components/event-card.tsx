"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CalendarDays, Users, Box as BoxIcon } from "lucide-react";
import Link from "next/link";
import type { Event as EventType } from "@/types/database";

interface EventCardProps {
  event: EventType & {
    box_name?: string;
    response_count?: number;
    is_active?: boolean;
  };
  userEmail?: string;
  userAvatar?: string;
  userName?: string;
  boxes?: Box[];
}

import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { DeleteAlertDialog } from "@/components/delete-alert-dialog";
import { deleteEvent } from "@/app/events/actions";
import { EditEventDialog } from "@/components/edit-event-dialog";
import { Box } from "@/types/database";
import { useUser } from "@/components/providers/user-provider";
import { SystemRole } from "@/types/database";

// ... existing imports

export function EventCard({ event, userEmail, userAvatar, userName, boxes = [] }: EventCardProps) {
  const { user, hasRole } = useUser();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);

  const handleDelete = async () => {
    await deleteEvent(event.id);
    setShowDeleteDialog(false);
  };

  return (
    <>
      <div className="relative group">
        <Link href={`/events/${event.id}`} className="block">
          <Card className="group-hover:shadow-lg transition-all duration-200 cursor-pointer h-full">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-xl mb-2 pr-8">
                    {event.title || "Nepojmenovaný event"}
                  </CardTitle>
                  {/* ... existing description ... */}
                  <CardDescription className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <BoxIcon className="h-4 w-4" />
                      {event.box_name}
                    </div>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5 border">
                        <AvatarImage src={userAvatar} alt={userEmail || "User"} />
                        <AvatarFallback className="text-[8px]">
                          {userEmail?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs">{userName || userEmail}</span>
                    </div>
                  </CardDescription>
                </div>
                <Badge
                  variant={event.is_active ? "default" : "secondary"}
                  className={
                    event.is_active
                      ? "shrink-0 bg-green-600 hover:bg-green-700 mr-6"
                      : "shrink-0 mr-6"
                  }
                >
                  {event.is_active ? "Aktivní" : "Neaktivní"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {/* ... existing content ... */}
              <div className="grid grid-cols-2 gap-4">
                {/* Response count */}
                <div className="flex flex-col items-center p-4 rounded-lg border h-[140px]">
                  <div className="p-2 bg-muted rounded-full mb-3">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="text-sm font-medium mb-2">Celkem odpovědí</div>
                  <div className="text-3xl font-bold mt-auto">{event.response_count || 0}</div>
                </div>

                {/* Date range display */}
                <div className="flex flex-col items-center p-4 bg-background rounded-lg border h-[140px]">
                  <div className="p-2 bg-muted rounded-full mb-3">
                    <CalendarDays className="h-5 w-5 text-muted-foreground" />
                  </div>
                  {/* <div className="text-sm font-medium mb-2">
                    {event.date_start && event.date_end
                      ? "Období eventu"
                      : event.date_start
                      ? "Datum začátku"
                      : "Datum eventu"}
                  </div> */}
                  <div className="mt-auto w-full flex flex-col items-center justify-center gap-1">
                    {event.date_start && event.date_end ? (
                      <>
                        <div className="text-sm font-semibold text-center leading-tight">
                          {new Date(event.date_start).toLocaleString("cs-CZ", {
                            day: "numeric",
                            month: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <div className="text-muted-foreground text-xs">↓</div>
                        <div className="text-sm font-semibold text-center leading-tight">
                          {new Date(event.date_end).toLocaleString("cs-CZ", {
                            day: "numeric",
                            month: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </>
                    ) : event.date_start ? (
                      <div className="text-sm font-semibold">
                        {new Date(event.date_start).toLocaleString("cs-CZ", {
                          day: "numeric",
                          month: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    ) : (
                      <div className="text-sm font-semibold text-muted-foreground">—</div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {(hasRole(SystemRole.OWNER) || hasRole(SystemRole.ADMIN) || user?.id === event.user_id) && (
          <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-muted cursor-pointer">
                  <span className="sr-only">Otevřít menu</span>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                  <Pencil className="mr-1 h-4 w-4" />
                  Upravit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  <Trash2 className="mr-1 h-4 w-4 text-destructive" />
                  Odstranit
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <EditEventDialog
        event={event}
        boxes={boxes}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      <DeleteAlertDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        title="Smazat event?"
        description="Tato akce je nevratná. Opravdu chcete smazat tento event a všechna jeho data?"
      />
    </>
  );
}
