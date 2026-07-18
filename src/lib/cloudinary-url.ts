// Pure URL string helpers — safe to import from client components.
// Cloudinary secrets and the configured SDK live in "@/lib/cloudinary" instead.

type OptimizedUrlOptions = {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "limit" | "thumb";
};

export function getOptimizedImageUrl(
  url: string,
  { width, height, crop = "fill" }: OptimizedUrlOptions = {}
): string {
  const transforms = ["f_auto", "q_auto"];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`);
  if (width || height) transforms.push(`c_${crop}`);

  return url.replace("/upload/", `/upload/${transforms.join(",")}/`);
}
