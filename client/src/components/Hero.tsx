import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, Download, AlertCircle } from "lucide-react";
import { useGenerateImage } from "@/hooks/use-images";
import { useState, useEffect } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function Hero() {
  const generateMutation = useGenerateImage();
  const [latestImage, setLatestImage] = useState<string | null>(null);
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);

  useEffect(() => {
    const hasSeenPermission = localStorage.getItem("hasSeenDownloadPermission");
    if (!hasSeenPermission) {
      setShowPermissionDialog(true);
    }
  }, []);

  const handleAcceptPermission = () => {
    localStorage.setItem("hasSeenDownloadPermission", "true");
    setShowPermissionDialog(false);
  };

  const handleGenerate = async () => {
    try {
      const results = await generateMutation.mutateAsync({ count: 10 });
      
      if (Array.isArray(results) && results.length > 0) {
        setLatestImage(results[results.length - 1].imageUrl);
        
        // Trigger a single immediate download to provoke the browser's 
        // "Allow multiple downloads" permission prompt
        results.forEach((image, index) => {
          setTimeout(() => {
            const link = document.createElement("a");
            link.href = image.imageUrl;
            link.download = `portrait-man-${image.id}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }, index * 400);
        });
      }
    } catch (e) {
      console.error("Batch generation failed:", e);
    }
  };

  const handleDownload = () => {
    if (!latestImage) return;
    const link = document.createElement("a");
    link.href = latestImage;
    link.download = `generated-man-${Date.now()}.png`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <AlertDialog open={showPermissionDialog} onOpenChange={setShowPermissionDialog}>
        <AlertDialogContent className="max-w-[90vw] md:max-w-lg rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Izin Unduh Otomatis
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Aplikasi ini akan mengunduh 10 foto sekaligus secara otomatis setelah proses generate selesai. 
              <br /><br />
              Pastikan Anda mengizinkan browser untuk **"Mengunduh banyak file"** (Automatic Downloads) jika muncul notifikasi dari browser, terutama di perangkat mobile.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleAcceptPermission} className="rounded-full px-8">
              Saya Mengerti
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <section className="relative w-full py-12 md:py-24 lg:py-32 flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto space-y-6 md:space-y-8"
        >
          <div className="space-y-3 md:space-y-4">
            <h1 className="text-3xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground font-heading leading-[1.1]">
              Portraits of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">Character</span>
            </h1>
            <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto font-light leading-relaxed px-2">
              Generate unique, high-quality AI portraits of men. Each creation is distinct, capturing a moment that never happened.
            </p>
          </div>

          <div className="flex flex-col items-center gap-6 md:gap-8">
            <Button
              size="lg"
              onClick={handleGenerate}
              disabled={generateMutation.isPending}
              className="w-full sm:w-auto group relative overflow-hidden rounded-full px-8 md:px-12 py-6 md:py-8 text-base md:text-lg shadow-xl transition-all hover:scale-105 hover:shadow-2xl disabled:hover:scale-100"
            >
              <span className="relative z-10 flex items-center gap-3">
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Generating 10 Different Men...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 transition-transform group-hover:rotate-12" />
                    Generate 10 Different Men
                  </>
                )}
              </span>
              <div className="absolute inset-0 -z-0 bg-gradient-to-r from-primary to-primary/80 opacity-100 transition-opacity group-hover:opacity-90" />
            </Button>

            {/* Featured Result */}
            {latestImage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="relative mt-8 group w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl border border-white/20"
              >
                <img
                  src={latestImage}
                  alt="Generated Portrait"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <Button 
                    onClick={handleDownload}
                    variant="secondary" 
                    className="w-full gap-2 shadow-lg"
                  >
                    <Download className="h-4 w-4" />
                    Download High-Res
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </section>
    </>
  );
}
