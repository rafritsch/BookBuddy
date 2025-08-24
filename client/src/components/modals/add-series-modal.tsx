import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSeriesSchema } from "@shared/schema";
import type { InsertSeries } from "@shared/schema";
import {
  Dialog,
  DialogContent,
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useCreateSeries } from "@/hooks/use-series";
import { useToast } from "@/hooks/use-toast";

interface AddSeriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddSeriesModal({ isOpen, onClose }: AddSeriesModalProps) {
  const createSeriesMutation = useCreateSeries();
  const { toast } = useToast();

  const form = useForm<InsertSeries>({
    resolver: zodResolver(insertSeriesSchema),
    defaultValues: {
      title: "",
      notes: "",
    },
  });

  const onSubmit = async (data: InsertSeries) => {
    try {
      await createSeriesMutation.mutateAsync(data);
      toast({
        title: "Success",
        description: "Series added successfully",
      });
      form.reset();
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add series",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Series</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter series title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter series notes (optional)" 
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-4 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={createSeriesMutation.isPending}>
                {createSeriesMutation.isPending ? "Adding..." : "Add Series"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}