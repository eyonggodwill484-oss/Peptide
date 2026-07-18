"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteReviewAction, updateReviewStatusAction } from "@/actions/review.actions";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { ReviewRow } from "@/lib/data/reviews";

export function ReviewRowActions({ review }: { review: ReviewRow }) {
  const router = useRouter();
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleStatus(status: "approved" | "rejected") {
    setPendingStatus(status);
    const result = await updateReviewStatusAction(review.id, status);
    setPendingStatus(null);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    toast.success(status === "approved" ? "Review approved." : "Review rejected.");
    router.refresh();
  }

  async function handleDelete() {
    setIsDeleting(true);
    const result = await deleteReviewAction(review.id);
    setIsDeleting(false);

    if (!result.success) {
      toast.error(result.error);
      return;
    }

    setOpen(false);
    toast.success("Review deleted.");
    router.refresh();
  }

  return (
    <div className="flex justify-end gap-1">
      {review.status !== "approved" && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Approve review"
          loading={pendingStatus === "approved"}
          onClick={() => handleStatus("approved")}
        >
          <Check className="text-primary" />
        </Button>
      )}
      {review.status !== "rejected" && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Reject review"
          loading={pendingStatus === "rejected"}
          onClick={() => handleStatus("rejected")}
        >
          <X className="text-muted-foreground" />
        </Button>
      )}
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Delete review">
              <Trash2 className="text-destructive" />
            </Button>
          }
        />
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the review. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
