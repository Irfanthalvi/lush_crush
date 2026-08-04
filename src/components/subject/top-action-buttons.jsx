import React from "react";
import {
  PauseCircle,
  History,
  Tag,
  User,
  StickyNote,
  RefreshCw,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ACTIONS = [
  { id: "hold", label: "Hold Order", icon: PauseCircle, variant: "outline" },
  { id: "history", label: "Order History", icon: History, variant: "outline" },
  { id: "discount", label: "Discount", icon: Tag, variant: "outline" },
  { id: "customer", label: "Customer", icon: User, variant: "outline" },
  { id: "notes", label: "Notes", icon: StickyNote, variant: "outline" },
  { id: "sync", label: "Sync", icon: RefreshCw, variant: "outline" },
  { id: "pay", label: "Pay", icon: CreditCard, variant: "default" },
];

const TopActionButtons = React.memo(() => {
  return (
    <div className="w-full mb-6 flex flex-wrap gap-2">
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        const isPrimary = action.variant === "default";
        return (
          <Button
            key={action.id}
            variant={action.variant}
            size="sm"
            type="button"
            className={`
              flex-1 min-w-[90px] h-10 px-3 rounded-lg font-monstrat-hadding text-xs font-medium
              flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer shadow-xs
              ${isPrimary
                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                : "bg-card text-card-foreground border border-border hover:bg-accent hover:text-accent-foreground"
              }
            `}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{action.label}</span>
          </Button>
        );
      })}
    </div>
  );
});

TopActionButtons.displayName = "TopActionButtons";

export default TopActionButtons;

