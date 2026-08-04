import React, { useState, useEffect, useMemo } from "react";
import { X, Plus, Minus, CheckCircle, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { addItem } from "@/lib/cartSlice";
import { openDrawer } from "@/lib/drawerSlice";

// Data sources for selectable deal items
import { tubsData } from "@/components/subject/tubs-data";
import { sandwichData } from "@/components/subject/sandwich-data";
import { creamyRangeData } from "@/components/subject/creamy-range-data";
import { icyRangeData } from "@/components/subject/icy-range-data";
import { fruityBlitzData } from "@/components/subject/fruity-blitz-data";
import { cakePopsiclesData } from "@/components/subject/cake-popsicles-data";

const DealModal = ({ open, deal, onClose }) => {
  const dispatch = useDispatch();
  const [selectedCounts, setSelectedCounts] = useState({});

  // Reset selections whenever a new deal is opened
  useEffect(() => {
    if (open) {
      setSelectedCounts({});
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open, deal]);

  // Aggregate selectable items based on deal type
  const availableItems = useMemo(() => {
    if (!deal) return [];
    const type = deal.itemType || "";
    if (type === "tubs") {
      return tubsData;
    }
    if (type === "sandwiches" || type === "sandwich") {
      return sandwichData;
    }
    // Default to popsicles: combine creamy, icy, fruity, and cake pops
    const combinedPops = [
      ...creamyRangeData,
      ...icyRangeData,
      ...fruityBlitzData,
      ...cakePopsiclesData,
    ];
    // Deduplicate by title or id if any duplicates exist
    const seen = new Set();
    return combinedPops.filter((p) => {
      const key = p.title || p.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [deal]);

  if (!open || !deal) return null;

  const limit = deal.limit || 1;
  const totalSelected = Object.values(selectedCounts).reduce(
    (sum, count) => sum + count,
    0
  );
  const remaining = limit - totalSelected;

  const handleIncrement = (item) => {
    if (totalSelected >= limit) {
      toast.error("Maximum selection reached.");
      return;
    }
    setSelectedCounts((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1,
    }));
  };

  const handleDecrement = (item) => {
    if (!selectedCounts[item.id] || selectedCounts[item.id] <= 0) return;
    setSelectedCounts((prev) => {
      const updated = { ...prev };
      if (updated[item.id] <= 1) {
        delete updated[item.id];
      } else {
        updated[item.id] -= 1;
      }
      return updated;
    });
  };

  const handleCardClick = (item) => {
    if (totalSelected >= limit) {
      toast.error("Maximum selection reached.");
      return;
    }
    handleIncrement(item);
  };

  const handleCancel = () => {
    setSelectedCounts({});
    onClose();
  };

  const handleAddToCart = () => {
    if (totalSelected < limit) {
      toast.error(`Please select exactly ${limit} item${limit > 1 ? "s" : ""}.`);
      return;
    }

    // Format selected flavors summary
    const selectedFlavorsList = [];
    Object.entries(selectedCounts).forEach(([id, qty]) => {
      if (qty > 0) {
        const itemObj = availableItems.find((i) => i.id === id);
        selectedFlavorsList.push({
          id,
          title: itemObj?.title || itemObj?.label || id,
          count: qty,
        });
      }
    });

    const flavorSummary = selectedFlavorsList
      .map((f) => `${f.count}x ${f.title}`)
      .join(", ");

    const dealCartItem = {
      id: `${deal.id}_${Date.now()}`,
      dealId: deal.id,
      title: deal.title,
      price: deal.price, // Fixed deal price
      img: deal.img,
      description: flavorSummary ? `Flavors: ${flavorSummary}` : deal.description,
      selectedFlavors: selectedFlavorsList,
      isDeal: true,
    };

    dispatch(addItem({ item: dealCartItem }));
    dispatch(openDrawer(dealCartItem));
    toast.success("Deal added successfully.");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-card text-card-foreground border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] sm:max-h-[80vh] flex flex-col overflow-hidden transition-all">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30 flex-shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-monstrat-hadding text-foreground">
                {deal.title}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono font-bold border border-primary/20">
                Rs. {deal.price}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 font-roboto-para">
              Select exactly {limit} item{limit > 1 ? "s" : ""} to complete this deal
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live selection counter badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-xs font-mono font-bold border border-border">
              <span>{totalSelected} / {limit} Selected</span>
              {totalSelected === limit && (
                <CheckCircle size={14} className="text-primary" />
              )}
            </div>

            <button
              onClick={handleCancel}
              className="p-1.5 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Counter Badge Mobile */}
        <div className="sm:hidden px-5 py-2 bg-muted/20 border-b border-border flex items-center justify-between text-xs font-mono">
          <span className="text-muted-foreground">Selection Progress:</span>
          <span className={`font-bold ${totalSelected === limit ? "text-primary" : "text-foreground"}`}>
            {totalSelected} / {limit} Selected
          </span>
        </div>

        {/* Scrollable Item Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 scrollbar-none">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {availableItems.map((item) => {
              const count = selectedCounts[item.id] || 0;
              const isSelected = count > 0;
              const isLimitReached = totalSelected >= limit;

              return (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item)}
                  className={`
                    group relative bg-card border rounded-xl overflow-hidden flex flex-col justify-between
                    transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md select-none
                    ${isSelected
                      ? "border-primary ring-2 ring-primary/40 bg-primary/5"
                      : isLimitReached
                        ? "border-border opacity-70 hover:border-border"
                        : "border-border hover:border-muted-foreground/40"
                    }
                  `}
                >
                  {/* Selected count badge top right */}
                  {isSelected && (
                    <span className="absolute top-2 right-2 z-10 bg-primary text-primary-foreground text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow">
                      {count}
                    </span>
                  )}

                  {/* Image */}
                  <div className="aspect-[4/3] w-full overflow-hidden bg-muted relative">
                    <img
                      src={item.img}
                      alt={item.title || item.label}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/fallback-image.png";
                      }}
                    />
                  </div>

                  {/* Title & Controls */}
                  <div className="p-2.5 flex flex-col justify-between flex-1 gap-2">
                    <p className="text-xs font-semibold font-monstrat-hadding line-clamp-2 leading-snug text-foreground">
                      {item.title || item.label}
                    </p>

                    {/* Quantity controls inside card */}
                    <div className="flex items-center justify-between pt-1 border-t border-border/50">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDecrement(item);
                        }}
                        disabled={count <= 0}
                        className="h-7 w-7 flex items-center justify-center rounded-lg border border-border hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                      >
                        <Minus size={12} />
                      </button>

                      <span className="text-xs font-bold font-mono">
                        {count}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleIncrement(item);
                        }}
                        disabled={isLimitReached && count === 0}
                        className="h-7 w-7 flex items-center justify-center rounded-lg border border-border hover:bg-primary hover:text-primary-foreground disabled:opacity-40 transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex-shrink-0 p-4 sm:p-5 border-t border-border bg-card flex items-center justify-between gap-3">
          <div className="text-xs text-muted-foreground font-mono">
            {remaining > 0 ? (
              <span>Pick <strong className="text-foreground">{remaining}</strong> more</span>
            ) : (
              <span className="text-primary font-semibold flex items-center gap-1">
                <CheckCircle size={14} /> Ready to add!
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-xs sm:text-sm font-medium border-border hover:bg-muted"
            >
              Cancel
            </Button>

            <Button
              type="button"
              onClick={handleAddToCart}
              disabled={totalSelected < limit}
              className="px-5 py-2 text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all shadow-sm"
            >
              Add To Cart
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DealModal;
