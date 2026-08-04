import React, { useCallback } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { flyToCart } from "@/lib/flyToCart";
import { useDispatch, useSelector } from "react-redux";
import { openDrawer, setSelectedItem, openDealModal } from "@/lib/drawerSlice";
import { addItem, increment } from "@/lib/cartSlice";
import { useIsMobile } from "@/lib/useIsMobile";

const ProductCard = React.memo(({ subject }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);
  const isMobile = useIsMobile();

  const isDeal = Boolean(subject?.isDeal || subject?.id?.includes("deal"));

  // Calculate count for normal products vs deal instances
  const count = useSelector((state) => {
    const items = state.cart.items;
    if (isDeal) {
      return Object.values(items).reduce((sum, c) => {
        if (c.item?.id === subject.id || c.item?.dealId === subject.id) {
          return sum + c.count;
        }
        return sum;
      }, 0);
    }
    return items[subject.id]?.count || 0;
  });

  const handleClick = useCallback(
    (e) => {
      if (isDeal) {
        // Open Deal Selection Modal (DO NOT open right drawer)
        dispatch(openDealModal(subject));
        return;
      }

      // Normal product flow
      flyToCart(e.currentTarget);

      if (cartItems[subject.id]) {
        dispatch(increment({ id: subject.id }));
      } else {
        dispatch(addItem({ item: subject }));
      }

      if (isMobile) {
        dispatch(setSelectedItem(subject));
      } else {
        dispatch(openDrawer(subject));
      }
    },
    [dispatch, cartItems, subject, isMobile, isDeal]
  );

  return (
    <div
      onClick={handleClick}
      className={`
        group bg-card text-card-foreground border rounded-xl flex flex-col
        transition-all duration-300 ease-in-out overflow-hidden cursor-pointer shadow-xs hover:shadow-md
        ${count > 0
          ? "border-primary ring-2 ring-primary/40"
          : "border-border hover:border-muted-foreground/30"
        }
      `}
    >
      {/* Aspect Ratio Container for proportional width & height scaling */}
      <div className="aspect-[4/3] w-full overflow-hidden flex-shrink-0 relative bg-muted">
        <img
          src={subject.img}
          alt={subject.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/fallback-image.png";
          }}
        />
        {/* Cart count badge */}
        {count > 0 && (
          <span className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow">
            {count}
          </span>
        )}
      </div>
      <div className="p-3 mt-auto flex flex-col gap-1">
        <Button className="w-full inline-flex items-center justify-center gap-1 bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-md transition hover:bg-primary/90">
          <span className="truncate">{subject.title}</span>{" "}
          <ArrowRight size={16} className="shrink-0" />
        </Button>
        {isDeal && subject.price && (
          <span className="text-center text-xs font-mono font-bold text-primary">
            Rs. {subject.price}
          </span>
        )}
      </div>
    </div>
  );
});

ProductCard.displayName = "ProductCard";

export default ProductCard;
