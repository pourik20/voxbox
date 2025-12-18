"use client";

import { Button } from "@/components/ui/button";
import { Share2, Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ShareEventButtonProps {
  publicUrl: string;
}

export function ShareEventButton({ publicUrl }: ShareEventButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      toast.success("Odkaz zkopírován do schránky");

      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
      toast.error("Nepodařilo se zkopírovat odkaz");
    }
  };

  return (
    <Button variant="outline" onClick={handleCopy} className="gap-2 cursor-pointer">
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? "Zkopírováno" : "Sdílet odkaz"}
    </Button>
  );
}
