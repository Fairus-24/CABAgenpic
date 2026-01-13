import { motion, AnimatePresence } from "framer-motion";
import { Download, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useImages } from "@/hooks/use-images";
import { Skeleton } from "@/components/ui/skeleton";

export function ImageGrid() {
  const { data: images, isLoading } = useImages();

  const handleDownload = (url: string, id: number) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `portrait-${id}.png`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return <GridSkeleton />;
  }

  if (!images?.length) {
    return (
      <div className="text-center py-24 text-muted-foreground bg-secondary/30 rounded-3xl border border-dashed border-border mx-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-background mb-4 shadow-sm">
          <ImageIcon className="w-8 h-8 opacity-50" />
        </div>
        <p className="text-lg font-medium">No portraits yet</p>
        <p className="text-sm opacity-70 mt-1">Generate your first masterpiece above</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pb-24">
      <div className="flex items-center gap-4 mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-heading font-semibold">Recent Creations</h2>
        <div className="h-px flex-1 bg-border/60" />
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
        <AnimatePresence mode="popLayout">
          {images.map((image, index) => (
            <motion.div
              key={image.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="group relative aspect-[3/4] rounded-lg md:rounded-xl overflow-hidden bg-secondary shadow-sm hover:shadow-xl transition-all duration-300 ring-1 ring-border/50"
            >
              <img
                src={image.imageUrl}
                alt={image.prompt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                <Button
                  size="icon"
                  variant="secondary"
                  className="rounded-full h-10 w-10 md:h-12 md:w-12 shadow-lg scale-90 group-hover:scale-100 transition-transform duration-300"
                  onClick={() => handleDownload(image.imageUrl, image.id)}
                >
                  <Download className="h-4 w-4 md:h-5 md:h-5 text-foreground" />
                </Button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 pb-24">
      <div className="flex items-center gap-4 mb-8">
        <Skeleton className="h-8 w-48 rounded-lg" />
        <div className="h-px flex-1 bg-border/60" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-[3/4] rounded-xl overflow-hidden bg-secondary/50">
            <Skeleton className="w-full h-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
