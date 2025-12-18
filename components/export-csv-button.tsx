"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { exportEventStatsCsv } from "@/app/events/actions";
import { toast } from "sonner";

interface ExportCsvButtonProps {
  eventId: string;
}

export function ExportCsvButton({ eventId }: ExportCsvButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleExport = async () => {
    setIsLoading(true);
    try {
      const result = await exportEventStatsCsv(eventId);

      if (result.error) {
        toast.error("Export se nezdařil", { description: result.error });
        return;
      }

      if (result.csv) {
        // Create blob and download
        const blob = new Blob([result.csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", result.filename || "export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        toast.success("Zahájeno stahování CSV souboru");
      }
    } catch (error) {
      console.error("Export failed", error);
      toast.error("Chyba při exportu");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={handleExport}
      disabled={isLoading}
      className="gap-2 border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 cursor-pointer"
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      Export do CSV
    </Button>
  );
}
