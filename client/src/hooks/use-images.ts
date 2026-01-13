import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useImages() {
  return useQuery({
    queryKey: [api.images.list.path],
    queryFn: async () => {
      const res = await fetch(api.images.list.path);
      if (!res.ok) throw new Error("Failed to fetch images");
      return api.images.list.responses[200].parse(await res.json());
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useGenerateImage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (params?: { count?: number }) => {
      const res = await fetch(api.images.generate.path, {
        method: api.images.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params || {}),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to generate image");
      }
      
      return api.images.generate.responses[201].parse(await res.json());
    },
    onSuccess: (newImages) => {
      const imagesArray = Array.isArray(newImages) ? newImages : [newImages];
      queryClient.setQueryData([api.images.list.path], (old: any[] | undefined) => {
        return old ? [...imagesArray, ...old] : imagesArray;
      });
      queryClient.invalidateQueries({ queryKey: [api.images.list.path] });
      toast({
        title: `${imagesArray.length} Portrait(s) Generated`,
        description: "New portraits have been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });
}
