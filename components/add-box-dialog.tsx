"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addBox } from "@/app/admin/boxes/actions";
import { Plus } from "lucide-react";

export function AddBoxDialog() {
  const [open, setOpen] = useState(false);
  const [boxId, setBoxId] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!boxId.trim()) {
      setError("ID boxu je povinné");
      return;
    }

    setIsLoading(true);
    const result = await addBox(boxId.trim(), title.trim());
    setIsLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setBoxId("");
      setTitle("");
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Přidat box
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Přidat nový box</DialogTitle>
          <DialogDescription>
            Zadejte ID vašeho IoT zařízení pro sběr zpětné vazby
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="boxId">ID boxu</Label>
            <Input
              id="boxId"
              placeholder="např. box-001"
              value={boxId}
              onChange={(e) => setBoxId(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Název boxu</Label>
            <Input
              id="title"
              placeholder="např. Recepce hlavní budova"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Zrušit
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Přidávám..." : "Přidat"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
